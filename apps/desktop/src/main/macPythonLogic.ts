// The Mac has no silent Python installer (the python.org package asks for an administrator password), so the app
// unpacks its own Python from a standalone build (python-build-standalone, Apple Silicon) into its data folder.
// This file is only the pure part: which file of a GitHub release to take. Used by engines.ts and the Mac check in CI.

export interface ReleaseAsset { name: string; browser_download_url: string; size?: number }
export interface ReleaseInfo { tag_name?: string; assets?: ReleaseAsset[] }

export const PBS_RELEASE_API = 'https://api.github.com/repos/astral-sh/python-build-standalone/releases/latest'

/** the "install_only" archive of Python <minor> (for example "3.11") for Apple Silicon, the newest patch version of it */
export function pickPythonAsset(release: ReleaseInfo | null | undefined, minor = '3.11'): ReleaseAsset | null {
  if (!release || !Array.isArray(release.assets)) return null
  const esc = minor.replace(/\./g, '\\.')
  const re = new RegExp(`^cpython-${esc}\\.(\\d+)\\+\\d+-aarch64-apple-darwin-install_only\\.tar\\.gz$`)
  let best: { a: ReleaseAsset; patch: number } | null = null
  for (const a of release.assets) {
    const m = re.exec(a.name ?? '')
    if (m && a.browser_download_url && (!best || Number(m[1]) > best.patch)) best = { a, patch: Number(m[1]) }
  }
  return best?.a ?? null
}
