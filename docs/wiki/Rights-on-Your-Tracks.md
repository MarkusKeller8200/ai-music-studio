# Rights on Your Tracks

**Can I use the songs, loops and samples I make with AI Music Studio on YouTube, Spotify or in a commercial project?**
Short answer: **it depends on the model that made the sound, and on what you put into it.** The program itself puts no limit on your music. The models have their own licences, and some of them forbid commercial use.

> **Not legal advice.** This page is a careful summary of the licences as we found them on 15.12.2026 (model cards and licence files, linked below) and of the general legal situation. Licences and laws change: always check the current licence of the model you use. **AI Music Studio and its author give no warranty and are not liable for what you do with your tracks. You, the creator, are responsible for holding the rights you need** (licence of the model, rights in lyrics, samples, voices and source songs, and the rules of the platform you publish on).

## 1. The program itself

AI Music Studio is free software under the **GNU GPL v3**. That licence covers the program's code, **not the music you make with it**: it adds no claim on your songs, loops, stems or mixes.

## 2. Models that make music: can I sell the result?

| Model (where in the app) | Licence | Commercial use of the result |
|---|---|---|
| **ACE-Step v1 (3.5B)** | Apache 2.0 | ✅ Allowed. The model card asks you not to generate copyrighted content without permission and not to present AI music as human-made. |
| **ACE-Step 1.5** (turbo, XL turbo, also the fast "acestep.cpp" versions) | MIT | ✅ Allowed. The authors say it was trained on licensed, royalty-free and synthetic data and call it commercial-ready (their statement; we cannot check the training data). |
| **ACE Music v1 Flash** (through the ACE Music app, NVIDIA only) | ACE Music v1 Flash Community License | ✅ Allowed under conditions: any product built on it must show the credit "ACE Music" with a link to acemusic.ai (AI Music Studio does). The maker claims no rights in the outputs and states that **you** are responsible for them. Companies above USD 500,000 yearly revenue must report to the licensor; offering music generation as a service needs a separate licence. Details in the [licence](https://huggingface.co/ACE-Music/ACE-Music-V1-Flash/blob/main/LICENSE). |
| **DiffRhythm 1.2** (experimental) | Apache 2.0 | ✅ Allowed by the licence. The model card does not describe its training data, so the usual caution applies. |
| **MusicGen small / medium / large** (also used by **Loops**) | CC BY-NC 4.0 (weights) | ❌ **Non-commercial only.** Do not sell or monetise what they make. |
| **AudioLDM 2, MusicLDM** | CC BY-NC-SA 4.0 | ❌ **Non-commercial only.** |

**Loops mode uses MusicGen small, so loops from the Loops mode are for non-commercial use.** For commercial loops use one of the ✅ models, or play your own loop in the Studio.

Planned engines (Stable Audio Open, YuE) are not in the program yet.

## 3. Voices, singers and other tools

| Tool | Licence | What matters |
|---|---|---|
| **Singer (SoulX-Singer)** | Apache 2.0 | ✅ Allowed. The lyrics and melody you give it must be yours or free to use. |
| **Voice exchange (Seed-VC)** | GPL-3.0 | Only convert a voice **you have the right to use**: your own, or one whose owner agreed. Imitating a real person's voice without consent can violate their personality rights. |
| **Vocal Editor voices (DiffSinger)** | each voice has its own terms | Read the terms shown under *Terms and notes of the voice* (some demand a credit, some forbid commercial use). Their vocoders (OpenVPI) are CC BY-NC-SA 4.0: **non-commercial**. |
| **AI Instruments (MIDI-DDSP)** | Apache 2.0 | ✅ Allowed. |
| **Stem Splitter (Demucs, audio-separator)** | MIT (the programs) | ✅ The tools are free to use, **but splitting a song gives you no rights in that song**: stems of someone else's music stay theirs. |
| **Audio → MIDI (basic-pitch)** | Apache 2.0 | ✅ Allowed. Transcribing someone else's song does not give you its rights. |
| **Audio → MIDI (MuScriptor)** | CC BY-NC 4.0 | ❌ Non-commercial. |

## 4. What the law says about AI music (general, not advice)

- **Who owns it?** Many countries protect only works with a human creator. In the USA the Copyright Office has said that purely machine-generated output is not protected, while a human's own selection, arrangement, lyrics, melody or editing can be. In Germany and the EU a work needs a person's own intellectual creation. In practice: **the more you add yourself (own lyrics, own melody, own arrangement and mixing in the Studio), the stronger your claim.** A track that comes straight out of a prompt may be copied by anyone, and you may not be able to stop them.
- **Your lyrics and prompts.** Do not feed in lyrics or melodies from other people's songs, and keep real artist or label names out of prompts you publish.
- **Very short samples.** There is **no safe "x seconds" rule** that makes a sample free. Some courts treat tiny, unrecognisable snippets as harmless (in the USA this "de minimis" idea is accepted by some courts and rejected by others). In the EU the Court of Justice ruled in 2019 that taking even a short sound from a recording needs consent, unless it is changed so that it is no longer recognisable. What you take from **a real recording** (a drum hit, a vocal snippet) is judged case by case. Sounds you generate with a ✅ model are not a sample of someone else's recording.
- **Similarity.** AI models can, rarely, produce something close to existing music. If a track sounds like a known song, do not publish it.

## 5. Publishing platforms

YouTube, Spotify, TikTok and distributors each have rules for AI music: many ask you to **mark it as AI-generated**, and some reject or demote mass-produced, repetitive uploads. Automatic copyright systems (Content ID) can wrongly flag AI tracks; keep your project files and the licence page of the model as proof. Check the current rules of the platform before you upload.

## Need commercial rights for a non-commercial model?

There is no ready-made "licence per track" for these models. We found no commercial licence programme for MusicGen (Meta), AudioLDM 2 or MusicLDM; their licences (CC BY-NC) only say that the owners can grant other permission if you ask them. The easy way is to use a model marked ✅ above. For ACE Music v1 Flash, only a music-generation *service* needs a separate written licence (contact in its [licence](https://huggingface.co/ACE-Music/ACE-Music-V1-Flash/blob/main/LICENSE)); normal use of the songs needs none.

## Who is responsible?

Like with a photo: whoever publishes a track is responsible for having the rights to it. The model makers and AI Music Studio provide tools; they are not liable for tracks made or published without the needed rights.

## 6. A short checklist

1. Use a ✅ model (ACE-Step, ACE Music v1 Flash, DiffRhythm) if you want to earn money.
2. Write your own lyrics, or use lyrics you have the right to use.
3. Only change voices you have permission to use.
4. Add your own work: arrange, record, mix and master in the Studio.
5. Mark the track as AI-assisted where the platform asks for it.
6. Keep your project file and a note of the model and version you used.

## Sources

[ACE-Step v1](https://huggingface.co/ACE-Music/ACE-Step-v1-3.5B) · [ACE-Step 1.5](https://huggingface.co/ACE-Music/Ace-Step1.5) · [ACE Music v1 Flash](https://huggingface.co/ACE-Music/ACE-Music-V1-Flash) · [DiffRhythm 1.2](https://huggingface.co/ASLP-lab/DiffRhythm-1_2-full) · [MusicGen small](https://huggingface.co/facebook/musicgen-small) · [AudioLDM 2 music](https://huggingface.co/cvssp/audioldm2-music) · [MusicLDM](https://huggingface.co/ucsd-reach/musicldm) · [SoulX-Singer](https://huggingface.co/Soul-AILab/SoulX-Singer) · [Seed-VC](https://huggingface.co/Plachta/Seed-VC) · [basic-pitch](https://github.com/spotify/basic-pitch) · [MIDI-DDSP](https://github.com/magenta/midi-ddsp) · [Demucs](https://github.com/facebookresearch/demucs) · [audio-separator](https://github.com/nomadkaraoke/python-audio-separator)

See also: [[Create Music]] · [[Settings]] · [[Stem Splitter]] · [[Vocal Editor]]
