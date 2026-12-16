// Under a finished take: "Hear all voices" sings an excerpt (about 20 s, the part with the most singing) of the song with
// every voice of the Vocal Editor, one after the other; the clips appear as they are ready and can be played right away.
// "Sing the whole song" on a clip makes the full song with that voice (saved in the Library).
import React, { useEffect, useRef, useState } from 'react'
import { api, type MusicJob, type MusicResult } from '../../lib/api'
import { tr } from '../../i18n/tr'
import { TakeRow } from './TakeRow'

type Clip = MusicResult & { voice?: string; voice_name?: string; preview?: boolean }
type Full = { state: 'working' | 'done' | 'error'; clip?: Clip; msg?: string }

const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms))

export function VoiceAudition({ path, libraryId, title }: { path: string; libraryId?: string | null; title: string }): React.ReactElement {
  const [jobId, setJobId] = useState<string | null>(null)
  const [job, setJob] = useState<MusicJob | null>(null)
  const [error, setError] = useState('')
  const [full, setFull] = useState<Record<string, Full>>({})
  const alive = useRef(true)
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
    try {
      const r = await api.music.revoice({ audio_file: path, mode: 'preview', title, library_id: libraryId ?? null })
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

  const running = job ? job.status === 'queued' || job.status === 'running' : !!jobId
  const clips = (job?.results ?? []) as Clip[]
  return (
    <div style={{ margin: '2px 0 6px 8px', fontSize: 11 }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        {!running && (
          <button className="btn btn-ghost" style={{ fontSize: 11 }} onClick={() => void start()}
            title={tr('Sings a short excerpt (about 20 seconds, the part with the most singing) with every voice, one after the other. Play the clips as they appear; the whole song comes with one more click.')}>
            🎤 {tr(jobId ? 'Hear all voices again' : 'Hear all voices')}
          </button>
        )}
        {running && (
          <>
            <span style={{ color: 'var(--text-muted)' }}>{job?.stage_text || tr('Starting')}{job?.progress ? ` (${job.progress.done}/${job.progress.total})` : ''}</span>
            <button className="btn btn-ghost" style={{ fontSize: 11 }} onClick={() => void stop()}>■ {tr('Stop')}</button>
          </>
        )}
        {job?.status === 'error' && <span style={{ color: 'var(--red)' }}>{job.error}</span>}
        {error && <span style={{ color: 'var(--red)' }}>{error}</span>}
      </div>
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
