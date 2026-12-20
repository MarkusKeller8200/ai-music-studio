// renderChain (the audio graph) is slow for long songs; this renders the same chain with direct.ts in worker threads,
// several pieces at once. A chain with a VST plugin, or a worker that cannot start, falls back to the audio graph.
import { renderChain, type Chain } from './chain'
import { chainIsDirect } from './direct'

/** how many workers render at the same time: half of the processor threads, 1 to 4 */
export const RENDER_WORKERS = (): number => Math.max(1, Math.min(4, Math.floor((typeof navigator !== 'undefined' ? navigator.hardwareConcurrency || 2 : 2) / 2)))

interface Slot { w: Worker; busy: number }
const pool: Slot[] = []
let seq = 0
const pending = new Map<number, { resolve: (v: Float32Array[]) => void; reject: (e: Error) => void; slot: Slot }>()
let broken = false

function pick(): Slot | null {
  if (broken) return null
  try {
    if (pool.length < RENDER_WORKERS() && (!pool.length || pool.every((s) => s.busy > 0))) {
      const w = new Worker(new URL('./directWorker.ts', import.meta.url), { type: 'module' })
      const slot: Slot = { w, busy: 0 }
      w.onmessage = (e: MessageEvent<{ id: number; ok: boolean; out?: Float32Array[]; error?: string }>): void => {
        const p = pending.get(e.data.id)
        if (!p) return
        pending.delete(e.data.id); p.slot.busy--
        if (e.data.ok && e.data.out) p.resolve(e.data.out); else p.reject(new Error(e.data.error ?? 'render worker failed'))
      }
      w.onerror = (): void => {
        broken = true
        for (const [id, p] of pending) { pending.delete(id); p.reject(new Error('render worker failed')) }
      }
      pool.push(slot)
    }
    return pool.reduce((a, b) => (b.busy < a.busy ? b : a))
  } catch { broken = true; return null }
}

/** The chain applied to a piece of audio; the result has the same length. */
export async function renderChainFast(buf: AudioBuffer, chain: Chain): Promise<AudioBuffer> {
  if (!chainIsDirect(chain)) return renderChain(buf, chain)
  const slot = pick()
  if (!slot) return renderChain(buf, chain)
  const ch = [buf.getChannelData(0).slice(), buf.getChannelData(Math.min(1, buf.numberOfChannels - 1)).slice()]
  try {
    const out = await new Promise<Float32Array[]>((resolve, reject) => {
      const id = ++seq
      pending.set(id, { resolve, reject, slot })
      slot.busy++
      slot.w.postMessage({ id, ch, sr: buf.sampleRate, chain }, ch.map((x) => x.buffer))
    })
    const res = new AudioBuffer({ numberOfChannels: 2, length: buf.length, sampleRate: buf.sampleRate })
    res.copyToChannel(out[0] as Float32Array<ArrayBuffer>, 0); res.copyToChannel(out[1] as Float32Array<ArrayBuffer>, 1)
    return res
  } catch {
    return renderChain(buf, chain)
  }
}
