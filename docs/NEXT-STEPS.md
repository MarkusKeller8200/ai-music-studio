# Next steps and working notes

Kept for the next working session (also read by Claude: see CLAUDE.md). State: version 0.98.6, 2026-11-23.

## Where things are

- App releases: every version on GitHub Releases with `latest.yml` (in-app update). Changelog: `CHANGELOG.md`.
- Promo material (not in `main`): branch `promo` – YouTube video (v3, 2:12), `YouTube-Text.txt` (title, description
  under 3000 characters, chapters, hashtags, tags), soundtrack mix and sources, scripts for screenshots / video / mix.
- YouTube tour: https://youtu.be/FTNmsRxWuy4 (0.60, rack look, shown at the top of the README; older tour: https://youtu.be/F1hakwjWwEc). Video v4 and its YouTube text were made from scripts on the branch `promo` (adapted).
- Donations: https://paypal.me/djpedroflores and https://buymeacoffee.com/pierrecityu (Settings → About, README "Buy me a coffee", `.github/FUNDING.yml`); not in the
  release notes (owner's wish). No paid features yet;
  "Cloud Rendering (Pro)" is only a Coming soon page.
- Reddit drafts: `docs/reddit-posts.md` (two posts are live; waiting for feedback).

## Talking with the owner

- Always in German, informal: **du**, never Sie (owner, 22.11.2026). Code, docs and commits stay in English.
- **Professional design from the first version** (owner, 23.11.2026): every new screen, panel or control is designed like
  professional audio software (WaveLab, Ozone, Ableton, Cubase) right away, not as a plain first draft: clear layout,
  real waveforms and meters where they help, a proper transport with a large time display, no playful markers (e.g. no
  coloured dots as buttons). Check the look in the browser preview (`pnpm preview:browser`, Playwright screenshot)
  before releasing.
- Things that wait (loading, rendering) show it at once (spinner / "Preparing…") and stay stoppable; a second click
  must never restart the work.

## Tonight / next session

### Idea: YuE as an optional engine (user request, 27.11.2026)

A user asked for "YuE2" (no model of that name found; YuE by HKUST / M-A-P exists). Already listed as "planned" in `apps/server/services/music_engines.py`. Needs a lot of VRAM (about 16–24 GB for short pieces, more for full songs), so only as an optional engine for big GPUs; ACE-Step 1.5 covers lyrics to song on small PCs. Check the weight license first (code Apache 2.0, weights reported as Apache 2.0 or CC BY-NC 4.0). Ask the user for a link to "YuE2" and for a tester with 24 GB or more. A GitHub issue tracks it.


### Wishes from users (to plan)

- **Better covers, closer to the original** (GitHub issue #178, 29.11.2026): a cover of an existing song that keeps the original rhythm, instruments and sound quality. Today: Create → Advanced → *Source and reference* (ACE-Step cover/remix); how close it stays depends on the model and settings. Look at what the model can do (strength of the source, repaint), maybe a clear "Cover" mode with a strength slider and a short guide in the wiki.
- **Same issue, to check with the user's answers:** songs feel too short (point to Length in Song parameters; ACE-Step v1 up to 10 minutes), audio quality (steps, FLAC/WAV), render time (hardware). Wait for model, steps and graphics card before changing anything.
- ~~Warn before PyTorch is replaced when the disk is too full~~ (issue #118): done in 1.0.5 (`diskSpace.ts`, check in `installGroups` and `checkTorch`).
- **Hum to MIDI** (idea from a YouTube comment, 29.11.2026; the owner wants it when we work on MIDI): a button in the Studio that records the microphone and turns the humming straight into a MIDI melody. Today it works in three steps (record on an audio track, Audio → MIDI with *Melody*, put the result on an instrument), but there is no one-click version and it is not tested with real humming. Ideas: a **Hum** record mode on a MIDI track (record the microphone, then convert with the one-voice pitch tracker of Audio → MIDI), live pitch display while humming, key and tempo detection, quantize options, and a short video about it. Check first how accurate the one-voice method is for humming (steady pitch, breath, vibrato) with a few recordings.
- **Measured times on the owner's CPU** (29.11.2026): with the ACE-Step 1.5 **Turbo** model (8 steps) a 3 minute song takes about 30 minutes; the last two songs together took 58 minutes. All demo songs were made this way (Turbo, CPU only). Still to measure: ACE-Step v1 (3.5B, 60 steps) on the CPU, with a 30 s test song (prompt given to the owner); a user without a graphics card may have given up because it took too long. Ideas: show an estimated time before Create (from the hardware tier and the length), warn when the chosen model is too slow for the CPU, and make Turbo the suggested model on a PC without a graphics card.
- **Steps slider does nothing with the Turbo engine** (found 29.11.2026, the owner had it on 40 for all songs): the ACE-Step 1.5 Turbo job always renders with 8 steps (`music_gen.py`, the `song` dict of the ace15 job), only ACE-Step v1 uses the slider (`infer_step`). The default of 40 is shown for every engine. Fix: grey out or hide Steps when the Turbo engine is chosen, with the hint "Turbo renders with 8 steps"; maybe a default of 8 for Turbo and about 27-60 for v1.
- **Tutorial video style** (owner feedback 30.11.2026): the old videos looked like a photo slide show and the text like subtitles. New style: text stays at the bottom of the picture but is a designed title (big, animated, not subtitle style), callouts and zooms on the part of the UI that is used, cuts on the beat, 2:00 to 2:30. Music: a DJ style mix of the owner's songs, **one genre per video** (songs of the same genre and a similar tempo, and the same key where possible), a different genre for every video. A first mix of house plus indie rock sounded unprofessional because the genres do not fit; next mix: the rap songs plus "High Energy" (about 89 BPM). Mix script: `/tmp` work dir only (not in the repo); ideas for a more professional mix: key matching, bass swap (EQ) at the transitions instead of only sweeps, vocals out of the way during a transition, fewer effects.
- **Demo page: sort the songs by hardware** (owner, 30.11.2026): the page says "on the CPU" for every song, and that interests many people. With more songs (and a comparison on a newer NVIDIA card, maybe this week: same prompt, same seed, Turbo) add a hardware tag per song and a filter/sort (CPU, NVIDIA, ...), with the time it took. Songs made with the LoRA `hip_hop_acestep2.5v1` (owner's new rap songs, Turbo): say so on the page when the owner confirms it per song.
- **LoRA makes Turbo rap much better** (owner, 30.11.2026): the first new rap song made with ACE-Step 1.5 Turbo and the LoRA `hip_hop_acestep1.5v1` is "much better than without" (High Energy, whose settings the owner no longer knows, was good too). Ideas: (1) when the owner sends the song, put it on the demo page as "with LoRA hip_hop_acestep1.5v1", later with a same-prompt comparison without LoRA ("with / without LoRA"); (2) later, maybe: a hint in Create ("a hip-hop LoRA makes rap clearly better") for the genre tag rap; (3) a scene in the next Create tutorial: the style LoRA comparison.
- **Dettato as a third Audio → MIDI engine** (idea from topcheese, issue #421, 17.12.2026): `kobimusic/dettato` (github.com/kobimusic/dettato, Hugging Face collection kobimusic/dettato), Apache-2.0 (code and weights, trained on synthetic and CC data), about 20M parameters in four small models (transcriber, evidence repairer, grouper, drums), writes one MIDI track per instrument plus drums; benchmark composite F1 59.2 against MuScriptor 45.1. Weak spot named by the author: putting notes into the right instrument tracks. Next, when it is wanted: try it on 3 to 4 owner songs and compare with Basic Pitch / MuScriptor (CPU time, track grouping), check the licence of all four weights, then a worker like the other engines. Answered in the issue (noted as an idea, no date promised).
- **AI melody / chord ideas as MIDI** (owner, 30.11.2026, after a paid melody-AI plugin was found that we cannot ship: not free, no source on GitHub; a normal VST3/VST2 can still be loaded by users in Settings → Plugins): our own free way. Idea: in the Piano Roll / MIDI track a button **Melody ideas**: make a melody, a continuation or chords for the song's key and tempo, as notes on a new clip (with *Hum to MIDI* and *Audio → MIDI* as the sibling functions). Open models found on Hugging Face (30.11.2026, licence tags only, still to verify: weights, code AND training data): `amaai-lab/text2midi` (text prompt to MIDI, apache-2.0), `skytnt/midi-model-tv2o-medium` and `skytnt/midi-model` (MIDI event transformer, continues / generates, apache-2.0), `asigalov61/MIDI_Qwen2.5-0.5B-Instruct` (small, apache-2.0), `slseanwu/MIDI-LLM_Llama-3.2-1B` (text to MIDI, Llama 3.2 licence: conditions apply). Steps: (1) try two of them on the CPU: quality of melodies and speed; (2) read the licences (code, weights, data); (3) worker like the other engines (own environment, download on demand), (4) show 5 mock-ups of the button/panel first (standing rule), (5) a tutorial video together with Hum to MIDI.
- **Test plan for the NVIDIA PC** (owner has access next week, from 30.11.2026; note the card and its VRAM, ask the owner for them): 1. **Comparison for the demo page:** the same prompt and seed with ACE-Step 1.5 Turbo on the CPU and on the card, with the times (the page says "on the CPU" for every song; later tag and sort the songs by hardware). 2. **ACE-Step v1 (3.5B)** on the card: 30 s test song, 60 steps, loading and rendering time separately (it was too slow on the CPU). 3. **Stem splitter with Demucs on the card**: Balanced (4 stems) and 6 stems must work above 8.5 GB VRAM (fix 1.0.9, issue #194), time for a 4 minute song. 4. **LoRA training** (a user wants it, #168): how long, which settings, VRAM needed. 5. **Melody models** (the idea above): quality and speed on the card. 6. **YuE2** only with 24 GB (offered by the reporter of #172 too). 7. Test plan sections 76 to 80 on this PC. Write the results into this file and `docs/TESTPLAN.md`, and into the Hardware tier texts of the app if they differ.
- **Purify effect** (idea from #172, Pawelbrazda, 30.11.2026): a new built-in effect for the Studio against AI artefacts in voice stems: **de-hiss / de-noise** (spectral noise reduction: measure a noise profile, subtract it, mainly against white noise), **de-whistle** (a resonance suppressor: tame sharp spectral peaks) and perhaps **de-doubler** (the reporter was asked what he means: a doubled/smeared voice?). The Studio already has EQ, Dynamic EQ and Filter, but no real noise remover. DSP cores like the Mastering ones (self-contained classes, tests). Show 5 mock-ups of the effect first (standing rule for new pages/functions).
- **YuE2 as an optional engine** (#172): YuE2 exists (`m-a-p/YuE2-3B`, `m-a-p/YuE2-Vae`, `m-a-p/SheetSage2`, ComfyUI files in `Comfy-Org/YuE2`). The weights are **CC BY-NC 4.0** (non-commercial: the app must say so when the engine is chosen). The authors name a 24 GB NVIDIA card and Linux; the ComfyUI int8 files (about 4 GB) are for ComfyUI. Build only when the reporter confirms he tests on a 24 GB card (offered). Worker like `ace15_worker.py`, own environment, checkpoints downloaded by the user.
- **Repair a bad vocal / pitch correction** (idea from a YouTube comment, 29.11.2026: "is it capable of repairing a bad vocalist?"): today the app can re-sing a song with another voice (Create → re-sing with a Vocal Editor voice) and turn a melody into MIDI and sing it (Vocal Editor), but there is no direct pitch/timing correction of an existing vocal. Ideas: a **Vocal Repair** tool for a vocal track or stem: detect the pitch with the one-voice tracker, show it on a pitch curve, snap notes to the key or scale (auto-tune style, with strength and speed) and nudge timing; a second route that keeps the words but re-sings the corrected melody with an AI voice. Check first how clean the result is on real, off-key recordings.
- **Next release, to put in the changelog:** Create: a line under *Takes* says how many takes will be made ("3 takes will be made: Songs × Versions × Queue."); done in the code on the work branch, not released yet. Idea: look at the other parameter rows (Steps, Seed, Precision) too: a one-line description under or beside each name, not only a tooltip.
- **Favourite styles in Create** (idea of Skorpionus, #264, 12.12.2026, with screenshots and a video; owner: first the bugs and functions, then this): the genre styles (the long list that opens from the ▼ "More genre styles" button) get a **Favourite styles** row: **right-click** a style in the list adds it to the favourites row (limit 15), **left-click** on a favourite takes it off again; the list ("curtain") opens and closes smoothly with the magic button and closes itself when it is not used. Check how it fits with the existing style chips and the ★ favourite model of 1.0.110. Show 5 mock-ups first (standing rule).
- **Loops and one-shot sounds from a prompt** (idea of BerndPeuser, #370, 13.12.2026; owner: OK, on the wish list, after bugs and stability): create drum loops, instrument loops and single sounds as WAV from a text prompt (BPM, key, length). Check first what ACE-Step / the light music model can do with short prompts like "drum loop, 120 BPM, no vocals" and how to cut and loop the result cleanly (bar-exact). Show 5 mock-ups of the page first (standing rule for new pages).
- **No layout or colour changes until version 1.1** (owner, 13.12.2026, told Skorpionus in #264): until everything runs stably in 1.0.x, no changes to layout or colours; his Display Colors proposal and the favourite styles idea wait for 1.1.
- YuE as an optional engine: see above (issue #172).

- **List from gntaxxl-cpu (issue #428, 19.12.2026, Windows 1.0.142), answered on GitHub, nothing built yet:** bugs: (1) volume / pan automation does not move the fader / pan knob in the Mixer; (2) choppy, distorted audio on Play with VST2/VST3 plugins (asked for plugin names and buffer size); (3) Mastering render sometimes fails with an external VST (ZL Equalizer; asked for the error text); (4) **double-click on a saved project (.ams) does nothing: there is no file association in the electron-builder config and no "open the file given on the command line" handling** (File > Open works). Ideas: (5) plugin list vertical instead of horizontal; (6) recently used and favorite plugins; (7) vertical track zoom in the Studio; (8) type exact numbers into plugin parameters. Spam comment (PowerShell iex / irm) on this issue was deleted and the author warned (second time, see CLAUDE.md).

- **Cloud rendering: owner's decision 19.12.2026: prepaid credits we sell ourselves (model 2), with a margin.** Costs only arise when someone pays. Provider candidates (prices from memory, check before deciding): serverless per-second GPU (Modal, RunPod Serverless, Replicate, fal.ai: about 0.5 to 1.1 USD/h for L4/A10/4090, A100 2 to 2.5 USD/h; one 3-minute ACE-Step Turbo song roughly 1 to 3 cents, plus 20 to 60 s cold start) or hourly rental (Vast.ai, RunPod Pods, Lambda: idle time costs money). Open for the brainstorming (not before 1.1): small account / balance service between app and GPU provider, payment through a merchant of record (Paddle, Lemon Squeezy or Stripe, which handle VAT; fees make very small packs unattractive), prepaid only with rate limits so the balance never goes negative, clear notice that the song data leaves the PC (the app stays local first and cloud is opt-in), the owner's tax / business registration, and terms of use. The old "own API key" variant stays possible as a free alternative.

- **Cloud rendering as an optional paid way (owner, 13.12.2026, from topcheese #365):** maybe later: rendering on a service for PCs that are too small, and connections to online music services (ACE, Treblo) or OpenAI-compatible endpoints with API key. Not planned yet; the app stays local first (music and lyrics stay on the PC). ACE Music v1 Flash (1.0.118) has no tester yet (needs NVIDIA): ask in a forum if someone with an NVIDIA card wants to try it.

### Done in 1.0.2 (28.11.2026)

- VST3 bridge package removed (it was never built or shipped; the working VST host is `packages/plugin-host`).
- Problem report as a prepared GitHub issue (Feedback → Report on GitHub) and a crash prompt at the next start. No token in the app: the user submits the issue in the browser.

0. Plan to 1.0: `docs/ROADMAP-1.0.md`. Testing goes by `docs/TESTPLAN.md` (German checklist, the owner fills in results; fix ❌ first).

### Vocal Editor voices in Create (owner, 25.11.2026): built in 0.98.9

Own dropdown "Singer (Vocal Editor)". Voice exchange with Seed-VC (GPL-3, pinned commit in engines.ts SEEDVC_COMMIT,
f0 model, runs in the singer's venv, `services/seedvc_worker.py`, `services/revoice.py`). The music model is asked for
a singer of the same sex (a woman turned into a man sounded artificial, owner). A first try with faster-whisper words +
SoulX re-singing was dropped: sung words were recognised badly.

### Road to 1.0 (owner, 23.11.2026): in this order

1. **0.98.6: tested** (53.2, 53.4, 53.9–53.11 passed; 53.5 passed too; 53.7/53.8
   the YouTube user tests MIDI recording; 52.9 package "Everything" passed).
2. **0.99.x: layout changes**: go through **every menu item one by one** with the owner (owner, 24.11.2026); Create done in 0.99.0 (mock-up approved 25.11.), Library stays as it is (owner, 25.11.: "gefällt mir"); Studio done in 0.99.4–0.99.7 (with the Piano Roll in its detail area), Piano Roll got a "keys below" view in 0.99.8; Vocal Editor: mock-up C ("instrument": display, voice tiles, melody with syllables) chosen on 25.11.; AI Instruments done in 0.99.11–0.99.12 (stage, preview, ideas, AI render, sound pack Band), Mixer done in 0.99.13 (layout 4: cards + mix assistant); Stem Splitter done in 0.99.14 (layout 1: lanes under the song), Audio → MIDI in 0.99.15 (layout 5: goal cards + result table); Mastering stays as it is (owner, 26.11.2026); Karaoke Export, Video Composer and Cloud Rendering stay *Coming soon*. **Standing rule (owner, 25.11.2026): whenever something is redesigned, show 5 different modern layout proposals as pictures first, then build the chosen one.** start when the YouTube user reports back (53.7/53.8, 54.2–54.4) or on 25.11.2026. Ask the owner first which changes (screens, looks, what bothers them); design like
   professional audio software (see "Talking with the owner"), check every screen in the browser preview.
3. **0.99.x: fix every open bug** (owner, 23.11.2026): all fixes go into 0.99.1, 0.99.2 … until the test plan has no ❌.
   Then **RC 1.0** (release candidate): fixes only, nothing new any more. The owner said on 26.11.2026 that the old test points (sections 13–51) were tested before and need not be gone through again.
4. **New screenshots** for README and wiki: **done** (26.11.2026, rack look, all pages; README lists everything the app does, wiki Home rewritten). **Version 1.0.0 was released on 26.11.2026** and the owner installed it.
5. **New promo video** (owner, 26.11.2026: the AI steps (make a song, split stems, sing) as screenshots with captions; everything else as a real screen recording with a visible mouse, scripted with Playwright on the browser preview, sound added with ffmpeg; the owner's own sounds) (scripts and earlier versions on the branch `promo`; v4 was the last one) with the owner's
   sounds, plus a new YouTube text.
6. After 1.0: Linux version (AppImage), the posts in forums and blogs (list below), SignPath reapplication.

Still open from earlier: the YouTube user's results for MIDI recording (53.7/53.8) and the music generation (he tests
after his trip); the plugin-host crash on the first scan still lacks a user log; an own-voice prompt for SoulX.

1. Go through feedback: Reddit and YouTube comments, GitHub issues and stars. Fix what is needed first.
2. Write the posts (tone of each community, say openly that the owner is the developer, read each place's
   self-promotion rules, not everything on the same day):

   | When | Where |
   |---|---|
   | Day 1 | r/LocalLLaMA (local AI angle), r/opensource, add the app on AlternativeTo.net, write to Bedroom Producers Blog and CDM (Create Digital Music) |
   | Day 2 | Show HN (Hacker News), KVR Audio forum, Sequencer.de |
   | Then | Product Hunt (Tue/Wed), showcase channels of the ACE-Step and Ollama Discords, a 20–30 s short (song in → karaoke version out with the stem mixer) for TikTok / Reels / Shorts |
   | Ongoing | feedback / self-promo threads of r/WeAreTheMusicMakers and r/edmproduction; r/coolgithubprojects, r/musicproduction, r/aimusic |

   German outlets: Sequencer.de, recording.de, Musiker-Board.de; Amazona.de, Bonedo, delamar.de (news tips).
   Free-software lists: Rekkerd.org, Plugins4Free. "awesome" lists on GitHub (AI music / audio): pull requests.
   YouTube creators: small channels (5k–50k) that show free music tools; find current ones by searching.
3. Prepare the emails to the blogs (short: what it is, why it is different – local, free, open source –, video link,
   download link, one screenshot).

## Next after the ACE-Step fast test (owner, 01.12.2026)

When the fast ACE-Step engine is tested successfully (the techno prompt sounds like techno with 1.0.25, test plan 95), the owner wants a **small
redesign of Mastering**: use the space better and make it look more professional. Standing rule (CLAUDE.md): show **5 different modern layout
proposals as pictures (mock-ups)** first, then build the one the owner chooses. Do not start it before the ACE-Step test is done and the owner says so.

## Fast ACE-Step (acestep.cpp, owner 01.12.2026)

Built on 01.12.: engine "ACE-Step fast" (Settings → AI Engines), models `ace-step-cpp-xl` (XL Turbo Q4) and `ace-step-cpp` (Turbo Q4),
code in `apps/server/services/acecpp.py`, `apps/desktop/src/main/acecpp.ts` / `acecpp-files.ts`, program built by
`.github/workflows/acestep-cpp.yml` (pre-release `acestep-cpp-973517be`, not the latest release). Releases 1.0.20 to 1.0.23.

**Update, evening of 01.12.2026 (releases 1.0.33 to 1.0.39, read this first):**
- Found: on the Radeon R9 290 (`fp16: 0` in the engine log) the planning language model on the card writes codes of the right number but without meaning
  (babble). Since 1.0.35 the app plans on the processor on such cards (marker `.planning-on-cpu` in the models folder; flash attention off marker
  `.no-flash-attention`). Since 1.0.37 a song without lyrics is made instrumental when the style says so or names techno/trance/ambient (no invented lyrics).
- 1.0.38: Steps slider (8 to 50) works for the fast models. 1.0.39: "Let the model think" switches the planning off for the fast models (Create), genre chips
  always include techno, rock, pop, edm, soul, jazz, metal, country, latin.
- Owner's last result (v1.0.38, XL Turbo, planning on, `techno, acid, 132 bpm`): "better, with a beat, but sounds like early 90s, not really techno".
- **Next steps:** (1) ask which variant sounded best: planning off, 32 steps, or a modern prompt without "acid" (e.g. `modern peak-time techno, Berlin warehouse, dark, 132 bpm`);
  (2) if the prompt without acid is better, take the 909 tag out of the techno features in `services/style_boost.py` and put "modern, 2020s production" first,
  keep the 303 only for "acid"; (3) test plan sections 101 to 107 are open; (4) the hardware-day tests (NVIDIA) and the Linux watch go on.

State at the end of 01.12.2026 (owner's tests on the Radeon R9 290, 4 GB, Vulkan, fp16: 0):
- Released: 1.0.24 (planning step = Create's "Let the model think", extra switches in Settings still there).
- **Not released yet, waiting for the owner's OK** (commit 9b49922 on the work branch `main-anw8a7`, no PR): small 0.6B language model instead of the
  1.7B (the 1.7B wrote gibberish and gave 0 codes on this card), planning step always on for the fast models (without the audio codes the
  songs were blurry: XL sounded like a ballad instead of techno, the small model "like nothing"), "Let the model think" shown as always on for them,
  the "advanced switches" field removed from Settings (owner: `--no-fa` must not be in the settings). The installer plan takes the 0.6B model; the
  owner has to tick "ACE-Step fast" and press Install selected once more (it downloads only what is missing, about 0.7 GB). Until then the app skips the
  planning step with a note. Release that as 1.0.25 (bump, changelog, README, test plan, PR) once the owner says go.
- What ACE Step Studio does (its engine log, sent by the owner): flash_attention auto (like ours, so `--no-fa` is not the cause), LM `lm-0.6b-q8`,
  text encoder Q8, DiT turbo q4 / xl-turbo q4 / xl-sft q4 / xl-sftturbo50 q4, standard VAE, always with the planning step. Its speed: 45 s for a
  turbo take, 82 s for two, 348 to 420 s for the big models: ours is the same (turbo 43 s, XL ~3 min).
- Last test (v1.0.23): "device lost" at step 1/8 of the XL model, twice. ACE Step Studio was open at the same time and shares the 4 GB card (its log shows
  a device lost at the same time too). The owner tests again with ACE Step Studio closed; if XL still loses the device at step 1, make the small turbo model
  the default for cards with 4 GB and keep XL as a choice.
- Known: the card drops out now and then (also in ACE Step Studio): the app restarts the engine and tries the take again (3 tries).
- Open: quality check of the new default (0.6B + planning) with "erstelle einen techno rave track mit acid sounds und ohne vocal" (Instrumental, 60 s);
  the owner noted a small difference between his prompt in ACE Step Studio and ours; ideas after that: solver / shift, XL SFT-turbo mix model, LoRA test.
- Linux/macOS builds of acestep.cpp are not offered yet (Windows only). CUDA build not made (Vulkan runs on NVIDIA too).

## Linux (owner, 30.11.2026)

- Supporter: UncleAndy (PRs #201 merged as #204, #203 open, third PR with build / release workflow / Nix files follows). He tests Linux himself; the owner has no Linux machine.
- Rules agreed: **Windows stays the main release** and starts as today. The Linux build is an **extra, separate job** that attaches its AppImage to the same release: if it fails, Windows is still out. The in-app updater stays Windows-only until that exists.
- Linux code stays behind the platform switch (`apps/desktop/src/main/platform.ts`). Every Linux PR that touches Windows code paths (like the two installer fixes: unzip, torchvision) is read in the diff and tested on Windows before the merge.
- **Standing rule (owner, 30.11.2026): for every bug report, check first whether it has to do with the Linux changes.** What went wrong on 30.11.: #201 (platform layer) was merged on its own as #204 although its `engines.ts` calls functions (`isWindows`, `pythonGuidance`, `osReleaseText`) that came with #206; versions 1.0.11 to 1.0.14 shipped with that, the engine status failed on Windows ("Engines: null", all engines "not installed"), fixed in 1.0.15. So: (1) read a split Linux PR together with the ones it depends on and merge them in order, (2) before every Linux merge run `pnpm typecheck` (it covers the main program since 1.0.15; before it did not) and read the diff for names that are used but not defined, (3) test the installer on Windows after every Linux merge, (4) the Linux PRs of UncleAndy touch `engines.ts`, `models.ts`, `package.json` and `release.yml`: read those parts line by line.
- Issues about Linux get the label `linux`. Per release ask UncleAndy for a short test note (distribution, graphics card, what worked). Release notes list Linux fixes on their own line.
- To test on Windows (NVIDIA week): fast vocal separation install + one split; Seed-VC install and check that the repository is complete.

- **Engines folder setting** (issue #199, 30.11.2026): the *Models folder* setting moves only the models. The Python engines (venv with PyTorch, 4 GB CPU / 8 GB CUDA, `engines/venv` in the app data folder on C:) and the pip cache stay on C:, so a user with a full C: drive and a big D: cannot install. Idea: a second folder setting *Engines folder* next to *Models folder* (venv, pip cache, temp), the free-space check on that drive. Workaround given on the issue: robocopy + `mklink /J` of `engines` to D: (not tested by us; the free-space check uses the drive of the path, which should follow the junction).

- **Reapply for free code signing (SignPath Foundation)** (owner, 30.11.2026; the first application was declined on 2026-11-11 for too little public visibility). There is **no fixed star count**: SignPath names no minimum (checked 30.11.: terms and open-source page: no proprietary parts, two-factor login for SignPath and the repository, a fully automated build from checked-in source, OSI-approved licence, public repository; "project health" is judged). The owner would try again at about **100 stars** (72 stars, 17 forks on 30.11.). Better as a whole picture: 100+ stars, one or two references from outside (a blog post, a list entry, a forum or Reddit post), the Linux releases running (shows active care), outside contributors (UncleAndy). Before applying: (1) add a short **code signing policy** to the repository (describe the automated release workflow, who approves, two-factor login), (2) read the current application page on signpath.org (it could not be read in full on 30.11.), (3) apply in a quiet week and ask for the exact reason if it is declined. Until then releases stay unsigned (SmartScreen warns on new installers, explained in the wiki).
  **13.12.2026: second application prepared** (143 stars, 28 forks, 3 contributors, 331 merged PRs, about 14,000 downloads); **submitted by the owner on 13.12.2026, no answer yet (16.12.2026)**; if it is declined, the owner passes on the reason and we fix exactly that.

## Plan (owner, 17.11.2026)

- **0.50.0: VST plugins, VST3 and VST2 at the same time:** host, scan, Settings → Plugins list with ticks, plugin
  windows, plugins in the Studio inserts, on the master and in the Mastering chain.
- **Translations:** Japanese and Korean were removed in 0.99.2 (owner: only complete languages). The mastering assistant writes its suggestions in German or English only. See `docs/TRANSLATING.md`.
- **Done in 0.60.0:** ASIO output through the plugin host, VST instruments on MIDI tracks, free instruments (Dexed, Surge XT), Hardware rack look rebuilt. Next: test them with the owner (TESTPLAN section 11); Swiss rebuilt in 0.70.0; the Analog console look was removed in 0.70.1 (owner did not like it).
- **(done) 0.60.0: Settings → Audio, sound cards (owner, 17.11.2026):** more options for the audio output: choose the sound card
  / output device, other driver types such as **ASIO** (also WASAPI exclusive), buffer size and sample rate per device,
  and a **test tone** button to check that the right card plays. Idea: the JUCE plugin host already has JUCE's audio
  device layer (ASIO needs the ASIO SDK, which Steinberg now publishes under GPL-3), so it could play the app's output;
  plain outputs also work in the page (setSinkId). Plan it first and let the owner add to it.
- **Linux version: only after RC 1.0** (owner, 17.11.2026). Then: AppImage build, engine install on Linux; the owner
  can test it in WSL2 (WSLg) or a VM on Windows 11. Not before.
- **Help in the app:** the manual / wiki inside the app, in the chosen language (owner's idea).
- **New promo video** once VST is in (the owner plans it soon).

## Pending list (owner)

- **Album mastering** (Mastering step 6): several songs, the same loudness, gaps, one export. Put on the list on 2026-11-19.
- Plugin automation and presets: done in 0.71 / 0.73. Dexed in the instrument selector, VST instruments in + Effect… and the CH/KA button: 0.73.2, tested OK (15.4c/d).

## Ideas from the owner (19.11.2026)

- **AI Instruments (0.80.0):** virtual drummer, bass player, guitarist (owner's wish), MIDI-DDSP orchestra, ACE-Step cover. The singer is the Vocal Editor (0.90). MIDI-DDSP could only be tested here with untrained models (the model download from GitHub was blocked in the cloud session): the owner's first real run is test 16.8. ACE-Step cover cannot be tested by the owner without NVIDIA.

- **MIDI hardware:** 0.72 has Settings → MIDI. Later: Launchpad as a clip grid (needs a session / clip view), more device profiles (the owner tests with an Akai MPK Mini and a few others).
- **External hardware synths:** midi.guide (github.com/pencilresearch/midi, CSV per device, CC BY-SA 4.0, attribution needed) lists the CC/NRPN numbers of many synthesizers: could give named CC automation lanes for a MIDI track that plays an external synth. cc.mxrlkn.com could not be reached from the cloud session.

## Open technical items

- **Beat sync, ideas from the projects the owner linked (studied 12.11.2026):**
  Mixxx (`src/track/beatutils.cpp`: constant regions, rounding within the error range, adjustPhase) and opendj
  (`crates/engine/src/gridfit.rs`: numbered beats, robust line fit, round tempo only if the beats fit it, tempo
  sections, "unsure" grids) — rounding check and the unsteady warning are in 0.18.6. Still open: tempo sections for
  live songs (one warp marker per section, set automatically). auto-dj-ai: phrase grid (16/32/64 beats from timbre
  changes) could put "Sync together" on phrase starts. MixingBear: offset search maximising coinciding beats, a
  possible cross-check of the phase. emcdjapp, BeatSync-Engine: plain librosa beat_track, nothing new;
  MixPerfect: uses the BASS library's tempo detection.

- Test with real models on the owner's PCs: "→ MIDI" (needs Audio → MIDI (basic-pitch) in AI Engines), the stem mixer
  remix export, ACE-Step 1.5 install, Grok / Ollama chat. Stem splitting and saving to the Library are confirmed working.
- Test the new "Vocals + Instrumental (fastest)" mode (0.18.0) on the R9 290: does DirectML work, how fast is it,
  does the fallback to the processor kick in? Written from the audio-separator code, tested here only with a stand-in.
- Demucs runs on the CPU with AMD / Intel graphics (DirectML lacks the complex STFT); "Fast" is ~4x quicker than
  "Balanced" (4 models). An NVIDIA card with the CUDA variant is much faster.
- torchaudio 2.9+ needs TorchCodec for load/save: do not use `torchaudio.load/save` in the backend (use soundfile /
  librosa); `torchaudio.functional` is fine.
- Code signing: the SignPath Foundation application was declined (too little visibility). Reapply in 2–3 months with
  stars, articles, videos as references. Until then releases stay unsigned (SmartScreen note in README / manual).
- Ideas for later: VST3 plugins, Vocal Editor, AI Instruments, Karaoke Export with lyrics, Video Composer, a cloud
  render service (check model licences first: MusicGen weights are non-commercial), Electron → Tauri.

## Owner's wishes for coming features

- **Simple first install for RC 1.0 (owner, 20.11.2026):** a first-start wizard that installs everything a user needs in one go (Python check, AI engines, sound pack, free plugins as chosen). Before installing it shows how much disk space each part and the whole will use, checks the free space on the drive (and lets the user pick another drive for the models), and only then starts.
- **Better sound packs (owner, 20.11.2026):** after 0.90: optional high-quality packs to install later, all free and redistributable, all reachable through the npm registry: Salamander Grand Piano V3 (CC-BY 3.0, `@audio-samples/piano-mp3-velocity*`), the VSCO-2 CE orchestra and VCSL (CC0, `@minicut/music-samples-1/2`), MuseScore General / FluidR3 Mono SF3 (MIT, `@librescore/sf3`, needs SF3 = Ogg samples). Needs a multisample loader next to the SF2 player.
- **MIDI to singer (user wish, 20.11.2026):** a user asked for "MIDI to singer": sing a MIDI melody with lyrics. Planned as part of the Vocal Editor (0.90).
- **Vocal Editor (12.11.2026):** very short vocals must be possible too, down to a single word or a short phrase,
  to make vocal samples (one-shots and short vocal loops for the Library / Samples). Think: word or phrase,
  voice (male / female / style), language, tempo and key; result trimmed to the sung part (no silence), saved to the
  Library with tags so it can be dragged into the Studio. Note: ACE-Step 1.5 sings little or nothing with a one-line
  text in a 60–90 s song, so short vocals need their own approach (short length, the word repeated, then cut).
- **Where we stopped (13.11.2026, 0.30.7):** area 7 (Mastering 0.30.x) tested by the owner; 6c.19 (ACE-Step 1.5 LoRA) and 6c.20 (Stem Splitter button) passed with 0.30.8; open: 6c.21 (0.30.9 load/download text). Mastering step 4 is in 0.31.x and tested (test plan 7c, 17.11.2026); next is step 5 (VST3) when the owner wants it. Open idea: translate the rest of the Mastering page to German.
- **Mastering:** steps 1–3 of `docs/MASTERING-PLAN.md` are in 0.30.0 (test plan area 7). Next, step by step with the
  owner: 4 (assistant, editing), 5 (VST3 host), 6 (album). AI Chat and the rest (test plan 7b): ask what is missing.

## Things learned about working with the owner

- Talk German with the owner; code, docs and commits in English.
- Texts for the owner (YouTube texts, posts, emails) always shown in the chat itself, not only as a file.
- The owner does not want manual release steps: see the release procedure in CLAUDE.md, merge own PRs when green.
- Do not name other commercial products in texts (no "alternative to ACE Studio", no "RipX"); describe our own features.
- Do not use or download "free pro version" repositories of commercial software (cracks / malware risk, licence).
- The app's MCP endpoint is on the owner's PC (`http://127.0.0.1:38765/mcp`, 38766 if the port is busy): only a
  Claude session running on that PC can reach it (`claude mcp add --transport http ai-music-studio <url>`).
- ElevenLabs free generations were often busy; Splice downloads spend credits (ask first).

## Remix / Mashup (owner, 05.12.2026)

New tab **⇄ Remix** in Create, right of Loops (Simple | Studio | Loops | Remix). Options: **Make me a remix** (one song in, another version out, other style by prompt) and **Mashup** (two songs: voice of one over the music of the other). Methods: AI cover (ACE-Step source/strength, `source_track`, `source_task=cover`, already in Create → Advanced) and **Exact notes** (audio → MIDI with tempo/key/chords, replayed by new instruments).
- Mashup building blocks: Stem Splitter (vocals/instrumental), tempo/first-beat in the Library, `services/samples.py` `stretch`, key detection in `services/transcribe.py` (`key_of`). **Missing: pitch shift of whole tracks** (needed for different keys). Tempo gap up to about ±10 %, half/double tempo ok.
- Not unique on the market (Loudly, MusicGPT, Somic AI, Fadr offer remixes): selling points are local, free, with Studio and Mastering in one program.
- Hint about rights for mashups of other people's songs (like MuScriptor).
- 5 layout mock-ups are in `docs/mockups/remix/`; the owner chose **option 3 (step by step)** on 05.12.2026. Built in 1.0.62 (`components/create/RemixWizard.tsx`, mode `remix` in `CreateMusic`): only *a remix of one song* via ACE-Step cover. **1.0.63: cover/remix works with all ACE-Step models** (v1 `audio2audio`; 1.5 via `GenerationParams.task_type=cover, src_audio, audio_cover_strength` in `ace15_worker.py`; acestep.cpp via multipart `/synth` with `request`+`audio`+`ref_audio`, `cover` / `cover-nofsq`, `acecpp.cover_params`). Written from the engines' docs, **not yet heard on real hardware** (owner has AMD + acestep.cpp: test plan 131); the mapping of the slider to strengths may need tuning. Next: *Exact notes* (audio → MIDI → instruments, works on the CPU, testable by the owner), then *Mashup* (needs pitch shift), and check whether acestep.cpp can do cover/repaint.
- Cover quality cannot be tested without an NVIDIA card (owner has none); needs testers.

## Linux 1.1.0 and videos (owner)

Linux 1.1.0 waits for UncleAndy's tests (he wrote in #275 that he tests with the LLM and other functions in the week after 05.12.2026). Linux is built in parallel with every release (AppImage, `latest-linux.yml`, in-app updater since 1.0.51). After 1.1.0: Linux section in README and wiki (credit only if he agrees), then a new video and tutorials (style rules above in this file).

## Layouts (planned for a later version)

The owner wants, next to light / dark, a choice of whole layouts (structure, type and controls, not only colours), and
they should not look like the usual "AI app" style. Mock-ups made on 2026-11-18; the owner liked:
1 **Analog console** (warm wood, amber display, mixer strips with VU needles at the bottom), 3 **Swiss / brutal**
(white and black, very large type, orange, transport as big blocks, navigation bar at the bottom) and 4 **Hardware rack**
(grey device fronts with screws, green LCD, LED buttons, effect rack with knobs). 1, 3 and 4 are in the app since 0.51.4 (Settings → Appearance: console, swiss, rack). Five further ideas were shown
(tape machine, modular with cables, vertical timeline, blueprint, pocket device); the owner's choice is still open.

### To do (owner, 06.12.2026): the next days only optics and small bugs; Mashup and the rest of Remix wait

- **Mashup (to do, later):** build only the version without a big graphics card: Stem Splitter (vocals of song A, instrumental of song B) + tempo match (`services/samples.py stretch`, library tempo / first beat) + **new pitch shift** for different keys (`key_of` in `services/transcribe.py`), all on the CPU. A mashup that uses an AI cover (ACE-Step) needs a card with 8 GB or more like the Remix, so it is not the first step. Show 5 layout mock-ups first (standing rule). Hint about rights for mashups of other people's songs.
- **Remix:** stays as it is (needs a large ACE-Step model and 8 GB graphics memory with the fast Turbo models, page says "Not tested yet"). Nobody on the team can test it now (owner AMD 4 GB, Skorpionus 4 GB, #264). Change nothing until somebody with a big card reports. *Exact notes* (audio → MIDI → instruments) is the next Remix step, also waits.
- **Not tested by the owner (no hardware this week):** Remix on big cards (test plan 130-132), the Linux AppImage and Nix files (Andy tests this week; then 1.1.0 with a new video and tutorials). Whatever is built from now on should be testable on the owner's PC (CPU / 4 GB AMD) or marked "not tested yet" in the app, README and wiki.
- KVR Audio forum post is live (06.12.2026): https://www.kvraudio.com/forum/viewtopic.php?p=9340443#p9340443 (KVR is blocked from the cloud session: the owner pastes replies as text).


## YouTube: what works, for the next videos (owner + analysis, 07.12.2026)

Numbers of the "Create your Track" tutorial after about one day: 889 views, click rate 9.7 % (2,444 impressions), average view 0:56 of 2:16 (41 %), +7 subscribers, 10 shares, 17 likes, 83.9 % of views from browse / suggested, only 4.8 % from notifications, search 2.8 %. Retention falls evenly, no single drop.

For every new video:
1. **Show the finished song in the first 5 to 10 seconds** (result first, then the how-to): the first seconds decide retention.
2. Same tutorial style and the same kind of thumbnail (the click rate of 9.7 % is good).
3. **Pinned comment** right after upload with the download link, the GitHub link and the demo songs page (owner does this; done for the tutorial).
4. **End screen / info cards** to the 1.0 video and the next tutorial (done for the tutorial).
5. Let the A/B title test run for some days before changing a title (running for the tutorial).
6. Keep titles with "free", "local", "no cloud" (search and suggested traffic).
- **Cover picture for a finished track** (idea of the owner, 13.12.2026): after a track is made in Create (or from the Library), a button makes a cover image for it from the title, style and lyrics (a prompt that can be edited), saves it next to the song and writes it into the MP3/FLAC as the album cover (ID3 picture), and shows it in the Library and in the album export. Check first which image model runs locally and on the owner's AMD card (a small Stable Diffusion / SD-Turbo type through DirectML, licence and size), how long it takes, and square 1:1 size for streaming services (3000 x 3000 upscaled). Show 5 mock-ups first (standing rule for new functions). Not before version 1.1.
  - **Licence check for the cover model (13.12.2026):** `IDKiro/sdxs-512-dreamshaper` and `IDKiro/sdxs-512-0.9` (SDXS, one step, small): **OpenRAIL++** (commercial use allowed, only use restrictions, no revenue limit): best candidate. `stable-diffusion-v1-5`: CreativeML OpenRAIL-M (also fine). `stabilityai/sd-turbo` / `sdxl-turbo`: **Stability AI Community License** (free below USD 1M revenue, commercial use must be registered with Stability AI, "Powered by Stability AI" must be shown): avoid. Speed (from FastSD CPU, Intel i7-12700, OpenVINO): SDXS about 0.8 s, SD Turbo 1.7 s per 512x512 image; plain PyTorch on an AMD CPU is slower (not measured). Still to measure on the owner's PC (R9 290, 4 GB, DirectML environment): load time, VRAM, seconds per image with SDXS and with SD 1.5 fp16; and the CPU-only time.
  - **Decision (owner, 13.12.2026):** only SDXS (OpenRAIL++) comes into question for cover pictures. The idea is parked for now (not before 1.1); measure on the owner's PC then.
  - **Variant: cover picture through an online service with the user's own API key** (owner's question, 13.12.2026; **low priority**, after 1.1): Gemini / Imagen, OpenAI or another image service; the user types in their own key, the app sends an editable image prompt and gets the picture back. Pro: much better pictures than SDXS, runs on every PC (also without a graphics card), no waiting. Contra: every picture costs the user a few cents; title, style and maybe lyrics leave the PC (against "your music stays on the PC"), so only optional with a clear warning before the first use; the key must be stored safely on the PC only and never in logs or feedback reports; each service has its own terms and prices. Fits with topcheese's wish (#365) for online services with API keys: one "Online services (optional)" settings page, first for cover pictures, maybe later for music. Local SDXS stays the other route.

## Video for 1.1 (owner, 14.12.2026): Mac + Linux + new look

The big milestone video: the owner wants to remake the "best video" when 1.1 comes (new layout and colours, Mac and Linux versions). Notes so far:

- **Numbers on 14.12.2026.** YouTube channel started from zero: 835 subscribers (872 incl. the second channel), about 95,600 views, 89,500 of them in the last 30 days, 606 watch hours. Videos: 1 "Free AI Music Maker & DAW for Windows" (26.11., after the first, 7.2k) → 2 "NEW: VST Instruments, ASIO & 5 Looks" (18.8k) → 3 "1.0 – 100% Free & Local: VST + ASIO, Stems, Mastering" (52.5k, by far the best, the algorithm liked it). Each main video more than doubled. Tutorials get far less (mastering 6.8k, create 2.7k, stems 0.9k): people watch tutorials after they know the program. 62 % of the views came through the subscriber feed, average viewed 35 %, the best short 97 %. Visitors: USA 25 %, Germany 15 %, India 11 %, Russia, Italy; 99 % male, mostly 35 to 64. GitHub: 71 % of the visitors come from youtube.com, ChatGPT sends some too; about 25,600 release downloads (about 12,000 of them are update checks, real installer downloads about 8,600: roughly 4,000 to 6,000 Windows users and about 1,000 on Linux; about 300 to 500 installations start the app per day).
- **Strategy.** (1) Milestone videos only when there is real news (Mac, Linux, 1.1 new look), same build as video 3: app screenshot, big "FREE", one sentence with the new thing, short (about 2 min), result with sound in the first 5 seconds. (2) Result instead of tutorial ("Make a full song with vocals, free, offline", "Free mastering before/after"); tutorials short as shorts or a playlist. (3) Search words from the analytics in title and description: "ai music studio", "free daw", "ai mastering", "free plugin", "local ai music generator". (4) Maybe a comparison "free local alternative" (honest, no brand bashing). (5) Answer the comments, pin a comment with the download link, Mac/Linux tester text. (6) Shorts with a finished song from the demo page.
- **Before the video:** the Mac build must be confirmed on a real Mac (issue #384, tester topcheese, M2 MacBook Pro 16 GB; the unsigned test build is the workflow "Mac test build (Apple Silicon)"); Linux is in (AppImage, UncleAndy). Show 5 mock-ups for the new layout first (standing rule); the layout and colour changes come in 1.1, not before.
- **Mac plan:** the owner has no Mac: GitHub builds it, testers run it. The owner's Mac/Linux "testers wanted" text was posted under about 25 YouTube comments (pointing to the issues page with the title "Mac tester").

## ElevenLabs as an online option (owner, 15.12.2026): next options, own brainstorming first

**Idea.** An optional online engine through ElevenLabs. The owner made radio jingles with it and found it very good: a large choice of voices (rapper, singer, presenter, hundreds of natural voices and languages). Interesting for vocals, voice-overs, jingles and maybe songs (Eleven Music).

**Rules from the owner.**
- **No money out of our pocket, no fixed costs.** The user who comes from us takes out his own ElevenLabs subscription and enters his own API key in Settings (same model as outsourcing cloud rendering and as the online variant of the cover picture). We never pay for or resell credits.
- A separate brainstorming session is planned to check **all** options (also the cloud rendering idea) before anything is built. Not before 1.1.

**What the research found (15.12.2026, check again before building).**
- Affiliate programme: about 22 % commission for the first 12 months on referred payments (some sources: 11 % on Business, unverified), paid through PartnerStack, disclosure required ("affiliate link"), commission is deducted on refunds, the programme can be ended by ElevenLabs at any time. Terms: elevenlabs.io/affiliates-terms. So a clearly marked "Create an ElevenLabs account" link in the app would be possible; reselling under our own name would need an own contract (no reseller terms found): not wanted.
- Eleven Music API: for paid plans, with monthly limits; commercial rights depend on the plan (film, TV and big games need Enterprise); putting output into a music library needs written permission. Terms: elevenlabs.io/eleven-music-model-specific-terms. Would go onto the wiki page "Rights on Your Tracks" if built.
- Swiss German: no proof that ElevenLabs sings or speaks it (only Swiss-French accent found); the 59 singing languages claim of a marketing page is unverified.
- No free Swiss German singing model exists (searched Hugging Face): only speech models (SwissDial-TTS, piper-swissdial CC BY-NC, Orpheus LoRA) and Swiss German speech recognition (Whisper variants). Own LoRA training for ACE-Step would be the clean way, later with an NVIDIA card (needs recordings with clear rights).
- First step for Swiss German today: ACE-Step with language German, lyrics in dialect spelling, style `swiss german dialect, bernese accent`; the owner tests it (15.12.2026). Dialect entries in the language menu only after a good test.

**Swiss German test, result (owner, 15.12.2026): works, "sounds very good Bernese".**
- Engine: ACE-Step 1.5 **Turbo fast** (acestep.cpp, Vulkan). It ran on the owner's old AMD Radeon R9 (4 GB): 156 s song in 235 s per take. XL Turbo does not fit in 4 GB (Vulkan out of memory at 184 s; the graph buffer grows with the song length).
- Settings: language German, 8 steps, 100 BPM, 4/4, a major key, 2:30 to 3:00, lyrics in Bernese dialect spelling.
- Style prompt that worked: `swiss german dialect, bernese accent, mundart pop, warm male vocals, acoustic guitar, light drums, 100 bpm, feel-good, singalong chorus, catchy melody, polished modern production, bright hooks, tight drums, memorable chorus`.
- Evening experiments planned: more dialects (Zurich, eastern Swiss) and a **rap** in dialect. Then decide on dialect entries in the language menu (they would map to German plus the style hint). Idea for the app: on a 4 GB card suggest Turbo fast and warn on XL Turbo.
- Other ideas to keep: the owner's Swiss songs with rights as training data for an ACE-Step LoRA (NVIDIA card, January); the speech models listed above as experiments; VoiceRSS as an online option (dialects unverified); "speech first, then Vocal Editor / voice conversion sings it" (untested).

**Questions for the brainstorming.** Which ElevenLabs function is meant (music, text-to-speech voices, voice changer, sound effects)? Where in the app (Create, Vocal Editor, Library, jingles)? How does the key get stored safely? Rights note per plan in the app.

## Parked until the RTX 3060 is installed (owner, 16.12.2026)

No big engine changes and no tests on the 4 GB Radeon R9 until the owner has the 3060 ("tests with my card are pointless").
- **XL Turbo fast on 4 GB:** the other program "ACE-Step Studio" renders XL Turbo Q4 for a 186 s song fully on the GPU in about 8 minutes (8 steps); our app ran out of Vulkan memory at 184 s. Ideas: newer acestep.cpp (our build is commit 973517b from 17.11.2026, upstream was dea01b4 on 14.12.2026, mostly robustness fixes plus newer ggml/Vulkan); finer memory settings for XL. A newer build must NOT simply become the default: the app takes the newest pre-release tag `acestep-cpp-*` (see `pickBuild` in `acecpp-files.ts`), so test it as a separate, hand-chosen build first. Ask the owner for a backend log of the XL failure if he wants it looked at.
- Vocal versions (1.0.135) and the "change the voice of a finished song" button: the button on a finished take is not built yet; first see how the Seed-VC quality sounds.
