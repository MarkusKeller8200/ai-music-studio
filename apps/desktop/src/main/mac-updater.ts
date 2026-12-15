import { app, BrowserWindow, ipcMain, net } from 'electron'
import { spawn, execFile } from 'child_process'
import { createWriteStream, existsSync, mkdirSync, mkdtempSync, writeFileSync, chmodSync } from 'fs'
import { tmpdir } from 'os'
import { dirname, join } from 'path'
import { pipeline } from 'stream/promises'
import { Readable } from 'stream'
import log from 'electron-log'
import { pickMacUpdate, swapScript, type ReleaseInfo } from './macUpdateLogic'

const RELEASES = 'https://api.github.com/repos/pierrecinema/ai-music-studio/releases/latest'

/** The Mac updater. The app is not signed by Apple, so the built-in Electron updater does not work on the Mac. This one
 *  reads the GitHub releases, downloads the Mac zip itself (a file that the app downloads gets no "from the internet"
 *  mark, so there is no warning), swaps the app after it has quit and starts it again. Same events as the Windows one. */
export function setupMacUpdater(win: BrowserWindow, stopBackend: () => Promise<void>): void {
  const send = (event: string, data?: unknown): void => { if (!win.isDestroyed()) win.webContents.send(event, data) }
  let pending: { version: string; url: string; size: number } | null = null
  let readyApp = ''

  const check = async (manual: boolean): Promise<void> => {
    send('update:checking')
    try {
      const r = await net.fetch(RELEASES, { headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'AIMusicStudio-updater' } })
      if (!r.ok) throw new Error(`GitHub answered ${r.status}`)
      const upd = pickMacUpdate((await r.json()) as ReleaseInfo, app.getVersion())
      if (!upd) { send('update:not-available'); return }
      pending = { version: upd.version, url: upd.asset.browser_download_url, size: upd.asset.size }
      send('update:available', { version: upd.version })
    } catch (e) {
      log.warn('mac update check failed', e)
      if (manual) send('update:error', String((e as Error).message ?? e).split('\n')[0].slice(0, 300))
    }
  }

  const run = (cmd: string, args: string[]): Promise<void> =>
    new Promise((res, rej) => execFile(cmd, args, (err, _o, stderr) => (err ? rej(new Error(`${cmd}: ${stderr || err.message}`)) : res())))

  const download = async (): Promise<void> => {
    if (!pending) return
    try {
      const dir = mkdtempSync(join(tmpdir(), 'ams-update-'))
      const zip = join(dir, 'update.zip')
      const r = await net.fetch(pending.url, { headers: { 'User-Agent': 'AIMusicStudio-updater' } })
      if (!r.ok || !r.body) throw new Error(`Download failed (${r.status})`)
      const total = pending.size || Number(r.headers.get('content-length')) || 0
      let got = 0, last = 0
      const body = Readable.fromWeb(r.body as never)
      body.on('data', (c: Buffer) => {
        got += c.length
        const now = Date.now()
        if (total && now - last > 400) { last = now; send('update:progress', { percent: Math.round((got / total) * 100), bytesPerSecond: 0 }) }
      })
      await pipeline(body, createWriteStream(zip))
      if (total && got < total * 0.98) throw new Error('The download is incomplete. Please try again.')
      const out = join(dir, 'app')
      mkdirSync(out)
      await run('/usr/bin/ditto', ['-x', '-k', zip, out])
      const appPath = join(out, 'AI Music Studio.app')
      if (!existsSync(join(appPath, 'Contents', 'Info.plist'))) throw new Error('The update file does not contain the app.')
      readyApp = appPath
      send('update:progress', { percent: 100, bytesPerSecond: 0 })
      send('update:downloaded', { version: pending.version })
    } catch (e) {
      log.warn('mac update download failed', e)
      send('update:error', String((e as Error).message ?? e).split('\n')[0].slice(0, 300))
    }
  }

  const install = async (): Promise<void> => {
    if (!readyApp) return
    // where the running app lives: .../AI Music Studio.app/Contents/MacOS/AI Music Studio
    const target = dirname(dirname(dirname(process.execPath)))
    if (!target.endsWith('.app')) { send('update:error', 'The app is not running from an .app folder, so it cannot update itself.'); return }
    try { await stopBackend() } catch (e) { log.warn('stopping the backend before the update failed', e) }
    const script = join(dirname(readyApp), 'swap.sh')
    writeFileSync(script, swapScript())
    chmodSync(script, 0o755)
    const logFile = join(app.getPath('userData'), 'mac-update.log')
    spawn('/bin/bash', [script, String(process.pid), readyApp, target, logFile], { detached: true, stdio: 'ignore' }).unref()
    app.quit()
  }

  ipcMain.handle('updater:check', () => check(true))
  ipcMain.handle('updater:download', () => download())
  ipcMain.handle('updater:install', () => install())

  setTimeout(() => void check(false), 5000)
  setInterval(() => void check(false), 24 * 60 * 60 * 1000)
}
