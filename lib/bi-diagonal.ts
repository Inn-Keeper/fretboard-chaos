import { FINGERING_FRETS, OPEN_STRING_PITCHES } from './fingering'
import { OPEN_STRINGS } from './music'
import {
  scaleStructure,
  scaleToneOf,
  type ScaleDegree,
  type ScaleStructure,
  type ScaleTemplate,
} from './scales'

export type BiDiagonalDirection = 'nut' | 'body'
export type MissingStructure = 'third' | 'fifth'

export type BiDiagonalNode = {
  string: number
  fret: number
  pitchClass: number | null
  degree: ScaleDegree | null
  ghost: MissingStructure | null
}

export type BiDiagonalPath = {
  direction: BiDiagonalDirection
  nodes: BiDiagonalNode[]
}

export type BiDiagonalContextNote = BiDiagonalNode & {
  pitchClass: number
  degree: ScaleDegree
  ghost: null
}

export type BiDiagonalResult = {
  root: number
  anchorString: number
  structure: ScaleStructure
  missing: MissingStructure[]
  nut: BiDiagonalPath
  body: BiDiagonalPath
  context: BiDiagonalContextNote[]
}

// Pitch used to order a missing third/fifth: where a major 3rd or perfect 5th
// would sit, so its placeholder lands on the diagonal like a real tone.
const GHOST_SEMITONES: Record<MissingStructure, number> = { third: 4, fifth: 7 }

type Step = { node: BiDiagonalNode; pitch: number }

function semitonesOf(scale: ScaleTemplate, degree: ScaleDegree): number {
  return scale.tones.find((tone) => tone.degree === degree)!.semitones
}

// Next cycle tone above `current`: on the next string (nut and body), or on the
// same string (body only) when the next string has none in this direction.
// Pitch rises within an octave and frets never move against the direction,
// except one fret on the G → B step, where the B string sits a semitone closer.
function nextStep(
  current: Step,
  pitchClass: number,
  direction: BiDiagonalDirection,
): { string: number; fret: number; pitch: number } | null {
  const sign = direction === 'nut' ? -1 : 1
  const { string, fret } = current.node
  const strings = [string + 1]
  for (const next of strings) {
    if (next >= OPEN_STRINGS.length) continue
    const slack = string === 3 && next === 4 ? -1 : 0
    let best: { string: number; fret: number; pitch: number } | null = null
    for (let f = 0; f <= FINGERING_FRETS; f++) {
      const pitch = OPEN_STRING_PITCHES[next] + f
      if ((OPEN_STRINGS[next] + f) % 12 !== pitchClass) continue
      if (pitch <= current.pitch || pitch - current.pitch > 12) continue
      if (sign * (f - fret) < slack) continue
      if (!best || pitch < best.pitch) best = { string: next, fret: f, pitch }
    }
    if (best) return best
  }
  return null
}

function computePath(
  root: number,
  scale: ScaleTemplate,
  anchor: BiDiagonalNode,
  structure: ScaleStructure,
  direction: BiDiagonalDirection,
): BiDiagonalPath {
  const cycle: Array<ScaleDegree | MissingStructure> = [
    structure.third ?? 'third',
    structure.fifth ?? 'fifth',
    'R',
  ]
  let current: Step = {
    node: anchor,
    pitch: OPEN_STRING_PITCHES[anchor.string] + anchor.fret,
  }
  const nodes = [anchor]
  for (let i = 0; current.node.string < OPEN_STRINGS.length - 1; i++) {
    // Nut: the next tone of the R → 3rd → 5th cycle. Body: whichever triad
    // tone sits next above on the next string, so that path also climbs one
    // string per note and the two paths fan out from the root like a V.
    const targets = direction === 'nut' ? [cycle[i % cycle.length]] : cycle
    let best: { target: (typeof cycle)[number]; pitchClass: number; found: NonNullable<ReturnType<typeof nextStep>> } | null = null
    for (const target of targets) {
      const ghost = target === 'third' || target === 'fifth' ? target : null
      const semitones = ghost ? GHOST_SEMITONES[ghost] : semitonesOf(scale, target as ScaleDegree)
      const pitchClass = (root + semitones) % 12
      const found = nextStep(current, pitchClass, direction)
      if (found && (!best || found.pitch < best.found.pitch)) best = { target, pitchClass, found }
    }
    if (!best) break
    const { target, pitchClass, found } = best
    const ghost = target === 'third' || target === 'fifth' ? target : null
    const node: BiDiagonalNode = ghost
      ? { string: found.string, fret: found.fret, pitchClass: null, degree: null, ghost }
      : { string: found.string, fret: found.fret, pitchClass, degree: target as ScaleDegree, ghost: null }
    nodes.push(node)
    current = { node, pitch: found.pitch }
  }
  return { direction, nodes }
}

// Each direction picks its own root occurrence on the anchor string, since
// one shared root leaves one path without room (E on low E: fret 0 or 12).
// Prefer the occurrence whose path reaches high E.
// Otherwise nearest the middle of the board, lower fret on ties.
function chooseAnchor(
  root: number,
  anchorString: number,
  scale: ScaleTemplate,
  structure: ScaleStructure,
  direction: BiDiagonalDirection,
): BiDiagonalPath {
  const base = (((root - OPEN_STRINGS[anchorString]) % 12) + 12) % 12
  const paths = [base, base + 12]
    .filter((fret) => fret <= FINGERING_FRETS)
    .map((fret) =>
      computePath(root, scale, { string: anchorString, fret, pitchClass: root, degree: 'R', ghost: null }, structure, direction),
    )
  const fits = (path: BiDiagonalPath) => path.nodes.at(-1)!.string === OPEN_STRINGS.length - 1
  const middle = (path: BiDiagonalPath) => Math.abs(path.nodes[0].fret - FINGERING_FRETS / 2)
  return paths.sort(
    (a, b) =>
      Number(fits(b)) - Number(fits(a)) || middle(a) - middle(b) || a.nodes[0].fret - b.nodes[0].fret,
  )[0]
}

export function computeBiDiagonal(
  root: number,
  anchorString: number,
  scale: ScaleTemplate,
): BiDiagonalResult {
  const structure = scaleStructure(scale)
  const missing: MissingStructure[] = []
  if (!structure.third) missing.push('third')
  if (!structure.fifth) missing.push('fifth')

  const structural = new Set<ScaleDegree>([
    'R',
    ...(structure.third ? [structure.third] : []),
    ...(structure.fifth ? [structure.fifth] : []),
  ])
  const context: BiDiagonalResult['context'] = []
  for (let string = 0; string < OPEN_STRINGS.length; string++) {
    for (let fret = 0; fret <= FINGERING_FRETS; fret++) {
      const pitchClass = (OPEN_STRINGS[string] + fret) % 12
      const tone = scaleToneOf(pitchClass, root, scale)
      if (tone && !structural.has(tone.degree)) {
        context.push({
          string,
          fret,
          pitchClass,
          degree: tone.degree,
          ghost: null,
        })
      }
    }
  }

  return {
    root,
    anchorString,
    structure,
    missing,
    nut: chooseAnchor(root, anchorString, scale, structure, 'nut'),
    body: chooseAnchor(root, anchorString, scale, structure, 'body'),
    context,
  }
}
