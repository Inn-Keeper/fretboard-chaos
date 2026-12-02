// -----------------------------------------------------------------------------
// Music theory engine for the CAGED fretboard visualizer.
// Standard tuning, major chords. Everything is derived so the data stays honest.
// -----------------------------------------------------------------------------

import type { ScaleDegree } from './scales'

export type { ScaleDegree } from './scales'

export const NOTE_NAMES = [
  'C',
  'C#',
  'D',
  'D#',
  'E',
  'F',
  'F#',
  'G',
  'G#',
  'A',
  'A#',
  'B',
] as const

// Open string pitches, low E (6th string) -> high E (1st string).
// Index 0 = low E (drawn at the top of the board).
export const OPEN_STRINGS = [4, 9, 2, 7, 11, 4] // E A D G B E
export const STRING_LABELS = ['E', 'A', 'D', 'G', 'B', 'E']

export const NUM_FRETS = 15

export type Interval = 'R' | '3' | '5'
export type ShapeId = 'C' | 'A' | 'G' | 'E' | 'D'

export const SHAPE_ORDER: ShapeId[] = ['C', 'A', 'G', 'E', 'D']

// A voicing note in an open-position shape: which string (0=low E) and fret.
type ShapeNote = { string: number; fret: number }

type ShapeDef = {
  id: ShapeId
  // The note the open shape spells (C shape -> C, A shape -> A, ...).
  openRoot: number
  notes: ShapeNote[]
}

// Open-position voicings for each CAGED shape.
const SHAPES: Record<ShapeId, ShapeDef> = {
  C: {
    id: 'C',
    openRoot: 0, // C
    notes: [
      { string: 1, fret: 3 }, // A string -> C (R)
      { string: 2, fret: 2 }, // D string -> E (3)
      { string: 3, fret: 0 }, // G string -> G (5)
      { string: 4, fret: 1 }, // B string -> C (R)
      { string: 5, fret: 0 }, // e string -> E (3)
    ],
  },
  A: {
    id: 'A',
    openRoot: 9, // A
    notes: [
      { string: 1, fret: 0 }, // A -> A (R)
      { string: 2, fret: 2 }, // D -> E (5)
      { string: 3, fret: 2 }, // G -> A (R)
      { string: 4, fret: 2 }, // B -> C# (3)
      { string: 5, fret: 0 }, // e -> E (5)
    ],
  },
  G: {
    id: 'G',
    openRoot: 7, // G
    notes: [
      { string: 0, fret: 3 }, // E -> G (R)
      { string: 1, fret: 2 }, // A -> B (3)
      { string: 2, fret: 0 }, // D -> D (5)
      { string: 3, fret: 0 }, // G -> G (R)
      { string: 4, fret: 0 }, // B -> B (3)
      { string: 5, fret: 3 }, // e -> G (R)
    ],
  },
  E: {
    id: 'E',
    openRoot: 4, // E
    notes: [
      { string: 0, fret: 0 }, // E -> E (R)
      { string: 1, fret: 2 }, // A -> B (5)
      { string: 2, fret: 2 }, // D -> E (R)
      { string: 3, fret: 1 }, // G -> G# (3)
      { string: 4, fret: 0 }, // B -> B (5)
      { string: 5, fret: 0 }, // e -> E (R)
    ],
  },
  D: {
    id: 'D',
    openRoot: 2, // D
    notes: [
      { string: 2, fret: 0 }, // D -> D (R)
      { string: 3, fret: 2 }, // G -> A (5)
      { string: 4, fret: 3 }, // B -> D (R)
      { string: 5, fret: 2 }, // e -> F# (3)
    ],
  },
}

export function noteName(pitchClass: number): string {
  return NOTE_NAMES[((pitchClass % 12) + 12) % 12]
}

const NATURAL_PITCHES = [0, 2, 4, 5, 7, 9, 11]
const LETTERS = 'CDEFGAB'

export function degreeNoteName(rootName: string, pitch: number, degree: string): string {
  const number = degree === 'R' ? 1 : Number(degree.match(/\d+/)?.[0])
  const index = (LETTERS.indexOf(rootName[0]) + number - 1) % 7
  const difference = ((pitch - NATURAL_PITCHES[index] + 18) % 12) - 6
  if (Math.abs(difference) <= 1) return LETTERS[index] + (difference < 0 ? '♭' : difference > 0 ? '#' : '')
  // No double accidentals: fall back to the plain enharmonic (C## → D, B♭♭ → A),
  // keeping the scale's sharp or flat direction for black keys.
  const name = noteName(pitch)
  return name.length === 1 || difference > 0 ? name : noteName(pitch + 1) + '♭'
}

export function intervalOf(pitchClass: number, root: number): Interval | null {
  const semis = (((pitchClass - root) % 12) + 12) % 12
  if (semis === 0) return 'R'
  if (semis === 4) return '3'
  if (semis === 7) return '5'
  return null
}

const SCALE_DEGREES: Partial<Record<number, ScaleDegree>> = {
  0: 'R',
  2: '2',
  4: '3',
  5: '4',
  7: '5',
  9: '6',
  11: '7',
}

export function scaleDegreeOf(pitchClass: number, root: number): ScaleDegree | null {
  const semis = (((pitchClass - root) % 12) + 12) % 12
  return SCALE_DEGREES[semis] ?? null
}

export type PlacedNote = {
  shape: ShapeId
  string: number
  fret: number
  pitchClass: number
  interval: Interval
}

// Position a CAGED shape so it spells the target major chord.
// Returns the fretted notes for that shape.
export function placeShape(shapeId: ShapeId, root: number): PlacedNote[] {
  const shape = SHAPES[shapeId]
  const delta = (((root - shape.openRoot) % 12) + 12) % 12
  return shape.notes.map((n) => {
    const fret = n.fret + delta
    const pitchClass = (OPEN_STRINGS[n.string] + fret) % 12
    const interval = intervalOf(pitchClass, root) ?? 'R'
    return {
      shape: shapeId,
      string: n.string,
      fret,
      pitchClass,
      interval,
    }
  })
}

// Bounding region of a shape on the board, used to draw the shape outline.
export type ShapeRegion = {
  shape: ShapeId
  minString: number
  maxString: number
  minFret: number
  maxFret: number
}

export function shapeRegion(notes: PlacedNote[]): ShapeRegion | null {
  if (notes.length === 0) return null
  return {
    shape: notes[0].shape,
    minString: Math.min(...notes.map((n) => n.string)),
    maxString: Math.max(...notes.map((n) => n.string)),
    minFret: Math.min(...notes.map((n) => n.fret)),
    maxFret: Math.max(...notes.map((n) => n.fret)),
  }
}

// Interval color coding (used for the "By interval" view).
export const INTERVAL_COLORS: Record<Interval, string> = {
  R: 'oklch(0.86 0.18 68)', // amber
  '3': 'oklch(0.82 0.18 162)', // emerald
  '5': 'oklch(0.8 0.15 240)', // blue
}

export const INTERVAL_LABELS: Record<Interval, string> = {
  R: 'Root',
  '3': 'Major 3rd',
  '5': 'Perfect 5th',
}

// Darker than the chord-tone colors so root, 3rd, and 5th stand out.
export const OTHER_SCALE_TONE = 'oklch(0.4 0.015 260)'

export const SCALE_DEGREE_COLORS: Record<ScaleDegree, string> = {
  R: INTERVAL_COLORS.R,
  '♭2': OTHER_SCALE_TONE,
  '♯2': OTHER_SCALE_TONE,
  '2': OTHER_SCALE_TONE,
  '♭3': INTERVAL_COLORS['3'],
  '3': INTERVAL_COLORS['3'],
  '♭4': OTHER_SCALE_TONE,
  '4': OTHER_SCALE_TONE,
  '♯4': OTHER_SCALE_TONE,
  '♯4/♭5': INTERVAL_COLORS['5'],
  '♭5': INTERVAL_COLORS['5'],
  '5': INTERVAL_COLORS['5'],
  '♯5': INTERVAL_COLORS['5'],
  '♭6': OTHER_SCALE_TONE,
  '♯5/♭6': INTERVAL_COLORS['5'],
  '6': OTHER_SCALE_TONE,
  '♭♭7': OTHER_SCALE_TONE,
  '♭7': OTHER_SCALE_TONE,
  '7': OTHER_SCALE_TONE,
}

export const SCALE_DEGREE_LABELS: Record<ScaleDegree, string> = {
  R: 'Root',
  '♭2': 'Minor 2nd',
  '♯2': 'Augmented 2nd',
  '2': 'Major 2nd',
  '♭3': 'Minor 3rd',
  '3': 'Major 3rd',
  '♭4': 'Diminished 4th',
  '4': 'Perfect 4th',
  '♯4': 'Augmented 4th',
  '♯4/♭5': 'Augmented 4th / Diminished 5th',
  '♭5': 'Diminished 5th',
  '5': 'Perfect 5th',
  '♯5': 'Augmented 5th',
  '♭6': 'Minor 6th',
  '♯5/♭6': 'Augmented 5th / Minor 6th',
  '6': 'Major 6th',
  '♭♭7': 'Diminished 7th',
  '♭7': 'Minor 7th',
  '7': 'Major 7th',
}

// Distinct hue per shape (used for the "By shape" view and outlines).
// Hues kept away from the root (68), 3rd (162), and 5th (240) colors.
export const SHAPE_COLORS: Record<ShapeId, string> = {
  C: 'oklch(0.64 0.2 285)', // violet
  A: 'oklch(0.64 0.21 25)', // red
  G: 'oklch(0.8 0.18 120)', // lime
  E: 'oklch(0.76 0.12 200)', // cyan
  D: 'oklch(0.8 0.17 350)', // pink
}

export const POSITION_COLORS = [
  SHAPE_COLORS.C,
  SHAPE_COLORS.A,
  SHAPE_COLORS.G,
  SHAPE_COLORS.E,
  SHAPE_COLORS.D,
  'oklch(0.78 0.14 105)', // lime
  'oklch(0.72 0.16 15)', // coral
] as const

export const FRET_MARKERS = [3, 5, 7, 9, 15, 17]
export const DOUBLE_MARKERS = [12]
