// Under a finished take: "Hear all voices" sings an excerpt (about 12 s, the part with the most singing) of the song with
// every voice of the Vocal Editor, one after the other; the clips appear as they are ready and can be played right away.
// "Sing the whole song" on a clip makes the full song with that voice (saved in the Library).
import React, { useEffect, useRef, useState } from 'react'
import { api, type MusicJob, type MusicResult } from '../../lib/api'
import { tr } from '../../i18n/tr'
import { TakeRow } from './TakeRow'

type Clip = MusicResult & { voice?: string; voice_name?: string; preview?: boolean }
type Full = { state: 'working' | 'done' | 'error'; clip?: Clip; msg?: string }

type SingerVoice = { id: string; name: string; singer?: string; description: string; gender: string }
const KEY = 'ams-audition-voices'
/** the voices ticked last time (null = never chosen: all of them) */
function savedChoice(): string[] | null {
  try { const v = JSON.parse(localStorage.getItem(KEY) ?? 'null'); return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : null } catch { return null }
}
const voiceLabel = (v: SingerVoice): string => `${v.singer ?? v.name}${v.id.endsWith('-2') ? ' 2' : ''} · ${v.description}`

const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms))

export function VoiceAudition({ path, libraryId, title }: { path: string; libraryId?: string | null; title: string }): React.ReactElement {
  const [jobId, setJobId] = useState<string | null>(null)
  const [job, setJob] = useState<MusicJob | null>(null)
  const [error, setError] = useState('')
  const [full, setFull] = useState<Record<string, Full>>({})
  const [voices, setVoices] = useState<SingerVoice[]>([])
  const [chosen, setChosen] = useState<string[] | null>(savedChoice)    // null = all voices
  const alive = useRef(true)
  // time display: when the job started, and when each clip was finished (the first clip also holds the one-time vocal separation)
  const [now, setNow] = useState(Date.now())
  const startedAt = useRef(0)
  const marks = useRef<number[]>([])
  useEffect(() => { api.singer.builtin().then((b) => setVoices((b.voices ?? []) as SingerVoice[])).catch(() => setVoices([])) }, [])
  const ids = voices.map((v) => v.id)
  const picked = chosen === null ? ids : chosen.filter((x) => ids.includes(x))
  const choose = (next: string[]): void => {
    setChosen(next)
    try { localStorage.setItem(KEY, JSON.stringify(next)) } catch { /* the choice is just not remembered */ }
  }
  useEffect(() => { alive.current = true; return () => { alive.current = false } }, [])

  // follow the audition job
  useEffect(() => {
    if (!jobId) return
    let stop = false
    void (async () => {
      while (!stop && alive.current) {
        try {
          const j = await api.music.job(jobId)
          if (stop || !alive.current) return
          setJob(j)
          if (j.status === 'done' || j.status === 'error' || j.status === 'cancelled') return
        } catch { /* the backend is busy: ask again */ }
        await sleep(3000)
      }
    })()
    return () => { stop = true }
  }, [jobId])

  const start = async (): Promise<void> => {
    setError(''); setJob(null)
    startedAt.current = Date.now(); marks.current = []
    try {
      const r = await api.music.revoice({ audio_file: path, mode: 'preview', voices: picked.length === ids.length ? [] : picked, title, library_id: libraryId ?? null })
      setJobId(r.jobId)
    } catch (e) { setError(e instanceof Error ? e.message : String(e)) }
  }

  const stop = async (): Promise<void> => { if (jobId) await api.music.cancel(jobId).catch(() => undefined) }

  const singFull = async (c: Clip): Promise<void> => {
    const v = c.voice ?? ''
    setFull((f) => ({ ...f, [v]: { state: 'working' } }))
    try {
      const r = await api.music.revoice({ audio_file: path, voices: [v], mode: 'full', title, library_id: libraryId ?? null })
      for (;;) {
        await sleep(4000)
        if (!alive.current) return
        const j = await api.music.job(r.jobId).catch(() => null)
        if (!j) continue
        if (j.status === 'done' && j.results[0]) { setFull((f) => ({ ...f, [v]: { state: 'done', clip: j.results[0] as Clip } })); return }
        if (j.status === 'error' || j.status === 'cancelled' || (j.status === 'done' && !j.results[0])) {
          setFull((f) => ({ ...f, [v]: { state: 'error', msg: j.error || j.warnings?.[0] || j.stage_text || '' } })); return
        }
      }
    } catch (e) { setFull((f) => ({ ...f, [v]: { state: 'error', msg: e instanceof Error ? e.message : String(e) } })) }
  }

  const done = job?.progress?.done ?? 0
  useEffect(() => { while (marks.current.length < done) marks.current.push(Date.now()) }, [done])
  useEffect(() => {
    if (!jobId || !(job ? job.status === 'queued' || job.status === 'running' : true)) return
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [jobId, job])
  const clock = (ms: number): string => { const s = Math.max(0, Math.round(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` }
  // the time left is only known from the second clip on: the first one holds the separation
  const timeInfo = (): string => {
    if (!startedAt.current) return ''
    const m = marks.current
    const sinceLast = now - (m.length ? m[m.length - 1] : startedAt.current)
    let text = `${clock(sinceLast)}`
    const total = job?.progress?.total ?? 0
    if (m.length >= 2 && total > m.length) {
      const per = (m[m.length - 1] - m[0]) / (m.length - 1)
      text += ` · ${tr('about')} ${clock(per * (total - m.length) - sinceLast)} ${tr('left')}`
    } else if (m.length < 2) text += ` · ${tr('the first clip takes longer (vocal separation)')}`
    return ` · ${text}`
  }
  const running = job ? job.status === 'queued' || job.status === 'running' : !!jobId
  const clips = (job?.results ?? []) as Clip[]
  return (
    <div style={{ margin: '2px 0 6px 8px', fontSize: 11 }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        {!running && (
          <button className="btn btn-ghost" style={{ fontSize: 11 }} onClick={() => void start()} disabled={voices.length > 0 && picked.length === 0}
            title={tr('Sings a short excerpt (about 12 seconds, the part with the most singing) with every voice, one after the other. Play the clips as they appear; the whole song comes with one more click.')}>
            🎤 {tr(jobId ? 'Hear the voices again' : 'Hear the voices')}{voices.length > 0 ? ` (${picked.length === ids.length ? tr('all') + ' ' : ''}${picked.length})` : ''}
          </button>
        )}
        {running && (
          <>
            <span style={{ color: 'var(--text-muted)' }}>{job?.stage_text || tr('Starting')}{job?.progress ? ` (${job.progress.done}/${job.progress.total})` : ''}{timeInfo()}</span>
            <button className="btn btn-ghost" style={{ fontSize: 11 }} onClick={() => void stop()}>■ {tr('Stop')}</button>
          </>
        )}
        {job?.status === 'error' && <span style={{ color: 'var(--red)' }}>{job.error}</span>}
        {error && <span style={{ color: 'var(--red)' }}>{error}</span>}
      </div>
      {!running && voices.length > 0 && (
        <details style={{ margin: '4px 0' }}>
          <summary style={{ cursor: 'pointer' }}>{tr('Choose the voices')}: {picked.length} {tr('of')} {voices.length}</summary>
          <div style={{ display: 'flex', gap: 6, margin: '4px 0', flexWrap: 'wrap' }}>
            <button className="btn btn-ghost" style={{ fontSize: 11 }} onClick={() => choose(ids)}>{tr('All')}</button>
            <button className="btn btn-ghost" style={{ fontSize: 11 }} onClick={() => choose([])}>{tr('None')}</button>
            <button className="btn btn-ghost" style={{ fontSize: 11 }} onClick={() => choose(voices.filter((v) => v.gender === 'female').map((v) => v.id))}>{tr('Women')}</button>
            <button className="btn btn-ghost" style={{ fontSize: 11 }} onClick={() => choose(voices.filter((v) => v.gender === 'male').map((v) => v.id))}>{tr('Men')}</button>
          </div>
          <div style={{ maxHeight: 220, overflowY: 'auto', display: 'grid', gap: 2 }}>
            {voices.map((v) => (
              <label key={v.id} style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <input type="checkbox" checked={picked.includes(v.id)}
                  onChange={(e) => choose(e.target.checked ? [...picked, v.id] : picked.filter((x) => x !== v.id))} />
                {voiceLabel(v)}
              </label>
            ))}
          </div>
        </details>
      )}
      {clips.map((c) => {
        const f = full[c.voice ?? '']
        return (
          <div key={c.audio_file}>
            <TakeRow path={c.audio_file} name={<span>🎤 {c.voice_name ?? c.voice}</span>} meta={tr('excerpt')}
              actions={
                <button className="btn btn-ghost" style={{ fontSize: 11 }} disabled={f?.state === 'working'} onClick={() => void singFull(c)}
                  title={tr('Make the whole song with this voice. It is saved in the Library.')}>
                  {f?.state === 'working' ? tr('Singing the whole song…') : `🎤 ${tr('Sing the whole song')}`}
                </button>
              } />
            {f?.state === 'error' && <div style={{ color: 'var(--red)', padding: '2px 8px' }}>{f.msg}</div>}
            {f?.state === 'done' && f.clip && (
              <TakeRow path={f.clip.audio_file} name={<span>✓ {f.clip.title ?? ''}</span>} meta={tr('saved in the Library')}
                actions={<button className="btn btn-ghost" style={{ fontSize: 11 }} onClick={() => window.api.shell.openPath(f.clip!.audio_file)}>⋯</button>} />
            )}
          </div>
        )
      })}
      {job?.warnings?.length ? <div style={{ color: 'var(--text-muted)', padding: '2px 8px' }}>{job.warnings.join(' · ')}</div> : null}
    </div>
  )
}
