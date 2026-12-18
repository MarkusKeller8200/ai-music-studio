// Interface size (Settings → General): zoom of the whole app, for small or high-resolution screens.
// Ctrl / Cmd + "+", "-" and 0 change it too. The value is kept in localStorage and applied at the start.
const KEY = 'ams-ui-scale'
export const UI_SCALES = [0.8, 0.9, 1, 1.1, 1.25, 1.5, 1.75, 2] as const

/** Nearest allowed step for any stored or typed value (unknown / broken values give 1). */
export function clampScale(v: unknown): number {
  const n = Number(v)
  if (!Number.isFinite(n) || n <= 0) return 1
  return UI_SCALES.reduce((best, s) => (Math.abs(s - n) < Math.abs(best - n) ? s : best), 1 as number)
}

/** The step above (dir 1) or below (dir -1) the current one; stays at the ends. */
export function stepScale(cur: number, dir: 1 | -1): number {
  const i = UI_SCALES.indexOf(clampScale(cur) as (typeof UI_SCALES)[number])
  return UI_SCALES[Math.min(UI_SCALES.length - 1, Math.max(0, i + dir))]
}

export function storedScale(): number {
  try { return clampScale(localStorage.getItem(KEY)) } catch { return 1 }
}

export function applyScale(v: number, save = true): number {
  const s = clampScale(v)
  const wf = (window as unknown as { electron?: { webFrame?: { setZoomFactor: (f: number) => void } } }).electron?.webFrame
  if (wf) wf.setZoomFactor(s)
  else document.documentElement.style.setProperty('zoom', String(s)) // browser preview without Electron
  if (save) { try { localStorage.setItem(KEY, String(s)) } catch { /* private mode */ } }
  window.dispatchEvent(new CustomEvent('ams-ui-scale', { detail: s }))
  return s
}

/** At start: apply the stored size and listen for Ctrl/Cmd + + / - / 0. */
export function initUiScale(): void {
  const s = storedScale()
  if (s !== 1) applyScale(s, false)
  window.addEventListener('keydown', (e) => {
    if (!(e.ctrlKey || e.metaKey) || e.altKey) return
    const k = e.key
    if (k === '+' || k === '=') { e.preventDefault(); applyScale(stepScale(storedScale(), 1)) }
    else if (k === '-' || k === '_') { e.preventDefault(); applyScale(stepScale(storedScale(), -1)) }
    else if (k === '0') { e.preventDefault(); applyScale(1) }
  })
}
