# AI Music Studio

[![Downloads](https://img.shields.io/github/downloads/pierrecinema/ai-music-studio/total?label=downloads&color=7c3aed)](https://github.com/pierrecinema/ai-music-studio/releases) [![Latest release](https://img.shields.io/github/v/release/pierrecinema/ai-music-studio?label=latest&color=7c3aed)](https://github.com/pierrecinema/ai-music-studio/releases/latest) [![License](https://img.shields.io/github/license/pierrecinema/ai-music-studio)](LICENSE)

[![AI Music Studio – watch the 0.60 tour on YouTube (2 minutes)](https://img.youtube.com/vi/FTNmsRxWuy4/hqdefault.jpg)](https://youtu.be/FTNmsRxWuy4)

**🎬 [Watch the 0.60 tour on YouTube (2 minutes)](https://www.youtube.com/watch?v=FTNmsRxWuy4)**

**Free, open-source AI music studio for Windows, Mac and Linux:** make songs, seamless loops and stems with AI on your own PC, split songs into stems, turn audio into MIDI, sing your melodies with AI voices, play AI instruments, mix and master, and arrange it all in a full studio (DAW) with piano roll, mixer, automation and VST plugins. No account, no subscription. The AI assistant works with Claude, ChatGPT, Gemini, Grok or completely free and local with Ollama.

Mastering Tutorial https://www.youtube.com/watch?v=-RmKFy6dFB4
Stem Maker Turorial https://www.youtube.com/watch?v=tDj2Nvpm5gw

🎧 **[Listen to demo songs made with AI Music Studio](https://pierrecinema.github.io/ai-music-studio/)**

## Easy Windows installation

No programming, no command line: just the installer. **Windows 10/11 (64-bit)** is the main version; a **Mac version (Apple Silicon, test)** is described below the Windows steps.

1. **Download** `AIMusicStudio-Setup-<version>.exe` from the **[latest release](https://github.com/pierrecinema/ai-music-studio/releases/latest)**.
2. **Run it.** The first time, Windows shows a blue window *"Windows protected your PC"* (Microsoft Defender SmartScreen), because the installer is not code-signed yet and Windows does not know the publisher. It is not a virus warning: click **More info**, then **Run anyway**. Some antivirus programs ask as well.
3. **Start AI Music Studio.** The Studio, piano roll, mixer and library work right away.
4. **For the AI features** (songs, loops, stems, mastering): on the first start the **setup assistant** checks your computer and installs a package with one click (*Recommended*, *Everything* or *Studio only*). Nothing to install by hand: if there is no fitting Python on the PC, the app sets up its own. The models download once (several GB).

**Updates come automatically:** the app checks for new versions and installs them with one click (Settings → Updates). The SmartScreen warning only comes with the installer downloaded in the browser.

### Install on a Mac (Apple Silicon, test version)

A Mac version (M1, M2, M3 or newer) is available as a **test**: it is built and started on a Mac by the automatic checks, but only a few people have tried it so far. Tell us how it goes in [issue 384](https://github.com/pierrecinema/ai-music-studio/issues/384). Intel Macs are not supported.

1. **Download** `AIMusicStudio-<version>-mac-arm64.pkg` (install window) or `AIMusicStudio-<version>-mac-arm64.dmg` from the **[latest release](https://github.com/pierrecinema/ai-music-studio/releases/latest)**. If the newest release does not list the Mac files yet, take the one before it.
2. **Install:** open the `.pkg` and follow the window (Welcome, Licence, Install, Done); the app goes into *Applications*. With the `.dmg`, drag **AI Music Studio** into *Applications*.
3. **First start, the Apple warning:** the app is **not signed by Apple yet** (like the Windows installer is not signed yet), so macOS says it cannot be opened. It is not a virus warning. Do one of these once: **right-click** the app (or the `.pkg`) → **Open** → **Open**; or *System Settings → Privacy & Security* → scroll down → **Open Anyway**. If macOS says the app is "damaged", open the *Terminal* once and run `xattr -cr "/Applications/AI Music Studio.app"` (for the `.pkg`: `xattr -cr` on the downloaded file first).
4. **AI features:** the Studio, piano roll, mixer and library work right away. For the AI features the **setup assistant** installs the engines with one click; the app sets up its own Python 3.11 for that (a download of about 50 MB, once, no password). An existing Python 3.10 to 3.12 on the Mac is used as well.
5. **Updates:** the Mac app checks the releases at start and once a day and asks "Update available"; it downloads the new version, replaces itself and starts again.

Known limits: no Apple signature yet (the warning above), and the AI features (songs, stems, mastering) have not been checked on a real Mac yet: that is what the test is for. Songs can take longer than on a PC with a graphics card.

**[📖 Wiki: every menu and function explained](https://github.com/pierrecinema/ai-music-studio/wiki)** · Manual (German, incl. first-time setup): [docs/MANUAL.md](docs/MANUAL.md) · Testing and reporting problems: [docs/TESTING.md](docs/TESTING.md) · Test plan: [docs/TESTPLAN.md](docs/TESTPLAN.md)

### ☕ Buy me a coffee

AI Music Studio is free and stays free, made in my spare time. If it saves you time or makes you a track you love, you can buy me a coffee. It keeps the project going: new features, more AI models and code signing for the installer. A ⭐ on GitHub helps too!

[![Buy me a coffee with PayPal](https://img.shields.io/badge/%E2%98%95%20Buy%20me%20a%20coffee-PayPal-0070ba?style=for-the-badge&logo=paypal&logoColor=white)](https://paypal.me/djpedroflores)
[![Buy me a coffee with Buy Me a Coffee](https://img.shields.io/badge/%E2%98%95%20Buy%20me%20a%20coffee-Buy%20Me%20a%20Coffee-FFDD00?style=for-the-badge&logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/pierrecityu)

## What's new

### New in 1.0.150: faster export with VST plugins

- **Export and Mastering with VST plugins** use big blocks while rendering: several times faster than before (live playback is unchanged).
- Since 1.0.149: **Mastering:** a long mix with a VST plugin in the chain is rendered one piece at a time again (several at once disturbed the plugin host).
- Since 1.0.148: **Mastering:** export, the *after* measurement and the album functions now render the chain directly in several worker threads instead of through the browser's audio graph: a 2 hour mix takes minutes instead of 40 minutes (chains with a VST plugin still use the old way).
- Since 1.0.147: **Mastering → Export** of a long mix renders up to 4 pieces at the same time (several processor cores), so a 2 hour mix is done in a fraction of the time.
- Since 1.0.146: **Mastering → Export** of a long mix (over 10 minutes) renders 5 minutes at a time with percent and time left, instead of one long step without any sign of life.
- Since 1.0.145: **Mastering:** after a change, the *after* values of a long mix (over 10 minutes) appear about 2.5 times sooner.
- Since 1.0.144: **Mastering → Level out** evens out slow loudness differences (a DJ set that starts quiet and gets louder) over the whole song or the marked region. Also: opening MP3 / FLAC / M4A shows percent and time left; "measuring…" shows a moving bar and the seconds; a double-click on a project (.ams) opens it in AI Music Studio.
- Since 1.0.142: **Settings → General → Interface size** (80 % to 200 %; Ctrl / Cmd + plus / minus / 0).
- Since 1.0.141: **Create → Hear the voices** shows a running clock for the current clip and, from the second clip on, the time left.
- Since 1.0.140: **Create → Hear the voices** is about 3 times faster (shorter excerpt, fewer steps; the whole song keeps the full quality).
- Since 1.0.139: **Create → Hear the voices:** a list **Choose the voices** with All / None / Women / Men and a tick box per voice: only the ticked voices are sung, and the choice is remembered.
- Since 1.0.138: **Mac: Split into stems** finds ffmpeg again when it is installed with Homebrew (it failed with "No such file or directory: 'ffmpeg'" when the app was started from the Dock).
- Since 1.0.137: **Create → Hear all voices:** under every take, listen to a 20-second excerpt of your song with every voice, one after the other, then press **Sing the whole song** on the one you like (saved in the Library).
- Since 1.0.136: **Vocal versions** (1.0.135) save no take after a cancelled or failed voice change, and the progress counts the versions.
- Since 1.0.135: **Create → Vocal versions:** tick up to 6 voices and every song also comes out sung by each of them (same music, different voices).
- Since 1.0.134: **Create:** the model list and picker no longer wait up to 2 minutes after an update; if the backend is slow to start, the page asks again by itself.
- Since 1.0.133: **Create → Lyrics:** brackets with free descriptions from Suno (`[Powerful Underground Drop]`, `[Whispered vocals]`, `[Outro - Intimate]`) are turned into plain section tags, and the description goes into the style prompt.
- Since 1.0.132: **Mac:** the app sets up its own Python 3.11 for the AI features (no installer, no password).
- Since 1.0.132: **Create:** the model list is quick again on Windows (it waited 12 to 15 seconds for the optional ACE Music app).
- Since 1.0.131: the fast ACE-Step models name the graphics card they use instead of "Using the CPU only".
- Since 1.0.130: **Mastering** starts every new song from the default settings instead of the ones of the previous song (this could make a track too loud). The assistant names the real loudness target.
- Since 1.0.129: **AI assistants fill the Create page:** the new tool `app_fill_create` fills Create with prompt, lyrics and settings, uses your favourite model (the star) and can start the song; `generate_music` can choose the model too.
- Since 1.0.128: **ACE Music v1 Flash** says in its name that it needs the separate ACE Music app (NVIDIA only, untested); a wiki guide explains the setup.
- Since 1.0.127: **Mac (test):** installers for Apple Silicon (`.pkg` with an install window, `.dmg`) come with every release, and the Mac app updates itself. Not signed by Apple yet: the warning can be ignored (right-click → Open). Testers wanted: see issue 384.
- Since 1.0.126: **Create → Key:** minor keys next to the major keys.
- Since 1.0.125: **Create** keeps your settings, prompt and lyrics when you visit another page and come back.
- Since 1.0.124: **Rights on your tracks:** a wiki page lists the licence of every model; Create shows "Non-commercial use only" where it applies.
- Since 1.0.123: **Fast vocal separation** installs again (the missing package `audioread` is installed with it).
- Since 1.0.122: **Create:** the genre buttons start with house, tech house, trance, ambient and downbeat in Simple, Studio and Loops.
- Since 1.0.121: **ACE Music v1 Flash** is greyed out in the Model list on PCs without an NVIDIA graphics card.
- Since 1.0.120: **Create → Loops:** the genre buttons start with house, tech house, trance, ambient and downbeat.
- Since 1.0.119: the style field in Loops mode shows a loop example, and the wiki explains loops from a prompt (idea by Bernd).
- Since 1.0.118: **Create → Model → ACE Music v1 Flash:** songs with vocals through the free [ACE Music](https://acemusic.ai) app running on your PC (NVIDIA graphics card with 8 GB or more). Install and start that app, then pick the model.
- Since 1.0.117: **Album mastering:** the export folder is remembered and each album goes into its own subfolder; a new tick **Even out automatically before export** does the evening out by itself.
- Since 1.0.116: **Mastering → One song:** a **Close all** button closes every open song at once.
- Since 1.0.115: **VST2 plugins** (64-bit and 32-bit) no longer take the plugin host down when they are loaded; the sound is clean (before: "The plugin host was stopped", reported in #332).
- Since 1.0.114: **Create → MP3/FLAC and fades** work on PCs without their own ffmpeg: the app fetches one itself.
- Since 1.0.113: **album mastering:** a **Clear all** button takes every song off the album; long lists (28 songs and more) no longer run the app out of memory.
- Since 1.0.112: the error log now shows how far a plugin got when it takes the plugin host down (**Feedback → Copy log**), to track down the VST2 crash from #332.
- Since 1.0.111: **voice change and the singer** work on NVIDIA **RTX 50xx** cards (install the Singer once more under AI engines).
- Since 1.0.110: a **★** next to the **Model** list makes the chosen model your favourite: Create starts with it every time (idea by Skorpionus).
- Since 1.0.109: **Stem Splitter** keeps running when you switch to another menu and back: progress, settings and result stay.
- Since 1.0.108: the **Feedback** window and the GitHub page for new issues warn: only pierrecinema and the assistant Claude answer in the issues; spam accounts post fake "fixes" with PowerShell commands, never run a command from a comment.
- Since 1.0.107: when the plugin host stops, the error log now says why (exit code, what it printed); **Feedback → Copy log** includes it.
- Since 1.0.106: **One version per LoRA** goes on after an error.
- Since 1.0.105: **One version per LoRA** has a strength slider per LoRA (0 to 2, default 0.75).
- Since 1.0.104: **One version per LoRA** (tick any installed LoRAs, every one makes its own version of the song, same seed).
- Since 1.0.103: **Settings → MIDI → Reconnect MIDI devices** closes and opens your keyboards again, like unplugging and plugging them in; the app also does it once a few seconds after the start.
- Since 1.0.102: the app opens MIDI keyboards on purpose and tries again if Windows still holds them, and lets go of them when it closes.
- Since 1.0.101: the hardware bars (left menu) and the processor / graphics card in the bottom bar use the same yellow as the Create button.
- Since 1.0.100: **Mastering:** every unit of the chain takes the whole width, one under the other, no matter how wide the window is.
- Since 1.0.99: **Settings → Help** opens the manual (the wiki) in your browser, with direct links to the main pages.
- Since 1.0.98: **Create → Remix** on a small graphics card shows the running time and says that the first step of a long song takes long; the estimate appears after the first step.
- Since 1.0.97: a long source song is remixed in one piece, on the processor if it does not fit the graphics memory (slower), no longer in joined parts.
- Since 1.0.94: the hardware display (left menu bars, processor and graphics card in the bottom bar) uses the accent colour of the app again, no brand colours and no glow.
- Since 1.0.93: **Studio:** Delete on a just drawn note removes only the note; **Quantize** works on the selected notes; smaller margins on **AI Instruments**.
- Since 1.0.92: in the **Studio** right-click in an automation lane, **Learn a MIDI knob for this lane…**, then move a knob on your MIDI device.
- **Piano roll:** **◀ Oct ▶** shifts the notes of your MIDI keyboard by octaves.
- Since 1.0.91: the **Quantize** button is in the Studio piano roll next to Draw, Select and Erase.
- Since 1.0.90: **Ctrl+M** in the Studio with an automation lane open, then move a knob on your MIDI device: it controls that lane's parameter. **Settings → MIDI** Learn finds transport buttons such as the Record button of the Akai MPK mini IV. Smaller spaces on the **AI Instruments** page.
- Since 1.0.89: in the **Studio** each automation lane has an **FX** menu to automate effect and plugin parameters, not only volume and pan.
- Drawing MIDI notes in the Studio puts the note in the cell you clicked.
- Since 1.0.88: Delete on a selected MIDI note removes the note, no longer the whole MIDI track.
- Since 1.0.87: narrow margins on every page (Library, Vocal Editor, AI Instruments, Mixer, Stem Splitter, Mastering).
- Since 1.0.86: the panels in **Create** sit close together.
- Since 1.0.83: **Create** no longer stays on "The AI backend is offline" when the backend only needed a few more seconds to start (typical after an update).
- Since 1.0.82: when **Create** makes more than one song, each name ends with a number (1, 2, ...), also as Studio track name and in the Library.
- Since 1.0.80: the seed number stays visible in every language (it was pushed out of the panel in Russian).
- Since 1.0.79: the style box in **Create** grows with a long text (its last line is no longer cut off).
- Since 1.0.78: while **ACE-Step (fast)** makes the music, the progress line shows the **percentage and the time left** (before: only "Working…").
- Since 1.0.77: **AI Instruments** no longer ask you to install Python 3.11 by hand: the app sets up its own (Windows). A clearer message when there is no internet for it.
- Since 1.0.76: the input field of the AI chat (bottom right) is **twice as high**, so the hint text fits in every language.
- The input field of the AI chat (bottom right) is **twice as high**, so the hint text fits in every language.
- Since 1.0.75: the window size is remembered; the install of ACE-Step (fast) works again.
- The app opens with the **window size and place of the last close**; the first start after installing opens maximised.
- The install of **ACE-Step 1.5 XL Turbo, fast** no longer stops with "No engine program was found yet" (#306).
- Since 1.0.74: a new tab **MCP** in the settings with everything for AI agents (address, command for Claude Code, config entry, tools); the address is gone from the status bar and the Feedback button is wider. Since 1.0.73: a *Buy me a coffee* button next to PayPal. Remix needs a large ACE-Step model and a graphics card with at least 8 GB (not tested yet, feedback welcome).
- Since 1.0.61: **Create** shows ACE-Step v1, MusicGen, AudioLDM 2 and MusicLDM show "not installed" (and cannot be picked) until they are installed.
- Since 1.0.58: The German and Russian interface says **AI** (not KI / ИИ).
- Since 1.0.57: **Space** plays in *Stems*; the *Light music generators* no longer show as installed when they are not.
- Since 1.0.56: Lead and Backing now lie together with the other stems of the song.
- Since 1.0.55: **Settings → Audio → Sound packs → Add your own SoundFont…** loads a `.sf2` / `.sf3` file (e.g. Timbres Of Heaven); its instruments play first.
- Since 1.0.54: **Stem Splitter** *Lead + Backing* returns the main voice and the backing voices correctly; the ▶ button of a lane is centred.
- Since 1.0.53: the Stem Splitter can split the vocals into the **lead voice** and the **backing voices** (button *Lead + Backing*).
- Since 1.0.52: **Create** has a new section button **[Instrumental Break]** under the lyrics.
- Since 1.0.51: the **Linux AppImage** gets the in-app update (checked at start and once a day, or by hand in Settings), like the Windows version.
- Since 1.0.50: **Create** no longer shows the hardware cards while a song is made; the load is in the small display at the bottom of the left menu.
- Since 1.0.49: **Mastering**: the 7-filter equalizer has no knobs any more. Its seven filters are points on the curve: drag them for frequency and gain, mouse wheel for the width, click the line for a new point.
- Since 1.0.48: **Mastering** measures a long WAV on several processor cores at once; a 2 hour song opens in well under a minute on a many-core processor.
- Since 1.0.47: a small **hardware display** at the bottom of the left menu shows your graphics card and the live load of GPU, VRAM, RAM and CPU.
- Since 1.0.46: **Mastering** measures a long WAV several times faster (a 2 hour song: minutes became about one minute).
- Since 1.0.45: Create no longer says "ACE-Step is not installed" when ACE-Step 1.5 is selected and installed.
- Since 1.0.44: **Mastering** plays, measures and exports WAV files of any length (a 3 hour DJ set, files above 4 GB) straight from the disk with a progress bar, like Audacity or WaveLab.
- Since 1.0.42: WAV files of 1 to 2 GB open with a progress bar and half the memory use; live **GPU / VRAM / CPU / RAM** cards in Create, Cloud Rendering and Settings → Hardware.
- Since 1.0.40: **Fast ACE-Step** can be installed alone (Settings → AI Engines), the installer sets up the backend's Python environment itself.
- Since 1.0.39: the genre chips always include techno, rock, pop, edm, soul, jazz, metal, country and latin; the planning step can be switched off (Let the model think) and the Steps slider works (8 to 50, default 8) for fast ACE-Step.
- **Fast ACE-Step** (since 1.0.37) makes a song instrumental by itself when the style says "no vocals" or names techno, trance, ambient and similar genres and no lyrics are written (before, the planning step invented babbling vocals).
- **Create** (since 1.0.36): genre chips for rock, pop, edm, soul, jazz, metal, country and latin; fast ACE-Step adds the typical features of each and makes techno darker and harder.
- **Fast ACE-Step** (since 1.0.35) plans the song on the processor on cards without fast 16-bit maths (no more babble), switches flash attention off by itself on graphics cards that calculate it wrongly (older Radeons), and asks for a prominent bassline in techno, acid and other dance styles; it needs no setting.

### 1.0.26: Mastering with a 12-band equalizer and hardware-style units

- **Mastering:** a **12-band equalizer** with vertical faders (light ladder green, yellow, red) and a curve you shape with the mouse, and the **compressor, multiband compressor and Master** as hardware units with backlit knobs and an analog needle display.
- Since 1.0.20: **fast ACE-Step** (Settings → AI Engines → ACE-Step fast) on AMD, Intel and NVIDIA cards through Vulkan; the small language model plans the song first (press *Install selected* once more after updating to 1.0.25).

### 1.0: the first stable version

- **Every page has a new look** since 0.99: the Studio with the Piano Roll under the tracks, Create, the Vocal Editor with 39 built-in voices, AI Instruments on a stage, a Mixer with a mix assistant, the Stem Splitter with a lane per stem, and Audio → MIDI with goal cards and a result table.
- **Easy start:** the setup assistant installs the AI engines with one click, the app updates itself, and it speaks eight languages.
- Still coming: Karaoke Export, Video Composer and Cloud Rendering (Pro).
- Full history: [CHANGELOG.md](CHANGELOG.md).

## Can I use my songs commercially?

It depends on the model that made them (ACE-Step: yes; MusicGen and Loops: non-commercial only). See the wiki page [Rights on Your Tracks](https://github.com/pierrecinema/ai-music-studio/wiki/Rights-on-Your-Tracks).

## What is in the app

Everything below works today, on your own PC, without an account. The menu on the left of the app, from top to bottom:

| Menu | What you can do |
|---|---|
| **✨ Create Music** | Songs from a style description and lyrics (with vocals, instrumental or a cappella), seamless loops of 1–16 bars that start on beat 1, in *Simple*, *Studio* or *Loops* mode. Lyrics editor with section buttons, auto structure and AI lyrics; the built-in singers of the Vocal Editor can sing your song; three 10-second voice previews; LoRA styles (import, search on Hugging Face, train your own); a source or reference song by drag and drop; several takes with waveforms, seeds and a queue. Every take goes to the Studio, Mastering, the Stem Splitter or Audio → MIDI with one click. |
| **🎵 Library** | Every song, loop, stem and sample with tempo, tags and its prompt; search by name, tag or BPM (`120-130`); favourites; your Ableton library and other sample folders; export as WAV 16/24/32 bit, AIFF, FLAC or MP3; *Start on beat 1*; to the Studio, Mastering, Stem Splitter or MIDI. |
| **⊞ Studio** | The arrangement (DAW): audio and MIDI tracks, drag and drop from the Library or Explorer, loop range, markers, tempo and time-signature track, snap grid with a magnet, scissors tool, warp markers, AUTO SYNC of everything to the project tempo, multi-select, copy / paste / duplicate, clip fades and gain, volume / pan / plugin automation lanes, return tracks with sends, group tracks, track colours, undo / redo, save and open projects. Recording: arm tracks, count-in, punch in / out, loop recording with comping, audio input choice, MIDI keyboard recording. The **Piano Roll sits right under the tracks**; the effects of the selected track are rack modules with knobs at the right. VST3 / VST2 effects (64-bit and 32-bit) and instruments on tracks and the master, ASIO output. Shortcuts of Ableton Live or Cubase. |
| **🎹 Piano Roll** | Draw, select, move, quantize (strength, swing) and erase notes, velocity lane, note length, **keys on the left or a keyboard below with the notes coming down**, record from the screen keys or a MIDI keyboard, import and export MIDI files. |
| **🎤 Vocal Editor** | Your MIDI melody sung with your lyrics: **39 built-in voices of 20 singers with names**, in the styles Pop, Rock, Ballad, Soul and Rap; hear every voice and every style first; the syllables sit right on the notes; DiffSinger voices for exact notes; the finished vocal lands on a new track with the style's effects. |
| **🎻 AI Instruments** | A stage with six musicians: **Composer** (writes a MIDI song), **Drummer**, **Bass player** and **Guitarist** (a virtual band that follows your chords), **Orchestra** (13 AI-played instruments) and **AI soloist**. Preview before it goes into the song, *3 ideas*, *Add the whole band*, and *AI render* for a real-sounding recording. Sound packs with recorded instruments (Band, GeneralUser GS, MuseScore General, Salamander piano, VSCO-2 orchestra). |
| **🎚 Mixer** | A card per track (name in the track colour, M / S, fader with LED meter, pan, sends, effects, output), the master and its loudness against a target (streaming −14, podcast −16, loud −9, broadcast −23 LUFS), returns, and the **mix assistant**: it measures every track and the whole mix and suggests levels, panning and low-end fixes, each with its reason and a *Do it* button, or *Balance the whole mix* in one click (Ctrl+Z takes it back). |
| **✂ Stem Splitter** | Splits a song into vocals, drums, bass, piano, guitar and the rest (Demucs; fast vocals-plus-instrumental and 4-stem modes on AMD, Intel and NVIDIA graphics cards). The song as a waveform on top, **every stem in its own lane** with M, S, volume, *hear only this stem* and → MIDI / Studio / Mastering; remix export (karaoke without vocals, a version without drums); save to the Library or export every stem for any DAW. |
| **♪ Audio → MIDI** | A whole song, or just its melody, bassline or drums, becomes editable MIDI: each part with the method that suits it (one-voice lines for vocals and bass, chords for piano and guitar, kick / snare / hi-hat for drums), on the bars and beats of the song, with its tempo, key and chords. A table shows every part with note preview, instrument and how sure the detection is; into the Studio with an optional chord track and chord markers. |
| **◎ Mastering** | A full mastering workspace: an AI assistant that measures the song against the genre and suggests settings with reasons; EQ, dynamic EQ, compressor, multiband, saturation / exciter, stereo, true-peak limiter to a loudness target, master gain; cut, fade, normalise; LUFS / true peak / spectrum / goniometer before and after with same-loudness A/B; reference match; **album mastering** (several songs on one timeline, even loudness, transitions); export in 8 formats with metadata. |
| **💬 AI Chat** (panel on the right) | A music assistant for chords, lyrics and ideas that can also use the app (make a track, add notes, change the tempo). Claude, ChatGPT, Gemini, Grok, Ollama or a local server (LM Studio, KoboldCpp, llama.cpp). |
| **⚙ Settings** | Language (English, German, French, Spanish, Italian, Portuguese, Russian, Chinese), VST plugins, AI keys, **AI Engines** (install the local models with one click), hardware rating of your PC, models folder and disk space, shortcuts, audio (devices, ASIO, sample rate, buffer, test tone, CPU load, sound packs), MIDI devices with ready mappings and MIDI learn, three looks, updates. |

**Also:** the top bar with File menu, transport, BPM, AUTO SYNC, metronome and time signature; a **setup assistant** that installs the AI engines for you on the first start; automatic updates; and an **MCP server** so AI agents can use the whole app (`http://127.0.0.1:38765/mcp`). It runs on the CPU and is faster on NVIDIA (CUDA) and AMD / Intel graphics cards (DirectML), also on 8 GB VRAM / 12 GB RAM PCs. [Every menu and function in detail: the wiki.](https://github.com/pierrecinema/ai-music-studio/wiki)

### Technology

| Part | Technology |
|---|---|
| Songs, loops | ACE-Step 1.5 / v1, MusicGen, DiffRhythm; own loop cutter on the beat grid |
| Stems | Meta Demucs (htdemucs_ft), fast vocal separation on the graphics card |
| Audio → MIDI | Spotify basic-pitch, NMF drum transcription, own tempo, key and chord detection |
| Singing | SoulX-Singer and VocalSet voices, DiffSinger, ACE-Step 1.5 for rap |
| AI instruments | MIDI-DDSP, ACE-Step cover, recorded sound packs |
| Mastering | own DSP (Web Audio worklets), Matchering, ffmpeg |
| Plugins | JUCE plugin host for VST3 / VST2 |

### Coming soon

These menu items are dimmed in the app and open a *Coming soon* page.

| Feature | What it will do |
|---|---|
| **Karaoke Export** | Word timing, .lrc files and lyric videos |
| **Video Composer** | Music that follows the cuts of your video |
| **Cloud Rendering (Pro)** | Optional: render on fast NVIDIA cards in the cloud. Everything above stays free and local. |

## Screenshots

*Shown with demo content: example songs and a demo project, in the Hardware rack look (the first picture in the standard Dark look).*

<img src="docs/screenshots/studio-pianoroll-v1.png" alt="Studio with the Piano Roll under the tracks" width="100%">
**Studio** – tracks with waveforms and MIDI clips, loop and markers, volume automation, the Piano Roll right under the tracks, the track's instrument and effects at the right.

<img src="docs/screenshots/studio-v1.png" alt="Studio in the Hardware rack look" width="100%">
**Studio, effects** – the selected track's effects (EQ, compressor, reverb) as rack modules with knobs.

<img src="docs/screenshots/create-studio-v1.png" alt="Create music" width="100%">
**Create music** – describe the style, write lyrics, pick a model and make a song or a seamless loop (1–16 bars). Simple, Studio and Loops mode.

<img src="docs/screenshots/library-v1.png" alt="Library" width="100%">
**Library** – every created song and loop is kept with its tempo, tags and prompt; stems and sample folders have their own tabs.

<img src="docs/screenshots/piano-roll-v1.png" alt="Piano Roll" width="100%">
**Piano Roll** – draw, move and quantize notes; the keys on the left or a keyboard below with the notes coming down.

<img src="docs/screenshots/vocal-editor-v1.png" alt="Vocal Editor" width="100%">
**Vocal Editor** – 39 built-in voices with names sing your MIDI melody and lyrics; hear a voice and every style (Pop, Rock, Ballad, Soul, Rap) before you sing.

<img src="docs/screenshots/instruments-v1.png" alt="AI Instruments" width="100%">
**AI Instruments** – a stage with a composer, drummer, bass player, guitarist, orchestra and AI soloist; click a musician, hear it, get three ideas, add it to the song or render it as a real recording.

<img src="docs/screenshots/mixer-v1.png" alt="Mixer" width="100%">
**Mixer** – a card per track, the master with its loudness against a target, returns and the mix assistant with one-click suggestions.

<img src="docs/screenshots/stem-splitter-v1.png" alt="Stem Splitter" width="100%">
**Stem Splitter** – the song on top, every stem in its own lane with M, S, volume, hear-only and → MIDI / Studio / Mastering.

<img src="docs/screenshots/audio-to-midi-v1.png" alt="Audio to MIDI" width="100%">
**Audio → MIDI** – say what should become MIDI (whole song, melody, bassline, drums); every part with note preview, instrument and how sure the detection is.

<img src="docs/screenshots/mastering-v1.png" alt="Mastering" width="100%">
**Mastering** – waveform before and after with a marked region to cut, fade or change the volume; meters before and after (loudness, true peak, spectrum, goniometer), same-loudness A/B and export in every format.

<img src="docs/screenshots/mastering-assistant-v1.png" alt="Mastering assistant" width="100%">
**Mastering assistant** – measures tone balance per octave, dynamics, stereo and loudness against the genre and suggests settings, each with its reason; apply all with one click and compare.

<img src="docs/screenshots/album-mastering-v1.png" alt="Album mastering" width="100%">
**Album mastering** – the songs of an album on one timeline: measure, even out loudness and tone, hear the transitions and export everything at once.

<img src="docs/screenshots/setup-assistant-v1.png" alt="Setup assistant" width="100%">
**Setup assistant** – on the first start: checks the computer, offers *Recommended*, *Everything* or *Studio only*, and installs with one click (it sets up its own Python if needed).

<img src="docs/screenshots/ai-chat-v1.png" alt="AI Chat" width="100%">
**AI Chat** – Claude, ChatGPT, Gemini, Grok or a local model as a music assistant that can also make songs and tracks.

### Looks

*Settings → Appearance* has three looks:

<img src="docs/screenshots/layout-dark-v1.png" alt="Look: Dark" width="100%">
**Dark** – the standard look.

<img src="docs/screenshots/layout-light-v1.png" alt="Look: Light" width="100%">
**Light** – the same layout on a light background.

<img src="docs/screenshots/layout-rack-v1.png" alt="Look: Hardware rack" width="100%">
**Hardware rack** – grey device fronts with screws, a wide green LCD for position and tempo, the menu at the side as rack keys, the selected track's effects as rack modules with knobs at the right.

### Settings

| | |
|---|---|
| <img src="docs/screenshots/settings-ai-engines-v1.png" alt="Settings → AI Engines" width="100%"><br>**AI Engines** – install the local AI models with one click | <img src="docs/screenshots/settings-hardware-v1.png" alt="Settings → Hardware" width="100%"><br>**Hardware** – what this PC can run, and how fast |
| <img src="docs/screenshots/settings-audio-v1.png" alt="Settings → Audio" width="100%"><br>**Audio** – devices, export sample rate, buffer size and sound packs | <img src="docs/screenshots/settings-plugins-v1.png" alt="Settings → Plugins" width="100%"><br>**Plugins** – your VST3 and VST2 plugins, found automatically |
| <img src="docs/screenshots/settings-models-v1.png" alt="Settings → Models" width="100%"><br>**Models** – downloaded models, sizes and the models folder | <img src="docs/screenshots/settings-ai-v1.png" alt="Settings → AI" width="100%"><br>**AI** – Claude, ChatGPT, Gemini, Grok, Ollama or a local server for the AI chat |
| <img src="docs/screenshots/settings-shortcuts-v1.png" alt="Settings → Shortcuts" width="100%"><br>**Shortcuts** – Ableton Live or Cubase key layout | <img src="docs/screenshots/settings-general-v1.png" alt="Settings → General" width="100%"><br>**General** – language |
| <img src="docs/screenshots/settings-appearance-v1.png" alt="Settings → Appearance" width="100%"><br>**Appearance** – Dark, Light or Hardware rack | <img src="docs/screenshots/settings-updates-v1.png" alt="Settings → Updates" width="100%"><br>**Updates** – automatic updates from GitHub releases |

**Found a problem?** ([guide, German](docs/TESTING.md)) Reports are very welcome, especially from PCs with **NVIDIA cards**: open *Feedback → Record a detailed log*, reproduce the problem, then attach the saved log to a GitHub issue. Nothing is sent automatically.

## Low-resource mode (8 GB VRAM / 12 GB RAM)

The backend measures VRAM/RAM at startup (`GET /health` → `hardware.resources`) and switches to
low-memory mode on small machines: CPU offload for idle model parts, fp16, shorter max song length,
small Demucs segments, and a smaller Whisper model. Only one heavy generation runs at a time.
Override detection with `AMS_VRAM_GB=8`.

Extra engines are optional and installed separately:

```bash
pip install git+https://github.com/ace-step/ACE-Step.git   # full-song generation + LoRA
pip install matchering faster-whisper                        # mastering, lyric timing
# ffmpeg on PATH for karaoke video export
```

LoRAs: drop `.safetensors` files/folders into `~/.ai-music-studio/loras` or import them in the Music Generator panel.

## Architecture

```
ai-music-studio/
├── apps/
│   ├── desktop/      # Electron app (TypeScript + React)
│   └── server/       # FastAPI backend (Python)
├── packages/
│   └── plugin-host/  # JUCE C++ host for VST3 / VST2 plugins
```

## Optional: build from source (developers only)

*Not needed to use the app: the [Windows installer](#easy-windows-installation) is all you need.* This is for people who want to change the code.

### Prerequisites

- Node.js 20+ and pnpm
- Python 3.11+
- CMake 3.22+ (for the JUCE plugin host)
- JUCE 7.x (auto-downloaded via CMake)

### Install & Run

```bash
# 1. Install Node dependencies
pnpm install

# 2. Set up Python environment
cd apps/server
python -m venv .venv
.venv\Scripts\activate      # Windows
pip install -r requirements.txt

# 3. Start the Python backend
python main.py

# 4. In another terminal — start the Electron app
cd ../..
pnpm dev
```

### On Linux

Below is everything the released AppImage is made of — same sources, same steps, on any glibc distribution.
On NixOS `flake.nix` does all of it for you (`nix build .#`; the notes are at the top of the file).

**What has to be there** (Debian/Ubuntu names, translate for your distribution):

- Node.js 20+ and pnpm (`corepack enable` picks up the pinned version)
- Python 3.10 to 3.12 — for the backend and the AI engines
- CMake 3.22+, Ninja and a C++17 compiler — only for the plugin host
- system libraries: `build-essential pkg-config libasound2-dev libx11-dev libxrandr-dev libxinerama-dev
  libxcursor-dev libxcomposite-dev libfreetype-dev libfontconfig1-dev libgl1-mesa-dev libgtk-3-dev`

**1. The C++ plugin host** (VST3, plus VST2 with FST) — build it before the app when you want plugins; the
app packages the binary from `packages/plugin-host/dist` (`extraResources` in `apps/desktop/package.json`):

```bash
cmake -S packages/plugin-host -B build -G Ninja -DCMAKE_BUILD_TYPE=Release -DAMS_BUILD_TEST_PLUGIN=ON
cmake --build build -j$(nproc)
mkdir -p packages/plugin-host/dist
cp build/AMSPluginHost_artefacts/Release/ams-plugin-host packages/plugin-host/dist/
```

JUCE is downloaded by CMake. For VST2 hosting add `-DAMS_FST_DIR=/path/to/FST` (free headers, see
<https://git.iem.at/zmoelnig/FST>); without it the host loads VST3 only.

**2. The app and the AppImage**

```bash
pnpm install

cd apps/desktop
pnpm typecheck && pnpm test
pnpm build:linux                   # electron-vite build + electron-builder --linux AppImage
cd ../..

ls dist/AIMusicStudio-*.AppImage
```

`electron-vite build` has to run from `apps/desktop` (its config lives there). From the repository root it
fails with *"An entry point is required in the electron vite main config"*, and `electron-builder` then
quietly packages whatever old `out/` directory it finds — so run the two steps as above, or through
`pnpm build:linux`.

**3. Running it**

```bash
./dist/AIMusicStudio-<version>.AppImage                                # needs FUSE 2 (libfuse2)
./dist/AIMusicStudio-<version>.AppImage --appimage-extract-and-run     # without FUSE
./dist/AIMusicStudio-<version>.AppImage --appimage-extract && ./squashfs-root/AppRun
```

The app starts its backend and the plugin host itself; on the first start the setup assistant installs the
AI engines into `~/.config/desktop/engines` (Python 3.10 to 3.12 from your distribution is enough). Logs are
in `~/.config/desktop/logs` (`backend.log` for the server, `crash.log` for errors, `diag.log` for the
diagnostics export).

**4. Development, without packaging**

```bash
pnpm dev        # Electron + renderer with hot reload, from the repository root
```

**Two things that cost time on Linux:**

- **Do not add a store's or a walk-in `libEGL`/`libGLESv2` to the loader path of an Electron app.** Chromium
  brings its own EGL/GLES; a foreign copy in `LD_LIBRARY_PATH` wins over it (`RUNPATH` is searched after
  `LD_LIBRARY_PATH`) and the GPU process then fails with `eglInitialize ... EGL_NOT_INITIALIZED`.
- **`Zygote could not fork` / `write: Broken pipe` right at start-up** is a symptom, not the cause: the
  browser process died first and the zygote is reporting the closed channel.

## AI Configuration

Open **Settings → AI** in the app:

1. Choose **Claude (Anthropic)** or **ChatGPT (OpenAI)**
2. Paste your API key
3. Select the model

The AI assistant helps with chord progressions, lyrics, music theory, and generation tasks.

## Optional: installing AI models by hand (developers only)

Users install everything with **Settings → AI Engines → Install selected** in the app. The commands below are only for a development setup:

```bash
# Stem separation (Meta Demucs) — requires ~2 GB
pip install demucs

# Audio → MIDI (Spotify basic-pitch)
pip install basic-pitch

# GPU acceleration
pip install torch torchaudio --index-url https://download.pytorch.org/whl/cu121
```

## Languages

Switch language in **Settings → General → Language**:
- Fully translated: English, Deutsch, Français, Español, Italiano, Português, Русский, 中文
- How to add or improve a translation: [docs/TRANSLATING.md](docs/TRANSLATING.md)

## Code signing policy

The Windows installer is **not code-signed yet**, so Windows SmartScreen warns on the first install (see *Easy Windows installation*). We applied to the [SignPath Foundation](https://signpath.org) for free code signing for open-source projects; the first application (November 2026) was declined because the project was not yet well known, and we have applied again (December 2026). You can help: a ⭐ on GitHub, a post or a video about the app all count. When signing is in place, these rules apply:

- Only installers built by the GitHub Actions workflow `.github/workflows/release.yml` from this repository are signed; nothing built elsewhere.
- Committers and reviewers: [pierrecinema](https://github.com/pierrecinema) (owner; changes are made with the help of AI coding tools and merged by the owner's instruction)
- Approvers (sign each release): [pierrecinema](https://github.com/pierrecinema)

### Privacy

This program does not send any data on its own except where the user turns a feature on:
- **Update check:** asks GitHub for the latest release (no personal data).
- **AI engines and models:** downloads packages from PyPI and model files from Hugging Face when you install them in *Settings → AI Engines / Models*.
- **AI chat:** sends your chat messages to Anthropic (Claude), OpenAI (ChatGPT) or xAI (Grok) only if you enter your own API key in *Settings → AI*. With Ollama the chat stays on your PC.
- **Feedback / logs:** reports and detailed logs are only copied or saved on your PC; nothing is uploaded automatically.

Music generation itself runs locally on your computer.

## License

GPL-3.0 — see [LICENSE](LICENSE)

## Contributing

PRs welcome. See [CONTRIBUTING.md](docs/CONTRIBUTING.md) for details.
