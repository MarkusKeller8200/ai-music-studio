// Platform-dependent paths and interpreter command lines.
//
// Windows: a virtual environment keeps its Python in <venv>\Scripts\python.exe and its packages in
// <venv>\Lib\site-packages. Every other system uses <venv>/bin/python and
// <venv>/lib/python3.X/site-packages. engines.ts asks for these in a dozen places, so they live here
// once: with the Windows spelling everywhere, an engine installed on Linux was never found, and
// server-manager.ts then could not tell the backend where its engines are (AMS_*_PYTHON).
//
// Nothing in this file imports Electron: the unit tests run in plain node (tests/studio.test.ts).
import { readdirSync, readFileSync } from 'fs'
import { join } from 'path'

export const isWindows = (platform: string = process.platform): boolean => platform === 'win32'

/** the Python of an environment created with `python -m venv` */
export function venvPythonPath(dir: string, platform: string = process.platform): string {
  return isWindows(platform) ? join(dir, 'Scripts', 'python.exe') : join(dir, 'bin', 'python')
}

/** the environment's Python version ("3.11") from its pyvenv.cfg, or null when it says nothing */
export function pythonMinorFromVenv(pyvenvCfg: string): string | null {
  const m = /^\s*(?:version_info|version)\s*=\s*(\d+)\.(\d+)/m.exec(pyvenvCfg)
  return m ? `${m[1]}.${m[2]}` : null
}

/** the version out of `python --version` ("Python 3.11.9" -> 3.11.9 and the minor 11), null when it says nothing */
export function pythonVersionFromOutput(output: string): { version: string; minor: number } | null {
  const m = /Python (\d+)\.(\d+)\.(\d+)/.exec(output)
  return m ? { version: `${m[1]}.${m[2]}.${m[3]}`, minor: Number(m[2]) } : null
}

/** the AI Instruments (MIDI-DDSP) run on TensorFlow 2.15, which has wheels for Python 3.9 to 3.11 only */
export function isAiInstrumentsPython(minor: number | null): boolean {
  return minor !== null && minor >= 9 && minor <= 11
}

/** where a virtual environment keeps its packages — engines.ts checks this to see whether an engine is there */
export function sitePackagesPath(dir: string, platform: string = process.platform): string {
  if (isWindows(platform)) return join(dir, 'Lib', 'site-packages')
  try {
    const minor = pythonMinorFromVenv(readFileSync(join(dir, 'pyvenv.cfg'), 'utf-8'))
    if (minor) return join(dir, 'lib', `python${minor}`, 'site-packages')
  } catch { /* no pyvenv.cfg: the environment was made by another tool */ }
  try {
    // no pyvenv.cfg (uv, conda, a system package): take the folder that is really there
    const folder = readdirSync(join(dir, 'lib')).filter((n) => /^python3\.\d+$/.test(n)).sort().reverse()[0]
    if (folder) return join(dir, 'lib', folder, 'site-packages')
  } catch { /* not created yet */ }
  return join(dir, 'lib', 'python3', 'site-packages')
}

/** ".exe" on Windows, "" everywhere else */
export const execSuffix = (platform: string = process.platform): string => (isWindows(platform) ? '.exe' : '')

/** Interpreters to try, in order of preference. Every engine needs Python 3.10 to 3.12 (3.13 has no
 *  wheels for several of them yet), so the newest supported version comes first. */
export function pythonCandidates(platform: string = process.platform): Array<[string, string[]]> {
  if (isWindows(platform)) {
    return [['py', ['-3.11']], ['py', ['-3.12']], ['py', ['-3.10']], ['py', ['-3.13']], ['py', ['-3']], ['python', []], ['python3', []]]
  }
  return [['python3.11', []], ['python3.12', []], ['python3.10', []], ['python3', []]]
}

/** What to tell a user whose machine has no Python 3.10 to 3.12. The app installs its own Python on
 *  Windows only, so elsewhere the sentence must name the package manager of his distribution —
 *  /etc/os-release is read by the caller and its text passed in. */
export function pythonGuidance(platform: string, osRelease: string): string {
  if (isWindows(platform)) {
    return 'Install Python 3.11 from python.org (it can stay next to your other Python) and try again.'
  }
  const id = (/^\s*ID\s*=\s*"?([\w.]+)"?/m.exec(osRelease)?.[1] ?? '').toLowerCase()
  const like = (/^\s*ID_LIKE\s*=\s*"?([\w. ]+)"?/m.exec(osRelease)?.[1] ?? '').toLowerCase()
  const family = id || like
  if (family.includes('nixos')) {
    return 'NixOS keeps Python in the Nix store: start the app from a shell that has one (nix shell nixpkgs#python311), or set the interpreter under Settings → AI Engines.'
  }
  if (family.includes('debian') || family.includes('ubuntu')) {
    return 'Install it with your package manager: apt install python3-venv python3-pip (the venv module is a package of its own on Debian and Ubuntu).'
  }
  if (family.includes('arch')) return 'Install it with your package manager: pacman -S python.'
  if (family.includes('fedora') || family.includes('rhel') || family.includes('centos')) return 'Install it with your package manager: dnf install python3.'
  if (family.includes('suse')) return 'Install it with your package manager: zypper install python311.'
  return 'Install Python 3.10 to 3.12 with your package manager (including the venv module), or set the interpreter under Settings → AI Engines.'
}

/** Folders where Homebrew and friends keep command line tools (ffmpeg, python). A Mac app started from the
 *  Dock or Finder only gets /usr/bin:/bin:/usr/sbin:/sbin, so without these the Stems split cannot find ffmpeg. */
export const MAC_TOOL_DIRS = ['/opt/homebrew/bin', '/opt/homebrew/sbin', '/usr/local/bin', '/usr/local/sbin']

/** `current` PATH with the Mac tool folders added at the end (nothing changes on other systems or when they are there) */
export function pathWithToolDirs(current: string | undefined, platform: string = process.platform): string {
  const have = (current ?? '').split(':').filter(Boolean)
  if (platform !== 'darwin') return current ?? ''
  const extra = MAC_TOOL_DIRS.filter((d) => !have.includes(d))
  return [...have, ...extra].join(':')
}

/** the project (.ams) a command line asks to open: a double-click on a project file passes its path as an argument */
export function projectFromArgv(argv: string[]): string | null {
  for (const a of argv.slice(1)) {
    if (!a || a.startsWith('-')) continue
    if (/\.ams$/i.test(a)) return a
  }
  return null
}
