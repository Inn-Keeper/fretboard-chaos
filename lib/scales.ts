export type ScaleFamily = 'major' | 'minor' | 'pentatonic' | 'custom'

export type ScaleDegree =
  | 'R'
  | '♭2'
  | '♯2'
  | '2'
  | '♭3'
  | '3'
  | '♭4'
  | '4'
  | '♯4'
  | '♯4/♭5'
  | '♭5'
  | '5'
  | '♯5'
  | '♭6'
  | '♯5/♭6'
  | '6'
  | '♭♭7'
  | '♭7'
  | '7'

export type ScaleTone = {
  semitones: number
  degree: ScaleDegree
}

export type ScaleTemplate = {
  id: string
  family: ScaleFamily
  label: string
  group?: string
  tones: readonly ScaleTone[]
  notesPerString: 2 | 3
}

const tones = (...entries: [number, ScaleDegree][]): ScaleTone[] =>
  entries.map(([semitones, degree]) => ({ semitones, degree }))

export const SCALE_TEMPLATES: readonly ScaleTemplate[] = [
  {
    id: 'major',
    family: 'major',
    label: 'Ionian',
    group: 'Diatonic modes',
    tones: tones([0, 'R'], [2, '2'], [4, '3'], [5, '4'], [7, '5'], [9, '6'], [11, '7']),
    notesPerString: 3,
  },
  {
    id: 'lydian',
    family: 'major',
    label: 'Lydian',
    group: 'Diatonic modes',
    tones: tones([0, 'R'], [2, '2'], [4, '3'], [6, '♯4'], [7, '5'], [9, '6'], [11, '7']),
    notesPerString: 3,
  },
  {
    id: 'mixolydian',
    family: 'major',
    label: 'Mixolydian',
    group: 'Diatonic modes',
    tones: tones([0, 'R'], [2, '2'], [4, '3'], [5, '4'], [7, '5'], [9, '6'], [10, '♭7']),
    notesPerString: 3,
  },
  {
    id: 'harmonic-major',
    family: 'major',
    label: 'Harmonic Major',
    group: 'Major scales',
    tones: tones([0, 'R'], [2, '2'], [4, '3'], [5, '4'], [7, '5'], [8, '♭6'], [11, '7']),
    notesPerString: 3,
  },
  {
    id: 'natural-minor',
    family: 'minor',
    label: 'Aeolian',
    group: 'Diatonic modes',
    tones: tones([0, 'R'], [2, '2'], [3, '♭3'], [5, '4'], [7, '5'], [8, '♭6'], [10, '♭7']),
    notesPerString: 3,
  },
  {
    id: 'dorian',
    family: 'minor',
    label: 'Dorian',
    group: 'Diatonic modes',
    tones: tones([0, 'R'], [2, '2'], [3, '♭3'], [5, '4'], [7, '5'], [9, '6'], [10, '♭7']),
    notesPerString: 3,
  },
  {
    id: 'phrygian',
    family: 'minor',
    label: 'Phrygian',
    group: 'Diatonic modes',
    tones: tones([0, 'R'], [1, '♭2'], [3, '♭3'], [5, '4'], [7, '5'], [8, '♭6'], [10, '♭7']),
    notesPerString: 3,
  },
  {
    id: 'locrian',
    family: 'minor',
    label: 'Locrian',
    group: 'Diatonic modes',
    tones: tones([0, 'R'], [1, '♭2'], [3, '♭3'], [5, '4'], [6, '♭5'], [8, '♭6'], [10, '♭7']),
    notesPerString: 3,
  },
  {
    id: 'harmonic-minor',
    family: 'minor',
    label: 'Harmonic minor',
    group: 'Harmonic minor modes',
    tones: tones([0, 'R'], [2, '2'], [3, '♭3'], [5, '4'], [7, '5'], [8, '♭6'], [11, '7']),
    notesPerString: 3,
  },
  {
    id: 'locrian-natural-6',
    family: 'minor',
    label: 'Locrian ♮6',
    group: 'Harmonic minor modes',
    tones: tones([0, 'R'], [1, '♭2'], [3, '♭3'], [5, '4'], [6, '♭5'], [9, '6'], [10, '♭7']),
    notesPerString: 3,
  },
  {
    id: 'ionian-sharp-5',
    family: 'minor',
    label: 'Ionian ♯5',
    group: 'Harmonic minor modes',
    tones: tones([0, 'R'], [2, '2'], [4, '3'], [5, '4'], [8, '♯5'], [9, '6'], [11, '7']),
    notesPerString: 3,
  },
  {
    id: 'dorian-sharp-4',
    family: 'minor',
    label: 'Dorian ♯4',
    group: 'Harmonic minor modes',
    tones: tones([0, 'R'], [2, '2'], [3, '♭3'], [6, '♯4'], [7, '5'], [9, '6'], [10, '♭7']),
    notesPerString: 3,
  },
  {
    id: 'phrygian-dominant',
    family: 'minor',
    label: 'Phrygian dominant',
    group: 'Harmonic minor modes',
    tones: tones([0, 'R'], [1, '♭2'], [4, '3'], [5, '4'], [7, '5'], [8, '♭6'], [10, '♭7']),
    notesPerString: 3,
  },
  {
    id: 'lydian-sharp-2',
    family: 'minor',
    label: 'Lydian ♯2',
    group: 'Harmonic minor modes',
    tones: tones([0, 'R'], [3, '♯2'], [4, '3'], [6, '♯4'], [7, '5'], [9, '6'], [11, '7']),
    notesPerString: 3,
  },
  {
    id: 'ultra-locrian',
    family: 'minor',
    label: 'Ultra Locrian',
    group: 'Harmonic minor modes',
    tones: tones([0, 'R'], [1, '♭2'], [3, '♭3'], [4, '♭4'], [6, '♭5'], [8, '♭6'], [9, '♭♭7']),
    notesPerString: 3,
  },
  {
    id: 'melodic-minor',
    family: 'minor',
    label: 'Melodic minor',
    group: 'Melodic minor modes',
    tones: tones([0, 'R'], [2, '2'], [3, '♭3'], [5, '4'], [7, '5'], [9, '6'], [11, '7']),
    notesPerString: 3,
  },
  {
    id: 'dorian-flat-2',
    family: 'minor',
    label: 'Dorian ♭2',
    group: 'Melodic minor modes',
    tones: tones([0, 'R'], [1, '♭2'], [3, '♭3'], [5, '4'], [7, '5'], [9, '6'], [10, '♭7']),
    notesPerString: 3,
  },
  {
    id: 'lydian-augmented',
    family: 'minor',
    label: 'Lydian augmented',
    group: 'Melodic minor modes',
    tones: tones([0, 'R'], [2, '2'], [4, '3'], [6, '♯4'], [8, '♯5'], [9, '6'], [11, '7']),
    notesPerString: 3,
  },
  {
    id: 'lydian-dominant',
    family: 'minor',
    label: 'Lydian dominant',
    group: 'Melodic minor modes',
    tones: tones([0, 'R'], [2, '2'], [4, '3'], [6, '♯4'], [7, '5'], [9, '6'], [10, '♭7']),
    notesPerString: 3,
  },
  {
    id: 'mixolydian-flat-6',
    family: 'minor',
    label: 'Mixolydian ♭6',
    group: 'Melodic minor modes',
    tones: tones([0, 'R'], [2, '2'], [4, '3'], [5, '4'], [7, '5'], [8, '♭6'], [10, '♭7']),
    notesPerString: 3,
  },
  {
    id: 'locrian-natural-2',
    family: 'minor',
    label: 'Locrian ♮2',
    group: 'Melodic minor modes',
    tones: tones([0, 'R'], [2, '2'], [3, '♭3'], [5, '4'], [6, '♭5'], [8, '♭6'], [10, '♭7']),
    notesPerString: 3,
  },
  {
    id: 'altered',
    family: 'minor',
    label: 'Altered',
    group: 'Melodic minor modes',
    tones: tones([0, 'R'], [1, '♭2'], [3, '♯2'], [4, '3'], [6, '♭5'], [8, '♯5'], [10, '♭7']),
    notesPerString: 3,
  },
  {
    id: 'major-pentatonic',
    family: 'pentatonic',
    label: 'Major',
    group: 'Major pentatonic modes',
    tones: tones([0, 'R'], [2, '2'], [4, '3'], [7, '5'], [9, '6']),
    notesPerString: 2,
  },
  {
    id: 'major-7-pentatonic',
    family: 'pentatonic',
    label: 'Major 7',
    group: 'Major pentatonic modes',
    tones: tones([0, 'R'], [2, '2'], [4, '3'], [7, '5'], [11, '7']),
    notesPerString: 2,
  },
  {
    id: 'minor-7-pentatonic',
    family: 'pentatonic',
    label: 'Minor 7',
    group: 'Minor pentatonic modes',
    tones: tones([0, 'R'], [3, '♭3'], [5, '4'], [7, '5'], [10, '♭7']),
    notesPerString: 2,
  },
  {
    id: 'minor-6-pentatonic',
    family: 'pentatonic',
    label: 'Minor 6',
    group: 'Minor pentatonic modes',
    tones: tones([0, 'R'], [3, '♭3'], [5, '4'], [7, '5'], [9, '6']),
    notesPerString: 2,
  },
  {
    id: 'half-diminished-pentatonic',
    family: 'pentatonic',
    label: 'Half-diminished',
    group: 'Minor pentatonic modes',
    tones: tones([0, 'R'], [1, '♭2'], [3, '♭3'], [6, '♭5'], [10, '♭7']),
    notesPerString: 2,
  },
  {
    id: 'augmented-major-7-pentatonic',
    family: 'pentatonic',
    label: 'Augmented M7',
    group: 'Major pentatonic modes',
    tones: tones([0, 'R'], [2, '2'], [4, '3'], [8, '♯5'], [11, '7']),
    notesPerString: 2,
  },
  {
    id: 'minor-blues',
    family: 'pentatonic',
    label: 'Minor blues',
    group: 'Minor pentatonic modes',
    tones: tones([0, 'R'], [3, '♭3'], [5, '4'], [6, '♭5'], [7, '5'], [10, '♭7']),
    notesPerString: 2,
  },
]

export const MAJOR_SCALE = SCALE_TEMPLATES[0]

export const CUSTOM_DEGREE_OPTIONS: readonly ScaleTone[] = tones(
  [0, 'R'],
  [1, '♭2'],
  [2, '2'],
  [3, '♭3'],
  [4, '3'],
  [5, '4'],
  [6, '♯4/♭5'],
  [7, '5'],
  [8, '♯5/♭6'],
  [9, '6'],
  [10, '♭7'],
  [11, '7'],
)

export const DEFAULT_CUSTOM_SEMITONES = [0, 2, 4, 7, 9] as const

export function scaleTemplateById(id: string): ScaleTemplate | undefined {
  return SCALE_TEMPLATES.find((template) => template.id === id)
}

export function scaleTemplatesForFamily(family: ScaleFamily): readonly ScaleTemplate[] {
  return SCALE_TEMPLATES.filter((template) => template.family === family)
}

export function scaleToneOf(
  pitchClass: number,
  root: number,
  template: ScaleTemplate,
): ScaleTone | null {
  const semitones = (((pitchClass - root) % 12) + 12) % 12
  return template.tones.find((tone) => tone.semitones === semitones) ?? null
}

export function createCustomScaleTemplate(selectedSemitones: readonly number[]): ScaleTemplate {
  const selected = new Set(selectedSemitones.map((semitones) => ((semitones % 12) + 12) % 12))
  selected.add(0)
  const customTones = CUSTOM_DEGREE_OPTIONS.filter((tone) => selected.has(tone.semitones))

  return {
    id: 'custom',
    family: 'custom',
    label: 'Custom',
    tones: customTones,
    notesPerString: customTones.length <= 5 ? 2 : 3,
  }
}

export type ScaleStructure = {
  third: Extract<ScaleDegree, '♭3' | '3'> | null
  fifth: Extract<ScaleDegree, '♯4/♭5' | '♭5' | '5' | '♯5' | '♯5/♭6'> | null
}

const THIRD_DEGREES = new Set<ScaleDegree>(['♭3', '3'])
const FIFTH_DEGREES = new Set<ScaleDegree>(['♯4/♭5', '♭5', '5', '♯5', '♯5/♭6'])
const EMPHASIZED_DEGREES = new Set<ScaleDegree>([
  'R',
  ...THIRD_DEGREES,
  ...FIFTH_DEGREES,
])

export function scaleStructure(scale: ScaleTemplate): ScaleStructure {
  const degrees = scale.tones.map((tone) => tone.degree)
  return {
    third:
      (degrees.find((degree) => THIRD_DEGREES.has(degree)) as ScaleStructure['third']) ??
      null,
    fifth:
      (degrees.find((degree) => FIFTH_DEGREES.has(degree)) as ScaleStructure['fifth']) ??
      null,
  }
}

export function scaleDisplayName(scale: ScaleTemplate): string {
  if (scale.family === 'major' || scale.family === 'minor') return scale.label
  if (scale.family === 'pentatonic') return `${scale.label} pentatonic`
  return scale.label
}

export function emphasizedDegrees(scale: ScaleTemplate): ScaleDegree[] {
  return scale.tones
    .map((tone) => tone.degree)
    .filter((degree) => EMPHASIZED_DEGREES.has(degree))
}

export function otherDegrees(scale: ScaleTemplate): ScaleDegree[] {
  return scale.tones
    .map((tone) => tone.degree)
    .filter((degree) => !EMPHASIZED_DEGREES.has(degree))
}

// Tones named on the Find button. Uses the same 5th as the Find dialog
// (scaleStructure), so ♭5/♯5 scales match; both thirds stay listed for custom scales.
export function findButtonTones(scale: ScaleTemplate): readonly ScaleTone[] {
  const { third, fifth } = scaleStructure(scale)
  return scale.tones.filter(tone => ['R', '3', '♭3', third, fifth].includes(tone.degree))
}
