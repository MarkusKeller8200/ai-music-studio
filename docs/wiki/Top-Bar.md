# Top Bar

> 📍 **In the app:** the bar across the top of the window, visible in every menu &nbsp;·&nbsp; [[Home]]

The top bar holds the file menu, the transport (stop, play, record), the position display, the tempo, the AUTO SYNC switch, the metronome, the time signature and the master level. Every control has a tooltip when you point at it.

### Options

<sub>Click a line to open the full description.</sub>

<details>
<summary><b>File ▾</b> &nbsp;<sub>new, open, save, export</sub></summary>

| Entry | What it does |
|---|---|
| **New project** | Asks for a name and starts an empty project (asks first if the open one has unsaved changes). |
| **Open…** | Opens a project file (`.ams`; a double-click on a project in the file manager opens it here too). If audio files of the project are missing (moved or deleted), the app tells you how many and that they stay silent; the rest of the project opens normally. |
| **Recent** | The last projects you had open. |
| **Save** / **Save as…** | Saves the project as an `.ams` file. Closing the app with unsaved changes asks: **Save**, **Don't save** or **Cancel**. |
| **Export audio (WAV / MP3)…** | Mixes the whole song as you hear it (mute, solo, volume and pan are applied) into one file. Choose **WAV** with **16 bit (CD)** or **24 bit (studio)**, or **MP3** with **128, 192 or 320 kbit/s**. Tick **Normalize to −1 dBFS** to raise or lower the whole mix to that peak. When it is done, the file name, length and peak level are shown. |
| **Send song to Mastering** | Renders the mix and opens it in [[Mastering]]. |
| **Library** | Opens the [[Library]] (your songs and loops). |

</details>

<details>
<summary><b>↶ / ↷ Undo and redo</b> &nbsp;<sub>every change to the project</sub></summary>

Undo and redo cover tracks, clips, notes, tempo and the other project changes. **Ctrl+Z** undoes, **Ctrl+Y** redoes (Cubase layout: **Ctrl+Shift+Z**).

</details>

<details>
<summary><b>■ Stop</b> &nbsp;<sub>stop, then back to the start</sub></summary>

Stops playback and goes **back to the start** (the default). In the other mode the first press **stays where it is** and a second press goes back to the start. **Right-click** the button to switch between the two modes; the choice is remembered. The tooltip always shows which mode is on.

</details>

<details>
<summary><b>▶ Play / ❚❚ Pause</b> &nbsp;<sub>from the playhead</sub></summary>

Plays from the playhead (**Space** does the same). While it plays the button becomes **Pause**: the playhead stays where it is, the next press continues.

</details>

<details>
<summary><b>● Record</b> &nbsp;<sub>audio or MIDI, Ctrl+R</sub></summary>

Records into the track that is armed: **MIDI** from a MIDI keyboard (or the on-screen keys) on a MIDI track or in the [[Piano Roll]], **audio** from the microphone or interface on an audio track. Press again to stop. Count-in, punch in / out and comping: see [[Studio]].

</details>

<details>
<summary><b>Position</b> &nbsp;<sub>bars . beats . sixteenths</sub></summary>

Shows where the playhead is as **bar . beat . sixteenth** (1.1.1 is the very start). Click the display to switch to **minutes:seconds** and back.

</details>

<details>
<summary><b>BPM</b> &nbsp;<sub>the tempo of the project</sub></summary>

Type a tempo from **20 to 300** (decimals work, comma or point) and press **Enter**; **Esc** puts back the old value. **Arrow up / down** change it by 1, **Shift + arrow** by 0.1; the **mouse wheel** over the field does the same. Synced audio clips and MIDI follow the new tempo (see **AUTO SYNC**).

</details>

<details>
<summary><b>AUTO SYNC</b> &nbsp;<sub>keep all audio in time with the BPM</sub></summary>

Switching it on brings **every audio clip** in time with the master BPM now, and every new clip automatically. With **several clips selected**, one click syncs them **together**, so all start on the same bar. Details and the manual way: [[Beat Matching and Sync]].

</details>

<details>
<summary><b>Metronome</b> &nbsp;<sub>click on every beat</sub></summary>

Clicks on every beat, higher on beat 1 of a bar.

</details>

<details>
<summary><b>Time signature</b> &nbsp;<sub>e.g. 4/4, 3/4, 6/8</sub></summary>

The meter of the project (also used by the grid and the metronome). Later changes inside the song: right-click the ruler in the [[Studio]].

</details>

<details>
<summary><b>Master level</b> &nbsp;<sub>volume of everything, with a meter</sub></summary>

The volume of the whole output with a level meter.

</details>

<details>
<summary><b>✦ AI assistant</b> &nbsp;<sub>open the chat panel</sub></summary>

Appears at the top right while the assistant panel on the right is closed; it opens the panel again ([[AI Chat]]).

</details>

<details>
<summary><b>Bottom bar and left menu</b> &nbsp;<sub>status line and menu collapse</sub></summary>

- **Bottom bar:** the app version, the project name, the graphics card and processor, the state of the AI backend (orange hint when it is offline: click to open Settings), the running job with its progress (click it to go back to that view) and **Feedback** (see [[Feedback and Troubleshooting]]).
- **Left menu:** the **«** / **»** button at its top collapses it to icons or expands it with names; the choice is remembered. At its bottom it shows the live load of GPU, VRAM, RAM and CPU.

</details>
