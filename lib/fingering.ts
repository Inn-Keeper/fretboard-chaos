// -----------------------------------------------------------------------------
// Major-scale fingering geometry. Finger 1 launches a three-notes-per-string
// pattern; fingers 2 and 3 anchor the root inside a four-fret hand position.
// -----------------------------------------------------------------------------

import {
  NUM_FRETS,
  OPEN_STRINGS,
  scaleDegreeOf,
  type ScaleDegree,
} from './music'

export type FingerId = 1 | 2 | 3
export const FINGERING_FRETS = 18

// Which string the root is anchored on (0 = low E). Common bass anchors.
export const ANCHOR_STRINGS = [0, 1, 2] as const
export const ANCHOR_LABELS: Record<number, string> = { 0: 'Low E', 1: 'A', 2: 'D' }

export const FINGER_LABELS: Record<FingerId, string> = {
  1: 'Index (1)',
  2: 'Middle (2)',
  3: 'Ring (3)',
}

// Distinct hue per starting-finger position (used for the "show all" overlay).
// Chosen to sit away from the interval hues (amber/emerald/blue). Purple avoided.
export const FINGER_COLORS: Record<FingerId, string> = {
  1: 'oklch(0.72 0.17 25)', // coral
  2: 'oklch(0.76 0.14 128)', // green
  3: 'oklch(0.74 0.12 200)', // cyan
}

// Plain-language description of how each starting finger moves the shape.
export const FINGER_DIRECTION: Record<FingerId, string> = {
  1: 'The index finger anchors the root, so the 3rd and 5th climb toward higher frets — the geometry opens up the neck, toward the body.',
  2: 'The middle finger anchors the root, so the shape balances around it — tones fall on both sides of the hand.',
  3: 'The ring finger anchors the root, so the shape reaches back toward lower frets — the geometry opens down the neck, toward the nut.',
}

export type FingerNote = {
  string: number
  fret: number
  pitchClass: number
  degree: ScaleDegree
  finger: number // 1..4 within the hand position
  isAnchor: boolean
}

export type FingeringResult = {
  root: number
  anchorString: number
  startFinger: FingerId
  pattern: 'position' | 'three-notes-per-string'
  rootFret: number
  windowStart: number
  windowEnd: number
  notes: FingerNote[]
  // Average fret of the shape relative to the root, for the direction arrow.
  centroidFret: number
}

// Place the root on the anchor string, derive the 4-fret window from the
// starting finger, then collect every triad tone that falls inside it.
export function computeFingering(
  root: number,
  anchorString: number,
  startFinger: FingerId,
): FingeringResult {
  if (startFinger === 1) return computeThreeNotesPerString(root, anchorString)

  let rootFret = (((root - OPEN_STRINGS[anchorString]) % 12) + 12) % 12
  // Guarantee the chosen finger is honest: the window must fit on the board
  // without crossing the nut. Bump up an octave when the root sits too low.
  if (rootFret < startFinger - 1) rootFret += 12

  const windowStart = rootFret - (startFinger - 1)
  const windowEnd = Math.min(windowStart + 3, NUM_FRETS)

  const notes: FingerNote[] = []
  for (let s = 0; s < OPEN_STRINGS.length; s++) {
    for (let f = windowStart; f <= windowEnd; f++) {
      const pitchClass = (OPEN_STRINGS[s] + f) % 12
      const degree = scaleDegreeOf(pitchClass, root)
      if (!degree) continue
      notes.push({
        string: s,
        fret: f,
        pitchClass,
        degree,
        finger: f - windowStart + 1,
        isAnchor: s === anchorString && f === rootFret,
      })
    }
  }

  const centroidFret =
    notes.reduce((sum, n) => sum + n.fret, 0) / Math.max(notes.length, 1)

  return {
    root,
    anchorString,
    startFinger,
    pattern: 'position',
    rootFret,
    windowStart,
    windowEnd,
    notes,
    centroidFret,
  }
}

// Absolute open-string pitches let the 3NPS line continue upward in pitch when
// it crosses to the next string.
const OPEN_STRING_PITCHES = [40, 45, 50, 55, 59, 64]

function middleFinger(firstFret: number, middleFret: number, lastFret: number): 2 | 3 {
  return middleFret - firstFret <= lastFret - middleFret ? 2 : 3
}

function nextScalePitch(pitch: number, root: number): number {
  let next = pitch + 1
  while (scaleDegreeOf(next % 12, root) === null) next++
  return next
}

function computeThreeNotesPerString(root: number, anchorString: number): FingeringResult {
  let rootFret = (((root - OPEN_STRINGS[anchorString]) % 12) + 12) % 12
  if (rootFret < 1) rootFret += 12

  const notes: FingerNote[] = []
  let previousPitch = OPEN_STRING_PITCHES[anchorString] + rootFret

  for (let string = anchorString; string < OPEN_STRINGS.length; string++) {
    let firstPitch =
      string === anchorString ? previousPitch : OPEN_STRING_PITCHES[string]

    while (
      string !== anchorString &&
      (firstPitch <= previousPitch || scaleDegreeOf(firstPitch % 12, root) === null)
    ) {
      firstPitch++
    }

    const secondPitch = nextScalePitch(firstPitch, root)
    const thirdPitch = nextScalePitch(secondPitch, root)
    const pitches = [firstPitch, secondPitch, thirdPitch]
    const frets = pitches.map((pitch) => pitch - OPEN_STRING_PITCHES[string])
    const fingers = [
      1,
      middleFinger(frets[0], frets[1], frets[2]),
      4,
    ] as const

    pitches.forEach((pitch, index) => {
      notes.push({
        string,
        fret: frets[index],
        pitchClass: pitch % 12,
        degree: scaleDegreeOf(pitch % 12, root)!,
        finger: fingers[index],
        isAnchor: string === anchorString && index === 0,
      })
    })

    previousPitch = thirdPitch
  }

  const frets = notes.map((note) => note.fret)
  return {
    root,
    anchorString,
    startFinger: 1,
    pattern: 'three-notes-per-string',
    rootFret,
    windowStart: Math.min(...frets),
    windowEnd: Math.max(...frets),
    notes,
    centroidFret: frets.reduce((sum, fret) => sum + fret, 0) / frets.length,
  }
}

// Compute all three starting-finger positions at once for the "show all" view.
export function computeAllFingerings(
  root: number,
  anchorString: number,
): FingeringResult[] {
  return ([1, 2, 3] as FingerId[]).map((f) => computeFingering(root, anchorString, f))
}
