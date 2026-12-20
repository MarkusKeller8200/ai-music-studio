// Big WAV files are read in pieces and converted straight to float samples: decodeAudioData needs the whole file as one
// array buffer (fails above about 1.5 GB) and decodes it in one long step without any progress.
export interface WavInfo { float: boolean; channels: number; rate: number; bits: number; dataStart: number; dataBytes: number }

export function parseWavHeader(b: Uint8Array, fileSize: number): WavInfo | null {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength)
  const tag = (o: number): string => String.fromCharCode(b[o], b[o + 1], b[o + 2], b[o + 3])
  if (b.length < 44 || tag(0) !== 'RIFF' || tag(8) !== 'WAVE') return null
  let fmt: { float: boolean; channels: number; rate: number; bits: number } | null = null
  let o = 12
  while (o + 8 <= b.length) {
    const id = tag(o), size = v.getUint32(o + 4, true)
    if (id === 'fmt ' && o + 8 + 16 <= b.length) {
      let code = v.getUint16(o + 8, true)
      if (code === 0xfffe && size >= 26 && o + 8 + 26 <= b.length) code = v.getUint16(o + 8 + 24, true)   // extensible: real format in the sub-format
      fmt = { float: code === 3, channels: v.getUint16(o + 10, true), rate: v.getUint32(o + 12, true), bits: v.getUint16(o + 22, true) }
      if (code !== 1 && code !== 3) return null
    } else if (id === 'data') {
      if (!fmt) return null
      const start = o + 8
      // a streamed file can carry 0 or 0xFFFFFFFF as the size: take what is really there
      const bytes = size === 0 || size === 0xffffffff || start + size > fileSize ? fileSize - start : size
      return { ...fmt, dataStart: start, dataBytes: bytes }
    }
    o += 8 + size + (size & 1)
  }
  return null
}

export const wavSupported = (w: WavInfo): boolean =>
  w.channels >= 1 && w.channels <= 8 && w.rate >= 8000 && (w.float ? w.bits === 32 : [16, 24, 32].includes(w.bits))

/** Converts whole frames of `bytes` into out[channel][at + frame]; returns the number of frames. Mono is copied to both sides. */
export function convertPcm(bytes: Uint8Array, w: WavInfo, out: Float32Array[], at: number): number {
  const bps = w.bits / 8, frame = bps * w.channels
  const frames = Math.floor(bytes.length / frame)
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const L = out[0], R = out[1]
  const sample = (p: number): number => {
    if (w.float) return v.getFloat32(p, true)
    if (w.bits === 16) return v.getInt16(p, true) / 32768
    if (w.bits === 24) return ((bytes[p] | (bytes[p + 1] << 8) | (bytes[p + 2] << 16)) << 8 >> 8) / 8388608
    return v.getInt32(p, true) / 2147483648
  }
  for (let i = 0; i < frames; i++) {
    const p = i * frame
    const l = sample(p)
    L[at + i] = l
    R[at + i] = w.channels === 1 ? l : sample(p + bps)
  }
  return frames
}

/** Header of a 32-bit float stereo WAV of `frames` frames; RF64 when the data does not fit the 4 GB of a plain WAV (a 3.4 hour song is 4.7 GB). */
export function wavFloatHeader(frames: number, rate: number): Uint8Array {
  const dataBytes = frames * 8
  const rf64 = dataBytes + 36 > 0xffffffff
  const len = rf64 ? 80 : 44
  const b = new Uint8Array(len), v = new DataView(b.buffer)
  const str = (o: number, s: string): void => { for (let i = 0; i < s.length; i++) b[o + i] = s.charCodeAt(i) }
  const u64 = (o: number, n: number): void => { v.setUint32(o, n % 0x100000000, true); v.setUint32(o + 4, Math.floor(n / 0x100000000), true) }
  let o = 0
  if (rf64) {
    str(0, 'RF64'); v.setUint32(4, 0xffffffff, true); str(8, 'WAVE')
    str(12, 'ds64'); v.setUint32(16, 28, true); u64(20, len - 8 + dataBytes); u64(28, dataBytes); u64(36, frames); v.setUint32(44, 0, true)
    o = 48
  } else {
    str(0, 'RIFF'); v.setUint32(4, 36 + dataBytes, true); str(8, 'WAVE'); o = 12
  }
  str(o, 'fmt '); v.setUint32(o + 4, 16, true); v.setUint16(o + 8, 3, true); v.setUint16(o + 10, 2, true)
  v.setUint32(o + 12, rate, true); v.setUint32(o + 16, rate * 8, true); v.setUint16(o + 20, 8, true); v.setUint16(o + 22, 32, true)
  str(o + 24, 'data'); v.setUint32(o + 28, rf64 ? 0xffffffff : dataBytes, true)
  return b
}

/** "about 3 min left" for the opening bar */
export function etaText(sec: number | null): string {
  if (sec == null || !isFinite(sec)) return ''
  if (sec < 10) return 'a few seconds left'
  if (sec < 90) return `about ${Math.round(sec / 10) * 10} s left`
  return `about ${Math.round(sec / 60)} min left`
}
