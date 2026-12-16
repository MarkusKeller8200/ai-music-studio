export interface MusicParams {
  engine: string
  compute: 'auto' | 'gpu' | 'cpu'
  precision?: 'auto' | 'bf16' | 'fp32'   // ACE-Step: number format (older graphics cards always fp32)
  title: string
  prompt: string
  lyrics: string
  instrumental: boolean
  acapella: boolean         // only the voice: the lyrics sung without any instruments
  loop: boolean             // a loop of exactly loopBars bars that repeats seamlessly in the Studio
  tags: string              // comma separated, saved with the song or loop in the library
  loopBars: number
  language: string
  voice: 'any' | 'male' | 'female'
  singerVoice?: string      // a voice of the Vocal Editor: the finished song is sung again with it ('' = the model's own)
  singerVoices?: string[]   // vocal versions: one more take per voice with the same music
  duration: string          // '' = auto
  bpm: string
  key: string
  timeSignature: string
  sourceTrack: string
  sourceTask: 'cover' | 'repaint' | 'extend'
  sourceStrength: number
  timbreReference: string
  selectedLoras: Record<string, number>
  loraSweepOn: boolean      // one version per ticked LoRA (each one its own render, same seed)
  loraSweep: string[]       // the ticked LoRAs ('' = one version without LoRA)
  loraLayers: Record<LayerKey, number>
  think: boolean
  steps: number
  fastPlan: boolean   // the planning step of the fast engine (on by default)
  fastSteps: number   // steps of the fast ACE-Step engine (its Turbo models are made for 8)
  songs: number
  variations: number
  queue: number
  randomizeSeed: boolean
  seed: string
  rewriteStyle: boolean
  temperature: number
  cfgScale: number
  topP: number
  topK: number
  melodicVariation: number
  negativePrompt: string
  lmSeed: string
  audioCodes: string
  guidance: number
  shift: number
  solver: string
  schedule: string
  dcwMode: string
  dcwStrength: number
  dcwHighBand: number
  customTimesteps: string
  retake: number
  latentShift: number
  latentScale: number
  mp3Bitrate: number
  format: 'flac' | 'mp3' | 'wav'
  fadeIn: number
  fadeOut: number
}

export type LayerKey = 'self_attention' | 'cross_attention' | 'mlp' | 'condition' | 'time' | 'input'

export const LAYERS: Array<{ key: LayerKey; label: string }> = [
  { key: 'self_attention', label: 'Self-attention' },
  { key: 'cross_attention', label: 'Cross-attention' },
  { key: 'mlp', label: 'MLP' },
  { key: 'condition', label: 'Condition' },
  { key: 'time', label: 'Time' },
  { key: 'input', label: 'Input' },
]

export const DEFAULT_PARAMS: MusicParams = {
  engine: 'ace-step',
  compute: 'auto',
  precision: 'auto',
  title: '',
  prompt: '',
  lyrics: '',
  instrumental: false,
  acapella: false,
  loop: false,
  tags: '',
  loopBars: 4,
  language: 'English',
  voice: 'any',
  singerVoice: '',
  singerVoices: [],
  duration: '',
  bpm: '',
  key: '',
  timeSignature: '',
  sourceTrack: '',
  sourceTask: 'cover',
  sourceStrength: 0.7,
  timbreReference: '',
  selectedLoras: {},
  loraSweepOn: false,
  loraSweep: [],
  loraLayers: { self_attention: 1, cross_attention: 1, mlp: 1, condition: 1, time: 1, input: 1 },
  think: false,
  steps: 40,
  fastSteps: 8,
  fastPlan: true,
  songs: 1,
  variations: 1,
  queue: 1,
  randomizeSeed: true,
  seed: '',
  rewriteStyle: false,
  temperature: 0.85,
  cfgScale: 2.0,
  topP: 0.9,
  topK: 0,
  melodicVariation: 1.0,
  negativePrompt: '',
  lmSeed: '',
  audioCodes: '',
  guidance: 15,
  shift: 3.0,
  solver: 'euler',
  schedule: 'linear-quadratic',
  dcwMode: 'off',
  dcwStrength: 0.1,
  dcwHighBand: 0,
  customTimesteps: '',
  retake: 0,
  latentShift: 0,
  latentScale: 1,
  mp3Bitrate: 320,
  format: 'flac',
  fadeIn: 0,
  fadeOut: 0,
}

// always shown under the style field
export const FIXED_GENRES = ['techno', 'rock', 'pop', 'edm', 'soul', 'jazz', 'metal', 'country', 'latin']

// genres shown first in every mode (owner, 1.0.122)
export const FIRST_GENRES = ['house', 'tech house', 'trance', 'ambient', 'downbeat']

export const GENRES = [
  'grunge', 'trance', 'afro-cuban jazz', 'cape verdean', 'garage', 'acoustic rock', 'deep house',
  'lofi hip hop', 'synthwave', 'orchestral cinematic', 'drum and bass', 'bossa nova',
  'indie folk', 'reggae', 'ambient', 'funk', 'k-pop', 'afro house', 'dream pop',
]

export const LANGUAGES = [
  'English', 'German', 'French', 'Spanish', 'Italian', 'Portuguese', 'Chinese', 'Japanese',
  'Korean', 'Russian', 'Dutch', 'Turkish', 'Arabic', 'Hindi',
]

const KEY_ROOTS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
// a bare note is a major key (as before); "A minor" etc. is sent to the model as written
export const KEYS = [...KEY_ROOTS, ...KEY_ROOTS.map((k) => `${k} minor`)]
  .flatMap((k) => [`${k} major`, `${k} minor`])

export const TIME_SIGNATURES = ['4/4', '3/4', '6/8', '2/4', '5/4', '7/8', '12/8']

const num = (s: string): number | null => {
  const n = Number(s)
  return s.trim() !== '' && Number.isFinite(n) ? n : null
}

// whole numbers only (the backend rejects 128.5 for an integer field), optionally clamped
const int = (s: string, min?: number, max?: number): number | null => {
  const n = num(s)
  if (n === null) return null
  const r = Math.round(n)
  return Math.min(max ?? r, Math.max(min ?? r, r))
}

// All settings of Create music, saved with every song in the Library ("Open in Create" restores them). The bulky audio codes stay out.
export function settingsOf(p: MusicParams): Record<string, unknown> {
  const { audioCodes: _codes, ...rest } = p
  return rest
}

// The Create music settings of a Library song, for "Open in Create": only known settings are taken over (a setting of
// a newer version or a damaged entry is ignored), the song's own seed is set, and it makes one take again.
export function paramsFromSettings(settings: Record<string, unknown>, song: { prompt?: string; lyrics?: string; seed?: number | null }): MusicParams {
  const out: Record<string, unknown> = { ...DEFAULT_PARAMS }
  for (const k of Object.keys(DEFAULT_PARAMS)) {
    const v = settings[k]
    if (v !== undefined && v !== null && typeof v === typeof (DEFAULT_PARAMS as unknown as Record<string, unknown>)[k]) out[k] = v
  }
  const p = out as unknown as MusicParams
  p.selectedLoras = typeof settings.selectedLoras === 'object' && settings.selectedLoras ? settings.selectedLoras as Record<string, number> : {}
  p.loraLayers = { ...DEFAULT_PARAMS.loraLayers, ...(typeof settings.loraLayers === 'object' && settings.loraLayers ? settings.loraLayers as Record<LayerKey, number> : {}) }
  if (song.prompt) p.prompt = song.prompt
  if (song.lyrics !== undefined) p.lyrics = song.lyrics
  p.songs = 1; p.variations = 1; p.queue = 1
  if (song.seed !== null && song.seed !== undefined) { p.randomizeSeed = false; p.seed = String(song.seed) }
  return p
}

// Request body for POST /music/generate (snake_case, matches the Python model)
export function toRequest(p: MusicParams): Record<string, unknown> {
  return {
    ui_settings: settingsOf(p),
    engine: p.engine,
    compute: p.compute,
    precision: p.precision ?? 'auto',
    title: p.title,
    prompt: p.prompt,
    lyrics: p.lyrics,
    instrumental: p.instrumental && !p.acapella,
    acapella: p.acapella && !p.instrumental,
    loop: p.loop,
    tags: p.tags.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean).slice(0, 20),
    loop_bars: p.loopBars,
    language: p.language,
    voice: p.voice,
    singer_voice: p.singerVoice ?? '',
    singer_voices: (p.singerVoices ?? []).slice(0, 6),
    duration: int(p.duration, 5, 600),
    bpm: int(p.bpm, 30, 300),
    key: p.key || null,
    time_signature: p.timeSignature || null,
    source_track: p.sourceTrack || null,
    source_task: p.sourceTask,
    source_strength: p.sourceStrength,
    timbre_reference: p.timbreReference || null,
    loras: Object.entries(p.selectedLoras).map(([id, strength]) => ({ id, strength })),
    lora_layers: p.loraLayers,
    think: (p.engine === 'ace-step-cpp' || p.engine === 'ace-step-cpp-xl') ? p.fastPlan : p.think,
    steps: (p.engine === 'ace-step-cpp' || p.engine === 'ace-step-cpp-xl') ? p.fastSteps : p.steps,
    songs: p.songs,
    variations: p.variations,
    queue: p.queue,
    randomize_seed: p.randomizeSeed,
    seed: p.randomizeSeed ? null : int(p.seed),
    rewrite_style: p.rewriteStyle,
    temperature: p.temperature,
    cfg_scale: p.cfgScale,
    top_p: p.topP,
    top_k: p.topK,
    melodic_variation: p.melodicVariation,
    negative_prompt: p.negativePrompt,
    lm_seed: int(p.lmSeed),
    audio_codes: p.audioCodes,
    guidance: p.guidance,
    shift: p.shift,
    solver: p.solver,
    schedule: p.schedule,
    dcw: { mode: p.dcwMode, strength: p.dcwStrength, high_band: p.dcwHighBand },
    custom_timesteps: p.customTimesteps,
    retake: p.retake,
    latent_shift: p.latentShift,
    latent_scale: p.latentScale,
    output_format: p.format,
    mp3_bitrate: p.mp3Bitrate,
    fade_in: p.fadeIn,
    fade_out: p.fadeOut,
  }
}
