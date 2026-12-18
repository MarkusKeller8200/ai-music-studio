# Settings ⚙

> 📍 **In the app:** gear at the bottom of the left menu &nbsp;·&nbsp; [[Home]] &nbsp;·&nbsp; **click an option below** for the detailed description

![Settings, AI Engines](https://raw.githubusercontent.com/pierrecinema/ai-music-studio/main/docs/screenshots/settings-ai-engines-v1.png)

![Settings, Audio](https://raw.githubusercontent.com/pierrecinema/ai-music-studio/main/docs/screenshots/settings-audio-v1.png)


Open with the gear at the bottom of the left menu (Ableton layout: Ctrl+,). Close with ✕, **Esc** or the gear again.

### Options

<sub>Click a line to open the full description.</sub>

<details>
<summary><b>General</b> &nbsp;<sub>language and interface size</sub></summary>

Choose the language in the list; the whole app switches at once and remembers it. Available: English, Deutsch, Français, Español, Italiano, Português, Русский and 中文. Texts that are not translated yet appear in English. **Interface size** (80 % to 200 %) makes the whole app bigger or smaller, for small or high-resolution screens; **Ctrl / Cmd + plus, minus and 0** (back to 100 %) work everywhere. The choice is remembered.

</details>

<details>
<summary><b>Plugins</b> &nbsp;<sub>VST3 / VST2 plugins and free plugin list</sub></summary>

Your VST3 and VST2 plugins, 64-bit and 32-bit (a 32-bit plugin runs in its own 32-bit plugin host): the folders that are searched (the usual ones, also under *Program Files (x86)*, plus **Add folder…** for your own), **Search for plugins** (also runs by itself on the first start), the list with name, vendor, type, format and bits, and a tick per plugin for the ones shown in the [[Studio]]. Files that could not be used (for example a plugin that crashed while being checked) are listed below. **Free plugins** (0.82): the 40 plugins of the LANDR list *Best Free VST Plugins (2026)*, filtered by effects, instruments and MIDI, each with ✓ when the plugin search found it. Open-source ones (Surge XT, Dexed, CHOW Kick, Stochas) **Install** with one click from their official release into the app's plugin folder; for the others **Download page ↗** opens the maker's site (some ask for a free account or their own installer app), then **Search for plugins** finds them. MIDI plugins (sequencers, arpeggiators) are listed; playing their notes through an instrument comes in a later version

</details>

<details>
<summary><b>AI</b> &nbsp;<sub>provider, key and model of the AI chat</sub></summary>

Pick the provider for the [[AI Chat]], then fill in what it needs:

| Provider | What you need |
|---|---|
| **Ollama** | A local model, no account. Install Ollama, pull a model, enter the model name. Nothing leaves your computer. |
| **Claude** | An API key from Anthropic and a model name. |
| **ChatGPT** | An API key from OpenAI and a model name. |
| **Gemini** | An API key from Google and a model name. |
| **Grok** | An API key from xAI and a model name. |
| **Local server** | Any server with an OpenAI-compatible address (address, optional key, model name). |

Keys are stored on your computer only and sent to the chosen provider only.

</details>

<details>
<summary><b>AI Engines</b> &nbsp;<sub>install, repair and choose the AI packages</sub></summary>

Tick packages and **Install selected**: see [[Installation and Setup]]. **Engines folder**: where the engines are installed (default: the app's data folder on the system drive; choose another drive if C is full; installed engines stay in the old folder). **ACE-Step fast** (Windows): ACE-Step 1.5 through Vulkan for AMD, Intel and NVIDIA cards, see [[Create Music]]; *advanced*: extra switches such as `--no-fa` (try it if songs sound wrong on an older card) and the planning step. PyTorch variant (CPU or NVIDIA CUDA). The log can be selected and copied (Ctrl+C or right-click)

</details>

<details>
<summary><b>Hardware</b> &nbsp;<sub>what your PC can run and how fast</sub></summary>

**This computer right now** shows live cards for GPU, VRAM, CPU and RAM load (the same as in the Create progress panel) and the **free disk space** of the models drive. Below it the app rates your PC from *Entry* to *Studio* and lists every feature as **Runs well** (green), **Slow here** (orange) or **Not possible** (red), each with the reason. “Slow here” still works, it only takes longer; nothing is blocked unless the computer truly cannot run it. **Show backend log file** opens the log of the AI backend; **Copy diagnostics** copies the system report so you can paste it into a bug report (see [[Feedback and Troubleshooting]]).

</details>

<details>
<summary><b>Models</b> &nbsp;<sub>downloaded models, folder and free space</sub></summary>

**Models and storage** lists every downloaded model with its size and state and the total used. A warning appears when space is getting tight.

- **Change folder…** moves the models to another drive. Choose **Move the existing models** (recommended: nothing is downloaded again; a progress line shows the copy, do not close the app meanwhile) or **Only use the new folder** (models are downloaded again when needed; old files stay). The app checks that enough space is free there and restarts the AI backend afterwards.
- **Delete** per model frees its space; it is downloaded again the next time it is needed.
- **Free up space** clears download caches. Safe: only costs download time if they are needed again; models, LoRAs and songs are not touched.
- **LoRAs** stay in their own folder, which the models folder does not move.
- The first song downloads about 8 GB. With the current engine ACE-Step v1 (3.5B) is the only music model; other variants (XL, turbo, quantised) need a different engine.

</details>

<details>
<summary><b>Shortcuts</b> &nbsp;<sub>Ableton or Cubase keys plus your own</sub></summary>

Pick the key layout **Ableton Live** or **Cubase**; many keys are the same in both. The table lists every action with the key of each DAW (“—” means that DAW has no default key). In the column **Yours** click **+ Key** and press the keys for an action: only keys that are still free are accepted, **Esc** cancels, **×** removes a key. Your keys work in addition to the layout. Shortcuts do not fire while you type in a text field (function keys and Esc excepted). Only actions this app has are listed. Full list: [[Keyboard Shortcuts]].

</details>

<details>
<summary><b>Audio</b> &nbsp;<sub>sound packs, audio device, latency, test</sub></summary>

**Sound packs:** recorded instruments for MIDI tracks, each installed once with *Install*: **Band** (recorded drum kit, electric bass, electric / acoustic / nylon guitar, about 47 MB), **Salamander Grand Piano** (concert grand, 22 MB), **VSCO-2 Orchestra** (violin and cello sections, French horn, trombone, about 330 MB), **MuseScore General** (every General MIDI instrument, 48 MB) and **GeneralUser GS** (every GM instrument, 28 MB). The best installed pack plays each instrument (piano: Salamander; strings and brass: VSCO-2; drums, bass and guitars: Band; the rest: MuseScore General, then GeneralUser GS). *Remove* deletes a pack. Like the audio preferences of other DAWs. *Audio device:* driver type: **Windows** (standard) or **ASIO / other drivers** (through the plugin host: driver ASIO, Windows Audio or DirectSound, the device, its outputs, sample rate and buffer size, and **Driver settings (ASIO control panel)**; for the mainboard sound install ASIO4ALL or FlexASIO; the Library and Create previews stay on the Windows device), **audio input device** (recording, or *No input*), **audio output device** (used everywhere in the app; *Refresh* after plugging something in). *Sample rate:* playback rate (automatic or 44.1–96 kHz) and the **export sample rate**. *Latency:* **buffer size** with the real input, output and overall latency, **driver error compensation** (ms, moves recordings earlier). *Test:* **test tone** on / off with volume and frequency (to hear whether the right card plays) and **simulated CPU load** (turn it up while a song plays: if it crackles early, use a larger buffer) **Add your own SoundFont…** copies a `.sf2` / `.sf3` file of yours (for example Timbres Of Heaven; up to 1.2 GB) into the app; its instruments play first, before the installed packs, and **Delete** removes it again.

</details>

<details>
<summary><b>MIDI</b> &nbsp;<sub>keyboards, pads, learn, octave</sub></summary>

Every connected MIDI device is listed with two switches: **Notes** (the device plays and records the selected track) and **Control** (knobs and buttons drive the app). Known devices (Akai MPK Mini, Arturia MiniLab / KeyStep, Novation Launchkey) come with a ready mapping.

- **Learn**: click an action in the list (play, stop, **record**, **octave down / up**, show / hide **automation**, **record arm**, volume, pan, sends and more), then press the key or move the knob on the device. Any device works; learn stays active until you press a control.
- **Ctrl+M** (MIDI map): in the studio, press it, then move a knob and it is assigned to the control you are working on. In an **automation lane** (effects and volume, audio and MIDI tracks) the same works by **right-click → Learn a MIDI knob for this lane…**; the lane header then shows “MIDI: move a knob…”.
- **Octave** of the keyboard can be changed with the octave buttons in the [[Piano Roll]] or with learned keys; held notes end at the same octave.
- **Reconnect MIDI devices** (top of the tab): closes and opens every keyboard again, like unplugging and plugging it in. Use it if a keyboard is listed but plays nothing; the app also does it once by itself a few seconds after the start.
- **Launchpad** grid: markers, mute, solo, select and volume.
See [[Keyboard Shortcuts]] for the computer-keyboard keys.

</details>

<details>
<summary><b>MCP</b> &nbsp;<sub>let AI agents use the app</sub></summary>

Everything to let AI agents (Claude Code and others) use the app through the Model Context Protocol:

- **Status and address** of the MCP server with **Copy**. If the port is taken the next free one is used; the address is also in `%APPDATA%\desktop\server.json`. The server listens only on `127.0.0.1` (this computer).
- The ready **command for Claude Code** (add it once, then check with `claude mcp list`). So that Claude does not ask for every tool, open `/permissions` in Claude Code → Allow → `mcp__ai-music-studio`. After an app update start a new Claude session so it loads the new tool list.
- The **entry for other MCP clients**: clients that support HTTP servers take the address, clients with a configuration file take the shown entry.
- **Show all N tools:** the list covers music (generate music, LoRAs), stems, Audio → MIDI, mastering, system information and the tools of the open project (tracks, instruments, effects, notes, clips, automation, export).
- **Safety:** the tools read files you give them as paths and change your project. Use the server only with agents you trust; it cannot be reached from other computers.

If the backend runs but the server did not answer, reinstall the backend in *AI Engines*. See [[MCP]].

</details>

<details>
<summary><b>Appearance</b> &nbsp;<sub>Dark, Light or Hardware rack</sub></summary>

**Dark**, **Light** or **Hardware rack** (grey device fronts, green LCD, amber). In the hardware look the effect rack on the right can be folded away with ›. The hardware load display at the bottom uses plain accent yellow in every look.

</details>

<details>
<summary><b>Updates</b> &nbsp;<sub>check and install new versions</sub></summary>

Shows the installed version. **Check for updates** looks for a new release (the app also checks at start and once a day). When one exists, **Restart and install** downloads it and installs it with one click; your projects stay as they are. The changelog of each version is on the GitHub release page. On the Mac the app has its own updater (it downloads the new version, replaces itself and starts again); the Mac app is not signed by Apple yet.

</details>

<details>
<summary><b>Help</b> &nbsp;<sub>opens this wiki from inside the app</sub></summary>

The tab after *Updates*. **Open the Help (wiki)** opens this wiki in your web browser. Below it are direct links to the most used pages: [[Studio]], [[Piano Roll]], [[Create Music]], [[Settings]], [[Installation and Setup]], [[Keyboard Shortcuts]] and [[Feedback and Troubleshooting]].

</details>

<details>
<summary><b>About</b> &nbsp;<sub>version, links, support</sub></summary>

Shows the app **version**, a link to the **project page on GitHub** (a star helps the project) and **Report a problem** (see [[Feedback and Troubleshooting]]). If you like the app you can support it with **Donate with PayPal** or **Buy me a coffee**. Nothing is unlocked by it: every function is free.

</details>

