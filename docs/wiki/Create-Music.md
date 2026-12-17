# Create Music ✨

> **Can I use what I make commercially?** It depends on the model: see [[Rights on Your Tracks]]. MusicGen (and so the Loops mode) is non-commercial only.

> 📍 **In the app:** left menu → ✨ Create Music &nbsp;·&nbsp; [[Home]] &nbsp;·&nbsp; **click an option below** for the detailed description

![Create Music](https://raw.githubusercontent.com/pierrecinema/ai-music-studio/main/docs/screenshots/create-studio-v1.png)


Make songs and loops with AI on your own PC. Three modes at the top right: **Simple** (style, lyrics, Create), **Studio** (all settings) and **⟳ Loops** (loops of exactly 1 to 16 bars, with all settings of the Studio mode). Every result is saved to the [[Library]] at once.

### Options

<sub>Click a line to open the detailed description.</sub>

<details>
<summary><b>The page</b> &nbsp;<sub>Header:</sub></summary>

- **Header:** the music model and its state (green dot: ready), Simple / Studio.
- **Song** (left): title, tags for the Library, the style, genre suggestions and the **lyrics editor** with line numbers (section lines such as [Verse] in colour). Above it: *With music / Instrumental / A cappella*, 🎤 voice preview, ✦ auto structure, ✨ AI lyrics. Below it: buttons that insert a section at the cursor.
- **Parameters** (right): model, compute, precision, length (in the Loops mode: the loop length in bars), tempo and key, time, language, voice, singer, steps, takes (**Songs** × **Versions** × **Queue**, each with its name and, when there are several takes, a number at the end such as "Deep house 1", "Deep house 2"; Songs and Versions are also in the Simple mode) and seed. Everything rarely changed (LoRA, source and reference, language model and rendering settings, output) is under **Advanced**.
- **Takes** (below): every song of this session as a row with its waveform (click to play from there), its name (click to rename), seed, and → Studio, Master, Stems, → MIDI. A song being made shows its stages, the time left and what the computer is doing.
- **Render bar** (bottom): **Create** (while making: **Stop**), where the songs go (*Library only* or *New track(s) in the Studio*) and the progress.

</details>

<details>
<summary><b>Song</b> &nbsp;<sub>Music model:</sub></summary>

- **Music model:** the AI model, each rated for your PC (runs well / slow here / not possible):

| Model | Can do |
|---|---|
| ACE-Step v1 | full songs with vocals, up to 10 minutes, LoRA |
| ACE-Step 1.5 XL Turbo, fast / Turbo, fast | the same songs with vocals through the small program acestep.cpp (Vulkan): a 60 s song in well under a minute on a graphics card of any make, also old AMD and Intel cards. Install it under Settings → AI Engines → *ACE-Step fast* (about 7 GB, no Python). XL is the best choice; LoRA made for XL fit the XL model, the others the Turbo one. If the card drops out mid-song the engine restarts and tries again |
| ACE Music v1 Flash | songs with vocals in many languages, up to 10 minutes, very fast on an NVIDIA graphics card (8 GB or more; not for AMD or Intel cards). It is made by the separate, free [ACE Music](https://acemusic.ai) app on your PC: install and start it first; the model list shows whether it is running. No LoRA, no source song, no Steps. Not tested by the owner (needs an NVIDIA card). Setup: [[ACE Music v1 Flash]] |
| ACE-Step 1.5 turbo (experimental) | songs with vocals from your lyrics; the small model also runs on the processor (slow, but works with 16 GB RAM) |
| MusicGen small / medium / large | instrumentals; longer tracks are built in 30-second steps with crossfaded seams. Small runs on old PCs and on AMD/Intel graphics cards |
| AudioLDM 2, MusicLDM | short instrumental clips (research models) |
| DiffRhythm 1.2 (experimental) | songs with vocals in one step, NVIDIA 8 GB+ only |

- **Loops and sounds from a prompt (idea by Bernd, #370):** switch to **⟳ Loops** and describe the loop, for example `drum loop, tight kick and hi-hats, 120 bpm, no vocals` or `warm bass line, 90 bpm, minor`; choose 1 to 16 bars. The loop repeats without a gap (copy it with Ctrl+D in the Studio). MusicGen small makes it, also on AMD/Intel cards (about 2.5 minutes for 15 seconds on an older AMD card). Single one-shot sounds (one kick, one snare) are planned for later.
- **Instrumental** (next to *Lyrics*): no singing. The prompt then also says "no vocals, no singing, no voice, no choir" and the negative prompt lists vocals, singing, choir, vocal chops and rap. That is a strong hint, not a guarantee: if a voice still sneaks in, split it off with the [[Stem Splitter]] (*Vocals + Instrumental*).
- **The "?":** next to every control there is a small **?**; a click opens a short explanation of the setting (what it does, what lower or higher values mean), a click elsewhere or Esc closes it.
- **Compute:** automatic, graphics card or processor (for models that can use the graphics card).
- **Precision** (ACE-Step): *automatic* uses bf16 on NVIDIA RTX 30 cards and newer and fp32 on older ones (GTX 900 / 1000 / 1600, RTX 20), which cannot compute bf16. *fp32* works on every card but needs more memory. If an older card still fails with a bf16 error, the app loads the model again in fp32 by itself.
- **Title** and **Style:** the genre buttons below the field start with house, tech house, trance, ambient and downbeat (⇄ shows others); describe genre, mood, instruments, tempo. ✨ lets the AI improve the style text.
- **Tags:** for searching in the [[Library]] later (separate with commas).

</details>

<details>
<summary><b>Lyrics</b> &nbsp;<sub>Instrumental, or A cappella (voice only):</sub></summary>

- **Instrumental**, or **A cappella (voice only)**: only the singing, no instruments (the app removes leftover sounds with Demucs). Needs a model that can sing.
- **Language**, **Voice** (any / male / female).
- **Singer (Vocal Editor)**: a list of its own with the built-in voices of the Vocal Editor (women and men). Choose one and the song is sung in that voice: the music model makes the song with a singer of the same sex, then the vocals are separated from the music and turned into the chosen voice (voice exchange with Seed-VC: words, melody and timing stay as sung), and mixed back at the same level. Takes a few minutes more per song (on the processor about 15 minutes per minute of song, much faster with an NVIDIA card). Needs **Settings → AI Engines → Voice exchange** (installs the singer too, about 2.4 GB more). If the song has no vocals or the exchange fails, the song keeps the music model's voice and a note says why.
- **Vocal versions** (below *Singer*): tick up to 6 more voices and every song also comes out as one take per voice (same music, sung by that voice, named "Title - Voice"). That way the vocals do not all sound like the same AI singer. Every version takes a few minutes more; it needs the Voice exchange (Settings → AI Engines) and works with the ACE-Step 1.5 models. Voices of the same sex as the model singer sound best.
- **🎤 Hear all voices** (under every finished take): the quick way to find a voice. The song's vocals are separated once, then an excerpt of about 12 seconds (sung with fewer calculation steps, so it sounds a little rougher than the whole song, but it is about 3 times faster) (the part with the most singing) is sung with every voice of the Vocal Editor, one after the other; the clips appear as they are ready. **Sing the whole song** on a clip makes the full song with that voice and saves it in the [[Library]] as "Title - Voice". Under the button, **Choose the voices** lets you tick only the voices you want (All, None, Women, Men, or one by one); the choice is remembered, so you do not wait for all of them. While the clips are made, a clock shows how long the current one has been running and, from the second clip on, how much time is left. Needs the Voice exchange (Settings → AI Engines).
- **Lyrics:** the buttons **[Intro] [Verse] [Pre-Chorus] [Chorus] [Bridge] [Instrumental Break] [Outro]** insert a section at the cursor; **Auto structure** turns stanzas (separated by an empty line) into verses and choruses; lyrics without sections are structured automatically. Lyrics from Suno also work: free descriptions in brackets (`[Powerful Underground Drop]`, `[Whispered vocals]`, `[Outro - Intimate]`) are turned into plain section tags (`[Drop]`, `[Outro]`) and the description is added to the style prompt, so the model does not sing it. ✨ lets the AI write lyrics.
- **🎤 Preview voices (3 × 10 s):** three short takes of the voice alone (a cappella, no music), each singing your first two lines with another voice (ACE-Step). The model is loaded once for all three. **Use this voice** fixes it (its seed) for the whole song; similar, but not always identical, because the song is longer.

</details>

<details>
<summary><b>Song parameters</b> &nbsp;<sub>Length (seconds), BPM, key, time signature.</sub></summary>

| Control | What it does |
|---|---|
| **Model** | The AI that makes the music. *ACE-Step 1.5 Turbo* is the fast one that also sings; *ACE-Step v1* is the older, larger one; *MusicGen* makes instrumentals only; *DiffRhythm* makes whole songs on NVIDIA cards. The list says which ones run well on this PC. The **★** next to the list makes the chosen model your favourite: Create starts with it every time (click the star again to remove it). |
| **Compute** | Where the AI runs: **Automatic** (what suits this PC), **graphics card** (faster, where the model can) or **Processor only** (always works, slowest). |
| **Precision** | How exactly the numbers are calculated. bf16 needs less memory but only RTX 30 cards and newer handle it; older cards use fp32. Auto picks for you. |
| **Length** | Seconds. Empty: the model decides (about 60 s). Minimum 5 s. |
| **Tempo · Key** | BPM (30–300) and musical key (major keys, and minor keys such as "A minor"). Empty: the model decides. A request to the model, usually followed but not guaranteed. |
| **Time** | Time signature, for example 4/4 or 3/4 (waltz). Empty: the model decides. |
| **Language** | The language the lyrics are sung in. |
| **Voice** | Any, male or female singer. |
| **Loop length** | With **Create loop** on (see *Loop*): exactly 1, 2, 4, 8 or 16 bars. |

**Complete the metadata** fills empty fields with AI; the **↺** button next to *Parameters* resets everything to the engine defaults.

</details>

<details>
<summary><b>Loop</b> &nbsp;<sub>Switch on Create loop, choose 1, 2, 4, 8 or 16 bars and the BPM (empty = 120).</sub></summary>

Switch on **Create loop**, choose **1, 2, 4, 8 or 16 bars** and the BPM (empty = 120). The result is exactly that long, starts on beat 1 and repeats without a gap or click. It is named like *"Deep house – Loop 124 BPM 4 bars"*. In the [[Studio]], **Ctrl+D** puts copies right behind it, exactly on the bars.

</details>

<details>
<summary><b>Source and reference</b> &nbsp;<sub>A source track for a cover or remix, and a reference for the sound.</sub></summary>

| Control | What it does |
|---|---|
| **Source track** | The track the new song is based on, for a cover or remix. Click the field to choose a file, or drag an audio file from the Explorer, or a finished take from the takes list, onto it. |
| **Task** | **Cover / remix**, **Repaint** or **Extend** (repaint and extend need a newer engine build). |
| **Source strength** | How closely the result follows the source (0–1). High stays close, low gives the model more freedom. |
| **Timbre reference** | A track whose sound (colour of voice and instruments) the new song follows, without copying its melody. |

The remix page works the same way: see *Remix* below.

</details>

<details>
<summary><b>LoRA</b> &nbsp;<sub>Style or sound add-ons for ACE-Step:</sub></summary>

Style or sound add-ons for ACE-Step:
- The **+ Add LoRA** list shows the LoRAs that fit the chosen model; LoRAs made for another model (v1 or XL) are greyed out with the reason. The backend decides, with the same check it uses to load them (PEFT folders, LoKr files, packs).
- **Import LoRA file… / folder…** (`.safetensors`, `.pt`, `.bin`), **+ Add LoRA**, strength slider. One LoRA is used per run (the strongest).
- **Find LoRA on Hugging Face…:** search, see license, likes and downloads, check if it fits the engine, **Download** with progress. An ACE-Step 1.5 LoRA is saved as a folder with its `adapter_config.json`; one downloaded before 0.30.6 as a single file gets its config fetched (or written from the weights) the first time it is used.
- **Which LoRA fits which model:** ACE-Step v1 uses LoRAs made for v1. **ACE-Step 1.5 turbo** uses LoRAs made for ACE-Step 1.5 (a folder with `adapter_config.json`); LoRAs for the larger **XL** model ("xl" in the name) do not fit turbo and are left out with a note.
- **Train your own LoRA…:** choose a folder of songs you own, describe each one, choose length and rank; trains on an NVIDIA card or builds a ZIP bundle for another PC.

</details>

<details>
<summary><b>Quality and Advanced</b> &nbsp;<sub>Steps (locked at 8 with the Turbo model, which always renders with 8 steps), songs × versions, queue, seed;</sub></summary>

**Steps** — the calculation steps of the render. More is slower and usually cleaner. The Turbo model always uses 8, so the slider is locked there.

**Takes** — *Songs × Versions × Queue*: songs are separate plans, versions are further renders of the same plan with the next seeds, the queue repeats the whole batch.

**One version per LoRA** — below Takes: with this box ticked, *Choose LoRAs* opens a list with a tick for every installed LoRA (those that do not fit the model are grey) and *Without LoRA*. Every ticked entry makes its own version of each song, one after the other, all with the same seed, so the only difference you hear is the LoRA. The takes are named *Title · LoRA name*, and every ticked LoRA has its own **strength slider** right in the list (0 to 2, 0.75 by default): the higher, the more of its style and the bigger the difference between the versions. The *Versions* number is not used while the box is ticked.

**Seed** — Random: every take differs. Fixed: the same seed with the same settings gives a very similar result, handy to compare changes.

**Advanced ▾ — planning model:**
- **Let the model think:** plans the song first (metadata, lyrics if there are none, structure); slower, often better arranged.
- **Rewrite the style:** the model may enrich your style text; off keeps your exact words.
- **Temperature** (0–2) low = safe, high = surprising. **CFG scale** (0–10) how strictly it follows your text. **Top-P** (0–1) and **Top-K** (0–200) limit it to the most likely choices.
- **Melodic variation** (1.00–1.50): against melodies stuck in a loop; 1.00 is off, about 1.05–1.15 helps.
- **Negative prompt:** what the song should not be, e.g. “distorted, noisy, off-key”.
- **LM seed:** same number and text give the same plan. **Audio codes:** the structure as the planner wrote it; with codes it does not plan again.

**Rendering:** **Guidance** (1–30) how strictly the sound follows text and lyrics; higher is closer but harsher. **Shift** (0–10) spreads the steps between the big picture and fine detail. **Solver** (Euler, Heun, Ping-pong), **Schedule** (Linear-Quadratic, Linear), **DCW** (optional correction: mode, strength, high band), **Custom timesteps** (replaces steps and shift), **Retake** (0 keeps the take, 1 is the retake seed's take), **Latent shift / scale** (technical, for experiments). Leave these at the defaults if unsure.

**LoRA by layer:** strength per part of the model; the main strength is enough for most people.

**Output:** **Output format** FLAC, MP3 or WAV (WAV and FLAC keep full quality), **MP3 bitrate** (192 or 256 is good for listening), **Fade in / Fade out** in seconds (0 = none).

</details>

<details>
<summary><b>Create, cancel, results</b> &nbsp;<sub>Create starts;</sub></summary>

- **Create** starts; one job at a time, in the background. The progress shows the phase, percent, time left and what is used (graphics card or processor). It stays visible in the bottom bar when you switch menus. The bottom bar also shows your graphics card and processor by name in their brand colour (NVIDIA green, Intel blue, AMD red): dull when idle, bright when working.
- **✕ Cancel** stops within seconds; finished songs of the job are kept.
- **Results** (newest on top, the first take at the bottom): play, rename (name field above the player), **Into project** (onto new tracks in the [[Studio]]), **Mastering** (opens it in [[Mastering]]), **Stem Splitter** (opens it in the [[Stem Splitter]], ready to split). Every song is cut to start exactly on beat 1.

</details>

<details>
<summary><b>Hardware display</b> &nbsp;<sub>At the bottom of the left menu (above Settings) a small display always shows your graphics card and the live load of …</sub></summary>

At the bottom of the left menu (above *Settings*) a small display always shows your graphics card and the live load of GPU, VRAM, CPU and RAM. While a song is being made, the bars show how busy each part is. A GPU bar near 100 % means the card is at its limit and the song just needs time; if RAM is full the PC starts swapping and becomes slow. The larger cards are in *Settings → Hardware*.

</details>

<details>
<summary><b>How fast is it?</b> &nbsp;<sub>A measured example:</sub></summary>

A measured example: on an **NVIDIA RTX 5090**, ACE-Step made **4 songs of 2 minutes each in about 90 seconds** (about 22 seconds per song, more than 5 times faster than real time). Smaller cards, longer songs and larger models take longer; the display at the bottom of the left menu shows the load while a song is made.

</details>

<details>
<summary><b>Remix (tab ⇄ Remix)</b> &nbsp;<sub>Next to Loops:</sub></summary>

Next to *Loops*: a step-by-step page that makes another version of a song. **1** what you want (*a remix of one song*; *mashup of two songs* and *same notes, new instruments* follow), **2** choose the song (a file, or drag a song from the [[Library]] or the takes onto the button), **3** the style (chips or your own words) and *how close to the original* (a slider from free to close), **4** *Make remix*. The result appears in the takes list with the buttons for the [[Studio]], [[Mastering]] and the Library.
The remix uses the ACE-Step *cover* mode and works with **every ACE-Step model**: v1, 1.5 Turbo and the fast Turbo models. With another model (MusicGen…) the page says so and offers *Switch to* a model that can. The slider steers how free the new version is: *free* is a loose reinterpretation, *close* keeps the melody and structure (fast Turbo models use their "no FSQ" cover mode for this). *Instrumental remix* leaves the voice out; otherwise paste the lyrics and the voice is sung again from them. The remix is as long as the song it comes from.

**Requirements (not tested yet):** a remix keeps the whole source song in the graphics memory, so the length depends on your card: about 90 s of source song at 4-6 GB (slower), 120 s at 6-8 GB, 150 s at 8-12 GB, 240 s at 16 GB and up to 10 minutes at 24 GB. A longer source song is remixed in one piece on the processor and the main memory (much slower, up to hours, but one continuous track).

</details>
