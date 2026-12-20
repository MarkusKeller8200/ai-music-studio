// The mastering chain rendered straight through the processing classes of dsp.ts, in plain loops: no audio graph, so it is
// many times faster than the offline Web Audio render and it can run in several workers at once. The same classes (the
// same code) are what the live chain runs as worklets; the EQ filters use the formulas of the browser's biquad node.
// Pure functions on Float32Arrays, so they run in a worker and in the unit tests. A chain with a VST plugin is not
// handled here (returns null): that one is rendered through the audio graph.
import { BiquadBank, CompressorCore, DynEqCore, LimiterCore, MultibandCore, SaturationCore, StereoCore, crossover, truePeakTaps } from './dsp'
import type { Chain } from './chain'

export const DIRECT_GEQ_FREQS = [30, 60, 120, 250, 500, 1000, 2000, 3500, 6000, 10000, 14000, 18000]
const GEQ_RANGE = 12
const BLOCK = 128                                     // the block of the live chain: the cores smooth their settings per block

type Coef = [number, number, number, number, number]   // b0 b1 b2 a1 a2 (divided by a0)
const norm = (b0: number, b1: number, b2: number, a0: number, a1: number, a2: number): Coef => [b0 / a0, b1 / a0, b2 / a0, a1 / a0, a2 / a0]

/** The coefficients the browser's biquad node uses (Web Audio spec / Chromium): peaking and shelves from the cookbook,
 *  low and high pass with the resonance in dB. */
export function biquadCoef(type: 'peaking' | 'lowshelf' | 'highshelf' | 'highpass' | 'lowpass', freq: number, q: number, gainDb: number, sr: number): Coef {
  const nyq = sr / 2
  const cutoff = Math.max(0, Math.min(1, freq / nyq))
  if (type === 'lowpass' || type === 'highpass') {
    if (cutoff >= 1) return type === 'lowpass' ? [1, 0, 0, 0, 0] : [0, 0, 0, 0, 0]
    if (cutoff <= 0) return type === 'lowpass' ? [0, 0, 0, 0, 0] : [1, 0, 0, 0, 0]
    // Web Audio spec: the resonance of a low or high pass is in dB, the cookbook formula takes it as a plain Q
    const Ql = Math.pow(10, q / 20)
    const w = Math.PI * cutoff, c = Math.cos(w), al = Math.sin(w) / (2 * Ql)
    if (type === 'lowpass') return norm((1 - c) / 2, 1 - c, (1 - c) / 2, 1 + al, -2 * c, 1 - al)
    return norm((1 + c) / 2, -(1 + c), (1 + c) / 2, 1 + al, -2 * c, 1 - al)
  }
  const A = Math.pow(10, gainDb / 40)
  const w0 = Math.PI * cutoff
  const cs = Math.cos(w0), sn = Math.sin(w0)
  if (type === 'peaking') {
    if (cutoff <= 0 || cutoff >= 1) return [1, 0, 0, 0, 0]
    const Q = Math.max(1e-4, q), al = sn / (2 * Q)
    return norm(1 + al * A, -2 * cs, 1 - al * A, 1 + al / A, -2 * cs, 1 - al / A)
  }
  if (cutoff <= 0 || cutoff >= 1) return [A * A, 0, 0, 0, 0]
  const al = sn / 2 * Math.SQRT2                                            // shelf slope 1
  const k = 2 * Math.sqrt(A) * al
  if (type === 'lowshelf') {
    return norm(A * ((A + 1) - (A - 1) * cs + k), 2 * A * ((A - 1) - (A + 1) * cs), A * ((A + 1) - (A - 1) * cs - k),
      (A + 1) + (A - 1) * cs + k, -2 * ((A - 1) + (A + 1) * cs), (A + 1) + (A - 1) * cs - k)
  }
  return norm(A * ((A + 1) + (A - 1) * cs + k), -2 * A * ((A - 1) + (A + 1) * cs), A * ((A + 1) + (A - 1) * cs - k),
    (A + 1) - (A - 1) * cs + k, 2 * ((A - 1) - (A + 1) * cs), (A + 1) - (A - 1) * cs - k)
}

type Stage = (inp: Float32Array[], out: Float32Array[], n: number) => void

function biquadStage(coefs: Coef[], gain: number): Stage {
  const banks = coefs.map((c) => new BiquadBank(c, 2))
  return (inp, out, n) => {
    for (let ch = 0; ch < 2; ch++) {
      const x = inp[ch], y = out[ch]
      for (let i = 0; i < n; i++) {
        let v = x[i]
        for (let b = 0; b < banks.length; b++) v = banks[b].run(v, ch)
        y[i] = v * gain
      }
    }
  }
}

const xoCoeffs = (sr: number, f1: number, f2: number): number[][][] =>
  [crossover(sr, f1), crossover(sr, Math.max(f2, f1 * 1.5))].map((x) => [x.low, x.high])

/** the processing stages of a chain (without the limiter), or null when a slot cannot be done here (a VST plugin) */
function buildStages(chain: Chain, sr: number): Stage[] | null {
  const stages: Stage[] = []
  for (const slot of chain.slots) {
    if (slot.type === 'vst') { if (slot.p.vst) return null; continue }
    if (!slot.on) continue                                                 // a switched-off slot passes the sound through
    if (slot.type === 'geq') {
      const coefs: Coef[] = []
      slot.p.g.forEach((g, i) => {
        const gg = Math.max(-GEQ_RANGE, Math.min(GEQ_RANGE, g ?? 0))
        if (gg !== 0) coefs.push(biquadCoef('peaking', DIRECT_GEQ_FREQS[i], slot.p.q, gg, sr))
      })
      const out = Math.pow(10, (slot.p.outDb ?? 0) / 20)
      if (coefs.length || out !== 1) stages.push(biquadStage(coefs, out))
    } else if (slot.type === 'eq') {
      const p = slot.p
      // the filters that are not asked for (cut-off at 0) are left out: the live chain runs them at 1 Hz and just below half the
      // sample rate, where they change nothing audible and the browser's own arithmetic is the only difference
      const coefs: Coef[] = []
      if (p.lowCut > 0) coefs.push(biquadCoef('highpass', p.lowCut, 0.7071, 0, sr))
      coefs.push(
        biquadCoef('lowshelf', p.lowF, 1, p.lowG, sr),
        biquadCoef('peaking', p.p1F, p.p1Q, p.p1G, sr), biquadCoef('peaking', p.p2F, p.p2Q, p.p2G, sr), biquadCoef('peaking', p.p3F, p.p3Q, p.p3G, sr),
        biquadCoef('highshelf', p.highF, 1, p.highG, sr))
      if (p.highCut > 0) coefs.push(biquadCoef('lowpass', p.highCut, 0.7071, 0, sr))
      stages.push(biquadStage(coefs, 1))
    } else if (slot.type === 'comp') {
      const c = new CompressorCore({ sr, channels: 2 }); c.set(slot.p)
      stages.push((i, o, n) => c.process(i, o, n))
    } else if (slot.type === 'multiband') {
      const p = slot.p
      const c = new MultibandCore({ sr, channels: 2, Comp: CompressorCore, Bank: BiquadBank, xo: xoCoeffs(sr, p.xo1, p.xo2) })
      p.bands.forEach((b, i) => c.set(i, { ...b }))
      stages.push((i, o, n) => c.process(i, o, n))
    } else if (slot.type === 'stereo') {
      const hp = slot.p.monoBelow > 0 ? crossover(sr, slot.p.monoBelow).high : null
      const c = new StereoCore({ sr, Bank: BiquadBank, hp }); c.set(slot.p)
      stages.push((i, o, n) => c.process(i, o, n))
    } else if (slot.type === 'dyneq') {
      const c = new DynEqCore({ sr, channels: 2 }); c.set(slot.p)
      stages.push((i, o, n) => c.process(i, o, n))
    } else if (slot.type === 'saturation') {
      const c = new SaturationCore({ sr, channels: 2 }); c.set(slot.p)
      stages.push((i, o, n) => c.process(i, o, n))
    }
  }
  return stages
}

export const chainIsDirect = (chain: Chain): boolean => !chain.slots.some((s) => s.type === 'vst' && s.p.vst)

/** The chain applied to the audio (one or two channels, as many samples out as in). Null when the chain needs the audio graph. */
export function renderDirect(ch: Float32Array[], sr: number, chain: Chain): Float32Array[] | null {
  const stages = buildStages(chain, sr)
  if (!stages) return null
  const n = ch[0].length
  const L = ch[0], R = ch[1] ?? ch[0]
  const lim = chain.limiter.on ? new LimiterCore({ sr, channels: 2, tp: truePeakTaps(), lookaheadMs: 5 }) : null
  if (lim) lim.set({ gainDb: chain.louderDb, ceilingDb: chain.limiter.ceilingDb, releaseMs: chain.limiter.releaseMs })
  const lat = lim ? lim.latency() : 0                    // the limiter delays the sound; the delay is cut off again at the start
  const gainOff = Math.pow(10, chain.louderDb / 20)
  const outL = new Float32Array(n), outR = new Float32Array(n)
  const bufA = [new Float32Array(BLOCK), new Float32Array(BLOCK)], bufB = [new Float32Array(BLOCK), new Float32Array(BLOCK)]
  const limOut = [new Float32Array(BLOCK), new Float32Array(BLOCK)]
  const total = n + lat
  for (let pos = 0; pos < total; pos += BLOCK) {
    const k = Math.min(BLOCK, total - pos)
    for (let i = 0; i < k; i++) { const s = pos + i; bufA[0][i] = s < n ? L[s] : 0; bufA[1][i] = s < n ? R[s] : 0 }
    let cur = bufA, other = bufB
    for (const st of stages) { st(cur, other, k); const t = cur; cur = other; other = t }
    let res = cur
    if (lim) { lim.process(cur, limOut, k); res = limOut }
    else if (gainOff !== 1) for (let c = 0; c < 2; c++) for (let i = 0; i < k; i++) cur[c][i] *= gainOff
    for (let i = 0; i < k; i++) {
      const s = pos + i - lat
      if (s >= 0 && s < n) { outL[s] = res[0][i]; outR[s] = res[1][i] }
    }
  }
  return [outL, outR]
}
