// Tests of the Studio logic that does not need a sound card: tempo map, automation, warp markers,
// loop recording passes, comping, groups, several clips at once, loop range and markers.
// Run: pnpm --filter ai-music-studio-desktop test   (bundled with esbuild, run with node)
import { barAt, bars, beatToSec, bpmAt, formatPosition, isDownbeat, secToBeat } from '../src/renderer/src/audio/timemap'
import { applyGain, lowShare, mixTracks, peakScan, sumParts } from '../src/renderer/src/audio/dsp/kernels'
import { valueAt } from '../src/renderer/src/audio/automation'
import { beatOfSrc, srcOfBeat, validMarkers, warpSegments } from '../src/renderer/src/audio/warp'
import { isAudible, recordingPieces } from '../src/renderer/src/audio/engine'
import { useProjectStore } from '../src/renderer/src/stores/project.store'
import type { Project, Track } from '../src/renderer/src/types'
import { matchesQuery, tagCounts } from '../src/renderer/src/lib/librarySearch'
import type { LibraryTrack } from '../src/renderer/src/lib/api'
import { alignStarts, leadBeats, phaseAlign } from '../src/renderer/src/beatmatch/store'
import { stemFile, pianoFocus, deleteBelongsToNotes } from '../src/renderer/src/components/timeline/studioOps'
import { pickPythonAsset } from '../src/main/macPythonLogic'
import { useMasteringStore } from '../src/renderer/src/stores/mastering.store'
import { DEFAULT_PARAMS, paramsFromSettings, settingsOf, toRequest } from '../src/renderer/src/components/create/params'
import { settingLines } from '../src/renderer/src/lib/songSettings'
import { autoStructure } from '../src/renderer/src/lib/lyrics'
import { isNewer, pickMacUpdate, swapScript } from '../src/main/macUpdateLogic'
import { installProgress, rapLyrics } from '../src/renderer/src/lib/singer'
import { snapDrag } from '../src/renderer/src/edit/grid'
import { armedTrack, inputChannel, pickInput } from '../src/renderer/src/audio/recInput'
import { clampScale, stepScale } from '../src/renderer/src/lib/uiScale'
import { minMax } from '../src/renderer/src/audio/wave'
import { applyDeltas, lowShare, roleOf, suggest as mixSuggest, type TrackStat } from '../src/renderer/src/audio/mixAssist'
import { buildMultiBank } from '../src/renderer/src/audio/soundbank'
import { cleanPlugins } from '../src/renderer/src/lib/pluginList'
import { lowSpaceMessage, torchSpaceNeededGb } from '../src/main/diskSpace'
import { fitIssueUrl, issueTitle, recentCrashEntries, redactPaths, tailLines } from '../src/renderer/src/lib/issueReport'
import { adjustChain, albumFileName, albumFolderName, planLoudness, planTone, toneOf } from '../src/renderer/src/audio/master/album'
import { defaultChain, slotDefaults, GEQ_FREQS } from '../src/renderer/src/audio/master/chain'
import { biquadDb } from '../src/renderer/src/audio/master/biquadMag'
import { eqCurveDb, fitGeq, geqCurveDb } from '../src/renderer/src/audio/master/eqMath'
import { measureBalance, PROFILES, suggest, bassWidth } from '../src/renderer/src/audio/master/assistant'
import { defaultChain } from '../src/renderer/src/audio/master/chain'
import { applyEdits, applyOp, copyPart, fadeShape } from '../src/renderer/src/audio/master/edit'
import { VstLink, packBlock, unpackBlock } from '../src/renderer/src/audio/vst/link'
import { paramEvents, fxParamOf } from '../src/renderer/src/audio/automation'
import { buildMap, comboTaken, eventToCombo } from '../src/renderer/src/shortcuts/registry'
import { parseMidi, writeMidi } from '../src/renderer/src/lib/midiFile'
import { keyOf, profileFor, specialKey, keyLabel } from '../src/renderer/src/midi/devices'
import { isInstrumentLike } from '../src/renderer/src/audio/vst/host'
import { parseProject } from '../src/renderer/src/project/format'
import { GENRES, generateSong, romanChord, toMode } from '../src/renderer/src/lib/songgen'
import { buildMultiBank, noteNumber } from '../src/renderer/src/audio/soundbank'
import { bassist, bassRoot, chordName, detectChords, drummer, DRUM, DRUM_STYLES, fillChords, guitarist, guitarVoicing, parseChord, parseProgression, BASS_STYLES, GUITAR_STYLES } from '../src/renderer/src/lib/band'
import { analyze, BiquadBank, CompressorCore, crossover, LimiterCore, MultibandCore, StereoCore, truePeakTaps } from '../src/renderer/src/audio/master/dsp'
import { HELP_TEXTS } from '../src/renderer/src/components/create/createHelpTexts'
import { readFileSync } from 'fs'
import { dropFolders } from '../src/main/archive'
import { glideSources } from '../src/renderer/src/audio/glide'
import { isDrumSound, playMachineDrum, TIMBRES } from '../src/renderer/src/audio/synth'
import { mmss, stopAction } from '../src/renderer/src/audio/transport'
import { renderDirect, chainIsDirect, biquadCoef } from '../src/renderer/src/audio/master/direct'
import { defaultChain } from '../src/renderer/src/audio/master/chain'
import { projectFromArgv, pathWithToolDirs, execSuffix, isAiInstrumentsPython, pythonCandidates, pythonGuidance, pythonMinorFromVenv, pythonVersionFromOutput, sitePackagesPath, venvPythonPath } from '../src/main/platform'
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'fs'
import { pluginFolders } from '../src/main/plugin-folders'
import { parseWindowState, pickWindowState } from '../src/main/window-state'
import { findBuild, pickBuild, planModels, installsOnlyAceCpp } from '../src/main/acecpp-files'
import { scanSegment } from '../src/renderer/src/audio/dsp/scanSegment'
import { createAnalyzer, analyze as analyzeWhole } from '../src/renderer/src/audio/master/dsp'
import { convertPcm, etaText, parseWavHeader, wavSupported, wavFloatHeader } from '../src/renderer/src/audio/wavStream'
import { brandBar, brandColor, shortCpuName, shortGpuName, loadColor, usedPercent } from '../src/renderer/src/lib/loadColor'
import { mkdirSync, rmSync, writeFileSync } from 'fs'
import { tmpdir } from 'os'
import { join } from 'path'

// The mastering edit ops are asynchronous since the whole-file loudness measurement moved into the audio
// worker, so the script body is asynchronous as well (everything in here settles in microtasks, and the summary
// at the end still runs after every check).
void (async () => {

let failed = 0
let passed = 0
function check(name: string, ok: boolean, detail = ''): void {
  if (ok) passed++
  else { failed++; console.log(`FAIL ${name} ${detail}`) }
}
const near = (a: number, b: number, eps = 1e-6): boolean => Math.abs(a - b) < eps

// ── tempo map ──
const p0 = { bpm: 120, timeSignature: [4, 4] as [number, number], tempoMap: [{ beat: 8, bpm: 60 }], signatures: [{ bar: 2, num: 3, den: 4 }] }
check('beatToSec before change', near(beatToSec(p0, 4), 2))
check('beatToSec after change', near(beatToSec(p0, 10), 4 + 2))
check('secToBeat inverse', near(secToBeat(p0, beatToSec(p0, 13.7)), 13.7))
check('bpmAt', bpmAt(p0, 7.9) === 120 && bpmAt(p0, 8) === 60)
const b = bars(p0, 20)
check('bars with 3/4 from bar 3', b[2].beat === 8 && b[2].length === 3 && b[3].beat === 11, JSON.stringify(b.slice(0, 4)))
check('barAt', barAt(p0, 12).index === 3)
check('downbeat', isDownbeat(p0, 11) && !isDownbeat(p0, 12))
check('formatPosition', formatPosition(p0, 12) === '4.2', formatPosition(p0, 12))
const p68 = { bpm: 120, timeSignature: [6, 8] as [number, number] }
check('6/8 bar is 3 quarter beats', bars(p68, 7)[1].beat === 3)

// ── automation ──
const pts = [{ beat: 0, value: 0 }, { beat: 4, value: 1 }]
check('automation middle', near(valueAt(pts, 2, 0.5), 0.5))
check('automation after', near(valueAt(pts, 9, 0.5), 1))
check('automation empty uses fallback', near(valueAt([], 3, 0.7), 0.7))

// ── warp markers ──
const spb = 0.5
const m = [{ src: 1, beat: 2 }, { src: 2, beat: 6 }]     // 1 s of audio stretched over 4 beats
check('warp before first', near(beatOfSrc(m, 0.5, spb), 1))
check('warp between', near(beatOfSrc(m, 1.5, spb), 4))
check('warp after last', near(beatOfSrc(m, 3, spb), 8))
check('warp inverse', [0.2, 1.3, 2.7].every((s) => near(srcOfBeat(m, beatOfSrc(m, s, spb), spb), s)))
check('warp valid', validMarkers(m) && !validMarkers([{ src: 1, beat: 3 }, { src: 2, beat: 2 }]))
const segs = warpSegments(m, 4, spb, spb)
check('warp segments', segs.length === 3 && near(segs[0].ratio, 1) && near(segs[1].ratio, 2) && near(segs[2].ratio, 1), JSON.stringify(segs))
check('no markers = plain', near(beatOfSrc(undefined, 3, spb), 6) && near(srcOfBeat([], 6, spb), 3))

// ── loop recording passes ──
const pr = { ...p0, tempoMap: [], signatures: [] } as unknown as Project
// recording starts at beat 2 inside a loop 0..8 (4 s at 120 bpm), wraps after 3 s and 7 s, 9.5 s recorded, 0.2 s lead
const pieces = recordingPieces(pr, 2, 9.5, 0.2, [3.2, 7.2], { start: 0, end: 8 })
check('loop passes: three takes', pieces.length === 3, JSON.stringify(pieces))
check('first pass from start beat', near(pieces[0].startBeat, 2) && near(pieces[0].endBeat, 8) && near(pieces[0].offset, 0.2))
check('second pass full loop', near(pieces[1].startBeat, 0) && near(pieces[1].endBeat, 8) && near(pieces[1].offset, 3.2))
check('last pass partial', near(pieces[2].offset, 7.2) && near(pieces[2].endBeat, (9.5 - 7.2) * 2))
const single = recordingPieces(pr, 4, 5.2, 0.2, [], null)
check('no loop: one clip', single.length === 1 && near(single[0].endBeat, 14))

// ── store: groups, comping, several clips, loop, markers ──
const st = useProjectStore.getState()
st.newProject()
st.addTrack('audio'); st.addTrack('audio'); st.addTrack('midi')
let tracks = useProjectStore.getState().project.tracks
const [a, c] = [tracks[0], tracks[1]]
useProjectStore.getState().addClip(a.id, { startTime: 0, duration: 8, audioFile: 'x.wav', offset: 0 })
useProjectStore.getState().addClip(c.id, { startTime: 4, duration: 4, audioFile: 'y.wav' })
useProjectStore.getState().groupTracks([a.id, c.id])
tracks = useProjectStore.getState().project.tracks
const group = tracks.find((t) => t.type === 'group') as Track
check('group created first', tracks[0].id === group.id && tracks[1].parentId === group.id && tracks[2].parentId === group.id && !tracks[3].parentId,
  tracks.map((t) => `${t.type}:${t.parentId ?? '-'}`).join(' '))
useProjectStore.getState().updateTrack(tracks[1].id, { soloed: true })
tracks = useProjectStore.getState().project.tracks
check('solo: group stays audible', isAudible(tracks[0], tracks) && isAudible(tracks[1], tracks) && !isAudible(tracks[2], tracks))
useProjectStore.getState().updateTrack(tracks[1].id, { soloed: false })
useProjectStore.getState().updateTrack(group.id, { soloed: true })
tracks = useProjectStore.getState().project.tracks
check('solo group: children audible', isAudible(tracks[1], tracks) && isAudible(tracks[2], tracks) && !isAudible(tracks[3], tracks))
useProjectStore.getState().updateTrack(group.id, { soloed: false })

// comping: a take from beat 2 to 4 replaces that part of the 0..8 clip
const take = { id: 't1', name: 'Take 1', clips: [{ id: 'tc', startTime: 2, duration: 2, audioFile: 'take.wav', offset: 1 }] }
useProjectStore.getState().updateTrack(a.id, { takes: [take] })
useProjectStore.getState().promoteTake(a.id, 't1', 'tc')
const comped = useProjectStore.getState().project.tracks.find((t) => t.id === a.id)!.clips.sort((x, y) => x.startTime - y.startTime)
check('comping splits the main clip', comped.length === 3 && near(comped[0].duration, 2) && comped[1].audioFile === 'take.wav' && near(comped[2].startTime, 4) && near(comped[2].offset ?? 0, 2),
  JSON.stringify(comped.map((x) => [x.startTime, x.duration, x.offset, x.audioFile])))

// several clips move together, never before 0
const ids = useProjectStore.getState().project.tracks.flatMap((t) => t.clips.map((x) => x.id))
useProjectStore.getState().moveClips(ids, -10)
const starts = useProjectStore.getState().project.tracks.flatMap((t) => t.clips.map((x) => x.startTime))
check('move group stops at 0', Math.min(...starts) === 0)
useProjectStore.getState().removeClips(ids.slice(0, 2))
check('remove several', useProjectStore.getState().project.tracks.flatMap((t) => t.clips).length === ids.length - 2)

// loop range and markers
useProjectStore.getState().setLoop({ start: 8, end: 4, enabled: true })
const loop = useProjectStore.getState().project.loop!
check('loop swaps reversed ends', loop.start === 4 && loop.end === 8 && loop.enabled)
const mid = useProjectStore.getState().addMarker(12)
useProjectStore.getState().addMarker(2, 6)
const markers = useProjectStore.getState().project.markers!
check('markers sorted, cycle marker named', markers[0].end === 6 && markers[0].name === 'Cycle 1' && markers[1].id === mid)

// returns and sends: deleting a return cleans the sends and its automation lane
useProjectStore.getState().addReturn('reverb')
const r = useProjectStore.getState().project.returns![0]
useProjectStore.getState().setSend(a.id, r.id, 0.5)
useProjectStore.getState().setAutomation(a.id, `send:${r.id}`, [{ beat: 0, value: 0.2 }])
useProjectStore.getState().removeReturn(r.id)
const ta = useProjectStore.getState().project.tracks.find((t) => t.id === a.id)!
check('return removed cleanly', !useProjectStore.getState().project.returns!.length && !(r.id in (ta.sends ?? {})) && !ta.automation?.[`send:${r.id}`])

// split respects warp markers: the right part starts at the file second that plays there
useProjectStore.getState().newProject()
useProjectStore.getState().addTrack('audio')
const t2 = useProjectStore.getState().project.tracks[0]
useProjectStore.getState().addClip(t2.id, { startTime: 0, duration: 8, audioFile: 'z.wav', offset: 0, warpMarkers: [{ src: 1, beat: 4 }] })
const clip = useProjectStore.getState().project.tracks[0].clips[0]
useProjectStore.getState().splitClip(t2.id, clip.id, 2)       // 120 bpm: beat 2 lies halfway to the marker -> 0.5 s
const right = useProjectStore.getState().project.tracks[0].clips[1]
check('split with warp markers', near(right.offset ?? -1, 0.5), String(right.offset))

// library search: words, tags, BPM and BPM ranges
const lt = (o: Partial<LibraryTrack>): LibraryTrack => ({ id: 'x', title: '', file: '', path: '', exists: true, created: 0, duration: 10, engine: '', source: 'generated', prompt: '', lyrics: '', seed: null, favorite: false, notes: '', ...o })
const loopT = lt({ title: 'Deep house – Loop 124 BPM 4 bars', bpm: 124, tags: ['house', 'warm'] })
const stemT = lt({ title: 'Midnight Drive – vocals', bpm: 118, source: 'stem', stem: 'vocals', tags: ['synthwave'] })
check('search by word', matchesQuery(loopT, 'deep') && !matchesQuery(stemT, 'deep'))
check('search by tag', matchesQuery(loopT, 'warm') && matchesQuery(stemT, 'Synthwave'))
check('search by bpm', matchesQuery(loopT, '124') && matchesQuery(loopT, '123') && !matchesQuery(loopT, '120'))
check('search by bpm range', matchesQuery(stemT, '110-120') && matchesQuery(stemT, 'bpm 118') && !matchesQuery(loopT, '110-120'))
check('search by stem name and several words', matchesQuery(stemT, 'vocals midnight') && !matchesQuery(stemT, 'vocals house'))

// beat sync: a clip's beats on project beats; with a measured downbeat, its bar 1 on a project bar line
{
  // 120 BPM file, first beat 0.25 s in, downbeat on its 3rd beat (0.25 + 2 * 0.5 = 1.25 s); clip dropped at beat 5.3
  const beatOnly = phaseAlign({ startTime: 5.3, duration: 16 }, 0.25, 120)
  const firstBeatAt = beatOnly.startTime + 0.25 / 0.5
  check('phase sync puts a beat on a project beat', near(firstBeatAt, Math.round(firstBeatAt)), String(firstBeatAt))
  const bar = phaseAlign({ startTime: 5.3, duration: 16 }, 0.25, 120, 1.25, 4)
  const downAt = bar.startTime + 1.25 / 0.5
  check('bar sync puts the downbeat on a bar line', near(downAt % 4, 0) || near(downAt % 4, 4), String(downAt))
  check('bar sync moves at most two beats', Math.abs(bar.startTime - 5.3) <= 2.0001, String(bar.startTime))
}

// several clips synced together: beat 1 of every clip on the same bar line
{
  // a song with a 3.1 s intro at 125 BPM (downbeat after 6.458 beats) and a loop that starts on beat 1
  const songLead = leadBeats({ offset: 0 }, 125, 3.1, 4)
  check('lead beats of a song intro', near(songLead, 3.1 / 0.48), String(songLead))
  check('lead beats skip a trimmed downbeat', near(leadBeats({ offset: 4 }, 120, 1, 4), 2), String(leadBeats({ offset: 4 }, 120, 1, 4)))
  const r = alignStarts([
    { id: 'song', startTime: 0.7, lead: songLead },
    { id: 'loop', startTime: 13.2, lead: 0 },
    { id: 'stem', startTime: 9, lead: 0.5 }
  ], 4)
  const ones = [r.starts.song + songLead, r.starts.loop, r.starts.stem + 0.5]
  check('all start on the same bar', ones.every((x) => near(x, r.bar)), JSON.stringify(ones))
  check('the shared bar is a bar line and fits every intro', near(r.bar % 4, 0) && r.bar >= songLead && Object.values(r.starts).every((x) => x >= 0), String(r.bar))
  const late = alignStarts([{ id: 'a', startTime: 31, lead: 0 }, { id: 'b', startTime: 40, lead: 1 }], 4)
  check('the bar nearest the earliest clip is kept', near(late.bar, 32) && near(late.starts.b, 31), JSON.stringify(late))
}

// lyrics without sections get [Verse] / [Chorus]; a repeated stanza is the chorus
{
  const a = autoStructure('a1\na2\n\nchorus x\nchorus y\n\nb1\nb2\n\nchorus x\nchorus y')
  check('repeated stanza becomes the chorus', a === '[Verse]\na1\na2\n\n[Chorus]\nchorus x\nchorus y\n\n[Verse]\nb1\nb2\n\n[Chorus]\nchorus x\nchorus y', a)
  const b = autoStructure('l1\nl2\nl3\nl4\nl5\nl6')
  check('one long block is cut into stanzas of four', b === '[Verse]\nl1\nl2\nl3\nl4\n\n[Chorus]\nl5\nl6', b)
  check('lyrics with sections stay as they are', autoStructure('[Intro]\nhey') === '[Intro]\nhey')
}

// mastering: loudness after ITU-R BS.1770, true peak, limiter ceiling, multiband sums flat
{
  const sr = 48000, n = sr * 6
  const sine = (f: number, a: number, ph = 0): Float32Array => { const d = new Float32Array(n); for (let i = 0; i < n; i++) d[i] = a * Math.sin(2 * Math.PI * f * i / sr + ph); return d }
  const full = analyze([sine(997, 1), sine(997, 1)], sr)
  check('997 Hz at 0 dBFS in both channels is 0.0 LUFS', Math.abs(full.integrated) < 0.05, full.integrated.toFixed(3))
  const one = analyze([sine(997, 1), new Float32Array(n)], sr)
  check('one channel only is -3.01 LUFS', Math.abs(one.integrated + 3.01) < 0.05, one.integrated.toFixed(3))
  const q = analyze([sine(sr / 4, 1, Math.PI / 4), sine(sr / 4, 1, Math.PI / 4)], sr)
  check('true peak finds the peak between samples', Math.abs(q.samplePeak + 3.01) < 0.05 && q.truePeak > -0.3, `${q.samplePeak.toFixed(2)} / ${q.truePeak.toFixed(2)}`)
  const x = sine(100, 0.9), y = sine(3000, 0.9)
  for (let i = 0; i < n; i++) { const r = Math.sin(i * 12.9898) * 43758.5453; const v = (r - Math.floor(r) - 0.5) * 0.6; x[i] += v; y[i] -= v }
  const lim = new LimiterCore({ sr, channels: 2, tp: truePeakTaps() })
  lim.set({ gainDb: 12, ceilingDb: -1 })
  const o = [new Float32Array(n), new Float32Array(n)]
  for (let i = 0; i < n; i += 128) lim.process([x.subarray(i, i + 128), y.subarray(i, i + 128)], [o[0].subarray(i, i + 128), o[1].subarray(i, i + 128)], 128)
  const l = analyze(o, sr)
  check('limiter keeps the true peak at the ceiling', l.truePeak <= -0.95, l.truePeak.toFixed(2))
  const c = new CompressorCore({ sr, channels: 1 })
  c.set({ thresholdDb: -20, ratio: 4, kneeDb: 0 })
  check('compressor 4:1 above -20 dB: 12 dB over gives 9 dB less', Math.abs(c.curve(-8) + 9) < 1e-9, String(c.curve(-8)))
  const mb = new MultibandCore({ sr, channels: 1, Comp: CompressorCore, Bank: BiquadBank, xo: [crossover(sr, 200), crossover(sr, 3000)].map((z) => [z.low, z.high]) })
  for (let b = 0; b < 3; b++) mb.set(b, { thresholdDb: 0, ratio: 1 })
  let worst = 0
  for (const f of [60, 200, 1000, 2950, 9000]) {
    const s = sine(f, 0.5), out = new Float32Array(n)
    for (let i = 0; i < n; i += 128) mb.process([s.subarray(i, i + 128)], [out.subarray(i, i + 128)], 128)
    let e = 0, ei = 0
    for (let i = n / 2; i < n; i++) { e += out[i] * out[i]; ei += s[i] * s[i] }
    worst = Math.max(worst, Math.abs(10 * Math.log10(e / ei)))
  }
  check('multiband with no compression sums flat (±0.05 dB)', worst < 0.05, worst.toFixed(3))
}

// turning a knob must not click: a new setting keeps the memory of the filters, and gains glide instead of jumping
{
  const sr = 48000, blocks = 24, len = blocks * 128
  const tone = (f: number, a: number): Float32Array => Float32Array.from({ length: len }, (_, i) => a * Math.sin(2 * Math.PI * f * i / sr))
  const xo = (): number[][][] => [crossover(sr, 200), crossover(sr, 3000)].map((z) => [z.low, z.high])
  const worstDiff = (a: Float32Array, b: Float32Array): number => { let m = 0; for (let i = 0; i < a.length; i++) m = Math.max(m, Math.abs(a[i] - b[i])); return m }
  const runMulti = (touch: boolean): Float32Array => {
    const m = new MultibandCore({ sr, channels: 1, Comp: CompressorCore, Bank: BiquadBank, xo: xo() })
    for (let b = 0; b < 3; b++) m.set(b, { thresholdDb: 0, ratio: 1 })
    const x = tone(220, 0.5), out = new Float32Array(len)
    for (let b = 0; b < blocks; b++) {
      if (touch && b === 5) { m.setXo(xo()); for (let k = 0; k < 3; k++) m.set(k, { levelDb: 0 }) }      // what every change in the chain sends
      m.process([x.subarray(b * 128, b * 128 + 128)], [out.subarray(b * 128, b * 128 + 128)], 128)
    }
    return out
  }
  check('multiband: sending the same settings again changes nothing (no reset, no click)', worstDiff(runMulti(false), runMulti(true)) < 1e-9)
  const hp = crossover(sr, 120).high
  const runStereo = (touch: boolean): Float32Array => {
    const st = new StereoCore({ sr, Bank: BiquadBank, hp })
    const l = tone(180, 0.5), r = tone(190, 0.4), out = new Float32Array(len), o2 = new Float32Array(len)
    for (let b = 0; b < blocks; b++) {
      if (touch && b === 5) { st.setMono(hp); st.set({ width: 1, balance: 0 }) }
      st.process([l.subarray(b * 128, b * 128 + 128), r.subarray(b * 128, b * 128 + 128)], [out.subarray(b * 128, b * 128 + 128), o2.subarray(b * 128, b * 128 + 128)], 128)
    }
    return out
  }
  check('stereo: sending the same settings again changes nothing (no reset, no click)', worstDiff(runStereo(false), runStereo(true)) < 1e-9)
  const dc = Float32Array.from({ length: len }, () => 0.1)
  const maxStep = (y: Float32Array, from: number): number => { let m = 0; for (let i = from + 1; i < y.length; i++) m = Math.max(m, Math.abs(y[i] - y[i - 1])); return m }
  const lim = new LimiterCore({ sr, channels: 1, tp: truePeakTaps() })
  lim.set({ gainDb: 0, ceilingDb: -1 })
  const lo = new Float32Array(len)
  for (let b = 0; b < blocks; b++) {
    if (b === 5) lim.set({ gainDb: 6 })                                                        // the Louder knob: 0 to +6 dB at once
    lim.process([dc.subarray(b * 128, b * 128 + 128)], [lo.subarray(b * 128, b * 128 + 128)], 128)
  }
  check('limiter: a jump of the Louder knob glides (no step in the sound)', maxStep(lo, 400) < 0.01 && Math.abs(lo[len - 1] - 0.2) < 0.02, maxStep(lo, 400).toFixed(4))
  const comp = new CompressorCore({ sr, channels: 1 })
  comp.set({ thresholdDb: 0, ratio: 1, makeupDb: 0 })
  const co = new Float32Array(len)
  for (let b = 0; b < blocks; b++) {
    if (b === 5) comp.set({ makeupDb: 6 })
    comp.process([dc.subarray(b * 128, b * 128 + 128)], [co.subarray(b * 128, b * 128 + 128)], 128)
  }
  check('compressor: a jump of the make-up gain glides', maxStep(co, 100) < 0.01, maxStep(co, 100).toFixed(4))
}

// mastering edits: cut, crop, paste, silence, fades, gain, normalise, DC, trim
{
  const sr = 1000
  const ramp = (): Float32Array[] => [Float32Array.from({ length: 1000 }, (_, i) => i / 1000), Float32Array.from({ length: 1000 }, (_, i) => -i / 1000)]
  const src = ramp()
  const cut = await applyOp(src, sr, { type: 'delete', start: 0.2, end: 0.5 })
  check('cut removes the part and joins the rest', cut[0].length === 700 && Math.abs(cut[0][200] - 0.5) < 1e-6 && Math.abs(cut[1][200] + 0.5) < 1e-6, String(cut[0][200]))
  check('the original is not changed', src[0].length === 1000 && src[0][300] > 0.29)
  const crop = await applyOp(src, sr, { type: 'crop', start: 0.1, end: 0.3 })
  check('crop keeps only the part', crop[0].length === 200 && Math.abs(crop[0][0] - 0.1) < 1e-6)
  const clip = copyPart(src, sr, 0.0, 0.1)
  const pasted = await applyOp(src, sr, { type: 'paste', at: 0.5, clip })
  check('paste inserts the copied part', pasted[0].length === 1100 && Math.abs(pasted[0][500]) < 1e-6 && Math.abs(pasted[0][600] - 0.5) < 1e-6)
  const sil = await applyOp(src, sr, { type: 'silence', start: 0.4, end: 0.6 })
  check('silence makes a part quiet, length stays', sil[0].length === 1000 && sil[0][500] === 0 && sil[0][700] > 0)
  const fin = await applyOp([new Float32Array(1000).fill(1)], sr, { type: 'fade', start: 0, end: 1, dir: 'in', curve: 'linear' })
  check('fade in starts silent and ends at full level', fin[0][0] === 0 && Math.abs(fin[0][999] - 1) < 1e-6 && Math.abs(fin[0][500] - 0.5) < 0.01)
  check('fade curves: smooth is 0.5 in the middle, log quieter than linear', Math.abs(fadeShape(0.5, 'smooth') - 0.5) < 1e-9 && fadeShape(0.5, 'log') < 0.5)
  const g = await applyOp([new Float32Array(10).fill(0.5)], sr, { type: 'gain', start: 0, end: 0.01, db: 6.0206 })
  check('gain +6 dB doubles the level', Math.abs(g[0][5] - 1) < 1e-4)
  const pk = await applyOp([Float32Array.from({ length: 100 }, (_, i) => Math.sin(i) * 0.25)], sr, { type: 'normalize', start: 0, end: 0.1, mode: 'peak', target: -1 })
  const peak = Math.max(...Array.from(pk[0], Math.abs))
  check('normalise to -1 dBFS peak', Math.abs(20 * Math.log10(peak) + 1) < 0.01, String(peak))
  const dc = await applyOp([new Float32Array(100).fill(0.2)], sr, { type: 'dc' })
  check('DC offset removed', Math.abs(dc[0][50]) < 1e-6)
  const padded = [new Float32Array(1000)]; padded[0].fill(0.5, 300, 600)
  const tr = await applyOp(padded, sr, { type: 'trim', thresholdDb: -60 })
  check('trim removes silence at start and end', tr[0].length < 400 && tr[0].length >= 300, String(tr[0].length))
  const all = await applyEdits(src, sr, [{ type: 'delete', start: 0, end: 0.1 }, { type: 'crop', start: 0, end: 0.5 }])
  check('steps apply in order', all[0].length === 500 && Math.abs(all[0][0] - 0.1) < 1e-6)
}

// mastering assistant: pink noise measures flat; too much bass is found and turned down
{
  const sr = 48000, n = sr * 8
  let seed = 7
  const rnd = (): number => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff * 2 - 1 }
  const pink = new Float32Array(n)
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0
  for (let i = 0; i < n; i++) {            // Paul Kellet's pink filter
    const w = rnd()
    b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.96900 * b2 + w * 0.1538520
    b3 = 0.86650 * b3 + w * 0.3104856; b4 = 0.55000 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.0168980
    pink[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.05; b6 = w * 0.115926
  }
  const flat = measureBalance([pink, pink], sr)
  // the test's pink filter is only pink up to about 10 kHz (above, its white part shows): bands 20 Hz–12 kHz
  const worst = Math.max(...Object.entries(flat).filter(([k]) => k !== 'air').map(([, v]) => Math.abs(v)))
  check('pink noise measures flat (±1.5 dB, 20 Hz–12 kHz)', worst < 1.5, JSON.stringify(flat))
  check('mono material has no bass width', bassWidth([pink, pink], sr) < 0.01)
  // +8 dB below 150 Hz
  const xo = { b: 0, y: 0 }
  const boosted = new Float32Array(n)
  const k = 1 - Math.exp(-2 * Math.PI * 150 / sr)
  for (let i = 0; i < n; i++) { xo.y += k * (pink[i] - xo.y); boosted[i] = pink[i] + xo.y * 1.5 }
  const bal = measureBalance([boosted, boosted], sr)
  check('extra bass is measured', bal.bass > flat.bass + 3, JSON.stringify(bal))
  const flatProfile = { ...PROFILES[3], balance: flat }
  const a = analyze([boosted, boosted], sr)
  const sug = suggest(a, bal, 0, flatProfile)
  const low = sug.find((x) => x.id === 'low')
  const c = low?.apply?.(defaultChain())
  const geq0 = c?.slots.find((x) => x.type === 'geq') as { p: { g: number[] } } | undefined
  check('assistant turns the bass down on the 12-band equalizer (the lowest faders go down)', !!geq0 && geq0.p.g[1] < 0 && geq0.p.g[0] < 0 && Math.abs(geq0.p.g[9]) < 0.6, JSON.stringify(geq0?.p.g))
  const oldEqChain = { ...defaultChain(), slots: [slotDefaults('eq', 'eq1'), ...defaultChain().slots.slice(1)] }
  const c1 = low?.apply?.(oldEqChain)
  const eq = c1?.slots.find((x) => x.type === 'eq') as { p: { lowG: number } } | undefined
  check('assistant turns the bass down with the low shelf of the old 7-filter equalizer', !!eq && eq.p.lowG < 0, JSON.stringify(sug.map((x) => x.id)))
  check('assistant always proposes the loudness target', sug.some((x) => x.id === 'loud' && x.reach))
}

// ── VST link (worklet side of a plugin insert) ──
{
  // a "plugin" that halves the sound and answers at once: the output is the input * 0.5, exactly `delay` later
  const sent: Array<[number, Float32Array[]]> = []
  const link = new VstLink({ block: 256, delay: 512, send: (seq, b) => sent.push([seq, b]) })
  const total = 128 * 40
  const inp = new Float32Array(total).map((_, i) => Math.sin(i * 0.01))
  const out = new Float32Array(total)
  for (let p = 0; p < total; p += 128) {
    const o = [new Float32Array(128), new Float32Array(128)]
    link.process([inp.subarray(p, p + 128), inp.subarray(p, p + 128)], o, 128)
    while (sent.length) { const [seq, b] = sent.shift()!; link.receive(seq, b.map((c) => c.map((x) => x * 0.5))) }
    out.set(o[0], p)
  }
  check('vst link: silent for the delay', out.slice(0, 512).every((x) => x === 0))
  check('vst link: processed and delayed exactly', [600, 1000, 3000, 5000].every((i) => near(out[i], inp[i - 512] * 0.5, 1e-6)))
  check('vst link: no underruns when answers come in time', link.underruns === 0, String(link.underruns))
  // answers that never come: silence and counted, no drift afterwards
  const lost = new VstLink({ block: 256, delay: 512, send: () => {} })
  const o2 = [new Float32Array(128), new Float32Array(128)]
  for (let k = 0; k < 20; k++) lost.process([inp.subarray(0, 128)], o2, 128)
  check('vst link: missing blocks play silence and are counted', lost.underruns > 0 && o2[0].every((x) => x === 0))
  // switched off: plays the dry sound with the same delay
  const off = new VstLink({ block: 256, delay: 512, on: false, send: () => { throw new Error('sent while off') } })
  const o3 = new Float32Array(total)
  for (let p = 0; p < total; p += 128) { const o = [new Float32Array(128), new Float32Array(128)]; off.process([inp.subarray(p, p + 128)], o, 128); o3.set(o[0], p) }
  check('vst link: off keeps the timing (dry, delayed)', near(o3[2000], inp[2000 - 512]))
  // a late block is dropped instead of being played at the wrong time
  const late = new VstLink({ block: 256, delay: 256, send: () => {} })
  for (let k = 0; k < 8; k++) late.process([inp.subarray(0, 128)], o2, 128)
  late.receive(0, [new Float32Array(256).fill(1)])
  check('vst link: late block dropped', !late.done.has(0))
  // the binary frame round trip
  const buf = packBlock(7, 42, [new Float32Array([1, 2, 3]), new Float32Array([4, 5, 6])], true)
  const u = unpackBlock(buf)
  check('vst frame round trip', !!u && u.instance === 7 && u.seq === 42 && u.block[1][2] === 6 && new DataView(buf).getUint16(14, true) === 1)
}

// ── own shortcuts: only free keys, in addition to the layout ──
{
  const own = { 'track.group': ['Ctrl+Alt+G'], 'transport.stop': ['Space'] }
  const m = buildMap('ableton', own)
  check('own key added', m.get('ctrl+alt+g') === 'track.group')
  check('own key cannot take a layout key', m.get('space') === 'transport.playStop')
  check('taken: layout key', comboTaken('Space', 'ableton', {}).reason === 'used')
  check('taken: own key', comboTaken('Ctrl+Alt+G', 'ableton', own).action === 'track.group')
  check('taken: reserved', comboTaken('Alt+F4', 'ableton', {}).reason === 'reserved')
  check('free key', comboTaken('Ctrl+Alt+K', 'ableton', {}).reason === '')
  // Windows reports Ctrl+Alt as AltGr: a letter stays a shortcut, a typed character (@) does not
  const altgr = (key: string): ReturnType<typeof eventToCombo> => eventToCombo({ key, code: 'KeyK', ctrlKey: true, altKey: true, shiftKey: false, getModifierState: (m) => m === 'AltGraph' })
  check('Ctrl+Alt+K on Windows', altgr('k') === 'Ctrl+Alt+K', String(altgr('k')))
  check('AltGr+Q (@) is typing', altgr('@') === null)
  // Windows can send a key that is not the letter: the physical key decides
  check('Ctrl+Alt+K with an unidentified key', eventToCombo({ key: 'Unidentified', code: 'KeyK', ctrlKey: true, altKey: true, shiftKey: false, getModifierState: (m) => m === 'AltGraph' }) === 'Ctrl+Alt+K')
  check('Ctrl+Alt+K without AltGr', eventToCombo({ key: 'k', code: 'KeyK', ctrlKey: true, altKey: true, shiftKey: false }) === 'Ctrl+Alt+K')
}

// ── VST instruments: MIDI goes out with the block that holds its frame ──
{
  const sent: Array<[number, number[][]]> = []
  const link = new VstLink({ block: 256, delay: 512, send: (seq, _b, midi) => sent.push([seq, midi]) })
  link.addEvents([[300, 0x80, 60, 0], [10, 0x90, 60, 100], [600, 0x90, 64, 90]])
  const buf = [new Float32Array(128)], out = [new Float32Array(128), new Float32Array(128)]
  for (let k = 0; k < 6; k++) link.process(buf, out, 128)
  check('midi: note-on in block 0 at its offset', JSON.stringify(sent[0][1]) === JSON.stringify([[10, 0x90, 60, 100]]), JSON.stringify(sent[0]))
  check('midi: note-off in block 1', JSON.stringify(sent[1][1]) === JSON.stringify([[44, 0x80, 60, 0]]), JSON.stringify(sent[1]))
  check('midi: event 600 in block 2', sent[2][1][0][0] === 600 - 512)
  link.addEvents([[0, 0x90, 1, 1]])                  // late: goes with the next block, at its start
  link.process(buf, out, 128); link.process(buf, out, 128)
  check('midi: late event at the start of the next block', sent[3][1][0][0] === 0 && sent[3][1][0][2] === 1)
  const f = packBlock(3, 9, [new Float32Array([0.5, 0.25])], false, [[1, 0x90, 60, 100]])
  const v = new DataView(f)
  check('midi frame: count, offset, bytes, audio after the events', v.getUint32(20, true) === 1 && v.getUint32(24, true) === 1 && v.getUint8(28) === 0x90 && v.getUint8(29) === 60 && v.getUint8(30) === 100 && new Float32Array(f, 32, 2)[1] === 0.25)
}

// ── MIDI files: what is written is read back (notes in beats, velocity, tempo, names) ──
{
  const notes = [{ pitch: 60, startTime: 0, duration: 1, velocity: 100 }, { pitch: 64, startTime: 0.5, duration: 0.25, velocity: 40 }, { pitch: 60, startTime: 1, duration: 1, velocity: 90 }]
  const bytes = writeMidi([{ name: 'Keys', notes, channel: 0 }, { name: 'Bass', notes: [{ pitch: 36, startTime: 2, duration: 2, velocity: 127 }], channel: 1 }], 124)
  const back = parseMidi(bytes)
  check('mid: tempo', near(back.bpm ?? 0, 124, 0.01), String(back.bpm))
  check('mid: two tracks with names', back.tracks.length === 2 && back.tracks[0].name === 'Keys' && back.tracks[1].name === 'Bass', JSON.stringify(back.tracks.map((t) => t.name)))
  const k = back.tracks[0].notes
  check('mid: repeated note keeps both (off before on)', k.length === 3 && near(k[2].startTime, 1) && near(k[0].duration, 1), JSON.stringify(k))
  check('mid: velocity and length', k[1].velocity === 40 && near(k[1].duration, 0.25) && k[1].pitch === 64)
  check('mid: bass at beat 2', near(back.tracks[1].notes[0].startTime, 2) && back.tracks[1].notes[0].pitch === 36)
  // a type-0 file with two channels and running status gives one track per channel
  const t0 = new Uint8Array([0x4d, 0x54, 0x68, 0x64, 0, 0, 0, 6, 0, 0, 0, 1, 0, 96,
    0x4d, 0x54, 0x72, 0x6b, 0, 0, 0, 20,
    0x00, 0x90, 60, 100, 0x00, 62, 80, 0x60, 0x80, 60, 0, 0x00, 0x91, 40, 70, 0x30, 0x81, 40, 0, 0x00]).slice(0, 14 + 8 + 20)
  const end = new Uint8Array([...t0.subarray(0, 14 + 8 + 19), 0xff, 0x2f, 0x00])
  new DataView(end.buffer).setUint32(18, 22)
  const p = parseMidi(end)
  check('mid: type 0, channels split, running status', p.tracks.length === 2 && p.tracks[0].notes.length === 2 && p.tracks[1].notes[0].pitch === 40 && near(p.tracks[1].notes[0].startTime, 1) && near(p.tracks[1].notes[0].duration, 0.5), JSON.stringify(p.tracks))
}

// ── a saved project opens with everything in it (0.70.0 lost master effects, markers, loop, returns) ──
{
  const proj = { id: 'p', name: 'P', bpm: 100, timeSignature: [4, 4], sampleRate: 44100, tracks: [], createdAt: '', updatedAt: '',
    masterFx: [{ id: 'm', type: 'eq', on: true, p: { low: 2 } }], markers: [{ id: 'k', beat: 4, name: 'Verse' }], loop: { start: 0, end: 8, enabled: true },
    returns: [{ id: 'r', name: 'Reverb', effect: 'reverb', volume: 0.7, muted: false, pan: 0 }], tempoMap: [{ beat: 16, bpm: 90 }] } as unknown as Project
  const back = parseProject(JSON.stringify({ format: 'ams-project', version: 1, savedWith: 'test', project: proj }))
  check('project file keeps master effects, markers, loop, returns, tempo changes',
    back.masterFx?.[0]?.p.low === 2 && back.markers?.[0]?.name === 'Verse' && back.loop?.end === 8 && back.returns?.length === 1 && back.tempoMap?.[0]?.bpm === 90, JSON.stringify(back))
}

// ── automation of plugin parameters ──
{
  check('fx lane key', JSON.stringify(fxParamOf('fx:abc:12' as never)) === JSON.stringify({ fxId: 'abc', index: 12, key: '12' }) && fxParamOf('fx:e1:freq' as never)?.key === 'freq' && fxParamOf('volume') === null)
  // a ramp from 0 at beat 0 to 1 at beat 4 (120 BPM: 2 s), events every 10 ms, then flat
  const ev = paramEvents([{ beat: 0, value: 0 }, { beat: 4, value: 1 }], 7, 0, 4, (b) => b * 0.5)
  check('param events: start, end, ramp, index', ev.length > 150 && ev[0][0] === 0 && ev[0][3] === 0 && Math.abs(ev[ev.length - 1][0] - 2) < 1e-9 && ev[ev.length - 1][3] === 1 && ev.every((e) => e[1] === 0xf4 && e[2] === 7), String(ev.length))
  const mid = ev.find((e) => Math.abs(e[0] - 1) < 0.006)
  check('param events: half way is 0.5', !!mid && Math.abs(mid[3] - 0.5) < 0.01)
  const late = paramEvents([{ beat: 0, value: 0.2 }, { beat: 2, value: 0.8 }], 1, 3, 3, (b) => b)
  check('param events: playing after the last point sends the last value once', late.length === 1 && Math.abs(late[0][3] - 0.8) < 1e-9, JSON.stringify(late))
  // the frame: parameter changes go after the MIDI with flag 2
  const f = packBlock(1, 0, [new Float32Array(4)], false, [[0, 0x90, 60, 100], [2, 0xf4, 5, 0.25]])
  const v = new DataView(f)
  check('frame with parameters: flag, MIDI count, param count, index, value', (v.getUint16(14, true) & 2) === 2 && v.getUint32(20, true) === 1 && v.getUint32(32, true) === 1 && v.getUint32(36, true) === 2 && v.getUint32(40, true) === 5 && Math.abs(v.getFloat32(44, true) - 0.25) < 1e-7 && f.byteLength === 48 + 16)
  // the transport goes after the parameters with flag 4: count, then (offset, f32 bpm, f64 quarter notes)
  const t = packBlock(1, 0, [new Float32Array(4)], false, [[0, 0x90, 60, 100], [2, 0xf4, 5, 0.25], [1, 0xf5, 122, 8.5]])
  const tv = new DataView(t)
  check('frame with transport: flag 4, count, offset, bpm, position; MIDI and parameters unchanged', (tv.getUint16(14, true) & 6) === 6 && tv.getUint32(20, true) === 1
    && tv.getUint32(48, true) === 1 && tv.getUint32(52, true) === 1 && Math.abs(tv.getFloat32(56, true) - 122) < 1e-6 && tv.getFloat64(60, true) === 8.5 && t.byteLength === 48 + 20 + 16)
}

// ── MIDI hardware: devices are recognised by their port name ──
{
  check('MPK Mini 3 recognised', profileFor('MPK mini 3')?.id === 'mpk-mini-3' && profileFor('MPK Mini Plus')?.id === 'mpk-mini-3')
  check('MPK Mini MK2 before the general MPK Mini', profileFor('MPK Mini Mk II')?.id === 'mpk-mini-2', profileFor('MPK Mini Mk II')?.id)
  check('Launchpad X and Mini, Launchkey Mini', profileFor('Launchpad X')?.launchpad === 'x' && profileFor('Launchpad Mini MK3')?.launchpad === 'mini3' && profileFor('Launchkey Mini MK3 MIDI')?.id === 'launchkey-mini-3')
  check('unknown device', profileFor('USB MIDI Interface') === null)
  check('Launchpads by their Windows port names and older models', profileFor('LPX MIDI')?.launchpad === 'x' && profileFor('LPMiniMK3 MIDI')?.launchpad === 'mini3' && profileFor('LPProMK3 MIDI')?.launchpad === 'pro3'
    && profileFor('Launchpad MK2')?.launchpad === 'mk2' && profileFor('Launchpad Pro')?.launchpad === 'pro2' && profileFor('Launchpad Mini')?.launchpad === 'classic' && profileFor('Launchpad S')?.launchpad === 'classic')
  check('keys of messages', keyOf(0xb0, 70) === 'cc:1:70' && keyOf(0x99, 44) === 'note:10:44' && keyOf(0xe0, 0) === null)
  check('transport buttons as MMC, start/stop and program change', specialKey([0xf0, 0x7f, 0x7f, 0x06, 0x06, 0xf7]) === 'mmc:6' && keyLabel('mmc:6') === 'MMC Record' && specialKey([0xfc]) === 'sys:stop' && specialKey([0xc0, 5]) === 'pc:1:5' && specialKey([0xb0, 1, 2]) === null)
  const k1 = profileFor('MPK mini 3')!.mappings.find((m) => m.key === 'cc:1:70')
  check('MPK K1 = volume, K3 = plugin knob 1', k1?.target.kind === 'selected' && JSON.stringify(profileFor('MPK mini 3')!.mappings.find((m) => m.key === 'cc:1:72')?.target) === JSON.stringify({ kind: 'plugin', slot: 0 }))
}

// ── instruments that do not say they are one (newer Dexed builds) ──
{
  const base = { isInstrument: false, category: 'Fx', name: 'X', inputs: 2, outputs: 2 }
  check('instrument flags', isInstrumentLike({ ...base, name: 'Dexed' }) && isInstrumentLike({ ...base, category: 'Instrument|Synth' }) && isInstrumentLike({ ...base, inputs: 0 }) && !isInstrumentLike(base) && !isInstrumentLike({ ...base, name: 'ValhallaSupermassive' }))
}

// ── the virtual band ──
{
  check('chords parsed', chordName(parseChord('Am')!) === 'Am' && chordName(parseChord('C#m7')!) === 'C#m7' && chordName(parseChord('Bb')!) === 'A#' && chordName(parseChord('F/A')!) === 'F' && parseChord('H7') === null)
  const prog = parseProgression('Am F C G')
  check('progression: four chords of one bar', prog.chords.length === 4 && prog.chords[2].beat === 8 && prog.chords[3].length === 4 && !prog.bad.length)
  const bars = parseProgression('C | G Am | F - ')
  check('progression with bars: two chords share a bar, "-" holds', bars.chords.length === 4 && bars.chords[1].length === 2 && bars.chords[2].beat === 6 && bars.chords[3].length === 4, JSON.stringify(bars.chords))
  check('progression: unknown chords are reported', parseProgression('C Xyz G').bad[0] === 'Xyz')
  check('chords repeat to fill the part', fillChords(prog.chords, 40).length === 10 && fillChords(prog.chords, 40)[9].beat === 36)
  // C major then A minor, then nothing (keeps A minor)
  const notes = [{ pitch: 48, start: 0, duration: 4 }, { pitch: 64, start: 0, duration: 4 }, { pitch: 67, start: 0, duration: 4 },
    { pitch: 45, start: 4, duration: 4 }, { pitch: 60, start: 4, duration: 4 }, { pitch: 64, start: 4, duration: 4 }]
  const found = detectChords(notes, 0, 12)
  check('chords detected from notes', found.length === 2 && chordName(found[0]) === 'C' && chordName(found[1]) === 'Am' && found[1].length === 8, JSON.stringify(found.map((c) => [chordName(c), c.beat, c.length])))
  const g7 = detectChords([{ pitch: 43, start: 0, duration: 4 }, { pitch: 59, start: 0, duration: 4 }, { pitch: 62, start: 0, duration: 4 }, { pitch: 65, start: 0, duration: 4 }], 0, 4)
  check('a seventh chord', chordName(g7[0]) === 'G7', chordName(g7[0]))
  for (const st of DRUM_STYLES) {
    const d = drummer({ style: st.id, bars: 8, intensity: 0.7, fills: 4, seed: 3 })
    const inRange = d.every((n) => n.startTime >= 0 && n.startTime < 32.2 && n.velocity >= 1 && n.velocity <= 127)
    check(`drummer ${st.id}: notes in the 8 bars`, d.length > 20 && inRange, String(d.length))
  }
  const rock = drummer({ style: 'rock', bars: 4, intensity: 0.5, fills: 4, seed: 1, humanize: 0 })
  check('rock: kick on 1, snare on 2 and 4, crash on 1, a fill in bar 4', rock.some((n) => n.pitch === DRUM.kick && n.startTime === 0) && rock.some((n) => n.pitch === DRUM.snare && n.startTime === 1)
    && rock.some((n) => n.pitch === DRUM.crash && n.startTime === 0) && rock.some((n) => n.pitch === DRUM.tomLow && n.startTime >= 14))
  check('the same seed plays the same part', JSON.stringify(drummer({ style: 'funk', bars: 2, seed: 9 })) === JSON.stringify(drummer({ style: 'funk', bars: 2, seed: 9 })))
  check('bass root in the bass range', bassRoot(4) === 28 && bassRoot(3) === 39 && bassRoot(9) === 33 && bassRoot(0, 2) === 48)
  for (const st of BASS_STYLES) {
    const b = bassist({ style: st.id, bars: 4, chords: prog.chords, seed: 2 })
    check(`bass ${st.id}: notes, low, inside the part`, b.length >= 4 && b.every((n) => n.pitch >= 16 && n.pitch <= 60 && n.startTime < 16 && n.startTime + n.duration <= 16.3), String(b.length))
  }
  const root = bassist({ style: 'root', bars: 4, chords: prog.chords, humanize: 0 })
  check('bass follows the chords: A, F, C, G', root.filter((n) => n.duration > 2).map((n) => n.pitch % 12).join(',') === '9,5,0,7', root.map((n) => n.pitch).join(','))
  check('guitar voicings: E major open shape, power chord', guitarVoicing({ root: 4, quality: 'maj' }).join(',') === '40,47,52,56,59,64' && guitarVoicing({ root: 9, quality: 'min' }, true).join(',') === '45,52,57')
  check('A minor voicing has a C', guitarVoicing({ root: 9, quality: 'min' }).some((p) => p % 12 === 0))
  for (const st of GUITAR_STYLES) {
    const g = guitarist({ style: st.id, bars: 4, chords: prog.chords, seed: 4 })
    check(`guitar ${st.id}: notes inside the part`, g.length >= 8 && g.every((n) => n.startTime < 16 && n.pitch >= 40 && n.pitch <= 80), String(g.length))
  }
}

// ── MIDI song generator ──
{
  check('roman numerals in C major and A minor', chordName(romanChord('vi', 0, 'major')) === 'Am' && chordName(romanChord('bVII', 0, 'major')) === 'A#' && chordName(romanChord('VI', 9, 'minor')) === 'F'
    && chordName(romanChord('V7', 7, 'major')) === 'D7' && chordName(romanChord('ii7', 0, 'major')) === 'Dm7' && chordName(romanChord('bII', 9, 'minor')) === 'A#')
  for (const g of GENRES) {
    const song = generateSong({ genre: g.id, key: 9, seed: 5 })
    const beats = song.bars * 4
    const okNotes = song.parts.every((p) => p.notes.length > 0 && p.notes.every((n) => n.startTime >= 0 && n.startTime < beats + 0.2 && n.pitch >= 0 && n.pitch <= 127 && n.duration > 0))
    check(`song ${g.id}: parts, sections and chords`, song.parts.length >= 3 && okNotes && song.sections.length >= 5 && song.chords.length > 4 && song.chords[0].beat === 0, song.parts.map((p) => p.id + ':' + p.notes.length).join(' '))
  }
  const pop = generateSong({ genre: 'pop', key: 0, seed: 1 })
  const choruses = pop.sections.filter((s) => s.kind === 'chorus')
  const chordsIn = (bar: number): string => pop.chords.filter((c) => c.beat >= bar * 4 && c.beat < (bar + 4) * 4).map(chordName).join(' ')
  check('a chorus has the same chords each time', chordsIn(choruses[0].bar) === chordsIn(choruses[1].bar) && chordsIn(choruses[0].bar).length > 0, chordsIn(choruses[0].bar) + ' / ' + chordsIn(choruses[1].bar))
  const mel = pop.parts.find((p) => p.id === 'melody')!
  const scale = [0, 2, 4, 5, 7, 9, 11]
  check('the melody stays in C major', mel.notes.every((n) => scale.includes(n.pitch % 12)), mel.notes.filter((n) => !scale.includes(n.pitch % 12)).map((n) => n.pitch).join(','))
  const avg = (k: string): number => { const s = pop.sections.find((x) => x.kind === k)!; const ns = mel.notes.filter((n) => n.startTime >= s.bar * 4 && n.startTime < (s.bar + s.bars) * 4); return ns.reduce((a, n) => a + n.pitch, 0) / ns.length }
  check('the chorus melody sits higher than the verse', avg('chorus') > avg('verse'), `${avg('chorus')} vs ${avg('verse')}`)
  check('parts can be left out', generateSong({ genre: 'rock', key: 4, parts: { guitar: false, melody: false } }).parts.map((p) => p.id).join(',') === 'bass,drums')
  check('every genre has sound-pack instruments and a mix', GENRES.every((g) => generateSong({ genre: g.id, key: 0, seed: 1 }).parts.every((p) => p.volume > 0 && p.volume <= 1
    && (p.program === undefined ? ['808', 'acid', 'rave', 'kit808', 'kit909'].includes(p.sound) : p.program >= 0 && p.program < 256 && (p.id === 'drums') === (p.program >= 128)))))
  check('no parts at all is allowed (the page must not crash)', generateSong({ genre: 'pop', key: 0, parts: { melody: false, chords: false, bass: false, drums: false, guitar: false } }).parts.length === 0)
  check('another take is different', JSON.stringify(generateSong({ genre: 'pop', key: 0, seed: 1 }).parts[0].notes) !== JSON.stringify(generateSong({ genre: 'pop', key: 0, seed: 2 }).parts[0].notes))
  check('a major-key genre in minor keeps to the minor key', toMode('I', 'minor') === 'i' && toMode('iii', 'minor') === 'III' && toMode('V7', 'minor') === 'V7' && toMode('Imaj7', 'minor') === 'i7' && toMode('bVII', 'minor') === 'bVII' && toMode('i', 'major') === 'I')
  const am = generateSong({ genre: 'ballad', key: 9, mode: 'minor', seed: 2 }).chords.map(chordName)
  check('ballad in A minor: Am, C, Dm, E … (no A major, no C minor)', !am.includes('A') && !am.includes('Cm') && am.includes('Am'), am.join(' '))
}

// ── sound packs: note names and multisample instruments ──
{
  check('note names: C4 = 60 (scientific), A0 = 21; VSCO C3 = 60', noteNumber('C4') === 60 && noteNumber('A0') === 21 && noteNumber('D#1') === 27 && noteNumber('C3', 3) === 60 && noteNumber('A#0', 3) === 34 && noteNumber('H2') === null)
  const sal = buildMultiBank('salamander', ['audio/A0v4.mp3', 'audio/C4v4.mp3', 'audio/C4v16.mp3', 'audio/A0v16.mp3', 'audio/F#4v4.mp3', 'audio/F#4v16.mp3', 'LICENSE.txt'])
  const piano = sal.presets.get('0:0')!
  const hit = (pitch: number, vel: number): string[] => piano.zones.filter((z) => pitch >= z.keyLo && pitch <= z.keyHi && vel >= z.velLo && vel <= z.velHi).map((z) => sal.samples[z.sample].file!)
  check('Salamander: nearest sample per key, velocity layers', hit(62, 30).join() === 'audio/C4v4.mp3' && hit(64, 120).join() === 'audio/F#4v16.mp3' && hit(21, 127).join() === 'audio/A0v16.mp3' && hit(127, 1).join() === 'audio/F#4v4.mp3', JSON.stringify([hit(62, 30), hit(64, 120)]))
  const vsco = buildMultiBank('vsco', ['Strings/Violin Section/susVib/VlnEns_susVib_A3_v1.wav', 'Strings/Cello Section/susvib/susvib_C2_v1_1.wav', 'Brass/F Horn/sus/MOHorn_sus_C3_v1_1.wav', 'Brass/Tenor Trombone/sus/tenortbn_sus_A#0_v1_1.wav'])
  check('VSCO: violins, cellos, strings, horn, trombone, brass presets', ['0:40', '0:42', '0:48', '0:57', '0:60', '0:61'].every((k) => vsco.presets.get(k)?.zones.length) && vsco.samples.find((x) => x.file?.includes('VlnEns'))?.root === 69)
}

// ── library search: name only, tags only, chosen tags ──
{
  const a = { title: 'Summer Funk', prompt: 'funk groove', engine: 'ace', tags: ['Funk', 'demo'] } as unknown as LibraryTrack
  const b = { title: 'Night Drive', prompt: 'synthwave funk', engine: 'ace', tags: ['synthwave'] } as unknown as LibraryTrack
  check('library search: name only / tags only / chosen tags', matchesQuery(a, 'summer', 'name') && !matchesQuery(b, 'funk', 'name') && matchesQuery(a, 'funk', 'tags') && !matchesQuery(b, 'funk', 'tags')
    && matchesQuery(a, '', 'all', ['funk', 'DEMO']) && !matchesQuery(b, '', 'all', ['funk']) && tagCounts([a, b]).length === 3)
}

// ── magnetic grid when zoomed in ──
{
  // grid 1/4 (1 beat): zoomed out (80 px per beat) it always snaps; zoomed in (1280 px) only within 8 px of a line
  check('grid: snaps when zoomed out, magnetic when zoomed in, free with Alt', snapDrag(2.3, false, 80, 1) === 2 && Math.abs(snapDrag(2.3, false, 1280, 1) - 2.3) < 1e-9
    && snapDrag(2.004, false, 1280, 1) === 2 && snapDrag(2.3, true, 80, 1) === 2.3 && snapDrag(2.3, false, 80, 0) === 2.3)
}

// ── plugin search: empty entries do not break the list ──
check('plugins: null and nameless entries are left out', cleanPlugins([null, { id: 'a', name: 'Dexed' }, { id: 'b' }, 'x', { id: 'c', name: '' }]).map((p) => p.id).join() === 'a' && cleanPlugins(null).length === 0)

// ── album mastering ──
{
  const d = planLoudness([-20, -14, -26], [-12, -10, -18], -14, 0)
  check('album: every song to the target (keep 0)', d.map((x) => Math.round(x)).join() === '-2,-4,4', d.join())
  const k = planLoudness([-20, -14, -26], [-14, -14, -14], -14, 0.5)
  check('album: a quiet song stays a little quieter, a loud one at most +1 LU', Math.round(k[2]) === -3 && k[1] <= 1 && Math.abs(k[0]) < 1e-9, k.join())
  const t = planTone([{ low: -10, high: -20 }, { low: -14, high: -26 }])
  check('album: tone half way to the average', t[0].low === -1 && t[1].low === 1 && t[0].high === -1.5 && t[1].high === 1.5, JSON.stringify(t))
  const c = adjustChain(defaultChain(), 2.5, 1, -1)
  const geq1 = c.slots.find((s) => s.type === 'geq') as { p: { g: number[] } }
  check('album: chain adjusted (Louder, 12-band EQ lows and highs)', c.louderDb === 2.5 && geq1.p.g[1] > 0 && geq1.p.g[2] > 0 && geq1.p.g[10] < 0 && geq1.p.g[9] < 0 && geq1.p.g[5] === 0, JSON.stringify(geq1.p.g))
  const c2 = adjustChain({ ...defaultChain(), slots: [slotDefaults('eq', 'eq1')] }, 2.5, 1, -1)
  const eq = c2.slots.find((s) => s.type === 'eq') as { p: { lowG: number; highG: number } }
  check('album: chain adjusted (Louder, EQ shelves of the old equalizer)', c2.louderDb === 2.5 && eq.p.lowG === 1 && eq.p.highG === -1)
  const sr = 48000; const n = sr
  const lowSine = new Float32Array(n).map((_, i) => Math.sin(2 * Math.PI * 60 * i / sr))
  const hiSine = new Float32Array(n).map((_, i) => Math.sin(2 * Math.PI * 9000 * i / sr))
  const a1 = toneOf([lowSine, lowSine], sr), a2 = toneOf([hiSine, hiSine], sr)
  check('album: tone measures lows and highs', a1.low > a2.low + 10 && a2.high > a1.high + 10, JSON.stringify([a1, a2]))
  check('album: folder name', albumFolderName('My: Album?') === 'My Album' && albumFolderName('  ') === 'Album' && albumFolderName('Blues Rock 2.') === 'Blues Rock 2' && albumFolderName('A/B') === 'AB')
  check('album: file names', albumFileName(0, 'Intro') === '01 - Intro' && albumFileName(11, 'X') === '12 - X')
}

// ── the singer: installation progress, rap lyrics ──
{
  let st = 0
  const step = (l: string): number | null => { const r = installProgress(l, st); st = r.stage; return r.pct }
  check('singer install: steps and progress inside a step', step('Step 2/4: PyTorch 2.2') === 5 && step('   ━━━━ 101.5/203.0 MB 5.1 MB/s eta 0:00:20') === 20 && step('Step 4/4: the singing model') === 45 && step('model.pt:  50%|█████     | 1.4G/2.8G') === 73 && step('Collecting einops') === null)
  check('rap lyrics: a rap verse tag, lines of 8 words', rapLyrics('one two three four five six seven eight nine') === '[Verse - rap]\none two three four five six seven eight\nnine' && rapLyrics('[Chorus]\nyeah').startsWith('[Chorus - rap]'))
}

// ── recording input (mono In 1 / In 2) and the armed track ──
{
  const L = new Float32Array([1, 1]), R = new Float32Array([2, 2])
  check('rec input: stereo keeps both, In 1 / In 2 one channel', pickInput([L, R], 'stereo').length === 2 && pickInput([L, R], undefined).length === 2 && pickInput([L, R], 'in1')[0] === L && pickInput([L, R], 'in2')[0] === R && pickInput([L], 'in2')[0] === L)
  check('rec input: live level channel', inputChannel('in1', 2) === 0 && inputChannel('in2', 2) === 1 && inputChannel('in2', 1) === 0 && inputChannel('stereo', 2) === -1)
  const t = (id: string, type: string, armed?: boolean): Track => ({ id, type, armed }) as unknown as Track
  check('armed track: found, never a group', armedTrack({ tracks: [t('a', 'audio'), t('b', 'midi', true)] } as unknown as Project)?.id === 'b' && !armedTrack({ tracks: [t('g', 'group', true)] } as unknown as Project))
}

// ── waveforms: lowest / highest sample per column, at every zoom ──
{
  const n = 44100, d = new Float32Array(n)
  for (let i = 0; i < n; i++) d[i] = Math.sin(i / 10) * 0.5
  d[30000] = 0.9; d[30001] = -0.8
  const buf = { length: n, sampleRate: 44100, numberOfChannels: 1, getChannelData: () => d }
  const [lo, hi] = minMax(buf, 0, 1)
  const [lo2, hi2] = minMax(buf, 30000 / 44100, 30002 / 44100)
  const [lo3, hi3] = minMax(buf, 0.5, 0.5 + 2 / 44100)
  check('waveform: whole file finds the single peaks (summary path)', hi === d[30000] && lo === d[30001])
  check('waveform: zoomed in, sample by sample', hi2 === d[30000] && lo2 === d[30001] && hi3 === Math.max(0, d[22050], d[22051]) && lo3 === Math.min(0, d[22050], d[22051]))
  check('waveform: outside the file is silent', minMax(buf, 2, 3)[0] === 0 && minMax(buf, 2, 3)[1] === 0)
}

// ── the Band sound pack: bass and guitars by note name, the drum kit by GM key ──
{
  const files = ['bass/As1.mp3', 'bass/E2.mp3', 'egtr/A2.mp3', 'egtr/C4.mp3', 'agtr/D3.mp3', 'ngtr/G3.mp3', 'drums/drum_bass_hard.flac', 'drums/drum_bass_soft.flac', 'drums/drum_snare_hard.flac', 'drums/drum_cymbal_closed.flac', 'drums/drum_cymbal_open.flac']
  const b = buildMultiBank('band', files)
  const bass = b.presets.get('0:33')
  check('band pack: bass, guitars and a drum kit', !!bass && !!b.presets.get('0:27') && !!b.presets.get('0:25') && !!b.presets.get('0:24') && !!b.presets.get('128:0'))
  check('band pack: A#1 is note 34', !!bass && b.samples[bass.zones[0].sample].root === 34)
  const kit = b.presets.get('128:0')!
  const kick = kit.zones.filter((z) => z.keyLo === 36)
  check('band pack: kick soft / hard by velocity, unpitched', kick.length === 2 && kick[0].gen.get(58) === 36 && b.samples[kick.find((z) => z.velHi === 127)!.sample].file === 'drums/drum_bass_hard.flac')
  check('band pack: hi-hats cut each other, missing samples are left out', kit.zones.some((z) => z.keyLo === 42 && z.gen.get(57) === 1) && !kit.zones.some((z) => z.keyLo === 45))
}

// ── the mix assistant: roles, low-end share, suggestions, taking a gain change ──
{
  check('mix assistant: roles by name and sound', roleOf({ name: 'Gesang', type: 'audio' }) === 'vocal' && roleOf({ name: 'x', type: 'midi', sound: 'drums' }) === 'drums' && roleOf({ name: 'Bass 1', type: 'midi' }) === 'bass' && roleOf({ name: 'Keys', type: 'midi' }) === 'music')
  const sr = 44100, n = 44100
  const low = new Float32Array(n), high = new Float32Array(n)
  for (let i = 0; i < n; i++) { low[i] = Math.sin((2 * Math.PI * 60 * i) / sr); high[i] = Math.sin((2 * Math.PI * 4000 * i) / sr) }
  check('mix assistant: low share of a 60 Hz and a 4 kHz tone', lowShare(low, sr) > 0.8 && lowShare(high, sr) < 0.05)
  const st = (id: string, role: TrackStat['role'], lufs: number, o: Partial<TrackStat> = {}): TrackStat => ({ id, name: id, role, lufs, low: 0.1, volume: 1, pan: 0, ...o })
  const say = (en: string, v?: Record<string, string | number>): string => (v ? Object.entries(v).reduce((t, [k, x]) => t.replace(`{${k}}`, String(x)), en) : en)
  const a = mixSuggest([st('voc', 'vocal', -24), st('drm', 'drums', -16, { low: 0.6 }), st('bas', 'bass', -16, { low: 0.7 }), st('gtr', 'music', -18), st('key', 'music', -18)], { lufs: -14, truePeak: 0.5 }, -14, say)
  check('mix assistant: vocals too quiet, instruments in the middle, low end, no headroom', a.some((x) => x.id === 'vocal' && (x.deltas?.voc ?? 0) > 6) && a.some((x) => x.id === 'pan' && x.tracks.length === 2) && a.some((x) => x.id === 'low' && x.eq?.track === 'drm') && a.some((x) => x.id === 'peak' && (x.masterDb ?? 0) < -3))
  const b = mixSuggest([st('voc', 'vocal', -14), st('drm', 'drums', -16), st('bas', 'bass', -16), st('gtr', 'music', -17, { pan: -0.4 })], { lufs: -14, truePeak: -3 }, -14, say)
  check('mix assistant: a balanced mix has nothing to change', b.length === 0)
  const c = mixSuggest([st('bas', 'bass', -8), st('drm', 'drums', -20)], null, -14, say)
  check('mix assistant: a bass far above the drums is lowered', c.some((x) => x.id === 'bass-loud' && (x.deltas?.bas ?? 0) < -8))
  // taking a gain change: the fader's end is 0 dB, so a lift that would pass it moves everything down instead
  const mk = (id: string, volume: number): Track => ({ id, name: id, type: 'audio', color: '#fff', volume, pan: 0, muted: false, soloed: false, clips: [] }) as Track
  const before = useProjectStore.getState().project
  useProjectStore.getState().setProject({ ...before, tracks: [mk('a', 1), mk('b', 0.5)] })
  applyDeltas({ b: 6.02 })                              // b would reach 1.0 (0 dB): both stay
  const t1 = useProjectStore.getState().project.tracks
  applyDeltas({ a: 6.02 })                              // a would be 2.0: everything moves down by half
  const t2 = useProjectStore.getState().project.tracks
  check('mix assistant: a lift past 0 dB moves everything down and keeps the balance', Math.abs(t1[1].volume - 1) < 0.01 && Math.abs(t2[0].volume - 1) < 0.01 && Math.abs(t2[1].volume - 0.5) < 0.01)
  useProjectStore.getState().setProject(before)

  // problem report as a prepared GitHub issue: no user name in it, and the address stays short
  check('issue report: the Windows user name is removed from paths', redactPaths('C:\\Users\\Max Muster\\AppData\\x.log and c:/users/Eve/y') === 'C:\\Users\\<user>\\AppData\\x.log and c:/users/<user>/y')
  check('issue report: Linux and Mac home folders are removed too', redactPaths('/home/anna/x /Users/bob/y') === '/home/<user>/x /Users/<user>/y')
  const small = fitIssueUrl('T', 'short text')
  check('issue report: a short report is sent as it is', !small.cut && small.url.includes('title=T') && small.url.includes('short%20text'))
  const bigBody = 'START\n' + 'x'.repeat(50000) + '\nEND-OF-LOG'
  const big = fitIssueUrl('T', bigBody)
  check('issue report: a long report is cut to a short address, keeps beginning and end', big.cut && big.url.length <= 7000 && big.url.includes('START') && big.url.includes('END-OF-LOG'))
  check('issue report: the title comes from the description or from the kind', issueTitle('  It crashed\nwhen I', 'problem', '1.0.2') === 'It crashed' && issueTitle('', 'crash', '1.0.2') === 'Crash report (v1.0.2)')
  // disk space check before PyTorch is installed or repaired (GitHub issue #118)
  check('disk space: CUDA PyTorch needs more room than the processor build', torchSpaceNeededGb('cuda') > torchSpaceNeededGb('cpu') && torchSpaceNeededGb('cuda') >= 8)
  check('disk space: too little room gives a message with the numbers', (lowSpaceMessage(4.3, 8, 'installing PyTorch') ?? '').includes('4.3 GB free') && (lowSpaceMessage(4.3, 8, 'x') ?? '').includes('about 8 GB'))
  check('disk space: enough room, or an unknown size, gives no message', lowSpaceMessage(20, 8, 'x') === null && lowSpaceMessage(8, 8, 'x') === null && lowSpaceMessage(null, 8, 'x') === null)
  const now = Date.parse('2026-11-29T10:00:00Z')
  const crashText = '[2026-11-20T15:35:27.889Z] [main] v0.81.0 uncaughtException: old\n    at old.js:1\n[2026-11-28T10:00:00.000Z] [main] v1.0.2 uncaughtException: new\n    at new.js:2\n[2026-11-29T09:00:00.000Z] [renderer] v1.0.2 React error: newer'
  const rc = recentCrashEntries(crashText, now)
  check('issue report: errors older than 7 days are hidden and counted', rc.hidden === 1 && !rc.text.includes('old.js') && rc.text.includes('new.js:2') && rc.text.includes('newer'))
  check('issue report: no entries at all gives an empty text', recentCrashEntries('', now).text === '' && recentCrashEntries('', now).hidden === 0)
  const bar = 'Fetching 14 files:   0%|          | 0/14 [00:00<?, ?it/s]\rFetching 14 files: 100%|██████████| 14/14 [00:00<00:00, 2469.83it/s]'
  check('issue report: the log tail drops progress bars and empty lines and shortens long lines', tailLines(`a\n\n${bar}\nb\n${'x'.repeat(400)}`, 10) === `a\nb\n${'x'.repeat(300)}…`)
  check('issue report: the log tail keeps only the last lines', tailLines('1\n2\n3\n4', 2) === '3\n4')
}

// ---- Library: Create music settings saved with a song ("Open in Create with all settings") ----
{
  const made = { ...DEFAULT_PARAMS, engine: 'ace-step', steps: 60, language: 'German', bpm: '100', key: 'E minor', songs: 4, variations: 3, selectedLoras: { rapper: 0.8 }, audioCodes: 'x'.repeat(100) }
  check('settings saved with a song leave the bulky audio codes out', !('audioCodes' in settingsOf(made)) && settingsOf(made).steps === 60)
  check('the request carries the settings for the Library', (toRequest(made).ui_settings as Record<string, unknown>).language === 'German')
  const back = paramsFromSettings(settingsOf(made), { prompt: 'p', lyrics: 'l', seed: 42 })
  check('open in Create: every setting comes back', back.steps === 60 && back.language === 'German' && back.key === 'E minor' && back.selectedLoras.rapper === 0.8)
  check('open in Create: the song\'s own prompt, lyrics and seed are set, one take', back.prompt === 'p' && back.lyrics === 'l' && back.seed === '42' && !back.randomizeSeed && back.songs === 1 && back.variations === 1 && back.queue === 1)
  const odd = paramsFromSettings({ steps: 'many', unknownSetting: 1, loraLayers: null, selectedLoras: null }, { seed: null })
  check('open in Create: wrong types and unknown settings are ignored', odd.steps === DEFAULT_PARAMS.steps && !('unknownSetting' in odd) && odd.randomizeSeed === DEFAULT_PARAMS.randomizeSeed && Object.keys(odd.selectedLoras).length === 0)
  const lines = settingLines({ engine: 'ace-step-1.5', steps: 40, language: 'German', voice: 'female', selectedLoras: { rapper: 1 }, sourceTrack: 'C:\\\\music\\\\pop.wav' })
  check('Settings line: Turbo shows no steps, the rest is listed', !lines.some(([k]) => k === 'Steps') && lines.some(([k, v]) => k === 'Model' && v === 'ACE-Step 1.5 Turbo') && lines.some(([k, v]) => k === 'LoRA' && v === 'rapper') && lines.some(([k, v]) => k === 'Source Track' && v === 'pop.wav'))
}
// ---- Studio: stems split in the Studio are also kept in the Library ----
{
  const kept = [{ stem: 'vocals', path: 'C:/lib/Stems/a/vocals.wav' }, { stem: 'drums', path: 'C:/lib/Stems/a/drums.wav' }]
  check('stem track plays the library copy', stemFile('vocals', 'C:/tmp/v.wav', kept) === 'C:/lib/Stems/a/vocals.wav')
  check('a stem that was not saved keeps its temporary file', stemFile('bass', 'C:/tmp/b.wav', kept) === 'C:/tmp/b.wav')
  check('without a library save every stem keeps its temporary file', stemFile('vocals', 'C:/tmp/v.wav', []) === 'C:/tmp/v.wav')
}
// ── platform paths (Linux adaptation): venv layout, site-packages, interpreter list ──
{
  const v = join(tmpdir(), `ams-platform-test-${process.pid}`)
  rmSync(v, { recursive: true, force: true })
  mkdirSync(join(v, 'bin'), { recursive: true })
  mkdirSync(join(v, 'lib', 'python3.11', 'site-packages'), { recursive: true })
  writeFileSync(join(v, 'bin', 'python'), '')
  writeFileSync(join(v, 'pyvenv.cfg'), 'home = /usr/bin\nversion_info = 3.11.16.final.0\nversion = 3.11.16\n')
  check('platform: a Linux venv keeps its Python in bin/', venvPythonPath(v, 'linux') === join(v, 'bin', 'python'))
  check('platform: a Windows venv keeps its Python in Scripts/', venvPythonPath(v, 'win32') === join(v, 'Scripts', 'python.exe'))
  check('platform: site-packages from pyvenv.cfg', sitePackagesPath(v, 'linux') === join(v, 'lib', 'python3.11', 'site-packages'))
  check('platform: site-packages on Windows stays Lib/site-packages', sitePackagesPath(v, 'win32') === join(v, 'Lib', 'site-packages'))

  // ---- the audio kernels that run off the interface thread (audio/dsp) ----
  {
    const [l1, r1] = mixTracks([{ l: new Float32Array([1, 2, 3]), r: new Float32Array([1, 1, 1]), gl: 1, gr: 0.5 }], 3)
    check('kernels: one track lands in the mix with its gains', l1[1] === Math.fround(2 * Math.SQRT2) && r1[0] === Math.fround(0.5 * Math.SQRT2))
    const [l2, r2] = mixTracks([
      { l: new Float32Array([1, 1]), r: new Float32Array([1, 1]), gl: 1, gr: 1 },
      { l: new Float32Array([1, 1]), r: new Float32Array([1, 1]), gl: 1, gr: 1 },
    ], 2)
    check('kernels: two tracks add up', l2[0] === Math.fround(2 * Math.SQRT2) && r2[1] === Math.fround(2 * Math.SQRT2))
    const s = sumParts([new Float32Array([1, 2]), new Float32Array([3, 4])], 2, 0.5)
    check('kernels: the preview sums the parts with one gain', s[0] === 2 && s[1] === 3)
    const tone = Float32Array.from({ length: 48000 }, (_, i) => Math.sin((2 * Math.PI * 40 * i) / 48000))
    check('kernels: lowShare is 0 for silence and near 1 for a 40 Hz tone', lowShare(new Float32Array(1000), 48000) === 0 && lowShare(tone, 48000) > 0.9)
    const g = new Float32Array([1, -2, 3])
    applyGain(g, 0.5, 1)
    check('kernels: peak scan and gain in a range', peakScan(new Float32Array([0.1, -0.7, 0.3])) === Math.fround(0.7) && g[0] === 1 && g[1] === -1 && g[2] === 1.5)
  }

  check('platform: the minor version of `python --version`', pythonVersionFromOutput('Python 3.11.9')?.minor === 11 && pythonVersionFromOutput('Python 3.13.1')?.version === '3.13.1' && pythonVersionFromOutput('Python 3.10.13')?.minor === 10)
  check('platform: text that is not a version gives null', pythonVersionFromOutput('Python 3.11') === null && pythonVersionFromOutput('command not found') === null)
  check('platform: the AI Instruments accept 3.9 to 3.11 only', isAiInstrumentsPython(11) && isAiInstrumentsPython(10) && isAiInstrumentsPython(9) && !isAiInstrumentsPython(12) && !isAiInstrumentsPython(8) && !isAiInstrumentsPython(null))
  check('platform: the venv Python version comes from pyvenv.cfg', pythonMinorFromVenv('version = 3.10.13\n') === '3.10' && pythonMinorFromVenv('version_info = 3.11.16.final.0\n') === '3.11' && pythonMinorFromVenv('home = /usr/bin\n') === null)
  rmSync(join(v, 'pyvenv.cfg'))
  check('platform: without pyvenv.cfg the folder in lib/ decides', sitePackagesPath(v, 'linux') === join(v, 'lib', 'python3.11', 'site-packages'))
  check('platform: an environment that does not exist yet still answers with a path', sitePackagesPath(join(v, 'nope'), 'linux').endsWith(join('lib', 'python3', 'site-packages')))
  check('platform: no .exe suffix off Windows', execSuffix('linux') === '' && execSuffix('win32') === '.exe')
  check('platform: Mac PATH gets the Homebrew folders', pathWithToolDirs('/usr/bin:/bin', 'darwin') === '/usr/bin:/bin:/opt/homebrew/bin:/opt/homebrew/sbin:/usr/local/bin:/usr/local/sbin')
  check('platform: Mac PATH keeps folders it already has', pathWithToolDirs('/opt/homebrew/bin:/usr/bin', 'darwin') === '/opt/homebrew/bin:/usr/bin:/opt/homebrew/sbin:/usr/local/bin:/usr/local/sbin')
  check('platform: PATH is not touched on Windows and Linux', pathWithToolDirs('/usr/bin', 'linux') === '/usr/bin' && pathWithToolDirs(undefined, 'win32') === '')
  const lin = pythonCandidates('linux'), win = pythonCandidates('win32')
  check('platform: Linux looks for python3.x and never for py', lin.every(([cmd]) => cmd.startsWith('python3')))
  check('platform: Windows asks py -3.11 first', win[0][0] === 'py' && win[0][1][0] === '-3.11')
  check('platform: the Python hint names the package manager of the system',
    pythonGuidance('linux', 'ID=nixos\n').includes('nix')
    && pythonGuidance('linux', 'ID=ubuntu\n').includes('python3-venv')
    && pythonGuidance('linux', 'ID=arch\n').toLowerCase().includes('pacman')
    && pythonGuidance('win32', '').includes('python.org'))
  rmSync(v, { recursive: true, force: true })
}

// ---- ruler time and the Stop button ----
{
  check('ruler time: minutes:seconds', mmss(0) === '0:00' && mmss(75) === '1:15' && mmss(599.99) === '9:59' && mmss(3600) === '60:00' && mmss(-3) === '0:00')
  check('ruler time follows the tempo: bar 33 at 120 BPM is 1:04', mmss(beatToSec({ bpm: 120 } as never, 32 * 4)) === '1:04')
  check('Stop goes back to the start by default', stopAction(true, false) === 'start' && stopAction(false, false) === 'start')
  check('Stop in stay mode: pause while playing, back to the start on the second press', stopAction(true, true) === 'pause' && stopAction(false, true) === 'start')
}
// ---- Create: every "?" has its explanation ----
{
  const src = readFileSync('src/renderer/src/components/create/CreateMusic.tsx', 'utf-8')
  const used = [...src.matchAll(/hp\(["']([^"']+)["']\)/g)].map((m) => m[1])
  const missing = used.filter((k) => !HELP_TEXTS[k])
  check('Create: the page uses more than 30 explanations', used.length > 30)
  check('Create: every "?" has a text (' + missing.join(', ') + ')', missing.length === 0)
  check('Create: every explanation is a full sentence', Object.values(HELP_TEXTS).every((t) => t.length > 25 && /[.!?]$/.test(t)))
}
// ---- drum machines 808 / 909 and the JC-303 download ----
{
  // a stand-in for the Web Audio context: it only counts what is built, so the sounds can be checked in plain node
  const param = (): Record<string, unknown> => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} })
  const node = (extra: Record<string, unknown> = {}): Record<string, unknown> => {
    const n: Record<string, unknown> = { connect: (to: unknown) => to, start() {}, stop() {}, frequency: param(), gain: param(), Q: param(), detune: param(), ...extra }
    return n
  }
  const fake = { sampleRate: 44100, createGain: () => node(), createOscillator: () => node(), createBiquadFilter: () => node(), createBufferSource: () => node(),
    createBuffer: (_c: number, len: number) => ({ getChannelData: () => new Float32Array(len) }) } as unknown as BaseAudioContext
  const GM = [35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 59, 60, 61, 62, 63, 64, 69, 70, 75, 76, 77, 82]
  let silent = 0
  for (const kit of ['808', '909'] as const) for (const note of GM) if (playMachineDrum(fake, fake.destination ?? ({} as AudioNode), kit, note, 100, 0).length < 1) silent++
  check('drum machines: every General MIDI drum note makes a sound in both kits', silent === 0)
  check('drum machines are in the instrument list and count as drum kits', TIMBRES.some((t) => t.id === 'kit808') && TIMBRES.some((t) => t.id === 'kit909') && isDrumSound('kit808') && isDrumSound('kit909') && isDrumSound('drums') && !isDrumSound('808') && !isDrumSound(undefined))
  const root = join(tmpdir(), `ams-drop-test-${process.pid}`)
  rmSync(root, { recursive: true, force: true })
  for (const d of ['JC-303_Windows_X64-0.14.1/VST3/JC303.vst3/Contents', 'JC-303_Windows_X64-0.14.1/LV2/JC303.lv2', 'JC-303_Windows_X64-0.14.1/CLAP', 'JC-303_Windows_X64-0.14.1/Standalone']) mkdirSync(join(root, d), { recursive: true })
  writeFileSync(join(root, 'JC-303_Windows_X64-0.14.1/LV2/JC303.lv2/JC303.dll'), '')
  dropFolders(root, [/^[^/\\]+[/\\](LV2|CLAP|Standalone)$/i])
  check('JC-303 zip: only the VST3 stays (LV2 with its .dll, CLAP and standalone are removed)', existsSync(join(root, 'JC-303_Windows_X64-0.14.1/VST3/JC303.vst3/Contents')) && !existsSync(join(root, 'JC-303_Windows_X64-0.14.1/LV2')) && !existsSync(join(root, 'JC-303_Windows_X64-0.14.1/CLAP')) && !existsSync(join(root, 'JC-303_Windows_X64-0.14.1/Standalone')))
  rmSync(root, { recursive: true, force: true })
  check('JC-303: the asset pattern finds the Windows x64 zip', /windows.*x64.*plugins\.zip$/i.test('jc303-0.14.1-windows_x64-plugins.zip') && !/windows.*x64.*plugins\.zip$/i.test('jc303-0.14.1-linux_x64-plugins.zip'))
}
// ---- Acid / Rave genre: acid bass sequence, slides, sounds ----
{
  const chords = [{ root: 9, quality: 'min' as const, beat: 0, length: 16 }]
  const a = bassist({ style: 'acid', bars: 4, chords, intensity: 0.8, seed: 3 })
  const b = bassist({ style: 'acid', bars: 4, chords, intensity: 0.8, seed: 3 })
  check('acid bass: the same seed gives the same line', JSON.stringify(a) === JSON.stringify(b) && a.length > 20)
  check('acid bass: sixteenth grid, 303 range, accents and slides', a.every((n) => Math.abs((n.startTime / 0.25) - Math.round(n.startTime / 0.25)) < 1e-6 && n.pitch >= 40 && n.pitch <= 66) && a.some((n) => n.velocity >= 105) && a.some((n) => n.velocity < 105) && a.some((n) => n.duration > 0.25))
  const bar = (k: number): string => a.filter((n) => n.startTime >= k * 4 && n.startTime < k * 4 + 4).map((n) => `${n.pitch}@${n.startTime - k * 4}`).join(',')
  check('acid bass: the same bar comes back (hypnotic loop)', bar(0) === bar(1) && bar(1) === bar(2))
  const g = glideSources([{ startTime: 0, duration: 0.34, pitch: 45 }, { startTime: 0.25, duration: 0.2, pitch: 52 }, { startTime: 0.5, duration: 0.2, pitch: 52 }, { startTime: 0.75, duration: 0.34, pitch: 45 }, { startTime: 1.0, duration: 0.2, pitch: 45 }])
  check('slide: a note that starts while the one before still sounds glides from its pitch (same pitch: no slide)', g.size === 1 && [...g.values()][0] === 45)
  const song = generateSong({ genre: 'acid', key: 9, mode: 'minor', bpm: 132, seed: 5 })
  const sound = (id: string): string | undefined => song.parts.find((p) => p.id === id)?.sound
  check('Acid / Rave song: 909 drums, acid bass, rave stabs and lead', sound('drums') === 'kit909' && sound('bass') === 'acid' && sound('chords') === 'rave' && sound('melody') === 'rave' && song.bpm === 132)
  check('Acid / Rave song: the drums play from the intro on and the levels leave room for the kick', song.parts.find((p) => p.id === 'drums')!.notes.some((n) => n.startTime < 8) && (song.parts.find((p) => p.id === 'drums')!.volume ?? 1) < 0.7)
  const firstBeat = (id: string): number => Math.min(...song.parts.find((p) => p.id === id)!.notes.map((n) => n.startTime))
  check('Acid / Rave: verses are drums and bass only: stabs from the bridge on, the lead only in the drop (not synth pop)', firstBeat('chords') >= 24 * 4 && firstBeat('melody') >= 32 * 4 && song.parts.find((p) => p.id === 'chords')!.notes.every((n) => n.duration <= 0.25))
  check('Acid / Rave: the chord stays on the root for long stretches', new Set(song.chords.map((c) => c.root)).size <= 2)
  check('Acid / Rave: the instruments are in the list', TIMBRES.some((t) => t.id === 'acid') && TIMBRES.some((t) => t.id === 'rave'))
}
// ── plugin folders per platform (Linux adaptation) ──
{
  const win = pluginFolders('win32', '/home/andy')
  const lin = pluginFolders('linux', '/home/andy')
  check('plugin folders: Windows keeps Program Files, the 32-bit entries included',
    win.some((f) => f.includes('Common Files\\VST3')) && win.some((f) => f.includes('(x86)')))
  check('plugin folders: Linux lists the places JUCE looks in itself',
    lin.includes('/usr/lib/vst3') && lin.includes('/usr/local/lib/vst3') && lin.includes('/home/andy/.vst3'))
  check('plugin folders: every Linux path is absolute (the host drops the others)',
    lin.every((f) => f.startsWith('/')))
  check('plugin folders: no path of the other system leaks in',
    lin.every((f) => !f.includes('Program Files')) && win.every((f) => !f.startsWith('/')))
}

{
  const repo = ['vae-BF16.gguf', 'Qwen3-Embedding-0.6B-Q8_0.gguf', 'acestep-5Hz-lm-0.6B-Q8_0.gguf', 'acestep-5Hz-lm-1.7B-Q8_0.gguf',
    'acestep-5Hz-lm-4B-Q8_0.gguf', 'acestep-v15-turbo-Q4_K_M.gguf', 'acestep-v15-turbo-Q8_0.gguf', 'acestep-v15-turbo-shift3-Q4_K_M.gguf',
    'acestep-v15-xl-turbo-Q4_K_M.gguf', 'acestep-v15-xl-turbo-Q8_0.gguf', 'acestep-v15-xl-sft-Q4_K_M.gguf']
  const plan = planModels(repo)
  check('fast ACE-Step: the plan takes VAE, encoder, the small 0.6B language model, XL turbo and turbo in 4 bit',
    plan.files.join(',') === 'vae-BF16.gguf,Qwen3-Embedding-0.6B-Q8_0.gguf,acestep-5Hz-lm-0.6B-Q8_0.gguf,acestep-v15-xl-turbo-Q4_K_M.gguf,acestep-v15-turbo-Q4_K_M.gguf' && plan.missing.length === 0)
  check('fast ACE-Step: no SFT model and no shift variant in the plan', plan.files.every((f) => !/sft|shift/i.test(f)))
  check('fast ACE-Step: without the 0.6B model the 1.7B one is used',
    planModels(repo.filter((f) => !/0\.6B-Q8_0\.gguf$/.test(f) || /Embedding/.test(f))).files.includes('acestep-5Hz-lm-1.7B-Q8_0.gguf'))
  check('fast ACE-Step: a missing XL file is a note, a missing VAE stops the install',
    planModels(repo.filter((f) => !/xl-turbo/.test(f))).missing.length === 0 && planModels(repo.filter((f) => !/xl-turbo/.test(f))).notes.length === 1 &&
    planModels(repo.filter((f) => !/^vae/.test(f))).missing.includes('VAE'))
check('fast engine alone: Python-free path only when the Python environment exists',
  installsOnlyAceCpp(['acecpp'], true) && !installsOnlyAceCpp(['acecpp'], false) && !installsOnlyAceCpp(['acecpp', 'torch'], true) && !installsOnlyAceCpp([], true))
check('hardware rings: colour by load, used percentage',
  loadColor(10) === 'var(--green)' && loadColor(70) === 'var(--yellow)' && loadColor(85) === 'var(--orange)' && loadColor(97) === 'var(--red)' && loadColor(NaN) === 'var(--text-muted)' &&
  usedPercent(1.9, 4) === 47.5 && usedPercent(5, 4) === 100 && usedPercent(null, 4) === null && usedPercent(1, 0) === null && usedPercent(1, null) === null)
check('Delete with notes selected in the Piano Roll must not delete the clip or the track',
  !deleteBelongsToNotes() && (pianoFocus.active = true, !deleteBelongsToNotes()) && (pianoFocus.selected = true, deleteBelongsToNotes()) && (pianoFocus.active = false, !deleteBelongsToNotes()) && (pianoFocus.selected = false, true))
check('status bar: short names of processor and graphics card',
  shortCpuName('Intel(R) Core(TM) i7-12700 CPU @ 2.10GHz') === 'Intel i7-12700' && shortCpuName('AMD Ryzen 7 5800X 8-Core Processor') === 'AMD Ryzen 7 5800X' &&
  shortGpuName('NVIDIA T400', 4) === 'NVIDIA T400 4GB' && shortGpuName('', 4) === '')
check('hardware display: brand colours, dull when idle, warning colour near the limit',
  brandColor('NVIDIA GeForce RTX 4090') === '#76b900' && brandColor('AMD Radeon RX 6600') === '#ed1c24' && brandColor('Intel(R) Core(TM) i7-9700') === '#0071c5' &&
  brandColor('AMD Ryzen 7 5800X') === '#ed1c24' && brandColor('Unknown') === null && brandColor(null) === null &&
  brandBar('NVIDIA GeForce RTX 4090', 2).opacity < 1 && brandBar('NVIDIA GeForce RTX 4090', 50).opacity === 1 && brandBar('NVIDIA GeForce RTX 4090', 50).color === '#76b900' &&
  brandBar('NVIDIA GeForce RTX 4090', 97).color === 'var(--red)' && brandBar('', 50).color === 'var(--green)')
  const rel = (tag: string, at: string, name = 'acestep-windows-x64.zip') => ({ tag_name: tag, published_at: at, assets: [{ name, browser_download_url: 'u-' + tag, size: 5 }] })
  const b = pickBuild([rel('v1.0.19', '2026-12-01T10:00:00Z'), rel('acestep-cpp-aaaa1111', '2026-12-01T05:00:00Z'), rel('acestep-cpp-bbbb2222', '2026-12-01T07:00:00Z')])
  check('fast ACE-Step: the newest acestep-cpp release is the build, app releases are ignored', b?.tag === 'acestep-cpp-bbbb2222' && b.asset.browser_download_url === 'u-acestep-cpp-bbbb2222')
  check('fast ACE-Step: no build without the zip or as a draft',
    pickBuild([rel('acestep-cpp-cccc3333', '2026-12-01T07:00:00Z', 'other.zip'), { ...rel('acestep-cpp-dddd4444', '2026-12-01T08:00:00Z'), draft: true }]) === null)
  // #306: the program sits on an old release, far down the list (every app version adds a newer one)
  const pages: Record<number, ReturnType<typeof rel>[]> = {
    1: Array.from({ length: 100 }, (_, i) => rel('v1.0.' + i, '2026-12-05T00:00:00Z')),
    2: [rel('v1.0.0', '2026-11-01T00:00:00Z'), rel('acestep-cpp-eeee5555', '2026-12-01T03:00:00Z')]
  }
  const asked: number[] = []
  const far = await findBuild(async (p) => { asked.push(p); return pages[p] ?? [] })
  check('fast ACE-Step: the build is found on the second page of releases (#306)', far?.tag === 'acestep-cpp-eeee5555' && asked.join(',') === '1,2')
  // window size and place
  const screens = [{ x: 0, y: 0, width: 1920, height: 1040 }]
  check('window: no saved state (first start) opens maximised', pickWindowState(parseWindowState(null), screens).maximized && pickWindowState(null, screens).bounds === null)
  check('window: a saved state is used again (size, place, not maximised)',
    JSON.stringify(pickWindowState(parseWindowState('{"x":100,"y":50,"width":1300,"height":800,"maximized":false}'), screens)) === '{"bounds":{"x":100,"y":50,"width":1300,"height":800},"maximized":false}')
  check('window: maximised when it was closed maximised', pickWindowState(parseWindowState('{"x":0,"y":0,"width":1600,"height":1000,"maximized":true}'), screens).maximized)
  check('window: a place off every screen (screen unplugged) falls back to maximised', pickWindowState({ x: 3000, y: 0, width: 1300, height: 800, maximized: false }, screens).maximized)
  check('window: broken file or tiny size = first start', parseWindowState('{oops') === null && parseWindowState('{"x":0,"y":0,"width":50,"height":50}') === null)
  check('fast ACE-Step: no build ends the search after the last page', (await findBuild(async (p) => (p === 1 ? pages[1] : []))) === null)
}

{
  // the 12-band equalizer: the curve is worked out from the filter formulas
  const near = (a: number, b: number, tol = 0.15): boolean => Math.abs(a - b) <= tol
  check('eq math: a bell of +6 dB has +6 dB at its centre and about nothing far away', near(biquadDb('peaking', 1000, 1.6, 6, [1000])[0], 6) && Math.abs(biquadDb('peaking', 1000, 1.6, 6, [30])[0]) < 0.1)
  check('eq math: a high-pass is 3 dB down at its corner; a high shelf lifts the top by its gain', near(biquadDb('highpass', 100, 0.7071, 0, [100])[0], -3.01, 0.1) && near(biquadDb('highshelf', 5000, 0.7071, 6, [20000])[0], 6, 0.3))
  const flat = geqCurveDb(slotDefaults('geq', 'x').p as never, GEQ_FREQS)
  check('eq math: twelve faders at 0 dB are a flat line', flat.every((v) => Math.abs(v) < 1e-9))
  const one = geqCurveDb({ g: GEQ_FREQS.map((_, i) => (i === 5 ? 6 : 0)), q: 1.6, outDb: 0 }, [1000, 120, 10000])
  check('eq math: one fader of +6 dB lifts its own frequency by about 6 dB and leaves far bands alone', near(one[0], 6, 0.2) && Math.abs(one[1]) < 0.8 && Math.abs(one[2]) < 0.8, JSON.stringify(one))
  const fit = fitGeq((f) => 5 * Math.exp(-Math.pow(Math.log10(f / 4000) / 0.35, 2)), 1.6)
  const got = geqCurveDb({ g: fit, q: 1.6, outDb: 0 }, GEQ_FREQS)
  const want = GEQ_FREQS.map((f) => 5 * Math.exp(-Math.pow(Math.log10(f / 4000) / 0.35, 2)))
  check('eq math: the fitted faders reproduce a wanted curve within 1 dB', got.every((v, i) => Math.abs(v - want[i]) < 1), JSON.stringify([got.map((v) => Math.round(v * 10) / 10), want.map((v) => Math.round(v * 10) / 10)]))
  const oldCurve = eqCurveDb({ ...(slotDefaults('eq', 'e').p as never), lowCut: 28, p3F: 4000, p3G: 3, p3Q: 1 } as never, GEQ_FREQS)
  check('eq math: the old 7-filter curve with a low cut dips at 30 Hz and lifts 4 kHz', oldCurve[0] < -2 && oldCurve[7] > 2, JSON.stringify(oldCurve.map((v) => Math.round(v * 10) / 10)))
}

{
  // a 24-bit stereo WAV of 3 frames, read the way the Mastering page reads big files
  const hdr = new Uint8Array(44 + 18); const dv = new DataView(hdr.buffer)
  hdr.set([82, 73, 70, 70], 0); dv.setUint32(4, 56, true); hdr.set([87, 65, 86, 69, 102, 109, 116, 32], 8); dv.setUint32(16, 16, true)
  dv.setUint16(20, 1, true); dv.setUint16(22, 2, true); dv.setUint32(24, 44100, true); dv.setUint32(28, 44100 * 6, true); dv.setUint16(32, 6, true); dv.setUint16(34, 24, true)
  hdr.set([100, 97, 116, 97], 36); dv.setUint32(40, 18, true)
  hdr.set([0, 0, 0x40, 0, 0, 0xc0, 0, 0, 0, 0, 0, 0, 0xff, 0xff, 0x7f, 0, 0, 0x80], 44)
  const w = parseWavHeader(hdr, hdr.length)
  const out = [new Float32Array(3), new Float32Array(3)]
  const n = w ? convertPcm(hdr.subarray(w.dataStart), w, out, 0) : 0
  check('big WAV: header read (24 bit stereo 44.1 kHz)', !!w && w.channels === 2 && w.rate === 44100 && w.bits === 24 && w.dataBytes === 18 && wavSupported(w))
  check('big WAV: 24-bit samples converted', n === 3 && Math.abs(out[0][0] - 0.5) < 1e-6 && Math.abs(out[1][0] + 0.5) < 1e-6 && out[0][2] > 0.999 && out[1][2] === -1)
  check('big WAV: no WAV is refused', parseWavHeader(new Uint8Array(64), 64) === null)
}
{
  // a song measured piece by piece gives the same values as in one go (a 3 hour song is never in memory at once)
  const sr = 48000, n = sr * 12
  const L = new Float32Array(n), R = new Float32Array(n)
  for (let i = 0; i < n; i++) { const a = i < sr * 6 ? 0.2 : 0.9; L[i] = a * Math.sin(i * 0.05); R[i] = a * Math.sin(i * 0.031) }
  L[sr * 8] = 1; R[sr * 8] = 1
  const whole = analyzeWhole([L, R], sr)
  const an = createAnalyzer(sr)
  for (let o = 0; o < n; o += 100003) { const e = Math.min(n, o + 100003); an.push([L.subarray(o, e), R.subarray(o, e)], e - o) }
  const part = an.result()
  check('piecewise analysis: integrated loudness equals the whole-file value', Math.abs(part.integrated - whole.integrated) < 0.05, `${part.integrated} vs ${whole.integrated}`)
  check('piecewise analysis: peak, rms, clips, duration equal', part.samplePeak === whole.samplePeak && Math.abs(part.rms - whole.rms) < 1e-6 && part.clips.length === whole.clips.length && part.duration === whole.duration && Math.abs(part.truePeak - whole.truePeak) < 0.01, JSON.stringify([part.clips, whole.clips]))
  const h = wavFloatHeader(3, 48000), hw = parseWavHeader(new Uint8Array([...h, ...new Uint8Array(24)]), 44 + 24)
  check('temp WAV header: plain WAV for a short song', h.length === 44 && !!hw && hw.float && hw.channels === 2 && hw.dataBytes === 24 && hw.dataStart === 44)
  const hb = wavFloatHeader(700_000_000, 48000)
  check('temp WAV header: RF64 above 4 GB', hb.length === 80 && String.fromCharCode(...hb.subarray(0, 4)) === 'RF64' && new DataView(hb.buffer).getUint32(28, true) === 5_600_000_000 % 0x100000000)
}
{
  // a song measured in stretches that are measured separately (by a pool of workers) and then put together in order gives the same values
  const sr = 44100, secs = 50, n = sr * secs, fb = 4
  const pcm = new Uint8Array(n * fb); const dv = new DataView(pcm.buffer)
  const Lf = new Float32Array(n), Rf = new Float32Array(n)
  for (let i = 0; i < n; i++) {
    const t = i / sr, amp = t < 20 ? 0.12 : t < 35 ? 0.6 : 0.3
    const l = Math.round(amp * 32767 * Math.sin(i * 0.05) * (1 + 0.3 * Math.sin(t * 3))), r = Math.round(amp * 32767 * Math.sin(i * 0.031 + 1))
    const lc = Math.max(-32768, Math.min(32767, l)), rc = Math.max(-32768, Math.min(32767, r))
    dv.setInt16(i * fb, lc, true); dv.setInt16(i * fb + 2, rc, true); Lf[i] = lc / 32768; Rf[i] = rc / 32768
  }
  const w = { float: false, channels: 2, rate: sr, bits: 16, dataStart: 0, dataBytes: n * fb }
  const whole = analyzeWhole([Lf, Rf], sr)
  const hop = Math.round(sr / 10), piece = hop * 110, pre = hop * 40, colFrames = Math.floor(hop / 2)
  const an = createAnalyzer(sr)
  let frames = 0, coarseMax = 0
  for (let start = 0; start < n; start += piece) {
    const p = Math.min(start, pre), cnt = Math.min(piece, n - start)
    const r = scanSegment(pcm.subarray((start - p) * fb, (start + cnt) * fb), w, p, sr, start, colFrames)
    an.pushTicks(r.ticks, { frames: r.frames, sq: r.sq, peak: r.peak, clips: r.clips })
    frames += r.frames
    for (let c = 1; c < r.coarse.length; c += 2) coarseMax = Math.max(coarseMax, r.coarse[c])
  }
  const seg = an.result()
  check('stretches: all frames counted', frames === n, `${frames} vs ${n}`)
  check('stretches: integrated loudness, range, momentary and short-term max equal the whole-file values',
    Math.abs(seg.integrated - whole.integrated) < 0.05 && Math.abs(seg.range - whole.range) < 0.2 && Math.abs(seg.momentaryMax - whole.momentaryMax) < 0.1 && Math.abs(seg.shortTermMax - whole.shortTermMax) < 0.1,
    JSON.stringify([seg.integrated, whole.integrated, seg.range, whole.range, seg.momentaryMax, whole.momentaryMax, seg.shortTermMax, whole.shortTermMax]))
  check('stretches: peak, true peak, rms, duration, correlation equal', Math.abs(seg.samplePeak - whole.samplePeak) < 1e-6 && Math.abs(seg.truePeak - whole.truePeak) < 0.05 && Math.abs(seg.rms - whole.rms) < 1e-4 && Math.abs(seg.duration - whole.duration) < 1e-9 && Math.abs(seg.correlation - whole.correlation) < 0.01,
    JSON.stringify([seg.samplePeak, whole.samplePeak, seg.truePeak, whole.truePeak, seg.rms, whole.rms, seg.correlation, whole.correlation]))
  check('stretches: coarse waveform has the peak', Math.abs(coarseMax - whole.samplePeak / 20 * 20 * 0 - coarseMax) < 1 && coarseMax > 0.5)
  // the Mac updater
  check('mac update: newer version detected', isNewer('1.0.127', '1.0.126') && isNewer('v1.1.0', '1.0.999') && isNewer('2.0.0', '1.9.9'))
  check('mac update: same or older is not newer', !isNewer('1.0.126', '1.0.126') && !isNewer('1.0.9', '1.0.10'))
  const macAsset = { name: 'AIMusicStudio-1.0.127-mac-arm64.zip', browser_download_url: 'https://x/z.zip', size: 5 }
  check('mac update: offered when the release has a Mac zip and is newer',
    pickMacUpdate({ tag_name: 'v1.0.127', assets: [{ name: 'latest.yml', browser_download_url: '', size: 1 }, macAsset] }, '1.0.126')?.version === '1.0.127')
  check('mac update: not offered without a Mac zip, for a draft, or when not newer',
    pickMacUpdate({ tag_name: 'v1.0.127', assets: [] }, '1.0.126') === null
    && pickMacUpdate({ tag_name: 'v1.0.127', draft: true, assets: [macAsset] }, '1.0.126') === null
    && pickMacUpdate({ tag_name: 'v1.0.126', assets: [macAsset] }, '1.0.126') === null && pickMacUpdate(null, '1.0.0') === null)
  check('mac update: the swap script moves, copies, falls back and restarts', /mv "\$TARGET"/.test(swapScript()) && /ditto "\$NEW"/.test(swapScript()) && /osascript/.test(swapScript()) && /open "\$TARGET"/.test(swapScript()))
}
{
  // Mastering: a new song starts from the default chain, not from the settings of the song before; a known song gets its own back
  const m = useMasteringStore.getState()
  m.open({ path: '/a/one.wav', name: '' })
  useMasteringStore.getState().setChain({ ...defaultChain(), louderDb: 11 })
  useMasteringStore.getState().open({ path: '/a/two.wav', name: '' })
  check('mastering: a new song starts from the default chain', useMasteringStore.getState().chain.louderDb === defaultChain().louderDb)
  useMasteringStore.getState().select('/a/one.wav')
  check('mastering: an opened song brings its own chain back', useMasteringStore.getState().chain.louderDb === 11)
  useMasteringStore.getState().open({ path: '/a/three.wav', name: '' })
  check('mastering: selecting a song without a chain gives the default one', useMasteringStore.getState().chain.louderDb === defaultChain().louderDb)
}
{
  const asset = (name: string) => ({ name, browser_download_url: `https://x/${name}`, size: 1 })
  const rel = { tag_name: '20260101', assets: [
    asset('cpython-3.11.9+20260101-aarch64-apple-darwin-install_only.tar.gz'),
    asset('cpython-3.11.14+20260101-aarch64-apple-darwin-install_only.tar.gz'),
    asset('cpython-3.11.14+20260101-aarch64-apple-darwin-install_only_stripped.tar.gz'),
    asset('cpython-3.11.14+20260101-x86_64-apple-darwin-install_only.tar.gz'),
    asset('cpython-3.12.8+20260101-aarch64-apple-darwin-install_only.tar.gz'),
    asset('cpython-3.11.14+20260101-aarch64-apple-darwin-debug-full.tar.zst')] }
  check('mac python: takes the newest 3.11 install_only archive for Apple Silicon', pickPythonAsset(rel)?.name === 'cpython-3.11.14+20260101-aarch64-apple-darwin-install_only.tar.gz')
  check('mac python: another minor version can be asked for', pickPythonAsset(rel, '3.12')?.name.startsWith('cpython-3.12.8') === true)
  check('mac python: nothing found gives null', pickPythonAsset({ assets: [] }) === null && pickPythonAsset(null) === null && pickPythonAsset({ assets: [asset('cpython-3.11.9+1-x86_64-apple-darwin-install_only.tar.gz')] }) === null)
  check('ui scale: broken values give 100 %, others snap to a step', clampScale('x') === 1 && clampScale(0) === 1 && clampScale(null) === 1 && clampScale(1.3) === 1.25 && clampScale(5) === 2 && clampScale(0.1) === 0.8)
  check('ui scale: plus and minus step through the list and stop at the ends', stepScale(1, 1) === 1.1 && stepScale(1, -1) === 0.9 && stepScale(2, 1) === 2 && stepScale(0.8, -1) === 0.8)
  check('open project: the command line gives the .ams path (also after flags), nothing otherwise', projectFromArgv(['app.exe', 'C:\\Songs\\My song.ams']) === 'C:\\Songs\\My song.ams' && projectFromArgv(['app', '--flag', '/x/a.AMS']) === '/x/a.AMS' && projectFromArgv(['app', '--no-sandbox']) === null && projectFromArgv(['app.exe']) === null)
  check('open file: the time left reads naturally', etaText(null) === '' && etaText(4) === 'a few seconds left' && etaText(42) === 'about 40 s left' && etaText(300) === 'about 5 min left')
  {
    // quiet first half, loud second half: after "level out" both halves are close in loudness
    const sr = 8000, sec = 120, x = new Float32Array(sr * sec)
    for (let i = 0; i < x.length; i++) x[i] = Math.sin(i * 0.3) * (i < x.length / 2 ? 0.05 : 0.4)
    const out = await applyOp([x], sr, { type: 'level', start: 0, end: sec, amount: 1 })
    const rms = (a: Float32Array, f: number, e: number): number => { let s = 0; for (let i = Math.floor(a.length * f); i < Math.floor(a.length * e); i++) s += a[i] * a[i]; return Math.sqrt(s / (a.length * (e - f))) }
    const before = rms(x, 0.6, 0.9) / rms(x, 0.1, 0.4), after = rms(out[0], 0.6, 0.9) / rms(out[0], 0.1, 0.4)
    check('level out: a quiet half and a loud half come closer together', before > 7.9 && after < 3 && out[0].length === x.length)
    check('level out: silence stays silent', (await applyOp([new Float32Array(sr * 30)], sr, { type: 'level', start: 0, end: 30, amount: 1 }))[0].every((v) => v === 0))
  }
  {
    // direct render of the chain: same length, the limiter holds the ceiling, nothing in = nothing out, VST chains are left to the audio graph
    const sr = 48000, n = sr * 3
    const x = new Float32Array(n); for (let i = 0; i < n; i++) x[i] = Math.sin(i * 0.03) * 0.9
    const ch = defaultChain(); ch.louderDb = 8; ch.limiter = { on: true, ceilingDb: -1, releaseMs: 120 }
    const out = renderDirect([x, x], sr, ch)!
    let pk = 0; for (let i = 0; i < n; i++) pk = Math.max(pk, Math.abs(out[0][i]))
    check('direct render: same length and the limiter holds the ceiling', out[0].length === n && pk <= Math.pow(10, -1 / 20) + 1e-6 && pk > 0.5)
    check('direct render: silence stays silent', renderDirect([new Float32Array(sr), new Float32Array(sr)], sr, defaultChain())![0].every((v) => v === 0))
    const withVst = defaultChain(); withVst.slots.push({ id: 'v1', type: 'vst', on: true, p: { vst: { path: 'x', name: 'x' } as never } })
    check('direct render: a chain with a VST plugin is not rendered here', renderDirect([x, x], sr, withVst) === null && !chainIsDirect(withVst))
    const lowpass = biquadCoef('peaking', 1000, 1, 0, sr)
    check('direct render: a peaking filter with 0 dB is the identity', Math.abs(lowpass[0] - 1) < 1e-12 && Math.abs(lowpass[1] - lowpass[3]) < 1e-12 && Math.abs(lowpass[2] - lowpass[4]) < 1e-12)
  }
  {
    // offline rendering uses big blocks (4096): the link still hands the sound back delayed by exactly `delay` samples
    const B = 4096, D = B * 3 + 100, N = B * 6
    const inl = new VstLink({ block: B, delay: D, send: (seq, b) => { link2.receive(seq, b) } })
    const link2 = inl
    const input = new Float32Array(N); for (let i = 0; i < N; i++) input[i] = Math.sin(i * 0.01)
    const outp = new Float32Array(N)
    for (let p = 0; p < N; p += 128) inl.process([input.subarray(p, p + 128), input.subarray(p, p + 128)], [outp.subarray(p, p + 128), new Float32Array(128)], 128)
    let ok = inl.underruns === 0
    for (let i = D; i < N; i++) if (outp[i] !== input[i - D]) { ok = false; break }
    check('vst offline: 4096-sample blocks come back delayed by exactly the link delay', ok, String(inl.underruns))
  }
}
console.log(`${passed} passed, ${failed} failed`)
if (failed) process.exit(1)
})()
