// Worker: renders a piece of audio through the mastering chain (direct.ts) off the interface thread.
import { renderDirect } from './direct'
import type { Chain } from './chain'

interface Job { id: number; ch: Float32Array[]; sr: number; chain: Chain }

self.onmessage = (e: MessageEvent<Job>): void => {
  const { id, ch, sr, chain } = e.data
  try {
    const out = renderDirect(ch, sr, chain)
    if (!out) { (self as unknown as Worker).postMessage({ id, ok: false, error: 'chain needs the audio graph' }); return }
    ;(self as unknown as Worker).postMessage({ id, ok: true, out }, out.map((x) => x.buffer))
  } catch (err) {
    ;(self as unknown as Worker).postMessage({ id, ok: false, error: (err as Error).message })
  }
}
