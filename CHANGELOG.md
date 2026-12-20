# Changelog

What changed in each version of AI Music Studio. The release workflow puts the section of the released version
on its GitHub release page, so every version needs a `## <version>` section here before it is released.

## 1.0.150

- **Faster export and Mastering with VST plugins.** When a project or a mastering chain with a VST plugin is rendered (export), the plugin now gets big blocks (4096 samples instead of 512), because every block costs a round trip through the plugin host. That is 8 times fewer round trips: a render with plugins should be several times faster. Live playback is unchanged (it keeps the small blocks for low delay). If a plugin misbehaves in an export, please tell us its name.

## 1.0.149

- **Mastering: long mixes with a VST plugin in the chain.** Since 1.0.147 the 5-minute pieces of a long mix were rendered several at a time, which the plugin host cannot do (the pieces disturbed each other). A chain with a VST plugin now renders one piece at a time again, as before. Chains without a VST plugin keep the fast parallel engine.

## 1.0.148

- **Mastering: the master is now rendered by a much faster engine.** Exporting, the *after* measurement and the album functions no longer go through the browser's audio graph (slow, one processor thread) but run the very same processing code (EQ, compressor, multiband, stereo, dynamic EQ, saturation, limiter) directly in worker threads, several pieces at once. In our tests the processing stages come out bit-identical to the live chain; only the always-on filters at 1 Hz and just below half the sample rate (which an unused EQ slot used to run) are left out. A 2 hour mix that took about 40 minutes should take a few minutes now. Chains that contain a VST plugin are still rendered the old way.

## 1.0.147

- **Mastering: exporting a long mix is several times faster on computers with several cores.** The 5-minute pieces (1.0.146) are now rendered at the same time, up to 4 at once (each one runs on its own processor thread), and written in order. A 2 hour mix that needed about 40 minutes should now need roughly a third of it or less, depending on the processor; the progress bar shows the real time left. Writing MP3 and other compressed files afterwards still takes its time.

## 1.0.146

- **Mastering: exporting a long mix shows progress and is much kinder to the computer.** Songs over 10 minutes (for example a 2 hour MP3) are now mastered 5 minutes at a time, with percent and time left, instead of one single step that could run for 20 minutes or more without any sign of life. The window stays usable while it renders. Writing the files (MP3 and other compressed formats) still takes its time for a long song; the message says so.

## 1.0.145

- **Mastering: long mixes show the result of a change much sooner.** After "Apply" (or any change of the chain) the *after* values and curves of a long mix took very long to appear, because up to 20 minutes of audio were processed for the measurement. Songs over 10 minutes are now measured on 8 pieces of 1 minute spread over the song (8 minutes in all), about 2.5 times faster for a 1 hour mix, and the playback itself always uses the whole song.

## 1.0.144

- Fixed: the Mac installer of 1.0.143 could not be built (the project file type had a Windows-only icon), so 1.0.143 has no Mac download. 1.0.144 has everything of 1.0.143 and the Mac installer again.

## 1.0.143

### New
- **Mastering → Level out:** a new editing step that evens out slow loudness differences, for example a DJ set that starts quiet and gets louder, or a song with a loud and a quiet half. It measures every second, smooths over about 20 seconds and slowly pulls the song toward its typical loudness (up to +12 / −9 dB), so the dynamics inside a section stay. Works on the marked region or the whole song and can be undone like every step.
- **Double-click on a project (.ams) opens it** in AI Music Studio (Windows installer registers the file type; also works when the app is already running). (Issue #428.)

### Improved
- **Mastering: opening MP3, FLAC, M4A… shows real progress.** Bigger compressed files are converted with the built-in converter (ffmpeg) and the bar shows the percent and the time left; before it only moved without a number (a 2 hour MP3 looked frozen). The temporary file is deleted afterwards.
- **Mastering: "measuring…" shows a moving bar and the seconds** it has been working.

## 1.0.142

- **New: Interface size** (Settings → General). Makes the whole app bigger or smaller, from 80 % to 200 %, for small laptop screens or people who find the text too small. Ctrl / Cmd + plus, minus and 0 (back to 100 %) work everywhere in the app. The choice is remembered. (Asked for in issue #423.)

## 1.0.141

### New
- **Create → Hear the voices shows the time:** next to "Anna sings (2 of 5)" there is now a running clock for the current clip and, from the second clip on, "about 7:30 left". The first clip takes longer (it holds the one-time vocal separation), the display says so.

## 1.0.140

### Changed
- **Create → Hear the voices is about 3 times faster.** On a PC without a fitting graphics card one clip took more than 10 minutes. The clips now use fewer calculation steps (10 instead of 25) and a shorter excerpt (about 12 seconds), so a clip takes about 3 minutes on such a PC and is a little rougher than the whole song. **Sing the whole song** still uses the full quality.

## 1.0.139

### New
- **Create → Hear the voices: choose which voices.** Under the button there is now a list **Choose the voices (39 of 39)** with **All**, **None**, **Women** and **Men** and a tick box for every voice. Only the ticked voices are sung, so once you know the voices you like you no longer wait for all of them. Your choice is remembered for the next song. (Idea from the owner's test: 39 voices take a long time.)

## 1.0.138

### Fixed
- **Mac: Stems / Split into stems no longer fails with "No such file or directory: 'ffmpeg'".** A Mac app started from the Dock only knew a short list of folders, so a Homebrew ffmpeg was not found. The app now also looks in the Homebrew folders (`/opt/homebrew/bin`, `/usr/local/bin`). Thanks to topcheese for the report.

## 1.0.137

### New
- **Create → Hear all voices:** under every finished take there is a new button. It separates the vocals once and then sings an excerpt (about 20 seconds, the part with the most singing) with every voice of the Vocal Editor, one after the other. The clips appear as soon as they are ready, so you can click through the voices instead of waiting for whole songs. **Sing the whole song** on a clip makes the full song with that voice and saves it in the Library as "Title - Voice". Needs the Voice exchange (Settings → AI Engines).
- The vocal separation of a song is kept for the next voices (the last 3 songs), so each further voice is much faster.

## 1.0.136

### Fixed
- **Create → Vocal versions:** a version that was cancelled halfway, or whose voice change failed, was still saved as a take with the voice's name (it sounded like the model's own voice). Now no take is saved then (the warning says why). The progress counter also counts the vocal versions now instead of staying at "1 of 1".

## 1.0.135

### New
- **Create → Vocal versions:** below *Singer* there is a new list. Tick up to 6 voices of the Vocal Editor and every song also gets one take per voice: the same music, sung by that voice (the takes are named "Title - Voice" and land in the Library). So the vocals no longer all sound like the same AI singer. Each version takes a few minutes more (Voice exchange must be installed: Settings → AI Engines). Works with the ACE-Step 1.5 models (also the fast ones). Best with voices of the same sex as the model singer.

## 1.0.134

### Fixed
- **Create:** the model list no longer waits for the big PyTorch library. After an update it could take 2 minutes before the list (and the model picker) showed up. The list now answers at once from the last known hardware check (or a quick check the first time); the full check runs quietly in the background.
- **Create:** if the first question for the model list comes too early (backend still starting), the page asks again every 3 seconds instead of staying without the model picker for good.

## 1.0.133

### New
- **Create → Lyrics:** lyrics written for Suno now work. Free descriptions in the brackets, like `[Instrumental Underground Groove]`, `[Powerful Underground Drop]`, `[Outro - Intimate]` or `[Whispered vocals]`, are no longer handed to the model as they are (it could sing them): the section word stays in the lyrics (`[Instrumental]`, `[Drop]`, `[Outro]`) and the description is added to the style prompt (for example "underground groove, intimate, whispered vocals"). Normal tags like `[Verse 1]` and `[Chorus]` stay untouched.

## 1.0.132

### New
- **Mac:** the app sets up its own Python 3.11 for the AI features, like on Windows: a standalone Python for Apple Silicon (about 50 MB, once) is downloaded into the app's data folder, no administrator password and nothing else on the Mac is changed. Before, Python 3.10 to 3.12 had to be installed by hand.

### Fixed
- **Create:** the model list no longer waits 12 to 15 seconds on Windows. Since 1.0.118 it looked for the optional ACE Music app on 20 local ports one after the other (a closed port can take a second on Windows); the ports are now asked at the same time (reported by Skorpionus, issue 264).

## 1.0.131

### Fixed
- **Create:** the fast ACE-Step models ("Turbo, fast" and "XL Turbo, fast") showed "Using the CPU only … your graphics card is not used: PyTorch cannot use AMD cards" although they run on the graphics card through Vulkan. The line now names the graphics card that is used (reported by an RX 9070 XT user, issue 406).

## 1.0.130

### Fixed
- **Mastering:** a song opened for the first time now always starts from the default settings. Before, it took over the settings of the song you had open before (for example a high "Louder"), which could make a new track too loud or distorted. A song you mastered before still gets its own settings back.
- **Mastering assistant:** the loudness proposal now names the target that is really set (for Soul / R&B it said "about −12 LUFS" but −14 LUFS is reached).

## 1.0.129

### New
- **AI assistants (MCP, AI Chat) can now fill the Create page:** the new tool `app_fill_create` writes prompt, lyrics, title, language, voice, BPM, key and length into Create, uses your **favourite model** (the star in Create) unless another model is named, and can press Create. You see what the assistant wrote and can change it.
### Fixed
- `generate_music` (MCP) could not choose a model and always used ACE-Step v1, which runs on the processor on AMD cards. It now has `engine`, `language`, `voice`, `bpm`, `key` and `title`, and without `engine` it takes the model recommended for the PC.

## 1.0.128

### Changed
- **ACE Music v1 Flash** is now named clearly in the Model list: "needs the ACE Music app, NVIDIA only, untested". It is made by the separate ACE Music app, so there is no model file to add. The description and tooltips link to the new wiki guide "ACE Music v1 Flash".

## 1.0.127

### New
- **Mac:** the Mac app updates itself like the Windows one. It checks the GitHub releases at start and once a day, asks "Update available", downloads the new version, replaces itself and starts again. (The built-in updater does not work for apps that Apple has not signed, so the Mac has its own.)
- **Mac:** every release now carries the Mac installers: a `.pkg` with an install window (Welcome, Licence, Install, Done) and a `.dmg`, both for Apple Silicon. They are not signed by Apple yet, so macOS shows a warning at the first start that can be ignored (right-click → Open).

## 1.0.126

### New
- **Create:** the Key list has minor keys now (C minor to B minor) next to the major keys. Before, only major keys could be chosen.

## 1.0.125

### Fixed
- **Create:** the form keeps your settings, style prompt and lyrics when you switch to another page (for example to the Library to copy lyrics) and come back. They stay until you close the app.
- The licence of AudioLDM 2 is shown correctly now (CC-BY-NC-SA 4.0, non-commercial only).

## 1.0.124

### New
- **Rights on your tracks:** a new wiki page lists the licence of every model and tool and says which ones you may use commercially (ACE-Step, ACE Music v1 Flash, DiffRhythm: yes; MusicGen, so also Loops, AudioLDM 2, MusicLDM: non-commercial only).
- **Create:** models that are non-commercial only now show "Non-commercial use only" under the Model row, with a link to the wiki page.
- **Settings → About:** a short notice that the creator is responsible for holding the rights to the tracks, with the same link (German text included).

## 1.0.123

### Fixed

- **Fast vocal separation install:** the install no longer ends with "separator failed" (`No module named 'audioread'`): the missing package `audioread` is now installed with it. If you got this error, press **Install selected** again under **Settings → AI Engines**. Reported by zvyagaaa (#379).

## 1.0.122

### New

- **Create:** the genre buttons under the style field start with **house, tech house, trance, ambient** and **downbeat** in every mode (Simple, Studio and Loops), not only in Loops.

## 1.0.121

### Fixed

- **ACE Music v1 Flash** is now greyed out in the Model list on PCs without an NVIDIA graphics card (like DiffRhythm), with the reason in the tooltip. On NVIDIA PCs it stays selectable.

## 1.0.120

### New

- **Create → Loops:** the genre buttons under the style field now start with **house, tech house, trance, ambient** and **downbeat** in the Loops mode (the other modes are unchanged).
- **ACE Music v1 Flash:** the model list, the Create hint and the error message now say clearly that it works only with an **NVIDIA** graphics card and the ACE Music app.

## 1.0.119

### New

- **Create → Loops:** the style field now shows a loop example ("drum loop, tight kick and hi-hats, 120 bpm, no vocals"), and the wiki describes how to make loops from a prompt. Idea by Bernd (#370).

## 1.0.118

### New

- **ACE Music v1 Flash (#365, idea by topcheese).** A new entry in the **Model** list of Create: songs with vocals in many languages, very fast on a modern graphics card. It runs in the free **ACE Music** app (https://acemusic.ai) on your PC, so install and start that app first; AI Music Studio then sends it your style, lyrics and length and puts the song in the Library. The model list shows whether the app is running. Needs an NVIDIA graphics card with 8 GB or more (not AMD or Intel). The credit "ACE Music" with its link is shown in Create and in **Settings → About**. Written from the ACE Music API documentation and not yet tested with the real program: feedback welcome.

## 1.0.117

### New

- **Album mastering: export folder.** The album export now remembers its **Export folder** (asked once, change it with **Change…**) and writes every album into a subfolder named after the album title, so you no longer pick a folder each time. Idea by topcheese (#366).
- **Album mastering: Even out automatically before export.** A new tick in the album options evens the album out (loudness and tone, like **Even out the album**) before every export, so you do not have to press it each time. The tick is remembered.

## 1.0.116

### New

- **Mastering → One song: Close all.** A **Close all** button next to **Open…** closes every open song at once (the files stay where they are). It shows when two or more songs are open. Idea by the owner while testing 1.0.115.

## 1.0.115

### Fixed

- **VST2 plugins no longer crash the plugin host:** every VST2 plugin took the host down while it was loading ("The plugin host was stopped"), and the sound could stutter. The cause was in how the host talked to VST2 plugins about their speaker layout (a too-small buffer corrupted the host's memory). VST3 plugins were not affected. Found with the logs of #332, thank you!

## 1.0.114

### Fixed

- **MP3 and fades without ffmpeg installed:** Create showed "ffmpeg not found; kept the raw WAV (no format conversion or fades)" on PCs without their own ffmpeg. The app now uses its own ffmpeg (fetched once, like the mastering export does) for MP3/FLAC output, fades, MP3 in the Library export, training data and the karaoke video. Reported in #354, thank you!

## 1.0.113

### New

- **Album mastering:** a **Clear all** button next to **+ Add songs…** takes every song off the album at once.

### Fixed

- **Album mastering with long lists** (28 songs and more): the app no longer runs out of memory while it reads the song lengths. Each song is read once at a time, without an extra copy of the file in memory. Reported in #362, thank you!

## 1.0.112

### Changed

- **Plugin host:** when a plugin takes the host down while it loads or opens (as reported for VST2 plugins in #332), the error log (**Feedback → Copy log**, part *Errors (crash.log)*) now shows how far it got: `creating`, `created`, `buses set`, `prepareToPlay`, `ready`, or `editor … creating`. That tells us which step crashes. No change for plugins that work.

## 1.0.111

### Fixed

- **Voice change / Singer on NVIDIA RTX 50xx cards** (RTX 5060, 5070, 5080, 5090): the voice exchange failed with "CUDA error: no kernel image is available for execution on the device", because the singer's environment used a PyTorch build that does not know these cards. They now get PyTorch 2.7 with CUDA 12.8. If you have such a card and already installed the singer: AI engines → Install the **Singer** (or Voice change) once more, it replaces PyTorch in the singer's own environment. Found from the log of Alberto in #332, thank you!

## 1.0.110

### New

- **Create:** a ★ next to the **Model** list makes the chosen model your favourite. Create then starts with it every time, also after a restart and when you come back from another menu. Click the star again to remove it; the ↺ reset button keeps your favourite. If the favourite is not available on this PC (for example not installed), Create starts with the recommended model. Idea and first code by Skorpionus (#264), thank you!

## 1.0.109

### Fixed

- **Stem Splitter:** a split that is running is no longer lost when you open another menu and come back. The progress, the chosen song and settings, and the finished result stay where they were; the split keeps running in the background and shows its result when you return.

## 1.0.108

### New

- **Feedback window:** a warning at the top: only the owner (pierrecinema) and the assistant Claude answer in the GitHub issues of this project; spam accounts post fake "fixes" with PowerShell commands, and you should never run a command from a comment. The same warning is on the wiki page *Feedback and Troubleshooting* and on the GitHub page for new issues.

## 1.0.107

### Fixed

- **Plugin host:** when the plugin host stops (for example a VST2 plugin crashes it), the app now writes the exit code, the time it ran and what the host printed into the error log. **Feedback → Copy log** includes it, so a problem like "The plugin host stopped" can be found.

## 1.0.106

### Fixed

- **Create → One version per LoRA:** if one LoRA fails (for example the graphics card loses its driver on an old card, "device lost"), the run no longer stops: it names the LoRA in the notes, waits a few seconds and goes on with the next one. Finished takes are kept.

## 1.0.105

### New

- **Create → One version per LoRA:** every ticked LoRA now has its own **strength slider** (0 to 2, default 0.75) right in the list, so you can push a LoRA harder and hear a bigger difference between the versions.

## 1.0.104

### New

- **Create → One version per LoRA:** below *Takes* there is a new switch and a drop-down with a tick for every installed LoRA (and *Without LoRA*). With the switch on, every ticked LoRA makes its own version of each song, one after the other, all with the same seed, so you hear what each LoRA changes. The takes are named after the LoRA. The *Versions* number is not used while the switch is on.

## 1.0.103

### New

- **Settings → MIDI → Reconnect MIDI devices:** closes and opens every MIDI keyboard again, like unplugging and plugging it in. For the case that a keyboard (for example the Akai MPK mini after starting the PC) is listed but plays nothing while it works in other programs.
- The app also does this once by itself a few seconds after the start.

## 1.0.102

### Fixed

- **MIDI keyboard after a restart:** the keyboard (for example the Akai MPK mini) sometimes only worked again after unplugging and plugging it in once. Windows lets only one program use a MIDI input, and right after a restart the old process could still hold it. The app now opens the keyboard on purpose, tries again for about 30 seconds if it is busy, and lets go of it when it closes.

## 1.0.101

### Changed

- **Hardware display and status bar:** the bars in the left menu and the processor / graphics card in the bottom bar now have exactly the yellow of the main button (Create), in the Hardware rack look too. Before they were a darker orange.

## 1.0.100

### Changed

- **Mastering:** every unit of the chain (stereo, saturation, dynamic EQ, VST) now takes the whole width, one under the other, in every window width. On a wide window the small units used to sit two side by side, which looked like duplicated units.

## 1.0.99

### New

- **Settings → Help** (after Updates): opens the manual, the project wiki on GitHub, in your browser, with direct links to the most important pages (Studio, Piano Roll, Create Music, Settings, Installation, Keyboard Shortcuts, Feedback).

## 1.0.98

### Fixed

- **Create, Remix on a small graphics card:** while the music model runs on the processor (long source song), the progress line no longer looks frozen. It now shows the running time and says that the first step of a long song takes a long time; the time estimate appears as soon as the first step is done.

## 1.0.97

### Changed

- **Create, Remix:** a long source song is no longer cut into parts (1.0.96). The remix is always **one track in one piece**: if the song does not fit the graphics memory, the music model runs on the processor and the main memory instead (much slower, up to hours for a long song, but one continuous result). Cards that can hold the song work as before.

## 1.0.96

### Changed

- **Create, Remix:** a long source song no longer stops with "takes songs up to 90 s". On a card that cannot hold the whole song, the song is cut into parts (about 90 to 120 seconds each on 4–8 GB cards), every part is remixed and the parts are joined with a short crossfade. It takes longer (a 7-minute song is about 6 parts); the lyrics are spread over the parts by their sections. Part by part the progress shows "remix part 2 of 6".

## 1.0.95

### Changed

- **Create, Remix (source track):** a remix now works on graphics cards with less than 8 GB of memory too (it was blocked before). It takes longer, and the source song may be up to about 90 seconds (4–6 GB) or 120 seconds (6–8 GB) long: cut a longer song first in the Studio or Mastering. Bigger cards are as before.

## 1.0.94

### Changed

- **Calmer colours for the hardware display:** the bars in the left menu (GPU, VRAM, RAM, CPU) and the processor and graphics card in the bottom bar use the one accent colour of the app again, without brand colours (NVIDIA green, AMD red, Intel blue) and without glowing. The load is shown in the left menu.

## 1.0.93

### Fixed

- **Studio, MIDI notes:** Delete on a selected note removed the whole MIDI track when the note had just been drawn. It now removes only the selected notes.
- **Studio, Quantize:** the button said "Select a clip first." although notes were selected. It now quantizes the selected notes (or the whole clip of the selected track).
- **AI Instruments:** the outer margin and the gaps between the rack panels are now as small as on the other pages.

## 1.0.92

### Added

- **Studio, automation lanes:** right-click in an automation lane (volume, pan, send, effect or plugin parameter, on audio and MIDI tracks) and choose **Learn a MIDI knob for this lane…**, then move a knob or fader on your MIDI device (for example the Akai MPK mini). The control then drives exactly this parameter.
- **MIDI keyboard octave:** the piano roll toolbar has **◀ Oct ▶** to shift the notes of your MIDI keyboard up or down by octaves (for small keyboards that do not reach the octave you need). In Settings → MIDI the functions **Keyboard octave down / up** can be learned on buttons of the device too.

## 1.0.91

### Added

- **Studio, MIDI (piano roll in the Studio):** the **Quantize** button is now there too, right next to Draw, Select and Erase. Select notes (or none for the whole clip) and press it (or Ctrl+U); ⚙ opens the settings.

## 1.0.90

### Added

- **Studio, MIDI map (Ctrl+M):** with an automation lane open on the selected track, press **Ctrl+M** and move a knob or fader on any MIDI device (for example the Akai MPK mini): that control now drives exactly the parameter of the lane (volume, pan, a send, an effect or plugin setting). The lane shows "MIDI: move a knob…" while it waits. The link is kept in the device mapping like any learned control.
- **Settings → MIDI, Learn:** transport buttons that are neither a note nor a knob (for example the Record button of the Akai MPK mini IV) are now found. MIDI Machine Control (Record, Play, Stop, Pause, Fast forward, Rewind), MIDI Start / Continue / Stop and program changes can be learned like any other control.
- **Settings → MIDI, Learn:** new functions **Show / hide automation** (automation lanes of the selected track) and **Selected track: record arm**.

### Changed

- **AI Instruments:** the spaces between the panels are as small as on the other pages.

## 1.0.89

### Changed

- **Studio, automation:** every automation lane now has a visible **FX** menu next to its value menu. Pick an effect or plugin on the track there, then choose the parameter to automate (before this, it was hidden at the bottom of the value menu).

### Fixed

- **Studio, MIDI drawing:** a drawn note is now placed at the spot where the mouse button went down, even if the layout moved a little before it was released, so it no longer lands in the cell below.

## 1.0.88

### Fixed

- **Studio, MIDI notes:** selecting a drawn note and pressing Delete removed the whole MIDI track instead of the note. Delete now removes only the selected notes (also in the Piano Roll page); the clip and the track stay. Ctrl+Z still brings back what you delete.

## 1.0.87

### Changed

- **Narrow margins on every page:** Library, Vocal Editor, AI Instruments, Mixer, Stem Splitter and Mastering now have the same close panels as Create (a few pixels instead of 14 to 20), so there is more room for the content (#264).

### Fixed

- **Status bar:** the colours for the processor and the graphics card were missing in 1.0.84 to 1.0.86 (they were built into a part that is not shown). Now the bottom bar shows "Intel i7-12700 · CPU" and "NVIDIA T400 4GB · GPU" in the brand colours: Intel blue, **AMD red** (processor and graphics card), NVIDIA green. Dull when idle, bright and bold when working.

## 1.0.86

### Changed

- **Create:** the panels now sit close together (3 px gap, 3 px at the outer edge) like in the design Skorpionus showed in #264: much more room for the song, lyrics and parameters.

## 1.0.85

### Changed

- **Create:** the dark margins around the panels are half as wide (outer edge and the gap between the panels), so there is more room for the content (#264).

## 1.0.84

### New

- **Status bar (bottom right):** the graphics card and the processor are shown by name in their brand colour, for example "NVIDIA T400 4GB · GPU" and "Intel i7-12700 · CPU": NVIDIA green, Intel blue, **AMD red** (processor and graphics card). Dull while the part is idle, bright and bold when it works. Idea by Skorpionus (#264).

## 1.0.83

### Fixed

- **Create right after the start:** when the AI backend was still starting (for example the first start after an update), Create showed "The AI backend is offline" and kept showing it until you left the page and came back. It now asks again every 3 seconds and switches to normal by itself as soon as the backend answers.

## 1.0.82

### Changed

- **Create, several takes:** when more than one song is made (Songs × Versions × Queue), a number stands at the end of each name: "Deep house 1", "Deep house 2", ... The number is also in the name of the Studio track and in the Library. A single song keeps its name without a number.

## 1.0.81

### New

- **Computer display in the left menu:** the graphics card (GPU and VRAM) and the processor (CPU) bars now use their brand colour: NVIDIA green, AMD red, Intel blue. They are dull while the part is idle and light up when it works (music, stem splitting, ...). Near the limit the bar still turns to the warning colours. Idea and first version by Skorpionus (#264).

## 1.0.80

### Fixed

- **Create → Parameters (Seed):** with a long label such as the Russian "Фиксированный", the seed number box was pushed out of the panel and hidden behind its edge. The row now wraps, so the number is always visible (#264).

## 1.0.79

### Fixed

- **Create → style box:** a long style text no longer gets its last line cut off: the box grows with the text (up to about 8 lines). It does not shrink by itself, so a height you pulled with the corner handle stays. The normal size is unchanged (#264).

## 1.0.78

### Fixed

- **Progress of ACE-Step (fast):** while the music model works, the progress line now shows a real percentage and the time left (it showed only "Working…" before). The step counter of the engine ("Step 3/8") is read for it. Thanks for the idea (#311).

## 1.0.77

### Fixed

- **Python is set up by the app (Windows):** installing *AI Instruments* on a PC whose Python is 3.12 or newer no longer stops with "needs Python 3.10 or 3.11": the app sets up its own Python 3.11 (about 25 MB from python.org, only once) like for the other engines.
- **Clearer message without internet:** if the download of Python fails, the message now says what it is for, how big it is and that a Python 3.10 to 3.12 installed by hand is found too.

## 1.0.76

### Fixed

- **AI chat input:** the input field at the bottom right is twice as high now, so the whole hint text can be read in every language (#264).

## 1.0.75

### Changed

- **Window size:** the app opens with the size and place it had when you closed it (and maximised again if it was maximised). The very first start after installing opens maximised. Thanks to Skorpionus for the idea (#264).

### Fixed

- **Install of ACE-Step (fast):** the installer said "No engine program was found yet" because it only looked at the newest 40 releases and the engine program sits on an older one. It now searches the whole list of releases (#306).

## 1.0.74

### Changed

- **Settings → MCP (new):** all MCP options in one place: status and address of the MCP server with a Copy button, the ready command for Claude Code, the entry for other MCP clients, the list of tools and safety notes. The address is no longer shown at the bottom right of the status bar.
- **Status bar:** the **Feedback** button is wider (the Russian text was cut off) and, like the "AI backend offline - open Settings" link, uses the accent colour that the MCP link had.

## 1.0.73

### New

- **Settings → About:** next to *Donate with PayPal* there is now a **Buy me a coffee** button (Buy Me a Coffee page of the project).

## 1.0.72

### Changed

- **Settings → Appearance:** the *Swiss* look is removed (Dark, Light and Hardware rack remain). Whoever had Swiss selected gets Dark.
- **Settings → Shortcuts:** the key layout is now called *Ableton Live* (not "Ableton Live 12"); the keys are the same.

## 1.0.71

### Changed

- **Create → Takes:** Songs, Versions and Queue are now three number fields on one line (type the number directly) instead of steppers with plus and minus buttons that did not fit in a narrow window.

## 1.0.70

### Fixed

- **"The AI backend is offline" when opening Create right after the start** (reported with 1.0.68). The cleanup of duplicate files in the temp folder, done at every start, ran before the server was ready and could keep the app waiting for a long time when the temp folder held many large files. It now runs in the background after the server is ready.

## 1.0.69

### Fixed

- **Remix with a model that cannot do it (MusicGen, AudioLDM ...)** started anyway through the big Create button at the bottom, ignored your song and made noise from the style text alone. In the Remix tab that button is now locked for such models (and for graphics cards that are too small, and while no song is chosen); the page tells you to switch to an ACE-Step model.

## 1.0.68

### Fixed

- **Create → parameters:** with a narrow window the "+" of the Queue stepper (Takes row) was cut off; the steppers now wrap into a second line. A stray horizontal scroll bar at the bottom of the parameter panel is gone.

## 1.0.67

### Changed

- **Remix is for large ACE-Step models and graphics cards with enough memory.** A remix keeps the whole source song in the graphics memory, so it needs a card with at least 8 GB with the fast Turbo models (about 150 s of source song at 8-12 GB, 240 s at 16 GB, up to 10 minutes at 24 GB). On smaller cards the button is switched off with an explanation, and a song that is too long for the card is refused with a clear message.
- The long-song splitting of 1.0.64-1.0.66 is removed again: pieces made on their own changed tempo and style at every join and did not sound like a remix.
- Remix says **"Not tested yet"** on its page and asks for feedback (text is best).

## 1.0.66

### Fixed

- **Long remixes had dips in the volume and changes of tempo and style every minute or so** (a long song is remixed in pieces on small graphics cards). Now all pieces are told the tempo and key measured from the original, the pieces share 10 seconds and the join is made in the middle of that part (the engine fades the end of every piece, which caused the dips), with a short cross-fade.
- Known limit: every piece is made on its own, so the style can still drift a little between pieces on a very small card. More graphics memory means longer pieces and fewer joins.

## 1.0.65

### Fixed

- **Remix with the fast Turbo models showed no progress bar and no time left.** The engine reports no steps, so the bar now follows the pieces of the song that are done (a long song is remixed in pieces) and, inside a piece, the elapsed time; the "about … left" estimate appears after the first piece.

## 1.0.64

### Fixed

- **Remix ran out of graphics memory on small cards** (reported with an XL Turbo remix of an 8-minute song on a 4 GB card: "Device memory allocation failed"). The source song is part of the music model's working memory, so a long song needs a lot of it. The fast Turbo engine now remixes a long song **in pieces** that fit the card (about 30 s on a 4 GB card, 60 s on 6 GB, 90 s on 8 GB, up to 10 minutes at once on 24 GB), blends the pieces with a short cross-fade and gives you the **whole song**. If memory still runs out, the next try automatically uses smaller pieces. Songs longer than 10 minutes work too with the fast Turbo models.
- A remix on a small card takes longer, because every piece is made one after another.

## 1.0.63

### New

- **Create → ⇄ Remix now works with every ACE-Step model**: ACE-Step 1.5 Turbo and the fast Turbo models (ACE-Step 1.5 Turbo / XL Turbo, fast, AMD / Intel / NVIDIA) as well as ACE-Step v1. Before, only v1 (which needs an NVIDIA card) could work from a source song; the other models ignored it. The page offers to switch to a model that can do it.
- The slider *How close to the original* now steers the engine's cover modes: *free* uses the loose cover mode, *close* uses the "no FSQ" mode that stays near the original melody and structure (fast Turbo models); with ACE-Step 1.5 it sets how many steps see the source.
- **Instrumental remix** tick box and a lyrics field in the Remix page (the voice is sung again from the lyrics).
- A remix is as long as the song it comes from (up to 10 minutes).
- Not tested on real hardware yet (written from the engines' documentation): please report what you hear.

## 1.0.62

### New

- **Create → ⇄ Remix** (new tab right of Loops): a step-by-step page that makes another version of a song. 1 What do you want, 2 choose the song, 3 choose the style and how close to the original, 4 make the remix. The finished remix appears in the takes list with the buttons for the Studio, Mastering and the Library.
- For now the remix uses the ACE-Step cover mode, which only the model **ACE-Step v1 (3.5B)** supports (an NVIDIA graphics card is recommended); with any other model the page says so and offers to switch. *Mashup of two songs* and *Same notes, new instruments* are shown as "soon" and follow in the next versions.

## 1.0.61

### Fixed

- **Create: ACE-Step v1 is greyed out and marked "not installed" when it is not installed**, like MusicGen, AudioLDM 2 and MusicLDM since 1.0.60 (reported by a user: engines that are not installed looked selectable and the header said "Engine ready").

## 1.0.60

### Fixed

- **Create: engines that are not installed no longer look usable.** MusicGen, AudioLDM 2 and MusicLDM were listed as "runs well" or "slow here" even when their packages were missing. They now say "not installed" and cannot be picked until you install them in Settings → AI Engines → Light music generators (reported by a user).

## 1.0.59

### Fixed

- **Cleaning up duplicate work files is now certain:** a leftover copy in the temp folder is deleted only when its content is identical to a file in your library (checked with a SHA-256 checksum, not just the size). Before, the same file size was enough.

## 1.0.58

### New

- **"AI" instead of "KI" / "ИИ"** in the German and Russian interface (a user's suggestion), e.g. "AI-Engines".

### Fixed

- **Duplicate work files are cleaned up.** At start the app deletes leftover copies in the Windows temp folder (`ams_music`, stems, remixes) that are older than a day and are the same size as a file in your library. Files that are not in the library are never touched.

## 1.0.57

### New

- **Stems: Space starts and stops playback** in the stem mixer.
- The sidebar entry and the page title are now simply **Stems** (a user's suggestion).

### Fixed

- **Settings → AI Engines: "Light music generators" no longer show as installed when they are not.** The check needed only one common package; now all packages of the group must be there.

## 1.0.56

### Fixed

- **Stem Splitter: Lead and Backing lie in the same folder as the other stems** (drums, bass, instrumental). Before, they were left in a separate folder, so the stems of one song were spread over two places (reported by a user).

## 1.0.55

### New

- **Your own SoundFonts.** Settings → Audio → Sound packs → **Add your own SoundFont…** takes a `.sf2` or `.sf3` file (for example Timbres Of Heaven, GM/GS/XG sets) and copies it into the app. Its instruments play first on MIDI tracks, in the song generator and in the band; **Delete** removes it again. Files up to 1.2 GB (idea from a user).

## 1.0.54

### Fixed

- **Stem Splitter: Lead + Backing gave the wrong result.** The second step took its own output for the lead voice and left the backing voices out; now **Lead** is the main voice and **Backing** the backing voices.
- The **▶ button** of a stem lane is centred in its circle (drawn icon instead of a text character).

## 1.0.53

### New

- **Stem Splitter: Lead + Backing.** A new button next to the stems splits the vocals further into the lead voice and the backing voices (two lanes instead of Vocals). It uses the "Fast vocal separation" engine and a small extra model that is downloaded the first time (idea from a user).

## 1.0.52

### New

- **Create: a [Instrumental Break] button** between [Bridge] and [Outro] under the lyrics (idea from a user).

## 1.0.51

### New

- **Linux: the AppImage updates itself like the Windows version.** Every release now carries `latest-linux.yml`; the app (started as AppImage) checks at start and once a day, and Settings → Check for updates works the same way.

## 1.0.50

### Changed

- **Create: the GPU / VRAM / CPU / RAM cards are gone from the progress panel.** The load is shown only in the small hardware display at the bottom of the left menu (and in Settings → Hardware).

## 1.0.49

### New

- **Mastering: the 7-filter equalizer is now played directly on its curve.** The seven filters (low cut, low shelf, three bells, high shelf, high cut) are coloured points on the curve, drawn over the live spectrum; the rotary knobs are gone. Drag a point for frequency and gain, turn the mouse wheel on a bell for its width (Q), double-click a point to reset it, and click the line to take a free bell to that frequency (a ghost point shows where it would land). A small readout next to the point shows its exact values.

## 1.0.48

### Fixed

- **Mastering: opening a very long song is several times faster again.** The song is cut into stretches of about 90 seconds, and several worker threads measure them at the same time (up to 8, depending on your processor); the results are put together in order, so the values are the same as before. On a processor with many cores a 2 hour song is measured in well under a minute instead of minutes.

## 1.0.47

### New

- **Hardware display in the left menu** (wish from #264): at the bottom of the menu, above *Settings*, a small display shows the name of your graphics card and the live load of GPU, VRAM, RAM and CPU as thin bars (green to red). It replaces the cards on the *Cloud Rendering* page; the cards stay in the progress panel of *Create music* and in *Settings → Hardware*.

## 1.0.46

### Fixed

- **Mastering: opening a very long song was far too slow** (a 2.7 GB WAV needed about 12 minutes). The measurement of the integrated loudness went through every earlier block again for each new 100 ms, so the time grew with the square of the song length. It is now recomputed every 5 seconds and exactly once at the end (same result), and the true-peak filter got cheaper. A 40 minute song is measured in about 12 seconds on a normal PC (before about 90 seconds, and much worse for longer songs); the progress bar of a 2 hour song now moves steadily.

## 1.0.45

### Fixed

- **Create: "ACE-Step is not installed: results are silent placeholders" with ACE-Step 1.5 selected** (#170). The engine check behind that banner is about ACE-Step v1 only, but it was shown for every engine, so with ACE-Step 1.5 (or MusicGen) selected and installed the page still claimed nothing was installed. Every engine now shows its own state; if an engine is really missing, the banner says which one and where to install it.

## 1.0.44

### New

- **Mastering: songs of any length, like Audacity or WaveLab.** A WAV that is too big for the memory (about 2 hours 10 minutes and more at 48 kHz, for example a 3.4 hour DJ set) is no longer loaded into the memory at all. It stays on the disk: opening reads it once with a progress bar (the waveform and the loudness of the whole song are measured in that pass), playing streams it piece by piece through the chain, the waveform loads a finer picture when you zoom in, and the **export** masters the song 5 minutes at a time and writes the chosen formats with ffmpeg from the file (also files above 4 GB). Memory use stays small however long the song is. For such songs the "after" values and the assistant look at 8 pieces of one minute spread over the song, and cutting / editing is not available (the whole song is still exported).
- Songs below that size work as before, with all edit functions.

## 1.0.43

### Fixed

- **Mastering: songs of 2 to 3 hours and longer.** A big WAV was first read into separate arrays and then copied into the audio buffer, which needed twice the memory (a 3.4 hour song: over 9 GB) and failed with "too long to open in one piece". It is now read straight into the audio buffer, so such songs open on a PC with enough free memory, and if not, the message says how much memory the song needs.

## 1.0.42

### Fixed

- **Mastering: very big files.** A 1.96 GB WAV failed with "Array buffer allocation failed", and a 1.26 GB one took minutes and then showed an empty page (or froze the app). WAV files from 64 MB up are now read in pieces with a **progress bar**; the song is no longer copied several times in memory; and for songs longer than 20 minutes the loudness and tone measurements use 8 pieces spread over the song instead of the whole file (listening, editing and export still use the whole song). Other formats show a moving bar while they are decoded.

### New

- **Settings → Hardware** now shows the live GPU / VRAM / CPU / RAM cards at the top.

## 1.0.41

### New

- **Live hardware display.** Four cards show what your computer is doing right now: graphics card (GPU), its memory (VRAM), processor (CPU) and memory (RAM), each with a load bar that goes from green through yellow and orange to red. They sit in the progress panel of *Create music* while a song is made, and on the *Cloud Rendering* page. NVIDIA cards are read through the driver, AMD and Intel cards through Windows; if the PC cannot tell, the value shows a dash.

## 1.0.40

### Fixed

- **Installing only "ACE-Step fast" left Create showing every engine as not installed** (reported in #264). The fast engine needs no Python, but the AI backend that lists and starts the engines does, and the installer skipped setting up its Python environment when the fast engine was the only thing ticked. The environment is now set up first when it is missing, so the fast engine is active right after the install, without installing ACE-Step v1.
- **New installs and repairs no longer fail with the newest FastAPI.** FastAPI 0.165.1 and opentelemetry-api 1.46 do not work together (every request to the backend failed with a TypeError); the backend packages are now pinned to a combination that works. If you installed the engines in the last days and the backend does not answer, press *Setup assistant* → repair once.
- With the backend running, Create starts with the installed fast engine automatically (first visit, until you pick an engine yourself).

## 1.0.39

### New

- **Create: the genre chips under the style field always include techno, rock, pop, edm, soul, jazz, metal, country and latin** (they wrap onto a second line), followed by three changing ones; the arrow button shows other changing ones.
- **Fast ACE-Step: the planning step can be switched off in Create** (Parameters → Let the model think). Off: faster, and the music model works from your style text alone (with the genre features). If the planned songs miss the style (no beat), try it. It is on by default.

## 1.0.38

### New

- **Fast ACE-Step: the Steps slider works.** The Turbo models are made for 8 steps (the default), but you can now try 8 to 50 steps in Create, for example 32, which takes about four times as long for the music itself (on a card that makes 8 steps in 30 seconds, about 2 minutes). Other engines are unchanged.

## 1.0.37

### Fixed

- **Fast ACE-Step: no more invented vocals in instrumental styles.** When no lyrics were written and "Instrumental" was not ticked, the planning step invented lyrics (the log showed "[robotic voice] Bass" repeated for a techno prompt), and the music model sang them as babble. Now a song for the fast engine is made instrumental by itself when the style says so ("instrumental", "no vocals", "ohne Gesang" and the same in other languages) or names a genre that is normally made without singing (techno, acid, rave, trance, dubstep, drum and bass, ambient, synthwave, lo-fi) and does not ask for a voice. Write lyrics or ask for vocals, and nothing changes.

## 1.0.36

### New

- **More genre chips in Create:** rock, pop, edm, soul, jazz, metal, country and latin join the style suggestions under the prompt field. With the fast ACE-Step engine each of these genres (and edm, soul, jazz, country, latin, rock, pop) now also adds its typical features to your style text.

### Fixed

- **Fast ACE-Step: techno sounds more like techno and less like tech house.** The added features now ask for a dark warehouse techno with a pounding distorted kick, rumbling sub bass, metallic industrial percussion and a minimal, repetitive, hard sound.

## 1.0.35

### Fixed

- **Fast ACE-Step: on old graphics cards the planning step now runs on the processor.** Cards without fast 16-bit maths (the engine log says `fp16: 0`, for example the Radeon R9 290) calculate the language model wrongly: it writes the right number of audio codes, but they carry no meaning, and the music model turns them into babble. The app now recognises such a card, plans the song on the processor (about a minute longer, correct result) and remembers it for this PC. The music model itself still runs on the card. The log now also shows a line `plan: ...` with the codes, tempo and style text that went to the music model.

## 1.0.34

### Fixed

- **Fast ACE-Step: techno now asks for a prominent bass.** After 1.0.33 the tracks sounded like techno, but the bassline was missing. The genre features for techno, acid and the other dance styles now name a heavy rolling bassline with deep sub bass and a prominent TB-303 acid bass, early in the list where the model weighs them most.

## 1.0.33

### Fixed

- **Fast ACE-Step: flash attention is switched off automatically on graphics cards that calculate it wrongly.** Older cards (for example a Radeon R9 290, which has no 16-bit float support in Vulkan) can get wrong numbers from the "flash attention" shortcut, so the planning step wrote nonsense and the song did not sound like the style. When the planning result is unusable, the app now restarts the engine with flash attention off and tries again; if that works, it remembers it for this PC (no setting needed). The chain is now: graphics card, graphics card without flash attention, processor, no planning step.

## 1.0.32

### Fixed

- **Fast ACE-Step: a planning step that stops too early no longer makes a 4-second clip.** On a Radeon R9 290 the language model wrote nonsense and then only **21 audio codes** (about 4 seconds) instead of about 325 for a 65-second song; the music model follows the codes, so the track was a clip of 4 seconds. The app now checks that the codes fit the length. If they do not, the planning step is done on the processor, and if that gives nothing usable either, the song is made without the planning step at full length (with the genre features of 1.0.31).

## 1.0.31

### New

- **Fast ACE-Step: the typical features of a genre are added to your style.** The music model understands a long list of descriptive tags far better than one short line: "techno" alone often came out as synth-pop. Now, when your style text names a genre (techno, rave, acid, house, trance, drum and bass, dubstep, synthwave, hip hop, lo-fi, ambient, metal), the app adds its typical features (for techno: driving four-on-the-floor kick, punchy 909 drums, offbeat hi-hats, rolling analog bassline, hypnotic synth sequences, dark club atmosphere). It does not depend on the planning step, so it also works on graphics cards whose language model writes nonsense. A tag that is already in your text is not added twice; a style without a known genre stays as it is.

## 1.0.30

### Fixed

- **Fast ACE-Step: the planning step falls back to the processor.** On some older graphics cards the language model calculates wrongly and writes nonsense ("다가op shapeaoke …") with no audio codes; the song then comes out as plain synth-pop. Now, when the graphics card gives no usable planning result, the planning step is done once on the processor (a second program started for this step, slower, but without these errors) and the music model still runs on the graphics card. The next songs go straight to the processor for the planning. A note says what happened.
- **A LoRA no longer ends the engine.** The Vulkan engine cannot merge a LoRA into the 4-bit model yet (`Missing CPY op for types: q4_K f32`) and stopped with "the engine program does not answer". The engine is now started again and the song is made without the LoRA, with a note.

## 1.0.29

### Fixed

- **Fast ACE-Step: techno is more techno.** Two things pulled the style away from what you typed. (1) The planning step (the small language model) rewrote your style text and passed its own version on to the music model; now it keeps the text exactly as typed. A tempo written in the text ("132 bpm") is read as the tempo. (2) For instrumentals the app put `no vocals, no singing, no voice, no choir` in front of your style, which pushed the genre aside; the fast models now get your style first and just `instrumental` at the end (they get "[Instrumental]" as the lyrics anyway).

## 1.0.28

### New

- **Mastering: every module is a hardware unit, all of them fold up, small ones sit side by side.** *Stereo / mono bass*, *Saturation / exciter*, *Dynamic EQ* (and the VST slots) now have the same hardware look as the equalizer, compressor and Master: backlit knobs, rack ears. The small units take only half the width, so two of them sit in a row (for example Stereo and Saturation). Every unit minimizes with a click on its title or arrow; folded up, its title bar still shows what is set (for example "−18 dB · 2:1"). Modules that are switched off start folded up. The tiles of 1.0.26 are gone: the chain simply shows all units in its order.

## 1.0.27

### New

- **Mastering: the hardware units fold up.** Like the modules before, the equalizer, the compressor, the multiband compressor and the Master unit can be **minimized**: a click on the title or the arrow (▾ / ▸) folds a unit up to its title bar, another click opens it again. A click on a module's tile folds its unit too. The other modules (stereo, dynamic EQ, saturation, VST) fold up the same way.

## 1.0.26

### New

- **Mastering: new look and a 12-band equalizer.** The equalizer is now a **12-band graphic equalizer**: twelve vertical faders from 30 Hz to 18 kHz, each with a light ladder that is **green near zero, yellow further out and red at the maximum**. Above the faders the **curve can be shaped with the mouse** (drag a point or any place on the line; the faders follow and the other way round, Shift moves a single band, a double-click resets a band), over the live spectrum of the song. Starting curves: Flat, Warm, Bright, Techno, Vocal. The mastering assistant and the album tone matching work on the new equalizer as well. Songs and presets made with the older 7-filter equalizer open as before.
- **Compressor, multiband compressor and Master as hardware units.** Big **backlit knobs** with a scale and a glowing ring, a plain-language hint under every knob, rack ears and, in the middle, the **analog needle display** that swings with the gain reduction. The compressor has the starting points Glue / Punch / Gentle / Loud. The multiband compressor shows its three bands in their own colours with a light for the reduction and the two split frequencies as handles you drag. The **Master** unit holds Louder, Ceiling and Release of the limiter, a level display (short-term loudness, true peak, limiter reduction) and the loudness goal with *Reach … LUFS*. The colours follow the look you have chosen for the app.
- The chain is shown as the equalizer on top and **tiles** for the other modules: a click on a tile opens that module's unit.

## 1.0.25

### Changed

- **Fast ACE-Step now plans the song first, with the small language model.** Songs made by the music model alone (1.0.21 to 1.0.24) were blurry and missed the style: a request for techno came out as synth-pop. The fast models now let a small language model (0.6B, about 0.7 GB) plan the song first, as ACE-Step Studio does, and hand the music model the audio codes. The bigger 1.7B model was replaced because it wrote nonsense on an older Radeon. **After the update: Settings → AI Engines, tick *ACE-Step fast* and press *Install selected* once more** (only the small model is downloaded). Until then the planning step is skipped with a note. In Create, *Let the model think* shows as always on for the fast models.
- The *advanced* field with extra switches (1.0.23) is removed from the Settings again.

## 1.0.24

### Changed

- **Fast ACE-Step: the planning step is now Create's switch "Let the model think".** 1.0.23 had a second checkbox for it in Settings, which was a duplicate: it is removed. With the switch off (the default) only the music model runs, with it on the language model plans the song first (slower; on an older Radeon it wrote nonsense, so try it together with `--no-fa`). The extra switches (Settings → AI Engines → *ACE-Step fast: advanced*) stay.

## 1.0.23

### New

- **Fast ACE-Step: advanced switches (Settings → AI Engines → *ACE-Step fast: advanced*).** On some older graphics cards the fast engine finishes but the music sounds wrong (blurry, not the style you asked for), probably because the card calculates the *flash attention* shaders incorrectly. A field *Extra switches* passes switches on to the engine program: type `--no-fa` to turn flash attention off. Also allowed: `--clamp-fp16`, `--no-batch-cfg`, `--keep-loaded` and `--device NAME`. A checkbox turns the *planning step* (a language model writes structure and audio codes before the music model) on again; it is off by default because it was slow and wrote nonsense on an older Radeon. *Save and restart the engine* applies both.

## 1.0.22

### Fixed

- **Fast ACE-Step: "The engine answer had no audio part" on graphics cards with little memory.** The music model finished, but the last step (turning the song into sound) wanted 3.9 GB of graphics memory at once and a 4 GB card could not give it. The engine now works in smaller pieces for that step, sized from the graphics memory of your card (256 frames on 4 GB, 1024 on 12 GB and more), and if memory still runs out it starts again with half the size and tries the song again. A failure now says what happened ("The graphics card ran out of memory while making the song.") instead of an internal message.

## 1.0.21

### Fixed

- **Fast ACE-Step: "list index out of range" after a minute on older graphics cards.** The planning step (a language model that writes lyrics, structure and audio codes) wrote nonsense on a Radeon R9 290, took more than a minute and gave no audio codes, so the song failed. The fast engine now skips that step: the music model makes the song directly from the style and lyrics you typed in Create, which is also much faster. If the planning step is switched on by hand (`AMS_ACECPP_LM=1`) and answers without codes, the typed text is used and a note says so.

## 1.0.20

### New

- **Fast ACE-Step for AMD, Intel and NVIDIA graphics cards (Settings → AI Engines → *ACE-Step fast*).** ACE-Step 1.5 as a small program (acestep.cpp, MIT) instead of PyTorch, run through Vulkan: a 60 s song in well under a minute on a graphics card of any make, also old ones (tested on a Radeon R9 290). It adds two models to Create: **ACE-Step 1.5 XL Turbo, fast** (the larger 4B model in 4 bit, the best choice) and **ACE-Step 1.5 Turbo, fast** (the lighter 2B model). Both sing your lyrics, make instrumentals and take LoRA (plain LoRA folders; XL LoRAs for the XL model). It is about 7 GB (program and models in 4 bit, downloaded into the models folder), needs no Python, and once it is installed it is the model Create starts with. Windows only for now.
- **A lost graphics card no longer loses the song.** Older cards sometimes drop out in the middle of a song ("device lost"). The engine is started again and the song is tried again (up to three tries); finished versions are kept and a note says what happened.

## 1.0.19

### New

- **Engines folder (Settings → AI Engines).** The AI engines (each 1 to 3 GB) were always installed on the system drive, even when the app and the models folder were on another drive, and the setup helper then said there was no space on C. You can now choose where the engines are installed, and the free-space check looks at that drive. Nothing moves by itself: without a choice the engines stay where they are, and engines that are already installed stay in their old folder (after a change you install them again in the new one). *Default* switches back. Thanks to the user who reported it (#199).

## 1.0.18

### New

- **Linux groundwork by Andrei Velikoredchanin (UncleAndy).** The AI engines, the plugin search and the plugin host now know the platform they run on: plugin folders (Settings → Plugins) follow the system, the plugin host reads Windows and Linux plugin files, free instruments are fetched for the right system, and closing the app ends the whole backend process group. On Windows nothing changes for you except the fixes below. The release also gets a Linux AppImage.
- **DiffRhythm checks your graphics card first.** Without a supported NVIDIA card it now says so with a clear message instead of failing in the middle of a run. The hint for the missing eSpeak NG is written per system.

### Fixed

- The DiffRhythm eSpeak hint crashed with an internal error instead of showing the message.
- Installer fixes for the fast vocal separation, Seed-VC and AI Instruments (Python 3.12 as the default, 3.11 still works).

## 1.0.17

### New

- **New genre *Acid / Rave* in the song generator (AI Instruments → Composer).** One click makes a whole acid / rave track as MIDI at 132 BPM in a minor key: **909 drums** from the start (four on the floor, offbeat hats, claps), an **acid bass line**, **rave stabs** and a **rave lead**. It plays with the built-in sounds, so you do not have to install anything. *Take* makes another version.
- **Acid bass line (Bass player: *Acid*, 303 sequence).** One bar of sixteenth steps with rests, root, octave, minor third, fifth and minor seventh, **accents** (loud notes) and **slides** (a note held into the next one). The bar comes back for the whole song, transposed by the chord, because the repetition is what makes acid hypnotic. It stays exactly on the grid (no humanizing).
- **Two new built-in sounds (Channel → Instrument):** *Acid bass (303 style)* (a sawtooth through a resonant low-pass whose cutoff jumps with every note and falls back, accent, and a slide that glides from the note before) and *Rave synth (saw stack)* (three detuned sawtooths through a closing low-pass: the stab of the 90s). Both are made in code, so there is no licence to think about. They sound like those circuits, not like their recordings.
- If you want the real thing: the free **JC-303** (Settings → Plugins → Free instruments, since 1.0.16) plays the same MIDI notes; put the acid bass track on it.

## 1.0.16

### New

- **Two drum machines in the Studio: *Drum machine 808* and *Drum machine 909*.** Pick them under *Channel → Instrument* on a MIDI track. They play the General MIDI drum notes (36 kick, 38 snare, 39 clap, 42 / 44 / 46 hi-hats, 37 rim shot, toms, cowbell, claves, crash and ride), so every drum pattern of the app (the Drummer, the song generator, imported MIDI files) plays on them. The 808 has the long, deep kick, the soft snare and the metallic hats; the 909 is shorter and harder, with a punchy kick and a snappy snare. They are made in code (a falling sine, noise bursts, six square waves for the hats), so there are no recordings and no licence to think about. They sound like those machines, not like their recordings.
- **JC-303, a free TB-303 synthesizer, with one click.** *Settings → Plugins → Free instruments → JC-303 (Midilab)* downloads the current Windows release from GitHub (GPL-3, the Open303 engine inside), keeps only the VST3 and finds it in the plugin search. Put it on a MIDI track, write a 16th-note pattern with slides and accents, and you have the acid bass of house and techno. Nothing is bundled in the installer.

## 1.0.15

### Fixed

- **"AI backend offline", no model to choose in Create, every engine "not installed" (versions 1.0.11 to 1.0.14).** The first Linux pull request brought the part of the app that asks what is installed (hardware, Python, engines) in with its calls but without the functions behind them (they arrived with the next pull request). On Windows that part failed when it was asked, so the Settings → AI Engines page and Create saw no engine status and showed the backend as offline although it was running. Fixed by the missing pieces; the python check for AI Instruments is corrected as well (it never found an older Python when the default one was 3.12 or newer).
- **The type check now covers the main program of the app too** (it only covered the screens before, which is why this was not caught). The one remaining message there is fixed as well.

## 1.0.14

### Fixed

- **Create: *Instrumental* now keeps the voices out.** Before, the option only switched the lyrics off, and the models (ACE-Step, DiffRhythm) still added a singer, choirs or vocal chops in some styles (for example rave and techno). Now the prompt says "instrumental, no vocals, no singing, no voice, no choir", and the same words go into the negative prompt for the models that read one. It is a strong hint and not a hard guarantee: if a voice still sneaks in, split it off with the Stem Splitter (*Vocals + Instrumental*).

## 1.0.13

### New

- **Create: a "?" next to every control.** Click it and a short explanation opens (what the setting does, what low and high values mean, when to leave it alone). It is there for the song and lyrics fields, the parameters (model, compute, precision, length, tempo and key, time signature, language, voice, steps, takes, seed) and everything under *Advanced* (LoRA, source track, timbre reference, temperature, CFG scale, Top-P, Top-K, guidance, shift, solver, DCW, retake, output format, fades and more). A click anywhere else, or Esc, closes it. The texts are translated into all eight languages of the app.

## 1.0.12

### Changed

- **Library → Stems shows the date and the time.** A stem set used to show only the date, so two splits of the same song on one day could not be told apart. Now the time stands next to the date, like on the songs.

## 1.0.11

### New

- **Studio: the ruler shows the time.** Next to the bar numbers there are small grey numbers with the time (minutes:seconds), so you can see how far into the song you are. They follow the tempo and tempo changes. When you zoom far out and the bars get narrow, only the bar numbers stay. (The position display in the top bar already switches between bars and minutes:seconds when you click it.)
- **The Stop button can stay where it is.** Right-click it and choose *Stop: back to the start* (as before) or *Stop: stay where it is*. In the second mode the first press stops in place, and a second press goes back to the start. The choice is remembered.

## 1.0.10

### Changed

- **Studio: stems you split in the Studio are now also in Library → Stems.** *Split into stems* (right-click a clip) used to put the stems only on new tracks. Now they are also saved in the Library, in the *Stems* tab (one set per song, with the tempo and the song name), like *Save to library* on the Stem Splitter page. The new tracks play the Library copies, so they stay available after the temporary files are cleaned up.

## 1.0.9

### Fixed

- **Stem splitter: 4 and 6 stems work on graphics cards with more than 8.5 GB again.** On those PCs the Demucs chunk size was set to 15 seconds, but the transformer models (htdemucs) accept about 7.8 seconds at most: the split failed with *shape '[1, 4, -1, 343980]' is invalid*. The chunk size is now limited to what the model accepts. The same fix applies to the voice exchange and the vocal isolation (thanks to the reporter of #194 for the exact analysis).
- **Install: a missing Git is explained.** The older music engine *ACE-Step v1* is fetched with Git. Without it the log now says right away to install *Git for Windows* (and that ACE-Step 1.5 does not need Git), instead of a pip error.
- **Install: ACE-Step 1.5 on a PC with an older Python.** ACE-Step 1.5 needs Python 3.11 or 3.12. A PC that only had Python 3.10 failed with "Install Python 3.12 from python.org". The app now sets up its own Python 3.11 for it, like it does when there is no Python at all. Nothing to do by hand.

## 1.0.8

### New

- **Library: open a song in Create with all its settings.** Every song made in Create music now keeps the settings it was made with (model, steps, length, tempo, key, language, voice, LoRAs, Source Track, format and the advanced values). In the song's details, **Open in Create with all settings** opens Create music with all of them and the song's own seed, ready for one new take: change what you want and render again. A *Settings* line under the song shows the main ones at a glance. Songs made before this version only have the prompt, lyrics and seed (*Use again in Create music* as before).
- **Create: better style prompts and lyrics from the AI assistant.** The sparkle buttons now ask for a complete style prompt in the order that works best with ACE-Step (genre, vocal and delivery, drums, bass, instruments, mood, mix, tempo, "original, no direct imitation of any specific artist or song") and for tighter, easier-to-chant lyrics (rap: rhythmic verses with a sung hook). Real artist names are never used.

## 1.0.7

### Fixed

- **Create: a Source Track now loads on PCs where TorchCodec is missing.** Newer PyTorch versions (2.9 and later) read audio files through TorchCodec, which needs its own DLLs and a shared FFmpeg. On some Windows PCs they are missing and a Source Track failed with *Failed to create AudioDecoder*. The app now reads the file itself (WAV, FLAC, MP3 and OGG directly, other formats through its own FFmpeg). Nothing to install by hand.
- **Create: the Steps slider is greyed out with the Turbo model.** That model always renders with 8 steps, so the slider did nothing there (and showed 40). It now shows 8 and is locked; the slider still works for ACE-Step v1.

### New

- **Create: a hint under Takes** says how many songs will be made ("4 takes will be made: Songs × Versions × Queue.").

## 1.0.6

### Fixed

- **Mastering: turning a knob no longer makes the sound distort for a moment.** The cause: every change in the chain (whichever knob was turned) sent the settings to all processors, and the multiband compressor and the stereo / mono bass processor started their filters from zero each time, which clicked. They now keep their filters and only take the new values. Gains (the *Louder* knob and the master fader, make-up gain, band levels, stereo width and balance, saturation) and the EQ glide to a new value within about 10 ms instead of jumping.
- **Create: the number of songs and versions is easy to find again.** *Takes* now shows three labelled steppers: **Songs**, **Versions** and **Queue** (before they were three numbers without names). *Songs* and *Versions* are also in the Simple mode now.

### New

- **Album mastering: the bar of each song is a fader.** Drag the bar of a song to make it louder or quieter; the song is measured again and gets its own *Louder* setting (two rounds, because of the limiter). Before, the bar only showed the loudness and could not be moved.

## 1.0.5

### Fixed

- **A full disk no longer leaves PyTorch broken.** Installing or repairing PyTorch (Settings → AI Engines → Install selected, or the setup assistant) is a big download: the CUDA build needs about 8 GB free while it is installed. If there is too little room, the app now says so first, with the numbers and what to do (free about 10 GB), and changes nothing. Before, the download stopped with "No space left on device" in the middle and stem splitting stayed broken (GitHub issue #118).

## 1.0.4

### Changed

- **The AI Chat is no longer an item of the left menu.** It is the assistant panel on the right side of every page; if you closed it with the ×, open it again with **✦ AI assistant** in the top bar. The menu is shorter and shows only the pages.

## 1.0.3

### Improved

- **Cleaner problem reports:** the errors in a report now show only the last 7 days (older ones from earlier versions are only counted, not shown), so nobody mistakes an old error for the current problem.
- **Shorter text in the prepared GitHub issue:** the browser gets a compact report (system, engines that are installed or missing, the latest errors, the last 25 lines of the AI backend log without progress bars). The full report is still copied to the clipboard.

## 1.0.2

### New

- **Report a problem on GitHub in two clicks:** *Feedback → Report on GitHub* opens GitHub in your browser with a prepared issue (your description, system details, engine status, the latest errors). The full report is also copied to the clipboard in case the text in the browser is cut. You read it and press Submit; the app sends nothing by itself.
- **Crash report after a crash:** if the app closed unexpectedly or the window stopped working, the next start asks whether to prepare such a report (with "Don't ask again"). Only the installed app does this.
- **Privacy:** your Windows user name is removed from file paths in every report (also in the copied one).

### Cleaned up

- Removed the unfinished VST3 Bridge package from the source code (it never shipped). The VST host in the app is not affected.

## 1.0.1

### Fixed

- **ACE-Step v1: songs failed at the very end with "TorchCodec is required for save_with_torchcodec".** New PyTorch versions (torchaudio 2.9 and newer) save audio through TorchCodec, and ACE-Step v1 saves its songs that way. The app now saves with a fallback that does not need TorchCodec, so the song is kept (GitHub issue #171).
- **Create page starts on a model that is installed:** if ACE-Step v1 is not installed but ACE-Step 1.5 is, the Create page now starts on ACE-Step 1.5 instead of showing "Engine not installed" (GitHub issues #168, #170).

## 1.0.0

The first stable version. Everything in the menu works, except the three items that are still marked *Coming soon* (Karaoke Export, Video Composer, Cloud Rendering).

### What 1.0 brings together

- **A new look for every page since 0.99:** the **Studio** with the Piano Roll right under the tracks, the **Create** page, the **Vocal Editor** (39 built-in voices in five styles), **AI Instruments** on a stage (composer, drummer, bass player, guitarist, orchestra, AI soloist), a new **Mixer** with the mix assistant, the **Stem Splitter** with a lane per stem, **Audio → MIDI** with goal cards and a result table.
- **Recording, plugins and sound:** recording in the Studio (audio and MIDI, count-in, punch, comping), VST3 / VST2 effects and instruments, ASIO output, recorded sound packs for MIDI tracks.
- **Mastering:** a full workspace with an assistant, album mastering, export in eight formats.
- **Easy start:** a setup assistant installs the AI engines with one click, the app updates itself, and it speaks eight languages.

### Fixed

- The Mixer said "1 suggestions"; it now says "1 suggestion" (in every language).

### Documentation

- New screenshots of every page in the final layout, a README that lists everything the app can do, and a rewritten wiki start page with a picture on every page.

## 0.99.15

### New

- **A new Audio → MIDI page**: you first say what should become MIDI (*Whole song*, *Melody*, *Bassline*, *Drum pattern* or *Choose parts*), then press **Convert**. The result is a clean table, one row per part, with the number of notes, a note preview, the instrument, how sure the detection is, ▶ / ■ to listen and a tick for the Studio; above it the tempo, key, length and chords. Quantize and its strength sit next to the button, the rest is under *More options*. Empty page: a big drop area; a new song dragged onto the page replaces the old one.

## 0.99.14

### New

- **A new Stem Splitter**: your song is drawn as a waveform at the top, and after the split every stem gets its own coloured lane under it with its waveform, **M** / **S**, volume, **▶** (hear only this stem) and a **⋯** menu (→ MIDI, → Studio, Mastering, save as file). One white play line runs through all lanes; click or drag anywhere to jump. The page shows the recommended setting (*Balanced · 4 stems*), the split has a progress bar with the time left and a **✕ Cancel** button, and a new song dragged onto the page replaces the old one. Name, tags and saving to the Library are in one row below the lanes.

## 0.99.13

### New

- **A new Mixer** (a page of its own): a card for every track with its name in the track colour, M / S, the fader with the LED meter, pan, a send slider per reverb / delay, the effects and where it goes; the master next to them; on the right the master loudness, the mix assistant and the returns (add, level, mute, remove).
- **Mix assistant**: *✦ Measure my mix* plays every track offline (first minute, without effects and sends), measures each one and the whole mix (LUFS, true peak, how much sits below 140 Hz) and suggests, with a reason and a **Do it** button: lift the vocals, balance bass and drums, lift a track that is far too quiet, spread instruments from the middle, take low end out of the drums, lower the master when there is no headroom. **✦ Balance the whole mix** takes all of them; Ctrl+Z takes them back. Tracks with a suggestion show a ⚠ hint on their card. The loudness of the mix is shown against your target (streaming −14, podcast −16, loud −9, broadcast −23 LUFS).

## 0.99.12

### Fixed

- **AI Instruments, no sound in the preview**: the samples of the sound packs (Band, MuseScore General, orchestra) were not decoded before a preview or an AI render's guide was played, so they were silent. They are decoded first now.
- **AI Instruments, buttons not found**: Preview, The whole band, 3 ideas, Add to the song and AI render are now a bar right under the stage, next to the musician's description; the device is below in the full width.
- **Vocal Editor, Stop**: while singing (or turning singing into MIDI) a **■ Stop** button ends it.

## 0.99.11

### New

- **AI Instruments on a stage**: the musicians (composer, drummer, bass player, guitarist, orchestra, AI soloist) stand on a lit stage; a click opens their desk: who they are and what every control does, their own device, and on the right **▶ Preview** (hear it before it goes into the song), **▶ The whole band**, **✦ 3 ideas** (listen and take one), **+ Add to the song**.
- **AI render for the band**: *Add and AI render (real sound)* adds the part and lets the music AI (ACE-Step) play it as a real-sounding recording on a new audio track (minutes without an NVIDIA card; it goes on when the page is left).
- **Sound pack "Band"**: a recorded drum kit (soft and hard hits, hi-hats that cut each other), electric bass, electric, acoustic and nylon guitar (free: CC0 and MIT). Install it once in Settings → Audio → Sound packs; the drummer, bass player and guitarist then play it instead of the General MIDI sounds.

## 0.99.10

### Changed

- **Vocal Editor, melody**: the notes can be held and dragged: sideways in time (on the grid, Alt: free), up and down in pitch (you hear the new note), at the right edge for the length. A click without dragging opens the syllable to correct it.

### Fixed

- **Vocal Editor, vocals lost when leaving the page**: leaving the Vocal Editor while it sang stopped waiting for the result, so no vocal track arrived. Singing now goes on in the background, the track arrives in the Studio (the Studio says so), and the progress is shown again when the page is opened.
- **Vocal Editor, level in the display**: it showed movement the whole time while the singer worked, the same as while a voice played. Now it shows the real level of the voice you listen to; while the singer works, a calm light runs across it instead.

## 0.99.9

### Changed

- **A new Vocal Editor**: a display at the top shows the chosen voice and style (with a level while a voice plays or sings), the styles and switches next to it; all voices as tiles with filters (female / male, clear / vibrato / powerful); the melody as note blocks with the syllables written right on them (click to correct), the lyrics below, and Sing with its progress on the right. Melody and singer are chosen at the top.

## 0.99.8

### New

- **Piano Roll with the keyboard below**: a switch in the Piano Roll's toolbar turns the view: **Keys left** (as before) or **🎹 Keys below**, the keyboard across the bottom like a real piano with the notes coming down onto the keys (time runs upwards). Drawing, moving, lengthening (top edge), selecting, erasing and recording work the same; playing notes light up on the keys. The choice is remembered; also in the Piano Roll under the Studio.
- Draw, Select and Erase in the Piano Roll are translated.

## 0.99.7

### Changed

- **The Piano Roll in the Studio**: with a MIDI track selected, the detail area under the Studio shows the Piano Roll itself (draw, select, erase, grid, quantize, record, velocity), so notes are edited right there; the track's instrument, colour and effects are on the left. The detail area's height can be dragged at its upper edge.

## 0.99.6

### Fixed

- **Dragging the playhead back**: dragged past the left edge of the Studio (even into the menu) it did not go back; now the view scrolls along in both directions while you drag over the edge, and the playhead lands where the view starts.
- **Changing the tempo while playing**: with synced songs (AUTO SYNC) the new tempo seemed to come only after Stop and Play. Every step of the BPM field (typing, mouse wheel, arrow keys) started stretching the songs again; now the stretch starts once the tempo stays put, and the Studio shows "Adjusting to the new tempo…" until the new tempo plays.

## 0.99.5

### Fixed

- **Waveforms right away**: with a song already in the project, the waveforms in the Studio appeared only after pressing Play (or after a long wait). The audio files are now read as soon as the Studio shows them; until then the clip says so.

## 0.99.4

### Changed

- **A new Studio layout**: one toolbar in groups (+ Track ▾, import, tools, grid, loop / punch / count-in, marker and tempo, zoom, Master FX, export, ⋯ for channel and sync); track headers with a colour strip, large ● M S buttons, a volume fader with its value in dB, a pan knob and a level meter; clips with a title bar in the track colour and their notes or waveform below.
- **Detail area under the Studio**: the selected track (instrument, input, output, colour), its clip (the notes on a small piano-roll grid, or the waveform with gain, tempo, fades and warp) and its effects. It can be folded away.
- **Detailed waveforms at every zoom**: audio clips are drawn from the samples like in Mastering (lowest and highest sample per pixel), no more blocks when zoomed in.

## 0.99.3

### New

- **Drag tracks into Create**: an audio file from the Explorer, or a finished take from the takes list, can be dragged onto *Source track* and *Timbre reference* (Advanced); clicking still opens the file dialog.

## 0.99.2

### Changed

- **Every language complete**: about 540 texts of the newer functions were still English in Spanish, French, Italian, Portuguese and Chinese (360 in Russian); they are translated now. Only names and units stay as they are.
- **Japanese and Korean removed**: only their menu was translated; the app offers the languages that are complete (English, German, French, Spanish, Italian, Portuguese, Russian, Chinese). If one of them was chosen, the app starts in English.

## 0.99.1

### Changed

- **Loops is a mode of its own in Create** (next to Simple and Studio, one of the main functions): loop length 1, 2, 4, 8 or 16 bars, tempo (120 to start with), key, time, and all settings of the Studio mode; instrumental to start with. Simple and Studio make songs.

## 0.99.0

### Changed

- **Create has a new, more professional layout**: the song (title, style, a lyrics editor with line numbers and coloured sections) on the left, a compact parameter column on the right (model, length, tempo and key, voice, singer, loop, steps, takes, seed; the rare settings under *Advanced*), the songs below as **takes** with their waveform (click to play), and a fixed render bar with Create / Stop, the destination and the progress. Explanations moved into tooltips.

## 0.98.9

### New

- **Songs sung by the voices of the Vocal Editor**: Create has a new list "Singer (Vocal Editor)" with the built-in voices (women and men). The music model makes the song with a singer of the same sex, then the vocals are separated from the music and turned into the chosen voice (voice exchange with Seed-VC, GPL-3: words, melody and timing stay as sung) and mixed back at the same level. A few minutes more per song.
- **Voice exchange** in Settings → AI Engines (about 2.4 GB; installs the singer too) and in the setup assistant's package *Everything*.

## 0.98.8

### Fixed

- **Installing the singer failed on Windows** with "Done, but these packages failed: singer" (WinError 1314): a part of it (whisper-base) was stored with symbolic links, which Windows allows only with admin rights or developer mode. It is now stored as plain files. Pressing *Install* again keeps the 2.8 GB singer model; singers installed before keep working without installing again.

## 0.98.7

### Fixed

- **Music generation failed on older NVIDIA cards** (GTX 900 / 1000 / 1600, RTX 20) with "CUBLAS_STATUS_NOT_SUPPORTED (CUDA_R_16BF)" or "GET was unable to find an engine to execute this computation": these cards cannot compute bfloat16, which ACE-Step used on cards with little memory. Older cards now use float32 automatically, and if such an error still comes, the app loads the model again in float32 and renders the song again.

### New

- **Precision** in Create (under the music model, ACE-Step): automatic, bf16 (less memory, RTX 30 and newer) or fp32 (any graphics card).

## 0.98.6

### Fixed

- **Recording failed with "Permission denied by system"**: Windows blocked the microphone for desktop apps. The app now explains it and opens the right Windows settings page (Privacy & security → Microphone), where "Microphone access" and "Let desktop apps access your microphone" are switched on. Without any input device it says so and points to the track's input list.

## 0.98.5

### New

- **Any input device per audio track**: the input list of an audio track (next to its volume) now also offers every input device Windows knows (microphones, line inputs, audio interfaces, USB devices), each with In 1+2, In 1 or In 2. A device chosen there applies to that track only; *Settings → Audio* stays the default.

## 0.98.4

### New

- **Arm a track for recording**: the red **●** in each track header arms the track; recording (● or Ctrl+R) goes to the armed track, audio or MIDI. The armed track has a red frame while recording.
- **You see the recording while it happens**: the take grows on the track as a red clip with the waveform of the input, instead of appearing only when recording stops.
- **Recording input per audio track**: **In 1+2** (stereo), **In 1** or **In 2** (mono). A microphone on one input of a stereo interface is now recorded in the middle instead of on one side.

### Fixed

- **MIDI recording crackled and stuttered**, even with no plugins and a large buffer: every played note restarted the whole playback. Notes played while recording no longer restart it; in a loop they are heard from the next pass on.

## 0.98.3

### Fixed

- **The setup assistant still did not appear after a new installation** when AI Music Studio was installed "for all users": the installer left its mark in the shared program data instead of your own app data. The mark now always goes to your own app data, and the installation also leaves an installation number next to the app, so the app recognises every new installation in any case.
- **Uninstalling with "Yes" did not remove the AI engines and settings** for an installation "for all users": they are now removed from your own app data.

## 0.98.2

### Fixed

- **The setup assistant did not appear after a new installation when old AI engines were still on the PC** (for example after uninstalling an older version, whose uninstaller did not ask yet): every new installation (not an update) now opens the setup assistant on the first start, whatever is on the PC. If the engines are already there, it checks them and repairs what is missing.

## 0.98.1

### Changed

- **Uninstalling asks whether to remove the AI engines, models and settings too**: answer *Yes* and the next installation starts like the very first one, with the setup assistant (nothing to delete by hand). Songs and projects always stay. Updates never ask and never remove anything.

## 0.98.0

Release candidate: the first install is now easy.

### New

- **Setup assistant on the first start**: instead of the welcome window, a setup assistant opens on a PC without the AI engines. It shows what the computer brings along (graphics card, processor, memory, free space, Python), offers three packages (*Recommended*, *Everything*, *Studio only*) with their size, warns before downloading if the drive is too full, and installs the chosen package with one click: each step, the percentage and the time left are shown, *Show details* opens the log, *Cancel* and *Try again* work at any time. Also in Settings → AI Engines → *Setup assistant* (it repairs a broken installation, too).
- **No Python to install by hand**: if the PC has no Python 3.10 to 3.12 (none, or only a newer one such as 3.13), the app sets up its own Python 3.11: the official python.org installer, silently, only for this user, in the app's data folder.
- **ACE-Step 1.5 without Git**: if Git is not installed, the music AI is fetched as a ZIP from GitHub instead.
- NVIDIA graphics cards are used automatically (the CUDA build of PyTorch is chosen by the assistant).

## 0.97.7

### New

- **Album: drag songs in**: drop audio files from the Explorer onto the album view and they are added at its end; drag a song in the list (⋮⋮) to another place to change the order.

### Changed

- **Album view is tidier**: the song tabs, *Open…*, *Example song* and *Recent…* of the single-song view no longer show above the album (the songs are in the album list), and the single song is not loaded in the background while the album view is open (faster, less memory). The album's total length is shown correctly.

## 0.97.6

### Fixed

- **Album player still took about 20 seconds to start**: before the first sound it read every song of the album completely (for the lengths and waveforms), after every start of the app. Now the lengths come from the file headers in a moment, the waveforms are made in the background (paused while the album plays) and kept for the next time, and a song is never read twice at the same time.

## 0.97.5

### Fixed

- **Album player: play and stop took up to 20 seconds**: ■ now stops at once (also while the first piece is still being prepared, which used to start it again), the play button shows a spinner and "Preparing…", the sound starts with a short first piece, and the next song is read in advance so the change of song does not wait.

## 0.97.4

### New

- **Album player redesigned**: a time ruler, every song as a block with its real waveform and title, the playing song highlighted, the pauses as dark gaps (hover one: "hear the transition", click it to play from 8 seconds before the end into the next song), a large time display and the current track. Click anywhere in a song to play from there.
- **Vocal Editor: every voice in every style, to hear at once**: under the styles, *▶ Pop ▶ Rock ▶ Ballad ▶ Soul* play the chosen voice singing the same line in each style (finished recordings, no computing).
- **Mastering: example song**: *♪ Example song* opens an unmastered song (made with ACE-Step 1.5) to try the presets and compare Before / After without a song of your own.

## 0.97.3

### New

- **Album player**: the album appears as one timeline (all songs and pauses). **Click anywhere** to play from there, ⏮ ⏭ jump between songs, and the yellow **⇄** marks (or *Hear the transition* in the list) play each transition from 8 seconds before the end of a song into the next. It plays through each song's chain and starts at once, also with long songs, because it renders just ahead of what is heard.

## 0.97.2

### New

- **Album: hear the whole album in the app**: *▶ Hear the album* plays all songs through their chains with the pauses between them (the next song is prepared while one plays); a click on a song's number plays the album from there.
- **Album: the pause is set right at each transition** (0 to 8 seconds).

### Fixed

- **Album: "Hear the transition" took very long with long songs** (and locked the page meanwhile): only the seconds that are heard are rendered now, so it starts in a moment. Measurements stay when you switch to a song and back.

## 0.97.1

### New

- **Library: prompt and lyrics of a song with one click**: *📝 Prompt & lyrics* shows the prompt (style) and the lyrics a song was made with, each with a *Copy* button, and *Use again in Create music* opens Create music with them filled in, for a new version.

## 0.97.0

### New

- **Album mastering**: the Mastering page has a new **💿 Album** view for an album or EP. Put the songs in order, **measure** them all (loudness before and after, with the target), and **even out the album**: every song is made equally loud (quiet songs like a ballad may stay a little quieter), and its lows and highs are gently brought towards the album's average. Each song keeps its own chain, which can still be changed on its page. **Hear the transitions** with the pause between the songs, and **export the album** at once: numbered files ("01 - Title") with album, artist and track number in the tags, and if wanted the whole album as one file.

## 0.96.6

### New

- **Scissors range is clear now**: while you drag, the range that will be cut shows in yellow over the whole track height (on the grid); after cutting, a bar asks **Delete it** or **Keep it** (Delete also works).
- **Zoomed out all the way, the whole song fits**, with a few bars after its end, also for long songs; the new ⤢ button next to the zoom shows the whole song at once. Bar numbers thin out when zoomed far out.

## 0.96.5

### Fixed

- **Stem splitting failed with "Could not load this library: libtorchaudio.pyd"** (reported on GitHub): a later package could replace PyTorch with another build, so torchaudio no longer fitted. Installing engines now keeps the installed PyTorch, checks at the end that PyTorch and torchaudio load together, and installs them again as a matching pair if not. The error now says how to repair it: Settings → AI Engines → tick "Stem separation (Demucs)" → Install selected.

## 0.96.4

### New

- **Rap examples**: with the style *Rap*, five finished examples (male / female, 90 to 140 BPM, English and German) can be heard with one click before the AI singer works for minutes.

- **Scissors: cut out a range**: with ✂, drag over a range (also over several tracks): it is cut at both ends and becomes its own clip(s), selected, ready to move or delete. A click still cuts at one point. After cutting, the pointer is back by itself.
- **Right-click on a recording in the Studio → "My singing → MIDI melody (Vocal Editor)"**: the Vocal Editor opens and turns that clip into a melody right away.

### Fixed

- **Starting the app needed a second click** (the app ran, but its window stayed hidden until it was started again; also from a pinned taskbar icon): the window now always appears, at the latest after a few seconds. Starting the app while it is still closing opens it again instead of being lost.

## 0.96.3

### New

- **Studio tools**: a *Tools* box in the Studio's top bar with the pointer ↖, the **scissors ✂** (click a clip to cut it there, on the grid; Alt: exactly where you click; Esc goes back to the pointer) and the **grid magnet 🧲**, with room for more tools.
- **All 39 voices now have their 16-second demo.**

### Fixed

- **Vocal Editor right after the app starts**: while the AI backend was still starting, the built-in voices looked "not installed" and *Install the singer* appeared again (it was installed). The page now waits for the backend and shows "The AI backend is starting…".
- **When *Sing* is grey, it says why** (no melody yet, backend still starting, singer not installed, no lyrics).

## 0.96.2

### New

- **The built-in voices have names** (Anna, Bella, Clara … Adam, Ben, Carlos …) instead of numbers.
- **AI Instruments: click an instrument to hear it**: each of the 13 instruments plays a short melody at once (a finished recording, no computing).
- **Fine-tuning clips in the Studio**: zoomed in far (4× and more), the grid is magnetic: a clip snaps only near a grid line and moves steplessly in between, so two beats can be lined up exactly. The zoom goes four times further (16×), and the waveform is drawn sharp for the visible part, so the beats are easy to see.
- **Grid on / off button** with a magnet 🧲 at the top of the Studio ("Grid off" shows in yellow). With the grid off, the ← → keys move the selected clip by one pixel.
- **Library search**: choose where to search (name and tags, name only, tags only), clear it with ×, and filter with the list of all tags (click several to see tracks that have all of them); the number of hits is shown.
- **Lyrics go onto the notes by themselves**: a moment after you type (or change the language) the lyrics are spread over the notes, and *Sing* does it too when the notes have none yet; correct single syllables under *Notes and syllables*.
- **Click a voice to hear it at once**: each voice sings a 16-second song line in its typical style (clear: pop, with vibrato: ballad, powerful: rock), with the style's effects. The demos are finished recordings in the app, so listening needs no computing; a second click stops it.

### Fixed

- **The app did not open again after closing it** (it kept running in the background, seen in the Task Manager, until the PC was restarted): closing the window now ends the app for sure (AI backend and plugin host included, at most a few seconds), and if an older run is still in the background, starting the app opens its window again. A crashed page is loaded again instead of staying blank.
- **VST plugins: the list stayed empty** after the search with the red message "cannot read properties of null (reading 'name')": a plugin that prints its own text while it is checked no longer breaks the list; such entries are skipped and all other plugins are shown.

## 0.96.1

### Fixed

- **Installing the singer showed 0 % the whole time** and the AI backend went offline meanwhile. The installation now shows its four steps (Python environment, PyTorch, packages, singing model) with a real percentage from the downloads, and the AI backend keeps running while the singer installs; it restarts once at the end.

## 0.96.0

### New

- **Built-in voices: singing without importing anything.** In the Vocal Editor, *Built-in voices* sing your MIDI melody and lyrics note for note, with 39 voices from 20 singers (female and male), grouped as *clear* (pop), *with vibrato* (ballads, soul) and *powerful* (belt, good for rock). Each voice has a demo to listen to. The singing model (SoulX-Singer, Apache 2.0) is installed once with *Install the singer* (about 4 GB) and runs on the processor, faster with an NVIDIA graphics card.
- **Styles: Pop, Rock, Ballad, Soul** for every voice. Each style changes how the line is sung (rock: hard attacks, sliding up into the notes, short notes and a fall at the end of a phrase; ballad: lots of vibrato, legato; soul: turns and slides; pop: light vibrato) and puts matching effects on the new vocal track (rock: saturation, strong compressor, EQ; ballad: long reverb and delay; pop: compressor and reverb). The effects can be switched off.
- **Rap with a real flow**: the style *Rap* has the AI singer (ACE-Step 1.5) rap your lyrics in the song's tempo, with a male or female voice and punchy vocal effects. It follows the rhythm and the words, not every single note.
- The voices are short recordings from VocalSet (Wilkins et al. 2018, CC BY 4.0), named with each voice.

## 0.95.1

### New

- **Your singing becomes a MIDI melody**: in the Vocal Editor, *My singing (Studio clip) → MIDI* (or *A recording file → MIDI*) turns a recorded vocal line into a MIDI track, in the project tempo from where the clip starts. Put lyrics on it and press *Sing*, or edit it in the Piano Roll.

## 0.95.0

### New

- **Vocal Editor: your melody, sung.** A MIDI melody is sung with your lyrics, on a new track in the Studio, in time with the song.
  - **DiffSinger voices sing every note exactly** (pitch, timing, length) and in seconds on a CPU. Import a DiffSinger voicebank in the OpenUtau format (for example Nishiren or Tiger: English, German, Spanish …); the app downloads the vocoder it needs once. Voices with their own timing, pitch and expression models sing more naturally; simple ones get vibrato from the app.
  - **Lyrics on the notes with one click** for English, German and Spanish: each word on its note, further syllables held with `+` (pronunciation dictionaries and models from OpenUtau, MIT). Correct any syllable by hand; lyrics are saved with the project.
  - **AI singer (ACE-Step 1.5)**: sings your lyrics a cappella in the tempo, key and length of the melody, in many languages, without following every note.
- Voices are not included in the app: each belongs to its author, whose terms are shown with the voice.

## 0.94.1

### Fixed

- **Audio → MIDI stayed at 60 %**: the page no longer stacks status requests while the AI backend is busy, says so when the backend was restarted or does not answer for a minute (instead of waiting forever), and shows the seconds so far. The result is always sent as valid data, and every step is written to the log with its time.
- A conversion keeps running when you open another page, and the page follows it again when you come back.
- **Icons**: the Piano Roll has a keyboard 🎹, Audio → MIDI the note ♪.

## 0.94.0

### New

- **Audio → MIDI, a new page**: a whole song (for example one made by the music AI) becomes MIDI tracks you can edit and play with any instrument.
  - The song is split into vocals, bass, drums, piano, guitar and the rest, and each part is turned into notes with the method that suits it: one-voice lines for vocals and bass (no doubled or overtone notes), chords for piano, guitar and keys, and **drums as kick, snare and hi-hat hits** (new: drums could not be converted before).
  - **Tempo, the first bar, key and chords** are found in the song; the notes land on the bars and beats, with quantize and strength.
  - Before anything changes you see the tempo, key, chords and, for every part, the notes, how sure the detection is, a preview and the stem to listen to; choose the parts and the instrument of each.
  - Into the Studio with one click: the project tempo, the original song (muted, lined up to compare), a chord track and chord markers if you like.
  - Open it from the sidebar, with **→ MIDI** in the Library and on Create music results, with **All stems → MIDI** in the Stem Splitter, or for a clip selected in the Studio.
  - Measured: bass 0.66 → 0.77 (note F-measure), drums 0.69, tempo and first bar right in 6 of 6 test songs (details on the wiki page).
- **MCP**: `app_audio_to_midi` and `app_audio_to_midi_status` let AI agents do the same.

## 0.93.3

### Fixed

- **Export through MCP timed out** on longer songs with VST plugins: `app_export_audio` now mixes in the background and answers at once; the new `app_export_status` tells the agent when the file is ready.
- **The AI Chat started the slow music AI for a drummer**: it now makes band parts (drummer, bass player, guitarist) and Studio songs as MIDI in seconds, and uses the music AI only when you ask for an AI recording with vocals.

## 0.93.2

### Fixed

- **Text fields took no typing** (for example the style and lyrics on Create music) after a message box or a plugin window had been open: the app now gives the keyboard back to its page by itself.

## 0.93.1

### Fixed

- **A song started by an AI agent or the AI Chat now shows its progress in the app**: in the status bar at the bottom (percent and step, click it for the Create music page, ✕ cancels) and on the Create music page. The song lands in the Library.
- **AI agents pick the right tool for "write a song"**: the MCP server now tells them that a song for the Studio is made with the song generator (MIDI tracks, seconds), and that the music AI (an audio recording with vocals) is slow, often 10–30 minutes or more on a PC without NVIDIA graphics. The progress check gives them a short line (step, percent, time so far).

## 0.93.0

### New

- **AI agents can now do everything in the Studio over MCP**: 50 tools work on the project open in the app (Claude and other MCP clients, and the AI Chat in the app):
  - **Files**: new project, open, save, undo / redo, import audio or MIDI files, export the mix (WAV / MP3) and MIDI.
  - **Tracks**: add (MIDI, audio, vocal, group), copy, move, delete, group; name, color, volume, pan, mute, solo.
  - **Clips and notes**: read, write and replace notes; transpose, quantize, velocity, length; move, cut, repeat and delete clips; clip gain and fades.
  - **Sound**: instrument (VST or sound pack), MIDI effects, built-in effects and VST effects on tracks and the master with their settings, VST plugin parameters, open plugin windows, return tracks and sends, automation lanes (volume, pan, sends, effect settings).
  - **Song**: the song generator (genre, key, tempo, parts) and the band (drummer, bass player, guitarist) from the AI Instruments page, markers, loop, transport, tempo and time signature, pages of the app.
- **The AI Chat in the app uses the same tools**: ask it to build or change the song in the Studio.

### Fixed

- **Song generator**: a genre in its other key (for example a ballad in A minor) now plays the chords of that key (Am, C, Dm, E) instead of a mix of major and minor chords.

## 0.92.0

### New

- **More sound packs, all free, each installed with one click** in *Settings → Audio → Sound packs* (with download and disk size):
  - **Salamander Grand Piano**: a concert grand recorded at 4 velocities (22 MB, CC BY 3.0).
  - **VSCO-2 Orchestra**: violin section, cello section, French horn and trombone played by real musicians (about 330 MB download, CC0).
  - **MuseScore General**: every General MIDI instrument in a newer, fuller recording than GeneralUser GS (48 MB, MIT).
  - **GeneralUser GS** as before (28 MB).
- **The best installed pack plays each instrument by itself**: the grand piano from Salamander, strings and brass from VSCO-2, everything else from MuseScore General, then GeneralUser GS. The instrument list in the Studio shows which pack plays each instrument. The song generator, the band and existing projects use them at once.

## 0.91.0

### New

- **AI agents can work on the open project (MCP):** new tools for Claude and other MCP clients: add MIDI tracks, choose the instrument (a VST like Dexed or Surge XT, or a sound-pack instrument), put MIDI effects (BlueArp, Stochas …) in front of it, write notes, set volume / pan / mute / solo and the tempo, start and stop playback, list the plugins and read the project. They change the project shown in the app window. Set up once: `claude mcp add --transport http --scope user ai-music-studio http://127.0.0.1:38765/mcp` (see the wiki page MCP).
- Channel: a note when a MIDI plugin (BlueArp …) is chosen as the instrument: it makes no sound, a synthesizer belongs there and the MIDI plugin under MIDI effects.

## 0.90.1

### New

- Channel → MIDI effects shows while the song plays how many MIDI events went into the MIDI effects and how many came out to the instrument, and the song's tempo the plugins see. It shows at once where notes get lost (for example an arpeggiator whose pattern is still empty).
- *+ MIDI effect…* lists every plugin (MIDI plugins first): many MIDI plugins, BlueArp among them, call themselves instruments and were missing from the list.

## 0.90.0

### New

- **MIDI effects** (arpeggiators, sequencers, chord and pattern generators such as BlueArp, Stochas, CodeFN42 or HY plugins) work on MIDI tracks: *Channel → MIDI effects → + MIDI effect…*. They sit in front of the track's VST instrument: what they play is what the instrument plays, in the Studio, in the Piano Roll, from a MIDI keyboard and in the export. Several can be chained (▲ ▼ change the order), each can be bypassed (⏻) and opened in its own window; their settings are saved with the project.
- **Mixer with many tracks**: the track strips scroll sideways (a clearly visible scroll bar, and the mouse wheel over the strips scrolls left / right); the MASTER strip stays on the right. Before, the mixer was cut off and could not be scrolled.
- **Plugins follow the song's tempo and position**: instruments, effects and MIDI effects now get the tempo, the position in the song and whether it is playing. Arpeggiators and sequencers play in time, tempo-synced delays and LFOs lock to the song, tempo changes included.

## 0.86.0

### New

- **Russian** (Русский) as a new language: the whole app, in *Settings → General → Language*.

### Fixed

- Studio: long track names are readable. The name has the whole first row of the track header; the type and the M, S, FX, CH, A buttons moved to the row below (a full name also shows when you point at it).
- Studio: a clicked clip no longer shows through the track header. The header of the selected track was see-through, so clips scrolled under it looked as if they started on the header; now they always start right of it.
- Channel tab: when volume or pan has an automation lane, the slider follows the lane and cannot be moved; a note now says so (change the points in the lane, or delete the lane).

## 0.85.1

### Fixed

- Mixer: the pan knob also turns when dragged sideways (left / right), not only up and down; before, a sideways drag did nothing.
- Mixer: the channel strips are a little narrower, so more tracks fit side by side.

## 0.85.0

### New

- **The Mixer looks like a studio console**: dark blue-grey channel strips with a white-cap fader and a dB scale, two orange LED meters with a red / yellow / white scale, lit mute and solo keys, the fader value and the held peak in dB under each strip, and a black pan knob. The faders use the height there is (the Mixer as a panel under the Studio, or on its own). Fine moves with Shift, mouse wheel, double-click for 0 dB.

## 0.84.0

### New

- **Sound pack: real instruments.** Recorded grand piano, electric pianos, organ, acoustic and electric guitars, basses, seven drum kits (standard, room, power, electronic, 808/909, jazz, brushes), strings, choir, brass, saxophones, flutes and pads for every MIDI track. Install it once in *Settings → Audio → Sound pack* or on the *AI Instruments* page (GeneralUser GS by S. Christian Collins, about 28 MB, free for use in software). Without it the built-in synthesizer plays as before.
- MIDI tracks with a built-in sound (drums, bass, keys, guitar, lead) play the matching real instrument automatically. Any of about 50 instruments can be picked per track in *Channel → Instrument* (groups *Sound pack: Drums / Keys / Guitar and bass / Orchestra / Solo and synth*).
- **The song generator picks a band per genre**: funk with clavinet, slap bass and brass; jazz with alto sax, acoustic bass, piano and jazz kit; ballad with piano, strings and brushes; afro house with marimba, Rhodes and an electronic kit; rock and metal with overdrive and distortion guitars; and more.
- **A first mix**: each part gets a starting level (drums and bass in front, keys and guitar behind the melody) and a little room reverb that fits the instrument (none on the bass, more on strings and pads).

### Fixed

- A new song from the song generator starts at bar 1 instead of after the end of the project, where it was out of sight and the new tracks looked empty.
- The song generator page no longer crashes when every part (melody, keys, bass, drums, guitar) is switched off; *Create* is disabled then.

## 0.83.2

### Fixed

- **Generated songs no longer sound distorted.** The built-in sounds (drums, bass, keys, guitar, lead) are now prepared a few seconds ahead while the song plays, instead of all notes of the song at once. A song from the song generator has up to 5000 notes; preparing them all at the start overloaded the audio processing (measured: 10 s of song needed 83 s of computing), so everything crackled, including audio tracks playing at the same time. Now 10 s need about 1 s.
- Exporting a song with the built-in sounds is much faster for the same reason (a 3-minute generated song: about 30 s instead of over 20 minutes).

## 0.83.1

### Fixed

- **The graphics card shows in the status bar again** on PCs where Windows' hardware query (WMI) does not answer: the app now reads the card's name from the Windows registry first (instant), then asks PowerShell. Seen on an AMD Radeon R9 290, which showed as "none · CPU".
- The backend's status check no longer holds up other requests while the hardware is being checked.

## 0.83.0

- **AI Instruments redesigned after classic plugin front panels, each device in its own style:**
  - **Song Generator** like a light vocal plugin: silver front, a big tempo knob with a dark face and a cyan ring, the chorus melody as a curve, LED buttons in the lower strip.
  - **Drummer** like a dark synth: a green pattern display (crash, hats, percussion, toms, snare, kick) and operator panels (groove, feel, fills, part) with small knobs; the chords and the whole band sit in its top bar.
  - **Bass player** and **Guitarist** like light rack effects with an orange and a blue edge: black knurled knobs with their value in a white box, a dark side block with the name, a screen (notes) or a VU meter, and a silver intensity knob.
  - **Orchestra** like a navy multi-voice harmonizer: sections with title bars, an instrument browser in three columns, vertical faders for vibrato, dynamics, brightness and attack.
  - **Text Instrument** like the vocal plugin in dark: a big knob for "follow the notes".
- The previews change at once with the style and the knobs.

## 0.82.1

- **Fixed: the AI backend kept running after the app crashed or was ended hard** (for example while an update installed). Its AI workers (ACE-Step, MIDI-DDSP) went on using the processor and memory: playback in the Studio crackled and sounded distorted, the next start needed several tries ("Failed to fetch" in Hardware and the Library) and the graphics card or processor name was not found. The backend now ends itself and its workers when the app is gone, and a backend left over from an earlier run is ended when the app starts.
- **Fixed:** the status bar showed "none · CPU" instead of the graphics card (e.g. Radeon R9 290, Intel graphics on a laptop) when the PC was busy at the start; the card is now looked for again.
- **Lighter built-in sounds:** the guitars and the electric piano need about half the processor time, so songs from the song generator play smoothly on older PCs.
- **AI orchestra:** long parts are played phrase by phrase with progress after each phrase and an estimate of the time left (a long melody stood at 0 % for minutes and looked stuck).

## 0.82.0

- **Free plugins catalog** (Settings → Plugins): the 40 plugins of the LANDR list "Best Free VST Plugins (2026)": 15 effects (Valhalla Supermassive, TDR Nova, Deelay, …), 15 instruments (Surge XT, Dexed, Vital, TAL-NoiseMaker, TyrellN6, Spitfire LABS, BBC Symphony Orchestra Discover, …) and 10 MIDI plugins. Each shows whether it is installed. Open-source ones install with one click (Surge XT, Dexed, CHOW Kick, Stochas); for the others the maker's page opens (some ask for a free account), and *Search for plugins* then finds them. MIDI plugins are listed; playing their notes through an instrument comes in a later version.
- **Fixed:** installing PyTorch for NVIDIA cards failed on some PCs ("Installing 'torch' failed", reported with a GTX 1080). The app now picks the CUDA build that fits the card (CUDA 12.6 for GTX 9xx to RTX 40xx, 12.8 for RTX 50xx), tries the next one if it fails, and falls back to the processor build instead of stopping.

## 0.81.0

- **MIDI song generator** (AI Instruments): a whole song as MIDI from a genre (pop, rock, ballad, house, tech house, afro house, trap / rap, funk, reggaeton, jazz, reggae, metal), a key, major or minor and a tempo. It writes the chords of each part (intro, verse, pre-chorus, chorus, bridge or drop, outro) from typical progressions of the genre, a melody that follows them (higher in the chorus), and lets the band play keys, bass, drums and guitar, louder in the chorus. Each part becomes a MIDI track; markers name the parts; *Take* makes another version.
- **AI Instruments look like studio devices:** rotary knobs, LCD displays for styles, lit pads for the orchestra instruments, the page uses the whole width when the AI assistant is closed. The fields to type chords and the instrument for the text instrument are marked "type here".
- **Fixed:** installing the AI Instruments (MIDI-DDSP) failed on Windows with "No module named 'resource'" (a Unix module that tensorflow-datasets loads); press *Install selected* again.
- **Fixed:** ACE-Step 1.5 with several takes ran out of memory on a PC with 12 GB RAM after three of four takes ("not enough memory"). The memory is now given back after each take, and if it still runs out, the finished takes are kept and ACE-Step starts again for the rest.

## 0.80.0

**AI Instruments** (menu 🎻 AI Instruments, until now "coming soon"):

- **Virtual band:** a **drummer** (rock, pop, hip-hop, trap, house, tech house, afro house, funk, reggaeton, drum & bass, ballad, jazz, bossa nova, metal, disco; intensity, feel, swing, fills), a **bass player** (10 styles: long notes, rock eighths, root and fifth, octaves, walking bass, funk, house, 808, reggae, afro) and a **guitarist** (strumming, ballad, fingerpicking, power chords, funk, reggae, afro, jazz; clean or distorted). They follow the chords of your song, read from its MIDI tracks bar by bar or typed in (`Am F C G`, `C | G Am | F -`), and each becomes a MIDI track you can edit. *Take* plays the part a little differently; *Add the whole band* adds all three. Works on every PC, nothing to install.
- **AI orchestra (MIDI-DDSP by Google Magenta):** a MIDI track played like a real musician on violin, viola, cello, double bass, flute, oboe, clarinet, saxophone, bassoon, trumpet, French horn, trombone or tuba, with vibrato, dynamics, brightness and attack controls; chords are spread over several players. Runs on the processor. Install once in Settings → AI Engines → *AI Instruments (MIDI-DDSP)* (about 1.5 GB, Python 3.10 or 3.11). The result is an audio track in the Studio and in the Library.
- **Any instrument by text (ACE-Step cover):** describe an instrument or style and ACE-Step plays your MIDI track in it, with *Follow the notes* from free to close. Needs ACE-Step; fast with an NVIDIA card.
- **New built-in sounds** for MIDI tracks (Channel → Instrument): General MIDI drum kit, clean and distorted guitar, electric piano, 808 bass, besides the synths.
- **Channel → 🎻 AI instrument…** opens the AI Instruments page with the track chosen.

## 0.73.3

- **Automated effect knobs move:** when a built-in effect (EQ, compressor, filter, delay, reverb) has an automation lane, its knobs in the effect rack and its sliders in the effects lane now follow the lane while the song plays (and show the lane's value at the playhead). Before, only the sound followed it.

## 0.73.2

- **VST instruments in *+ Effect…* on MIDI tracks:** the effect list of a MIDI track (effects lane, Channel panel, effect rack) now lists the VST instruments (Dexed, Surge XT …) at the top. Picking one makes it the instrument that plays the track's notes, as in *Channel → Instrument*.
- **CH button on every track** (next to FX): opens the Channel panel of that track, with the instrument (VST instruments such as Dexed), the effects and the sends. It turns green when the track plays a VST instrument.

## 0.73.1

- **Dexed missing from the instrument selector:** some plugins (newer Dexed builds, for one) do not mark themselves as instruments, so the selector left them out although Settings → Plugins listed them. An instrument is now also recognised by its category, by having no audio input, or as a known synth. Any other plugin can be tried as an instrument too (*Other plugins* in the selector), and Settings → Plugins shows the type the app uses.

## 0.73.0

- **Automation of the built-in effects:** *Automate…* next to EQ (low, mid, high), compressor (threshold, ratio, attack, release, gain), filter (frequency, resonance), delay and reverb (mix), in the effects lane and the effect rack. The lane opens under the track; playback and export follow it.
- **Automate… showed only the search box:** the list of parameters was cut off by the effects lane and the effect rack; it now floats over everything (also in the selector of an automation lane).
- **VST instruments that disappeared:** a new plugin search no longer drops a plugin that worked before but did not answer this time (it stays in the list), and the folder of the free instruments (Dexed, Surge XT) is always searched. The instrument selector also shows instruments that are switched off in Settings → Plugins.

## 0.72.1

- **Automate… next to every plugin** (effects lane, effect rack, Channel → Instrument): choose a knob of the plugin and its automation lane opens under the track, ready to draw. Before, the parameter was only in the selector of an automation lane.
- **Presets** stand out more (★ Presets…).
- **Launchpads:** recognised by their short Windows port names (LPX MIDI, LPMiniMK3 MIDI, LPProMK3 MIDI); older models now work too: Launchpad MK2, Launchpad Pro (MK2), and the original Launchpad, S and Mini MK1/MK2.

## 0.72.0

- **Settings → MIDI:** every connected MIDI device (keyboards, pad controllers, Launchpads) is listed as soon as it is plugged in. Per device, like in Ableton: **Notes** (keys and pads play the selected track and are recorded) and **Control** (knobs, faders and buttons drive the app).
- **Known devices with a ready mapping:** Akai MPK Mini (MK3, Play, Plus, MK2), Arturia MiniLab 3 / MK II, KeyStep, Novation Launchkey and Launchkey Mini. On the MPK Mini, K1 is the volume and K2 the pan of the selected track, K3–K8 turn the first knobs of its effect or instrument (built-in or VST).
- **MIDI Learn:** *Learn* next to a function (play, stop, record, loop, metronome, markers, volume, pan, mute, solo, send, plugin knobs 1–8, previous / next track, master volume, tempo), then move a control on the device. Saved per device; *Reset mapping* goes back to the known one.
- **Launchpad (X, Mini MK3, Pro MK3):** the grid drives the Studio and lights up: top row jumps to markers 1–8, the rows below are tracks 1–7 with mute, solo, select and volume in five steps.

## 0.71.0

- **Automation of plugin parameters:** in an automation lane of a track (**A**), the selector now offers *Plugin parameter → <plugin>: choose a parameter…*: pick any parameter of a VST effect or instrument on the track (search box), then draw its curve like volume or pan. Playback and export follow it to the sample (the plugin host cuts its blocks at each change).
- **Presets for plugins:** *Presets…* next to *Open* (effects lane, effect rack, Channel → Instrument): *Save current settings…* under a name, load them again in any project, delete them. They are kept per plugin in the app's data folder.
- **Plugin windows:** a minimised plugin window comes back when you press *Open* again.

## 0.70.2

- **Narrow windows:** the Studio no longer pushes the effect rack (Hardware rack look) and the AI panel out of the window; its toolbar wraps instead. The fold key › of the effect rack is now at its left, always in view.
- **Piano Roll:** the *Velocity* field (German: *Anschlag*) is wider and sits next to its label.

## 0.70.1

- **Projects:** effects on the master were lost when a project was opened again, and so were markers, the loop range, tempo and time-signature changes and return tracks. Everything in the project file is now opened again.
- **Piano Roll:** with the draw tool (crosshair) a drag on empty space draws a frame that selects several notes; a click still places a note. *Velocity* and *Length* are always in the toolbar (greyed out until notes are selected), and the toolbar wraps on narrow windows. The velocity lane is taller with a readable label.
- **Hardware rack look:** the effect rack at the right can be folded to a narrow strip (› at its top, click the strip to open it again).
- **Swiss look:** the tempo is fully visible.
- **Looks:** the Analog console look was removed; who used it gets Dark. Four looks remain: Dark, Light, Swiss and Hardware rack.

## 0.70.0

- **Effects on the master:** built-in effects and VST plugins on the master of the Studio, after all tracks and return tracks. *Master FX* in the Studio toolbar and at the bottom of the Mixer. Saved with the project and in the export; plugin delay is made up for.
- **MIDI files (.mid):** drop a .mid file into the Studio, or use *Import audio…* / *Import .mid…* in the Piano Roll. Every track (and channel) of the file becomes a MIDI track; in an empty project the file's tempo is taken. Export a MIDI clip with right-click → *Export as MIDI file (.mid)…* or *Export .mid* in the Piano Roll.
- **Piano Roll:** a velocity lane under the notes (drag a bar up or down; selected notes move together), and *Velocity* and *Length* fields for the selected notes.
- **Fades and volume right on the clip:** audio clips have a square at each top corner for the fade in and out (drag inwards) and a line for the clip volume (drag up or down). Double-click resets.
- **Analog console look:** a mixing desk along the bottom of the Studio and Piano Roll with VU needles, pan knobs, faders and mute / solo for every track and the master; serif type for titles and track names.
- **Swiss look:** big title, position and tempo numbers, transport as big black blocks, track names large in capitals, marker labels readable.
- **Menu icons:** Library in the same colour as the other menu icons; the Create music star in the colour of the AI assistant key.

## 0.60.5

- **Light and Swiss looks:** clip names in the Studio are now dark and readable; before they were white on the light clip colours.
- **New screenshots** on the GitHub page: Studio, Piano Roll, Mixer, Mastering and Settings in the Hardware rack look, and the same Studio project in all five looks.

## 0.60.4

- **ASIO: no sound.** The app stopped the plugin host when no plugin was in use, and with it the opened ASIO device; the Studio then started a new host without the device and stayed silent while Settings still showed it open. The host now keeps running while ASIO is chosen, and if it has to start again the device is reopened and the sound reconnected by itself.

## 0.60.3

- **VST instruments:** the first note no longer waits until every plugin of the project is loaded (with big plugins that took up to a minute, and again after switching the audio driver): only the instrument is loaded, and it is made ready as soon as it is chosen.
- **ASIO:** on a PC without an ASIO driver the app now says so ("No ASIO driver is installed…") instead of "the device could not be opened", and points to ASIO4ALL / FlexASIO.

## 0.60.2

- **VST instruments:** right after choosing an instrument, the notes of the Piano Roll sometimes stayed silent until it was switched off and on: opening its window and the first note each loaded their own copy of the plugin, and the notes went to the copy nobody heard. Now only one copy is loaded, and the notes always go to it.
- **ASIO:** after the **ASIO control panel** the device is no longer opened a second time (with ASIO4ALL that failed with "could not be opened"); the driver's changed settings are just read. Closing the device (back to *Windows*) releases the ASIO driver fully, so the Windows sound works again without restarting the app.

## 0.60.1

- **Hardware rack look:** the menu is back at the side (as rack keys), which leaves more room for the pages; the effect rack at the right only shows in the Studio, Piano Roll and Mixer.

## 0.60.0

- **VST instruments on MIDI tracks:** a MIDI track can now be played by an instrument plugin (VST3 / VST2, 64- and 32-bit) instead of the built-in synth: *Channel → Instrument*. The plugin plays the notes of the clips, the notes you play in the Piano Roll and on a MIDI keyboard (held keys sound until you let go), MIDI recordings, and the export. **Open** shows the plugin's window; its settings are saved with the project.
- **Free instruments:** *Settings → Plugins → Free instruments* installs **Dexed** (FM synth like the DX7) and **Surge XT** (big all-round synth), both open source (GPL-3), with one click from their official releases.
- **ASIO:** *Settings → Audio → Driver type* now has **ASIO / other drivers**: the sound of the Studio and Mastering plays through the plugin host on an ASIO device (or Windows Audio, DirectSound), with the device's sample rates and buffer sizes, the outputs to use and the **ASIO control panel**. For the sound of the mainboard, install ASIO4ALL or FlexASIO.
- **Hardware rack look, rebuilt:** a wide green LCD for position and tempo, the menu as rack keys, the selected track's effects as rack modules with knobs and lamps at the right, and the Studio framed like a device screen.
- With plugins, the first notes and clips at the start of the song are no longer late (live and in the export).
- **Mastering:** the three meters next to the master gain fader no longer shift sideways while a song plays.

## 0.51.7

- **Own shortcuts with Ctrl+Alt (again):** with Ctrl+Alt held, Windows does not always send the letter of the key (it depends on the keyboard layout), so a key like Ctrl+Alt+K could be set but did nothing. The letter or digit is now taken from the key itself, the same on every keyboard layout. Ctrl+Alt keys are written to the diagnostics log, so a key that still does nothing can be traced.

## 0.51.6

- **Studio groups:** the second double-click now really brings a large group back to its normal height (the view no longer scrolls away under the mouse after the first one). A new **⇕** button in the group's header does the same.
- **Own shortcuts with Ctrl+Alt:** Windows reports Ctrl+Alt as AltGr, so keys like Ctrl+Alt+K could not be set or used. They work now; AltGr characters (@, €, …) are still left to typing.

## 0.51.5

- **Studio groups:** a double-click on a group now makes the group's own row large, with every stem in it shown with a big waveform, instead of opening the tracks below it; another double-click brings it back to the normal height.
- **Your own shortcuts:** *Settings → Shortcuts* has a new column **Yours**: press **+ Key** next to an action and then the keys. Only free keys are accepted (a taken key shows which action uses it); they work in addition to the Ableton or Cubase layout and are kept.

## 0.51.4

- **Three new looks** in *Settings → Appearance*, next to Dark and Light. They change more than the colours:
  - **Analog console:** warm wood at the sides, amber and brown, round transport keys and a glowing amber position display.
  - **Swiss:** white and black, heavy type, no rounded corners, orange as the only colour, and the menu as a bar along the bottom of the window.
  - **Hardware rack:** grey device fronts with screws, a green LCD for position and tempo, keys with a light, amber.
- The waveform, spectrum and EQ curve in Mastering, the mastering knobs and the highlights all over the app take the colour of the chosen look.

## 0.51.3

- **Mastering: round knobs.** Every control of the chain (EQ, compressor, multiband, dynamic EQ, saturation, stereo) and of the loudness limiter is now a round knob with a ring of lights, like on a mastering unit, instead of a slider. Drag up or down to turn it (hold **Shift** for fine steps), or use the mouse wheel or the arrow keys; a **double-click** sets it back to its starting value.
- **Studio groups:** a double-click on a group (on a bar or anywhere on its lane) opens it and makes all its tracks twice as high, with big waveforms; another double-click brings them back to the normal height.

## 0.51.2

- **Studio groups:** a group is now as high as its tracks need, and every bar in it shows the track's name and its waveform, so the stems are easy to tell apart even with the group closed.
- **Mastering:** the plugin menu sits on the left, in front of **+ Add…**, with a **VST** label.

## 0.51.1

- **Mastering:** the VST plugins have their own menu **+ VST plugin…** next to **+ Add…**, so they are easy to find.
- **Studio groups:** the bars of a group fill its lane (one row per track), and a double-click anywhere on the group's lane opens it with every track at normal height and its waveform, then scrolls them into view.

## 0.51.0

- **VST plugins in Mastering:** **+ Add…** in the mastering chain now lists your VST plugins (VST3 / VST2, 64- and 32-bit) next to the built-in modules. The plugin sits anywhere in the chain, its window opens with **Open the plugin window**, ⏻ switches it on and off (the timing stays the same), and its settings are kept with the song and used in the export.
- **Stem Splitter → Studio:** **All stems into the Studio** puts every stem on its own track in the Studio, in one group, with the levels and mutes of the stem mixer; **→ Studio** on a stem puts only that one.
- **Studio groups:** a group shows the clips of its tracks as bars; double-click a bar and the group opens and shows that track with its waveform.
- Exports with plugins use the plugins' current settings, also ones not saved yet.
- **Settings → Audio, new:** laid out like the audio preferences of other DAWs: **audio output device** (used everywhere in the app) and **audio input device** for recording, **sample rate** of playback, **buffer size** with the real input, output and overall latency, **driver error compensation** for recordings, a **test tone** (on / off, volume, frequency) to check the right card plays, and a **simulated CPU load** to find a buffer that does not crackle. ASIO follows in 0.61.

## 0.50.1

- **Effects in the channel tab:** the *Channel* panel on the right of the Studio now lists the effects of the selected track (built-in and VST plugins) with on / off, **Open** for a plugin's window, the order and remove, and **+ Effect…** to add one. Before, effects were only reachable through the small **FX** button on the track.
- A plugin window that is opened again is built fresh, and pressing **Open** while a project's plugins are still loading no longer loads the plugin a second time.

## 0.50.0

- **VST plugins:** your own VST3 and VST2 effects in the Studio. *Settings → Plugins* searches your plugin folders (by itself on the first start, afterwards when you press **Search for plugins**), lists every plugin with vendor, type and format, and a tick decides which ones appear in the app. In the Studio, **+ Effect…** on a track lists them under the built-in effects; adding one opens the plugin's own window, **Open** opens it again. Plugin settings are saved with the project, and the export (WAV / MP3) includes the plugins.
- Plugins run in their own small program (the plugin host). If a plugin crashes, the app keeps running and loads it again with its last saved settings. The host only runs while a plugin is in use.
- Tracks with plugins stay in time with the others (the plugins' delay is made up for).
- **64-bit and 32-bit plugins:** a 32-bit plugin runs in its own 32-bit plugin host (the app finds out by itself which one a plugin needs). The search also covers the usual folders under *Program Files (x86)*, and **Add folder…** adds your own. Plugins on the master and in Mastering, and instrument plugins on MIDI tracks, come in the next versions.
- The small **✦ AI** tab at the right edge of the window is gone: the **✦ AI assistant** button in the top bar opens the AI panel. The top bar shows the default project name in your language.

## 0.40.1

- **AI Music Studio is no longer labelled beta:** the welcome window, the Feedback dialog, the release notes and the documentation no longer call it a test version. Feedback stays as welcome as before (Feedback button at the bottom right).

## 0.40.0

- **The app speaks your language:** every screen is now translated: Studio, Mastering, Library, Create music, Stem Splitter, Settings, the dialogs and the messages. Fully translated: **German, French, Spanish, Italian, Portuguese and Chinese** (Settings → General → Language). Japanese and Korean show the menu in their language and the rest in English for now.
- **Save before closing:** closing the app with unsaved changes asks whether to save the project first (Save / Don't save / Cancel). Without changes the app closes as before.
- **Library:** with the AI assistant closed the list uses the whole width, and every song shows its full name (the buttons moved to their own row).
- **Update messages** in the app are now English like the rest of the app (and translated with it); before they were always German.

## 0.31.6

- **Mastering waveform: move through the song with the mouse,** like in the Studio: drag the white play line (its ▼ grip) or along the time ruler to go back and forth, also while the song plays; a click still jumps there and dragging elsewhere marks a region. Zoomed in, the wheel scrolls and the view follows the play position.
- **Fix: the empty room after the end of the song was not shown** (the waveform was stretched over the whole width), so zooming out showed nothing new. Now the end of the song is followed by empty room.

## 0.31.5

- **Fix: the "✦ AI assistant" button in the top bar could not be clicked** in the installed app (the top bar is the area for moving the window). It works now, sits further left, and a **✦ AI** tab at the right edge opens the panel as well.
- **Mastering waveform:** zoom out further than the whole song (more empty room after the end), **⤢** for the whole song; Ctrl + wheel no longer scrolls the page at the same time.

## 0.31.4

- **AI assistant button at the top:** with the AI panel closed, a **✦ AI assistant** button at the top right opens it again (instead of the small tab at the side).
- **Mastering, new order on the right:** goniometer and spectrum, loudness over time, whole song, live meters, and the master gain fader at the bottom.

## 0.31.3

- **Mastering layout:** with the AI panel closed, the master fader and all meters move to the right edge of the window, in their own column that is always in view (no scrolling down to see them). With the AI panel open the layout stays as before. The app remembers whether the AI panel is open.

## 0.31.2

- **Master gain fader:** a big fader like on a mixing desk makes the master louder or quieter, through the limiter (no clipping), with live true peak, loudness and limiter meters next to it.
- **Assistant easier to use:** every proposal has its own **Apply** button; **✓ Apply all ticked** and **↶ Undo** are at the top. After applying, the bars show the **master** (the original as a grey outline), so you see what changed. **Analyse the master again** makes a second round on the master; its EQ proposals add to the settings.
- **Edit bar in German** (with the app in German); the volume change is now a clear "Volume … dB · Apply".
- **Waveform:** the view reaches a little past the end of the song, so the end is easy to see and to mark; the zoom stays after an edit.

## 0.31.1

- **Mastering assistant in your language:** its proposals, bands and buttons are in German when the app is set to German.
- **You see what the assistant changed:** after *Apply* a green box lists what was applied, the app switches to "After" so you hear the result, and it shows when the loudness target is being set. It says what the song is compared with; a new style or reference song measures again at once.
- **Fix: after a cut the waveform disappeared for a few seconds;** it now stays while the song is measured again.
- **The edit bar shows the song's values** (length, loudness, peak, RMS) and the last step, so you see what Gain, Normalise or Trim did.

## 0.31.0

**Mastering: assistant, cutting and new effects.**

- **✨ Analyse & suggest:** measures tone balance (eight bands), dynamics, stereo, clipping and silence, compares the song with a style (Techno / House, Afro House, Trance / EDM, Pop, Hip-hop, Rock, Soul / R&B, Funk, Acoustic, Podcast) or with a reference song, and proposes settings for the chain, each with its reason. Tick what you want, *Apply*, and the loudness target is reached; *Undo* brings the chain back. Runs on your PC in seconds, no internet.
- **Cut and edit:** mark a region in the waveform, then **Cut**, **Copy**, **Paste**, **Delete**, **Crop**, **Silence**, **Fade in / out** (S-curve, linear, logarithmic), **Gain**, **Normalise** (peak or LUFS), **Trim silence**, **DC offset**; Ctrl+X / C / V, Del, Ctrl+Z / Y; markers with names. The original file is never changed: the steps are applied on export.
- **New effects in the chain:** **Dynamic EQ** (turns a frequency down only while it is too loud) and **Saturation / exciter** (warmth and air).
- **Mastering effects in the Studio:** dynamic EQ, saturation, stereo / mono bass and the true-peak limiter can be added to any track (FX → + Effect…).
- Each song keeps its own chain; stems open in Mastering from the Stem Splitter.
- **New project asks for its name.**

## 0.30.9

- **ACE-Step 1.5 says whether it downloads or only loads its model.** The model (about 10 GB) is downloaded only once and kept; every song then loads it from the disk, which takes a minute or two. The progress text used to say "the first time it downloads the model" on every song, which looked like a new download each time. Now it says "Loading … from the disk (already downloaded)", or, if a part of the model is really missing, "Downloading … missing: <part>" (also in the backend log).

## 0.30.8

- **Fix: ACE-Step 1.5 LoRAs from 0.30.6 failed to load** ("module name can't contain '.'"): the adapter now gets a fixed name.
- **Fix: "not enough memory" with a LoRA on PCs with 12–16 GB:** before loading a LoRA, ACE-Step kept a full copy of the model (several GB) so the LoRA could be removed again later. The app makes each song in its own run and never removes a LoRA, so this copy is no longer made.

## 0.30.7

- **Finished songs go to the Stem Splitter with one click:** next to *Add to project* and *Mastering*, the results in Create music and every song in the Library now have a **Stem Splitter** button. The song opens there with its name, ready to split.

## 0.30.6

- **Fix: ACE-Step 1.5 LoRAs from Hugging Face were left out** ("not an ACE-Step 1.5 LoRA (no adapter_config.json)"). The app's Hugging Face download saved only the weights of such a LoRA, not the small `adapter_config.json` that ACE-Step 1.5 needs. New downloads keep both in one folder; LoRAs downloaded before are recognised by their weights, and the first time one is used the app fetches its `adapter_config.json` from Hugging Face (or writes one from the weights if that is not possible).

## 0.30.5

- **Removed: the built-in retro music player** (Ctrl+M and the button in the bottom bar). It had nothing to do with making music; the app is a little smaller, and Ctrl+M is free.

## 0.30.4

- **Fix: long songs with ACE-Step 1.5 stopped after 10 minutes** ("Music generation timed out after 600 seconds … GPU ran out of VRAM"). ACE-Step has its own 10-minute limit per song, which a processor reaches with songs of about 2 minutes and more. The app now allows 6 hours; *Cancel* still stops a song at any time.

## 0.30.3

- **Mastering, Before / After also switches the controls:** in "Before" every control of the chain jumps to its starting value (read-only, grey) and the EQ curve goes flat; in "After" your settings come back and every control you moved is marked purple with a dot. So you see at a glance what you changed.

## 0.30.2

- **Mastering, Before / After shows the side you hear:** the waveform, the numbers (large and bright), the spectrum and the loudness curve switch to the original or the master, so you see what the chain changed.
- **"Same loudness" can be switched off:** with it on (default) the louder side is turned down while comparing, so you judge only the sound; off, you hear how much louder the master really is.
- **Fix:** for the comparison the original was turned *up* and could distort; now the louder side is turned down instead. The live meters always show the real level.

## 0.30.1

- **Fix: in the Studio the "Drag a clip here for a new track" area covered the first return track** (e.g. Reverb). It now sits between the last track and the return tracks.
- **Mastering:** the equalizer's controls are grouped per filter (low and high cut, low shelf, each band, high shelf), so frequency, gain and width of a band stay together.
- The screenshots on the project page show the current version.

## 0.30.0

**Mastering, rebuilt.** The Mastering page is now a full mastering workspace:

- **Open a song** by dragging it in from the Explorer, with *Open…*, or with one click from the Library, Create music
  and the Studio (*File → Send song to Mastering*). Several songs as tabs, recent files.
- **Listen and compare:** play, click in the waveform to jump, drag to loop a region, zoom. **A/B** switches between
  the master and the original, played at the same loudness so you judge the sound, not the volume.
- **Built-in chain:** equalizer (with its curve over the live spectrum), compressor, three-band multiband compressor,
  stereo width and mono bass, and a **true-peak limiter** (4x oversampled, look-ahead) with a **Louder** control.
  Slots can be switched off, moved, added and removed; built-in and your own presets.
- **Loudness targets:** Streaming −14, Apple −16, Loud −9, Broadcast −23, Podcast −16 LUFS: *Reach* sets the song to it.
- **Meters, before → after:** integrated loudness (ITU-R BS.1770 / EBU R128), true peak, sample peak, loudness range,
  RMS, crest factor, clipping; live momentary / short-term loudness, true peak, gain reduction, stereo correlation,
  goniometer, spectrum and loudness over time.
- **Export:** WAV, AIFF, FLAC, ALAC, MP3, AAC, OGG and Opus, several at once; 44.1 to 96 kHz, 16 / 24 / 32-bit with
  dither; title, artist, album, year, ISRC, comment and cover picture; presets for streaming, CD, Bandcamp, hi-res,
  YouTube and more. What you hear while playing is exactly what is written to the file.
- The reference match (Matchering) is still there and opens its result as a new tab.

## 0.20.7

- **Voice previews take about half the time:** *Preview voices* now makes three takes of 10 seconds (before 20) with your first two lines. On the processor most of the time goes into turning each take into audio (the bar stands at 80 %), and that time halves with the length.

## 0.20.6

- **Fix: Ctrl+R did nothing in the installed app** (Record in the Ableton and Cubase layouts; Ctrl+Shift+R, Export in the Ableton layout, too). A helper meant to stop the page from reloading swallowed the keys before the app saw them; it is now only used during development.

## 0.20.5

- **Create music: the newest song on top.** When a run makes several songs or versions, the newest is now shown at the top of the results and the first at the bottom (each keeps its take number).

## 0.20.4

- **Voice previews: the voice alone, and faster.** *Preview voices* now makes three takes of the voice without music (a cappella), all singing your first lines, so the voices are easy to compare (before, a take could be only an instrumental intro). ACE-Step 1.5 loads the model once for all three takes instead of once per take; the same goes for several songs made in one run.
- **Fix: LoRAs greyed out with ACE-Step 1.5 turbo.** The Create page now asks the backend which model a LoRA fits, with the same check used to load it (PEFT folders, LoKr files, packs); only LoRAs made for ACE-Step v1 or the XL model are greyed out.
- **Fix: Ctrl+R records MIDI** also when a MIDI clip is selected or the Piano Roll was clicked last (before, it could start a microphone recording instead).

## 0.20.3

- **Fix: the AI chat with Gemini stopped with "Error code: 400" when it made a song.** Gemini 3 attaches a signature to every tool call and needs it back in the next step; the app dropped it. The tool call now goes back exactly as Gemini sent it. If a song has already started when an error comes, the chat still shows it with its progress, and errors show the provider's own reason instead of only the code.

## 0.20.2

- **Updates:** new versions are published by themselves as soon as they are ready. The app looks for one when it starts and then once a day (before: every 4 hours), so testers are not asked too often; Settings → Updates → *Check for updates* finds a new version at once.

## 0.20.1

- **The AI chat can use the app:** with every provider (Claude, ChatGPT, Gemini, Grok, Ollama and local servers that support tools) the assistant can now **make a song itself** ("make me an afro house track with female vocals"), check how far it is, list LoRAs, split stems, master a track, suggest chords and read the system info: the same tools the app offers over MCP. A song it starts shows its progress in the chat and, when ready, can go to the Studio with one click; it is saved in the Library. It uses the music model chosen in Create music.
- **Gemini 3.5:** the model list now offers Gemini 3.5 Flash and Pro; the older models Google switched off are replaced on start. **Fix:** the Gemini key and the local server address were not saved and were gone after a restart.
- **Fix: exports at 44.1 kHz.** ACE-Step 1.5 makes songs at 48 kHz, and *Export…* in the Library and the Stem Splitter kept that rate, so a platform rejected the file. Exports now use the rate from **Settings → Audio** (44.1 kHz unless changed; the setting did nothing before), converted in high quality; the export dialog shows the rate and can keep the file's own. File → Export audio uses the same setting.

## 0.20.0

- **Studio: automation in its own lanes.** The A button (or right-click → Show automation) opens **volume and pan as two lanes** below the track; each lane can be made small (▸ / ▾), switched to another value or closed, and more lanes (sends) can be added with +.
- **Studio: effects in every track (FX).** The FX button opens an effects lane: **EQ, compressor, delay, reverb, filter**, each with its settings, on / bypass and order. They are heard in playback and in the export. VST3 plugins will appear in the same place later.
- **Track colour:** right-click a track header (or click the colour strip at its left) and pick a colour.
- **MIDI recording:** the record button, **Ctrl+R** and the new **● Rec** in the Piano Roll record MIDI when a MIDI track is selected or the Piano Roll is open. What you play on the Piano Roll's keyboard or on a **MIDI keyboard** appears as notes right away, as long as you held the keys.
- **Create music – lyrics:** buttons insert **[Intro] [Verse] [Pre-Chorus] [Chorus] [Bridge] [Outro]** at the cursor; **Auto structure** turns stanzas into verses and choruses (a stanza that comes back is the chorus); lyrics without sections are structured automatically.
- **Create music – preview voices:** three short takes of your first lines with different voices (ACE-Step); **Use this voice** makes the whole song with that voice (its seed). Previews are not saved in the Library.
- **Create music – LoRAs per model:** the LoRA list shows the LoRAs that fit the chosen model; the others are greyed out with the reason (made for XL, made for ACE-Step v1).
- **AI chat: Google Gemini** (with your own key, free tier) and **Local server** (LM Studio, KoboldCpp, llama.cpp; on older AMD cards through Vulkan).
- **Top bar:** the position display shows bar . beat . sixteenth (1.1.1 = the start) and switches to minutes:seconds with a click. **Channel tab:** pan shows L / R and "Center".

## 0.18.13

- **ACE-Step 1.5 songs end where the music ends:** the end is now found relative to the song's own loudness (quiet reverb tails and hiss no longer leave about a second of "nothing"), and a song that already dies away is no longer faded out a second time; only a song that stops abruptly is faded.

## 0.18.12

- **LoRAs work with ACE-Step 1.5 turbo:** a LoRA made for ACE-Step 1.5 (a folder with adapter_config.json, or a LoKr file) is now loaded with its strength. Packs with several LoRAs in one folder (like "...-5-LoRAs") show each LoRA on its own. LoRAs for the larger XL model ("xl" in the name) and LoRAs of ACE-Step v1 do not fit the 2B turbo model: they are left out with a note, and a LoRA that fails to load never stops the song. One LoRA per song (the strongest).

## 0.18.11

- **ACE-Step 1.5: no empty bar at the end:** when the model ends the song by itself before the length asked for, the extra seconds were silence. The silence at the end is now cut (a quarter second of the decay is kept) before the fade-out. The backend log also shows what the model got (style, number of lyric lines, language), to find out why a song came without vocals.
- **Changing the tempo while the song plays keeps it playing:** pressing Enter in the BPM field stopped the music for the moment every synced song was stretched to the new tempo. The old sound now keeps playing until the new one is ready, then it switches over at the same place in the song, in time with the metronome (measured: every kick within 1 ms of its click before and after the change). The position is also counted in the old tempo up to the switch, so the song no longer jumps.
- **ACE-Step 1.5: a clear message when Windows runs out of virtual memory** ("the paging file is too small", error 1455). On the processor the model needs about 12 to 14 GB; with 16 GB RAM Windows covers the rest with its paging file, which is often set too small. The message now says how to fix it once in Windows (let Windows manage the paging file size, or set 16–32 GB).

## 0.18.10

- **The project tempo can be typed again:** the BPM field at the top took every key on its own, so typing "1" on the way to 128 was refused and the field jumped back. Now type the tempo and press Enter (or leave the field); decimals work (95.5), arrow keys and the mouse wheel change it by 1 (Shift: 0.1). The field is wider, so the whole tempo is visible.
- **Click or double-click anywhere in the Studio to move the playhead there** (snapped to the grid, Alt: free). A double-click on an empty audio track no longer opens the file dialog (use *Import audio…*); on a MIDI track it still makes a clip.
- **SYNC keeps a song tempo you corrected by hand:** the clip bar field is now called *Song tempo* (the tempo the song itself was made at) and shows the project tempo it plays at; SYNC used to measure again and put the measured tempo back.

## 0.18.9

- **Track height:** every audio and MIDI track in the Studio can be made higher or lower by dragging its lower edge with the mouse (36 to 320 pixels); a double-click on the edge sets the normal height again. The height is saved with the project.
- **ACE-Step 1.5 songs end cleanly:** the model renders exactly the length asked for and then simply stops, often in the middle of the music, so the end of a song seemed cut off. It now renders 5 seconds more and fades out over the last 3 seconds (a fade-out set under Advanced is used instead).
- **ACE-Step 1.5 shows its phase:** at 80 % it decodes the song into audio, which takes a few minutes on the processor without further progress. The progress now says so ("Decoding audio…"), so a standing bar is not taken for a hang.

## 0.18.8

- **Synced songs hit the beat exactly, from the first kick on:**
  - **Stretched beat by beat**, like the "Beats" warp mode of DAWs: a synced clip is cut at every beat of its grid and each piece is stretched on its own, starting exactly at its place. Every kick now lands within 1 ms of its beat. Before, whole songs over 90 s went through a phase vocoder that smeared every kick over about 60 ms and moved single beats by up to 40 ms ("it does not start exactly on the beat"); loops could be up to 15 ms off.
  - The metronome no longer misses the click on the first beat when the computer is busy at the start.
  - A clip that starts right on a kick keeps its full attack (the fade against clicks at the clip start is 2 ms instead of 6 ms).

## 0.18.7

- **Move the playhead by hand:** drag the blue playhead line (or the small triangle on top of it) to any point in the Studio, or click and drag in the bar numbers of the ruler. It snaps to the grid (Alt: free). While the song plays, playback jumps there when you let go. No more pressing Stop to get back.
- **Fix: "'charmap' codec can't encode characters" when making a song** (seen with ACE-Step 1.5): the AI backend wrote its log in the old Windows code page, and a single character outside it (a progress bar of block characters, an arrow, lyrics in Japanese) stopped the song. The backend and its helpers now write UTF-8 and never fail on a character.

## 0.18.6

- **Beat grid, checked against Mixxx and opendj:** a tempo is rounded to a whole (or half) BPM only when the song's kicks really sit on the rounded grid, as in those programs. Before, a song at 124.07 BPM was rounded to 124 and was 50 ms off after three minutes; now it stays at 124.07 (on test tracks within 1–2 ms over three minutes).
- **Warning for songs with an unsteady tempo** (live playing, a drummer without a click): Sync now says which clips should be checked by ear, instead of syncing them silently with a grid that drifts in and out.
- **ACE-Step 1.5 install, third fix:** ACE-Step asks for an old setuptools (<72) while current PyTorch needs a new one (≥77), so pip could find no solution once PyTorch was held. That requirement is now skipped (both versions work). If torchvision still does not match PyTorch ("operator torchvision::nms does not exist"), it is removed: it is only used by training tools, not for making music.
- **Sync several clips together:** select songs, loops or stems in the Studio (Ctrl/Shift+click, drag a frame or Ctrl+A), then click **Sync together** in the selection bar, **AUTO SYNC**, the toolbar's *Sync … selected* or *SYNC the selected clips together* in the right-click menu. Every clip is stretched to the master BPM and beat 1 of each one is put on the same bar line, so they all start together and stay in time. If a song has an intro before its beat 1, all clips move to a later bar so no intro is cut off.

## 0.18.5

- **ACE-Step 1.5 install, second fix:** one of its packages made pip replace the installed PyTorch with an older one that no longer matched torchvision ("operator torchvision::nms does not exist"). PyTorch is now held at its installed version while the packages are installed, a broken PyTorch is repaired by *Install selected*, and torchao / torchcodec are left out if no version of them fits.
- **Beat matching and AUTO SYNC rebuilt like DJ software builds a beat grid:**
  - **Whole songs are synced too.** The Studio stretched only files up to 90 seconds; longer songs kept their own tempo next to the synced grid and drifted away from the metronome ("every song a little different"). Long files are now stretched on the AI backend to the project tempo, exactly to the length the grid expects.
  - **Exact tempo:** after the beat tracker, the tempo is fine-tuned over up to four minutes of the song (the tempo at which its attacks line up best), so 124 is 124 and not 123.6, and real in-between tempos such as 127.3 stay as they are.
  - **Exact phase:** the grid sits on the kick, not on loud off-beat hi-hats (beat trackers often lock half a beat off), and on the attack itself, not a few milliseconds before or after. On test tracks within 1–7 ms (before: up to half a beat).
  - **Bar sync:** the downbeat (beat 1 of a bar, found by its low-end attack) is put on a bar line of the project, not just on any beat.
  - Songs saved earlier are measured again when they are synced (only loops keep their stored tempo).

## 0.18.4

- **ACE-Step 1.5 installs on Windows:** its package list asks for *nano-vllm* (its language model runtime, not on PyPI) and a CUDA build of PyTorch pinned to its own server, so pip stopped with "No matching distribution found for nano-vllm". The install now takes the list without these (the music part used here does not need them), installs PyTorch for your PC, and checks that ACE-Step 1.5 starts.

## 0.18.3

- **Resizable Studio and panel:** drag the line between the Studio and the panel below it (mixer, piano roll, ...) up or down; double-click resets it. The Studio now takes all the height the panel leaves.
- **New-track zone in the Studio:** under the last track there is always a dashed "+ Drag a clip or an audio file here for a new track" area; it lights up while you drag a clip there.
- **Split into stems in the Studio** shows its progress next to the toolbar and uses the graphics-card models when *Fast vocal separation* is installed (else Demucs Fast); the message says where the stems are (new tracks at the bottom, in a group).
- **Piano Roll: select several notes:** draw a frame with the *Select* tool (or Shift+drag with any tool), Shift/Ctrl+click adds or removes a note, **Ctrl+A** selects all notes (after a click in the Piano Roll). Selected notes move and get deleted together, and *Quantize* acts on all of them.
- **Only one app at a time:** starting AI Music Studio again now brings the open window to the front. Before, every start ran its own AI backend (the logs showed three at once), so stem splits and songs waited on each other.
- **ACE-Step 1.5 repair:** its environment lacked NumPy, so it never started. *Install selected* now installs NumPy and checks that ACE-Step 1.5 really starts; the error message says how to repair it.
- **No more hard distortion:** a safety limiter at the end of the master stops many notes or loud clips together from clipping.

## 0.18.2

- **Every new clip gets its own track:** *Studio: synced* / *as is* in the Samples tab no longer put every sample onto the selected track; like *Add to project* in the Library, each one now gets a new audio track.
- **Stem Splitter can be cancelled:** *✕ Cancel* next to the progress bar stops a split (the fast modes at once, Demucs after its current chunk). A split that waits for an earlier one still running now says "Waiting for the previous split to finish…" instead of sitting at 0 %.
- **Drag a clip below the last track** in the Studio: a dashed frame shows "Release here: new audio track" (or MIDI track), and on release the clip moves onto a new track of its kind.
- **Test plan** for systematic testing: [docs/TESTPLAN.md](docs/TESTPLAN.md) (German).

## 0.18.1

- **Stem Splitter: "4 Stems on the graphics card":** vocals, drums, bass and other with four small MDX-Net models that run on the graphics card like *Vocals + Instrumental* (AMD / Intel through DirectML, also the R9 290, and NVIDIA). Much faster than Demucs *Fast* on these cards, a little less clean than *Balanced*. Uses the same *Fast vocal separation* engine; the models download on the first split.
- Release pages show the changelog and the install notes; the donation link is only on the project page ("Buy me a coffee").

## 0.18.0

- **Stem Splitter: "Vocals + Instrumental (fastest)":** a new mode with an MDX-Net model (through audio-separator) that is much faster than Demucs, ideal for karaoke and acapellas. It uses the graphics card on AMD and Intel (DirectX 12 through DirectML, also older cards like the R9 290) and on NVIDIA (CUDA), and falls back to the processor. Install it once in Settings → AI Engines → *Fast vocal separation*; it has its own environment and does not touch the others.
- **Waveform previews:** in the Library (My tracks, Stems, Samples) the real waveform appears under what is playing, and the stem mixer shows the waveform of all stems; click or drag in it to jump anywhere, with the time so far and the length.
- **Demucs "Fast" is quicker:** fewer overlapping chunks (10 % instead of 25 %), with hardly any audible difference.

## 0.17.0

- **Stem mixer in the Stem Splitter:** after splitting, play all stems together and set **Solo**, **Mute** and the **volume** of each stem while listening (double-click a slider: 100 %).
- **Export remix:** mixes the stems you hear at these levels into one file (WAV, AIFF, FLAC or MP3). Mute *Vocals* for a karaoke version, *Drums* for a version without drums; the file is named after what was left out.
- **Audio → MIDI:** *→ MIDI* on a stem (vocals, bass, piano, guitar, other) turns its melody into notes on a new MIDI track and opens it in the Piano Roll. Needs *Audio → MIDI (basic-pitch)* in Settings → AI Engines.

## 0.16.3

- **Stem Splitter with a progress bar:** percent, what it is doing, the time so far and about how long is left. The split runs in the background, so the app stays responsive (also the Studio's *split clip*).
- A hint explains the speed: *Balanced* runs 4 models one after the other; on the processor (also with AMD / Intel graphics, which Demucs cannot use) *Fast* is about 4 times quicker.

## 0.16.2

- **Stem Splitter fixed:** with current PyTorch versions every stem came out as an empty file (shown as "Ready to export"), so *Save to library* said "There were no stem files to save". Audio is now read and written without torchaudio's file functions, the stems keep the song's own level, and a missing Demucs or a failed split shows its reason instead of empty stems.
- **Export:** an empty file now says so instead of "Format not recognised".
- **Library → Stems:** *Open Library → Stems* in the Stem Splitter now opens the Stems tab, and *My tracks* points to the Stems tab when stems are saved.

## 0.16.1

- **Support the project:** Settings → About has a *Donate with PayPal* button, next to the GitHub star. Everything stays free.
- **Cloud Rendering (Pro)** appears in the menu as *Coming soon*: an optional paid extra that renders on fast NVIDIA graphics cards in the cloud. Everything you have now stays free and local.

## 0.16.0

- **Stems are kept and exported properly:** after splitting, *Save to library* puts the stems into their own folder in the Library (tab *Stems*, grouped by song, with tags and tempo). *Export…* writes every stem as its own file in the format your DAW wants: WAV 16/24/32-bit, AIFF, FLAC or MP3.
- **Library with tabs and search:** *My tracks* (songs and loops from Create music, imports), *Stems* and *Samples*. Search by name, tag or BPM (`124`, `120-130`). Tags can be set when creating (Create music → Tags), when saving stems, and later on every item. Every item can be exported. Samples can be copied into the Library (*+ Library*).
- **Loops stay in sync:** loops go into the Studio with their exact tempo and beat 1 at the file start, so AUTO SYNC and *Sync all* no longer measure them again and nudge them off the grid.
- **Cancel stops within seconds:** a model that cannot stop in time (ACE-Step on the CPU) makes the AI engine restart itself.
- **Updates no longer ask you to close the app:** the AI engine and its workers are ended before installing.
- **More graphics cards:** MusicGen medium and large run on AMD / Intel cards with 8 / 16 GB through DirectML (small on any DirectX 12 card).
- **AI assistant: Grok (xAI) and Ollama.** Ollama runs a model on your own PC: free, no account, no key.
- **Settings → About:** project, links, and a request for a GitHub ⭐. Vocal Editor, AI Instruments, Karaoke Export and Video Composer show "Coming soon" until they are finished.
- Windows *Settings → Apps* shows the description, project page and help link.

## 0.15.1

- **Copying text works again:** since 0.14.2 Ctrl+C, Ctrl+A, Ctrl+V and Ctrl+X were taken by the Studio everywhere, so log texts could not be copied. They now copy clips only in the Studio, piano roll and mixer, and never while text is selected or a dialog is open.
- **Right-click menu for text:** Copy / Cut / Paste / Select all on selected text and in text fields.

## 0.15.0

- **ACE-Step 1.5 turbo (experimental): songs with vocals also without a suitable graphics card.** The 2B turbo model needs only 8 steps and runs "DiT only" (without its language model), the mode the project recommends for small machines. On the processor it is slow but works with 16 GB RAM; with an NVIDIA card choose the CUDA variant of PyTorch. Install: *Settings → AI Engines → ACE-Step 1.5* (needs Python 3.11 or 3.12 and Git; the model, about 10 GB, downloads on the first song). Written from the project documentation and not yet tested on real hardware.
- **Code signing prepared** (SignPath Foundation): the release workflow signs the installer as soon as the project is approved.

## 0.14.4

- **MusicGen makes several clips side by side on the CPU:** with more than one song or variation, up to 4 clips are rendered together in one pass (as many as the free memory allows). One clip alone keeps the processor busy only in short bursts, because MusicGen writes one token after the other; clips side by side share every step, so all cores have work and several clips take far less than that many times as long. The graphics card path (DirectML) still makes them one after the other.
- Install notes explain the Windows SmartScreen warning of the unsigned installer.

## 0.14.3

- **The CPU is used fully** when a model runs on the processor: the AI now computes on all CPU threads (hyper-threads included) instead of one per core, and the AI backend runs at below-normal priority so the app and Windows stay responsive. `AMS_CPU_THREADS` still sets another number.
- **Loop titles** say what they are: "Deep house – Loop 124 BPM 4 bars" (in the library and as the track name in the Studio).

## 0.14.2

- **Copy, cut and paste in the Studio** (Ctrl+C, Ctrl+X, Ctrl+V, in the Ableton and the Cubase layout): pasting puts the clips at the playhead and moves the playhead behind them, so pressing Ctrl+V again lines up copies without a gap (ideal for loops). Clips from one track go onto the selected track. Ctrl+D with several clips duplicates all of them.
- **Shortcuts no longer go dead** after choosing a value in a drop-down list (Grid, Count-in, ...) or clicking a button: Space, Ctrl+C and the rest work at once. Space also plays and pauses while a number field (BPM) has the focus.
- Undo no longer leaves a deleted clip selected (Ctrl+X or Delete did nothing afterwards).

## 0.14.1

- **Faster on the CPU:** the AI used at most 4 CPU threads (a 6-core/12-thread CPU sat at about 25 %). It now computes on one thread per physical core (all cores of CPUs without hyper-threading, minus one on CPUs with up to 4 threads). Set the environment variable `AMS_CPU_THREADS` to choose another number.

## 0.14.0

- **Create loop** in Create music: a loop of exactly 1, 2, 4, 8 or 16 bars that starts on beat 1 and repeats seamlessly. The generator renders a little more music than needed; the loop is cut on the beat grid of the tempo the model really played, and the music after the loop end is crossfaded into its start, so copies placed one after the other (Ctrl+D in the Studio) play endlessly without a gap or a click. Loops go into the Studio synced to the project tempo and are saved as FLAC/WAV without fades.

## 0.13.1

- **Cancel button in Create music** (and a ✕ next to the progress in the status bar): stops a running or waiting generation at the next step. External workers (DiffRhythm, the DirectML graphics-card worker) are stopped at once. Songs that were already finished stay in the library.

## 0.13.0

- **Studio works like Ableton and Cubase:** drag a loop in the ruler (seamless wrap), markers and cycle markers, tempo and time-signature changes, multi-select and consolidate, crossfades, volume/pan automation lanes, reverb/delay return tracks with per-track sends, group tracks, loop recording into take lanes with comping, warp markers, count-in, punch in/out, a channel tab, split a clip into stems from the right-click menu, quick export.
- **Shortcuts** for all of the above in both the Ableton Live 12 and the Cubase layout (Settings → Shortcuts).
- **Create music** is translated into German and warns *before* rendering when the chosen model cannot sing.
- **Vocals fix:** lyrics sent to ACE-Step now always carry a vocal tag and a structure tag, which should stop typed lyrics from coming out as an instrumental (still to be confirmed with the real model on an NVIDIA PC).
- **Detailed log for beta testers** in the Feedback dialog (on/off, copy, save as file).
- AI engines are no longer shown as "not installed" when they are.
