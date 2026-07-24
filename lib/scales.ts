export type ScaleFamily = 'major' | 'minor' | 'pentatonic' | 'custom'

export type ScaleDegree =
  | 'R'
  | '♭2'
  | '2'
  | '♭3'
  | '3'
  | '4'
  | '♯4'
  | '♯4/♭5'
  | '♭5'
  | '5'
  | '♯5'
  | '♭6'
  | '♯5/♭6'
  | '6'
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
  tones: readonly ScaleTone[]
  notesPerString: 2 | 3
}

const tones = (...entries: [number, ScaleDegree][]): ScaleTone[] =>
  entries.map(([semitones, degree]) => ({ semitones, degree }))

export const SCALE_TEMPLATES: readonly ScaleTemplate[] = [
  {
    id: 'major',
    family: 'major',
    label: 'Natural',
    tones: tones([0, 'R'], [2, '2'], [4, '3'], [5, '4'], [7, '5'], [9, '6'], [11, '7']),
    notesPerString: 3,
  },
  {
    id: 'lydian',
    family: 'major',
    label: 'Lydian',
    tones: tones([0, 'R'], [2, '2'], [4, '3'], [6, '♯4'], [7, '5'], [9, '6'], [11, '7']),
    notesPerString: 3,
  },
  {
    id: 'mixolydian',
    family: 'major',
    label: 'Mixolydian',
    tones: tones([0, 'R'], [2, '2'], [4, '3'], [5, '4'], [7, '5'], [9, '6'], [10, '♭7']),
    notesPerString: 3,
  },
  {
    id: 'harmonic-major',
    family: 'major',
    label: 'Harmonic Major',
    tones: tones([0, 'R'], [2, '2'], [4, '3'], [5, '4'], [7, '5'], [8, '♭6'], [11, '7']),
    notesPerString: 3,
  },
  {
    id: 'natural-minor',
    family: 'minor',
    label: 'Natural',
    tones: tones([0, 'R'], [2, '2'], [3, '♭3'], [5, '4'], [7, '5'], [8, '♭6'], [10, '♭7']),
    notesPerString: 3,
  },
  {
    id: 'harmonic-minor',
    family: 'minor',
    label: 'Harmonic',
    tones: tones([0, 'R'], [2, '2'], [3, '♭3'], [5, '4'], [7, '5'], [8, '♭6'], [11, '7']),
    notesPerString: 3,
  },
  {
    id: 'melodic-minor',
    family: 'minor',
    label: 'Melodic',
    tones: tones([0, 'R'], [2, '2'], [3, '♭3'], [5, '4'], [7, '5'], [9, '6'], [11, '7']),
    notesPerString: 3,
  },
  {
    id: 'major-pentatonic',
    family: 'pentatonic',
    label: 'Major',
    tones: tones([0, 'R'], [2, '2'], [4, '3'], [7, '5'], [9, '6']),
    notesPerString: 2,
  },
  {
    id: 'major-7-pentatonic',
    family: 'pentatonic',
    label: 'Major 7',
    tones: tones([0, 'R'], [2, '2'], [4, '3'], [7, '5'], [11, '7']),
    notesPerString: 2,
  },
  {
    id: 'minor-7-pentatonic',
    family: 'pentatonic',
    label: 'Minor 7',
    tones: tones([0, 'R'], [3, '♭3'], [5, '4'], [7, '5'], [10, '♭7']),
    notesPerString: 2,
  },
  {
    id: 'minor-6-pentatonic',
    family: 'pentatonic',
    label: 'Minor 6',
    tones: tones([0, 'R'], [3, '♭3'], [5, '4'], [7, '5'], [9, '6']),
    notesPerString: 2,
  },
  {
    id: 'half-diminished-pentatonic',
    family: 'pentatonic',
    label: 'Half-diminished',
    tones: tones([0, 'R'], [1, '♭2'], [3, '♭3'], [6, '♭5'], [10, '♭7']),
    notesPerString: 2,
  },
  {
    id: 'augmented-major-7-pentatonic',
    family: 'pentatonic',
    label: 'Augmented M7',
    tones: tones([0, 'R'], [2, '2'], [4, '3'], [8, '♯5'], [11, '7']),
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
  if (scale.family === 'major') {
    return /major$/i.test(scale.label) ? scale.label : `${scale.label} major`
  }
  if (scale.family === 'minor') return `${scale.label} minor`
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
