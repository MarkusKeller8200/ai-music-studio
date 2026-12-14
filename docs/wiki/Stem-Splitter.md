# Stem Splitter ✂

> 📍 **In the app:** left menu → ✂ Stem Splitter &nbsp;·&nbsp; [[Home]] &nbsp;·&nbsp; **click an option below** for the detailed description

*(In the app the sidebar entry is called **Stems**.)*

![Stem Splitter with a lane per stem](https://raw.githubusercontent.com/pierrecinema/ai-music-studio/main/docs/screenshots/stem-splitter-v1.png)


Split a song into its parts (stems): vocals, drums, bass, piano, guitar, other.

Drop a file on the page or choose one, or send a song here with the **Stem Splitter** button in [[Create Music]] (results) or the [[Library]].

### Options

<sub>Click a line to open the detailed description.</sub>

<details>
<summary><b>Modes</b> &nbsp;<sub>Mode | Stems | Runs on | Needs |</sub></summary>

| Mode | Stems | Runs on | Needs |
|---|---|---|---|
| **Vocals + Instrumental (fastest)** | vocals, instrumental | graphics card (AMD, Intel, NVIDIA), else processor | *Fast vocal separation* |
| **4 Stems on the graphics card** | vocals, drums, bass, other | graphics card, else processor | *Fast vocal separation* |
| **Fast** | 4 stems | processor / NVIDIA | *Stem separation (Demucs)* |
| **Balanced** | 4 stems, cleaner (4 models in a row) | processor / NVIDIA | Demucs |
| **Quality** | 4 stems | processor / NVIDIA | Demucs |
| **6 Stems** | adds piano and guitar | processor / NVIDIA | Demucs |

**Tip for the cleanest vocals:** *Vocals + Instrumental (fastest)* is quick but can leave a little of the beat in the vocal. For a clean vocal take **4 Stems on the graphics card** (tested: no beat left in the vocal) or **Quality**, and use the *Vocals* lane.

**Lead + Backing:** next to the stem buttons, this option splits the *vocals* further into **Lead** (the main voice) and **Backing** (the backing voices). It needs *Fast vocal separation* (a small extra model of about 50 MB is downloaded the first time) and adds some time after the normal split; the two lanes replace the Vocals lane.

Install the packages in [[Settings]] → AI Engines. A progress bar shows the percent and the device ("Done (DirectML)" = graphics card). **✕ Cancel** stops; one split runs at a time.

</details>

<details>
<summary><b>The page</b> &nbsp;<sub>The song is drawn as a waveform at the top (drag another song onto the page or press Change song to replace it).</sub></summary>

The song is drawn as a waveform at the top. To replace it, drag another song onto the page or press **Change song**. Under the waveform you choose the **model** and the **stems to extract**; the top bar shows the recommended setting and the **✂ Split** button. During the split it becomes **✕ Cancel**, with progress and the time left. Afterwards every stem gets its own lane (see *Stem lanes*). The modes and what they need are in the *Modes* table above.

</details>

<details>
<summary><b>Stem lanes</b> &nbsp;<sub>After splitting, every stem has its own coloured lane under the song:</sub></summary>

After splitting, every stem has its own coloured lane under the song: name, **M** (mute), **S** (solo), its waveform, volume, **▶** (hear only this stem; press again to stop) and **⋯** (→ MIDI, → Studio, Mastering, save as file). **▶ Play all** plays them together; a white line runs through all lanes, click or drag in any waveform to jump.
- **Space** starts and stops playback of all lanes together (not while you type in a field).
- **Export remix…:** mixes the stems you hear at these levels, e.g. mute Vocals for a karaoke version ("… – no vocals").
- **→ MIDI** (in the **⋯** menu): turns a stem (bass, vocals, piano…) into notes on a new MIDI track, opened in the [[Piano Roll]].
- **All stems → MIDI:** all stems at once on the [[Audio to MIDI]] page, with the drums, tempo, key and chords.

</details>

<details>
<summary><b>Saving</b> &nbsp;<sub>Mastering (in the ⋯ menu) opens it in Mastering (e.g.</sub></summary>

- **Mastering** (in the **⋯** menu) opens it in [[Mastering]] (e.g. the instrumental).
- **Save to library** with a name and tags: the stems go to the [[Library]] → *Stems*. **Open Library → Stems** jumps there.
- **Export Stems…:** every stem as its own file (WAV, AIFF, FLAC, MP3) for any DAW.

In the [[Studio]], right-click a song clip → **Split into stems (Demucs)** splits it right there; the stems arrive as new tracks, and since 1.0.10 they are also saved in **Library → Stems** (one set per song, like *Save to library* on this page).

</details>

<details>
<summary><b>Into the Studio</b> &nbsp;<sub>All stems into the Studio puts every stem on its own audio track in the Studio, in one group named after the song, fr…</sub></summary>

**All stems into the Studio** puts every stem on its own audio track in the [[Studio]], in one group named after the song, from bar 1, with the levels and mutes of the stem mixer. **→ Studio** in a lane's **⋯** menu puts only that stem on a new track. Stems can be sent to [[Mastering]] from the same menu,.

</details>
