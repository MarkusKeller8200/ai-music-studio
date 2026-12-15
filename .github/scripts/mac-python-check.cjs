// Mac check: the app's own Python (python-build-standalone) is picked, downloaded, unpacked and works:
// the same file selection as the app (apps/desktop/src/main/macPythonLogic.ts, bundled by the workflow).
const { execFileSync } = require('child_process')
const fs = require('fs')
const os = require('os')
const path = require('path')
const { pickPythonAsset, PBS_RELEASE_API } = require(process.argv[2])

;(async () => {
  const rel = await (await fetch(PBS_RELEASE_API, { headers: { 'User-Agent': 'AI-Music-Studio-ci' } })).json()
  const asset = pickPythonAsset(rel)
  if (!asset) { console.error('::error::no Python 3.11 asset found in', rel.tag_name); process.exit(1) }
  console.log('picked', asset.name, asset.size)
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ams-py-'))
  const file = path.join(tmp, asset.name)
  fs.writeFileSync(file, Buffer.from(await (await fetch(asset.browser_download_url, { headers: { 'User-Agent': 'AI-Music-Studio-ci' } })).arrayBuffer()))
  execFileSync('/usr/bin/tar', ['-xzf', file, '-C', tmp], { stdio: 'inherit' })
  const py = path.join(tmp, 'python', 'bin', 'python3.11')
  const run = (args) => execFileSync(py, args, { encoding: 'utf-8' }).trim()
  console.log(run(['--version']))
  console.log(run(['-c', 'import ssl, sqlite3, venv, ctypes; print("modules ok", ssl.OPENSSL_VERSION)']))
  const venv = path.join(tmp, 'venv')
  run(['-m', 'venv', venv])
  const vpy = path.join(venv, 'bin', 'python')
  console.log(execFileSync(vpy, ['-m', 'pip', 'install', '--quiet', 'numpy'], { encoding: 'utf-8' }).trim() || 'pip install ok')
  console.log(execFileSync(vpy, ['-c', 'import numpy; print("numpy", numpy.__version__)'], { encoding: 'utf-8' }).trim())
})().catch((e) => { console.error('::error::' + e.message); process.exit(1) })
