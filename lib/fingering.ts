// -----------------------------------------------------------------------------
// Scale fingering geometry. Finger 1 launches the template's notes-per-string
// pattern; fingers 2 and 3 anchor the root inside compact hand positions.
// -----------------------------------------------------------------------------

import {
  NUM_FRETS,
  OPEN_STRINGS,
} from './music'
import {
  MAJOR_SCALE,
  scaleToneOf,
  type ScaleDegree,
  type ScaleTemplate,
} from './scales'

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
// Chosen to sit away from the chord-tone hues. Purple avoided.
export const FINGER_COLORS: Record<FingerId, string> = {
  1: 'oklch(0.72 0.17 25)', // coral
  2: 'oklch(0.76 0.14 128)', // green
  3: 'oklch(0.74 0.12 200)', // cyan
}

// Plain-language description of how each starting finger reveals the scale.
export const FINGER_DIRECTION: Record<FingerId, string> = {
  1: 'The index anchors the root and launches a notes-per-string path toward the higher strings.',
  2: 'The middle finger anchors the root inside a four-fret scale position balanced around your hand.',
  3: 'The ring finger anchors the root in a five-fret scale position that reaches back toward the nut.',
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
  pattern: 'position' | 'notes-per-string'
  notesPerString: 2 | 3
  rootFret: number
  windowStart: number
  windowEnd: number
  notes: FingerNote[]
  // Average fret of the shape relative to the root, for the direction arrow.
  centroidFret: number
}

export type TraditionalPosition = {
  index: number
  anchorDegree: ScaleDegree
  notesPerString: 2 | 3
  notes: FingerNote[]
}

// Finger 1 follows the template's NPS count. Fingers 2 and 3 collect each
// selected scale tone inside their compact hand position.
export function computeFingering(
  root: number,
  anchorString: number,
  startFinger: FingerId,
  scale: ScaleTemplate = MAJOR_SCALE,
  anchoredRootFret?: number,
): FingeringResult {
  if (startFinger === 1) {
    return computeNotesPerString(root, anchorString, scale, anchoredRootFret)
  }

  let rootFret =
    anchoredRootFret ??
    (((root - OPEN_STRINGS[anchorString]) % 12) + 12) % 12
  // The ring-finger shape stretches the index three frets behind the root.
  const reachBack = startFinger === 3 ? 3 : startFinger - 1
  if (anchoredRootFret === undefined && rootFret < reachBack) rootFret += 12

  const windowStart = rootFret - reachBack
  const windowEnd = Math.min(rootFret + (4 - startFinger), NUM_FRETS)

  const notes: FingerNote[] = []
  for (let s = 0; s < OPEN_STRINGS.length; s++) {
    for (let f = windowStart; f <= windowEnd; f++) {
      const pitchClass = (OPEN_STRINGS[s] + f) % 12
      const tone = scaleToneOf(pitchClass, root, scale)
      if (!tone) continue
      notes.push({
        string: s,
        fret: f,
        pitchClass,
        degree: tone.degree,
        finger: Math.max(1, startFinger + f - rootFret),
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
    notesPerString: scale.notesPerString,
    rootFret,
    windowStart,
    windowEnd,
    notes,
    centroidFret,
  }
}

// Absolute open-string pitches let the NPS line continue upward in pitch when
// it crosses to the next string.
export const OPEN_STRING_PITCHES = [40, 45, 50, 55, 59, 64]

export type OctavePair = {
  from: { string: number; fret: number }
  to: { string: number; fret: number }
}

export function computeOctavePairs(
  anchorString: number,
  rootFret: number,
): OctavePair[] {
  const pairs: OctavePair[] = []
  let string = anchorString
  let fret = rootFret

  while (string + 2 < OPEN_STRING_PITCHES.length) {
    const nextString = string + 2
    const nextFret =
      fret + 12 - (OPEN_STRING_PITCHES[nextString] - OPEN_STRING_PITCHES[string])
    if (nextFret > FINGERING_FRETS) break
    pairs.push({
      from: { string, fret },
      to: { string: nextString, fret: nextFret },
    })
    string = nextString
    fret = nextFret
  }

  return pairs
}

export type OctaveGroup = {
  strings: [number, number]
  notes: FingerNote[]
}

export function computeOctaveGroups(result: FingeringResult): OctaveGroup[] {
  const source = result.notes.filter(
    (note) =>
      note.string === result.anchorString ||
      note.string === result.anchorString + 1,
  )
  const groups: OctaveGroup[] = []

  for (
    let groupStart = result.anchorString;
    groupStart + 1 < OPEN_STRING_PITCHES.length;
    groupStart += 2
  ) {
    const octave = (groupStart - result.anchorString) / 2
    const notes = source.map((note) => {
      const string = note.string + octave * 2
      const pitch =
        OPEN_STRING_PITCHES[note.string] + note.fret + octave * 12
      return {
        ...note,
        string,
        fret: pitch - OPEN_STRING_PITCHES[string],
        isAnchor: octave === 0 && note.isAnchor,
      }
    })

    if (
      notes.every(
        (note) => note.fret >= 1 && note.fret <= FINGERING_FRETS,
      )
    ) {
      groups.push({ strings: [groupStart, groupStart + 1], notes })
    }
  }

  return groups
}

function middleFinger(firstFret: number, middleFret: number, lastFret: number): 2 | 3 {
  return middleFret - firstFret <= lastFret - middleFret ? 2 : 3
}

function nextScalePitch(pitch: number, root: number, scale: ScaleTemplate): number {
  let next = pitch + 1
  while (scaleToneOf(next % 12, root, scale) === null) next++
  return next
}

export function computeTraditionalPositions(
  root: number,
  scale: ScaleTemplate = MAJOR_SCALE,
): TraditionalPosition[] {
  // The blues scale keeps the familiar five pentatonic boxes and adds ♭5
  // as a color tone instead of inventing a sixth box.
  const guideScale =
    scale.notesPerString === 2 && scale.tones.length > 5
      ? { ...scale, tones: scale.tones.filter((tone) => tone.degree !== '♭5') }
      : scale

  return guideScale.tones.map((anchorTone, index) => {
    let startFret =
      (((root + anchorTone.semitones - OPEN_STRINGS[0]) % 12) + 12) % 12
    if (startFret < 1) startFret += 12

    const notes: FingerNote[] = []
    let previousPitch = OPEN_STRING_PITCHES[0] + startFret

    for (let string = 0; string < OPEN_STRINGS.length; string++) {
      let firstPitch =
        string === 0 ? previousPitch : OPEN_STRING_PITCHES[string]
      while (
        string !== 0 &&
        (firstPitch <= previousPitch ||
          firstPitch <= OPEN_STRING_PITCHES[string] ||
          scaleToneOf(firstPitch % 12, root, guideScale) === null)
      ) {
        firstPitch++
      }

      const pitches = [firstPitch]
      while (pitches.length < guideScale.notesPerString) {
        pitches.push(nextScalePitch(pitches[pitches.length - 1], root, guideScale))
      }

      const frets = pitches.map((pitch) => pitch - OPEN_STRING_PITCHES[string])
      const fingers =
        guideScale.notesPerString === 2
          ? ([1, 4] as const)
          : ([1, middleFinger(frets[0], frets[1], frets[2]), 4] as const)

      pitches.forEach((pitch, pitchIndex) => {
        const tone = scaleToneOf(pitch % 12, root, guideScale)!
        notes.push({
          string,
          fret: frets[pitchIndex],
          pitchClass: pitch % 12,
          degree: tone.degree,
          finger: fingers[pitchIndex],
          isAnchor: false,
        })
      })
      previousPitch = pitches[pitches.length - 1]
    }

    return {
      index: index + 1,
      anchorDegree: anchorTone.degree,
      notesPerString: guideScale.notesPerString,
      notes,
    }
  })
}

function playablePitches(
  string: number,
  root: number,
  scale: ScaleTemplate,
  count: 2 | 3,
  preferredFret: number,
  requiredPitch?: number,
): number[] {
  const openPitch = OPEN_STRING_PITCHES[string]
  const candidates = Array.from({ length: FINGERING_FRETS }, (_, index) => openPitch + index + 1)
    .filter((pitch) => scaleToneOf(pitch % 12, root, scale) !== null)
    .sort(
      (a, b) =>
        Math.abs(a - openPitch - preferredFret) -
          Math.abs(b - openPitch - preferredFret) || a - b,
    )

  const selected = requiredPitch ? [requiredPitch] : []
  for (const pitch of candidates) {
    if (selected.length === count) break
    if (!selected.includes(pitch)) selected.push(pitch)
  }
  return selected.sort((a, b) => a - b)
}

function computeNotesPerString(
  root: number,
  anchorString: number,
  scale: ScaleTemplate,
  anchoredRootFret?: number,
): FingeringResult {
  let rootFret =
    anchoredRootFret ??
    (((root - OPEN_STRINGS[anchorString]) % 12) + 12) % 12
  if (anchoredRootFret === undefined && rootFret < 1) rootFret += 12

  const notes: FingerNote[] = []
  let previousPitch = OPEN_STRING_PITCHES[anchorString] + rootFret
  const count = scale.notesPerString

  for (let string = anchorString; string < OPEN_STRINGS.length; string++) {
    let firstPitch =
      string === anchorString ? previousPitch : OPEN_STRING_PITCHES[string]

    while (
      string !== anchorString &&
      (firstPitch <= previousPitch || scaleToneOf(firstPitch % 12, root, scale) === null)
    ) {
      firstPitch++
    }

    const pitches = [firstPitch]
    while (pitches.length < count) {
      pitches.push(nextScalePitch(pitches[pitches.length - 1], root, scale))
    }

    const openPitch = OPEN_STRING_PITCHES[string]
    if (pitches.some((pitch) => pitch - openPitch < 1 || pitch - openPitch > FINGERING_FRETS)) {
      const preferredFret = Math.min(
        FINGERING_FRETS,
        Math.max(1, previousPitch - openPitch),
      )
      pitches.splice(
        0,
        pitches.length,
        ...playablePitches(
          string,
          root,
          scale,
          count,
          preferredFret,
          string === anchorString ? previousPitch : undefined,
        ),
      )
    }

    const frets = pitches.map((pitch) => pitch - openPitch)
    const fingers =
      count === 2
        ? ([1, 4] as const)
        : ([1, middleFinger(frets[0], frets[1], frets[2]), 4] as const)

    pitches.forEach((pitch, index) => {
      const tone = scaleToneOf(pitch % 12, root, scale)!
      notes.push({
        string,
        fret: frets[index],
        pitchClass: pitch % 12,
        degree: tone.degree,
        finger:
          string === anchorString && pitch === previousPitch
            ? 1
            : fingers[index],
        isAnchor: string === anchorString && pitch === previousPitch,
      })
    })

    previousPitch = pitches[pitches.length - 1]
  }

  const frets = notes.map((note) => note.fret)
  return {
    root,
    anchorString,
    startFinger: 1,
    pattern: 'notes-per-string',
    notesPerString: count,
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
  scale: ScaleTemplate = MAJOR_SCALE,
): FingeringResult[] {
  let rootFret = (((root - OPEN_STRINGS[anchorString]) % 12) + 12) % 12
  if (rootFret < 3) rootFret += 12

  return ([1, 2, 3] as FingerId[]).map((f) =>
    computeFingering(root, anchorString, f, scale, rootFret),
  )
}
