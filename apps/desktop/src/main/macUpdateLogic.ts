// The Mac update (no Electron imports, so it can be tested): the app is not signed by Apple yet, and the built-in
// updater of Electron refuses unsigned apps on the Mac. So the Mac app looks at the GitHub releases itself.

export interface ReleaseAsset { name: string; browser_download_url: string; size: number }
export interface ReleaseInfo { tag_name: string; draft?: boolean; prerelease?: boolean; assets: ReleaseAsset[] }

/** true when version `a` is newer than `b` ("1.0.127" > "1.0.126"; a leading "v" is ignored) */
export function isNewer(a: string, b: string): boolean {
  const n = (v: string): number[] => v.replace(/^v/i, '').split(/[.+-]/).slice(0, 3).map((x) => parseInt(x, 10) || 0)
  const x = n(a), y = n(b)
  for (let i = 0; i < 3; i++) {
    const d = (x[i] ?? 0) - (y[i] ?? 0)
    if (d !== 0) return d > 0
  }
  return false
}

/** the update the Mac app offers: the newest release that has a Mac zip, and only if it is newer than the running app */
export function pickMacUpdate(rel: ReleaseInfo | null | undefined, current: string): { version: string; asset: ReleaseAsset } | null {
  if (!rel || rel.draft || !rel.tag_name) return null
  const asset = rel.assets?.find((a) => /^AIMusicStudio-.*mac-arm64\.zip$/i.test(a.name))
  if (!asset) return null
  const version = rel.tag_name.replace(/^v/i, '')
  return isNewer(version, current) ? { version, asset } : null
}

/** The shell script that swaps the app after it has quit: moves the old app away, copies the new one in (with an
 *  administrator prompt only if the normal way is refused), removes the old one and starts the new one. */
export function swapScript(): string {
  return `#!/bin/bash
# args: pid of the running app, new app, target app, log file
PID="$1"; NEW="$2"; TARGET="$3"; LOG="$4"
exec >> "$LOG" 2>&1
echo "update $(date)"
for i in $(seq 1 60); do kill -0 "$PID" 2>/dev/null || break; sleep 1; done
OLD="$TARGET.old-$$"
swap() {
  mv "$TARGET" "$OLD" || return 1
  if ditto "$NEW" "$TARGET"; then xattr -cr "$TARGET" 2>/dev/null; rm -rf "$OLD"; return 0; fi
  rm -rf "$TARGET"; mv "$OLD" "$TARGET"; return 1
}
if ! swap; then
  echo "normal swap failed, asking for the administrator password"
  CMD="mv '$TARGET' '$OLD' && ditto '$NEW' '$TARGET' && xattr -cr '$TARGET' && rm -rf '$OLD'"
  /usr/bin/osascript -e "do shell script \\"$CMD\\" with administrator privileges" || echo "swap failed"
fi
rm -rf "$(dirname "$NEW")"
open "$TARGET"
`
}
