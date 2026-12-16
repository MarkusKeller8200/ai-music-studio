# Notes for Claude

## Releases (standing instruction from the owner)

The owner does not want to do anything by hand for a release: every new version must show up in the
in-app update right away. For every new version:

1. Bump `apps/desktop/package.json` `version`, run `pnpm test` and `pnpm typecheck` in `apps/desktop`.
   Add a section `## <version>` at the top of `CHANGELOG.md` (English, user-facing: what is new, what was fixed).
   The release workflow fails without it and puts it on the GitHub release page. The README's "What's new" section shows only the newest version (replace it, do not add a list of old versions; the full history is the changelog).
2. Bring the change into `main` (from a cloud session: push the work branch, open a pull request and switch on
   auto-merge (merge commit) so it merges itself as soon as its checks are green; if auto-merge is not possible, merge
   it yourself as soon as they are green).
3. The release starts by itself: **Release Windows EXE** (`.github/workflows/release.yml`) runs on every push to `main`
   that changes `apps/desktop/package.json` and releases the version in it when its tag `v<version>` does not exist
   yet: it builds the installer and creates the tag and the GitHub release with `latest.yml`, which the in-app updater
   reads (the app checks at start and once a day; during development the owner presses Check for updates). Only if it did not run, start it by hand (`workflow_dispatch`, `version`
   without the `v`).
4. Check that the run succeeded and the release exists, then tell the owner, with a short changelog summary in German
   (standing instruction: every release). Release notes carry the changelog and install notes, no donation link
   (that is only on the README).

Code signing (SignPath Foundation) switches on by itself in `release.yml` once the secret `SIGNPATH_API_TOKEN` and the
variable `SIGNPATH_ORGANIZATION_ID` exist. Every signing request then waits for the owner's approval in SignPath:
tell the owner when a release is waiting for it.
Status: the first SignPath Foundation application was declined on 2026-11-11 for too little public visibility
(stars, forks, external references). The second application was submitted by the owner on 2026-12-13 and is
waiting for an answer (none by 2026-12-16). Until it is approved, releases stay unsigned.

The in-app update only sees **releases**, not commits: without step 3 the app says there is no update.

## Current state and plans

Read `docs/NEXT-STEPS.md` at the start of a session: what is planned next (feedback, posts in forums and blogs),
open technical items and how the owner likes to work.

Redesigns (standing instruction from the owner, 25.11.2026): before a page or function is redesigned, show the owner
**5 different modern layout proposals** as pictures (mock-ups), then build the one they choose.

## Spam on GitHub (standing instruction from the owner, 9.12.2026)

Spam comments (for example a PowerShell command with `iex` / `irm` that "fixes" a problem) are **deleted at once**, without asking:
`gh api -X DELETE repos/pierrecinema/ai-music-studio/issues/comments/<id>`. Then warn the user whose issue it is, in one sentence, not to run the command.
Accounts cannot be blocked from here; tell the owner only if it happens again.

## Wiki

The GitHub wiki is generated from `docs/wiki` (workflow `Publish wiki` on every push to `main`). When a menu or
function changes, update the matching page there in the same pull request.

## Checks

- `apps/desktop`: `pnpm test` (unit tests), `pnpm typecheck`
- UI preview without Electron: `pnpm preview:browser` (port 5199)

## Demo songs (standing instruction from the owner, 30.11.2026)

Every song the owner sends explicitly, or that is used in a video, goes onto the demo page (`docs/index.html`, hosted at
https://pierrecinema.github.io/ai-music-studio/): 192 kbps MP3 in `docs/demos/` with ID3 tags, an entry in the `SONGS` list
with the owner's prompt and a `genre` (a string, or a list when it fits several, e.g. `["House","Pop"]`; one of the genre chips: House, Reggaeton, Rock, Rock n Roll, Soul / Jazz, Metal, Pop, Latin, Rap / Hip Hop; a chip shows only when a song has it; the colours are in `COL` in the page script). **No lyrics on the page any more** (owner, 30.11.2026: it gets too cluttered); the lyrics of the first songs were removed too. Do not put real artist or label names
into a prompt that is shown on the page (write the style instead). Docs only: no version bump, PR and merge when green.
