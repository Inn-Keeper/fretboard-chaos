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
  anchor: BiDiagonalNode
  structure: ScaleStructure
  missing: MissingStructure[]
  nut: BiDiagonalPath
  body: BiDiagonalPath
  context: BiDiagonalContextNote[]
}

function positionsForDegree(
  root: number,
  degree: ScaleDegree,
  scale: ScaleTemplate,
): BiDiagonalNode[] {
  const nodes: BiDiagonalNode[] = []
  for (let string = 0; string < OPEN_STRINGS.length; string++) {
    for (let fret = 0; fret <= FINGERING_FRETS; fret++) {
      const pitchClass = (OPEN_STRINGS[string] + fret) % 12
      const tone = scaleToneOf(pitchClass, root, scale)
      if (tone?.degree === degree) {
        nodes.push({ string, fret, pitchClass, degree, ghost: null })
      }
    }
  }
  return nodes
}

function middleRoot(root: number, anchorString: number): BiDiagonalNode {
  const base = (((root - OPEN_STRINGS[anchorString]) % 12) + 12) % 12
  const frets = [base, base + 12].filter((fret) => fret <= FINGERING_FRETS)
  const fret = frets.sort(
    (a, b) =>
      Math.abs(a - FINGERING_FRETS / 2) - Math.abs(b - FINGERING_FRETS / 2) ||
      a - b,
  )[0]
  return { string: anchorString, fret, pitchClass: root, degree: 'R', ghost: null }
}

function nextRealNodes(
  current: BiDiagonalNode,
  candidates: readonly BiDiagonalNode[],
  direction: BiDiagonalDirection,
  used: ReadonlySet<string>,
): BiDiagonalNode[] {
  const sign = direction === 'nut' ? -1 : 1
  const currentPitch = OPEN_STRING_PITCHES[current.string] + current.fret
  return candidates
    .filter(
      (candidate) =>
        sign * (candidate.fret - current.fret) > 0 &&
        (direction === 'nut' ||
          OPEN_STRING_PITCHES[candidate.string] + candidate.fret > currentPitch) &&
        !used.has(`${candidate.string}:${candidate.fret}`),
    )
    .sort(
      (a, b) =>
        Number(a.string === current.string) - Number(b.string === current.string) ||
        Math.abs(a.fret - current.fret) - Math.abs(b.fret - current.fret) ||
        Math.abs(a.string - current.string) - Math.abs(b.string - current.string) ||
        a.string - b.string,
    )
}

function ghostNode(
  current: BiDiagonalNode,
  direction: BiDiagonalDirection,
  ghost: MissingStructure,
): BiDiagonalNode | null {
  const fret = current.fret + (direction === 'nut' ? -2 : 2)
  if (fret < 0 || fret > FINGERING_FRETS) return null
  const string =
    current.string === OPEN_STRINGS.length - 1 ? current.string - 1 : current.string + 1
  return { string, fret, pitchClass: null, degree: null, ghost }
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
    structure.third ?? 'third',
    structure.fifth ?? 'fifth',
    'R',
  ]
  const positions = new Map<ScaleDegree, BiDiagonalNode[]>()
  for (const target of cycle) {
    if (target !== 'third' && target !== 'fifth' && !positions.has(target)) {
      positions.set(target, positionsForDegree(root, target, scale))
    }
  }

  const continuePath = (
    current: BiDiagonalNode,
    cycleIndex: number,
    used: ReadonlySet<string>,
  ): BiDiagonalNode[] => {
    if (cycleIndex === cycle.length) return []
    const target = cycle[cycleIndex]
    const candidates =
      target === 'third' || target === 'fifth'
        ? [ghostNode(current, direction, target)].filter(
            (node): node is BiDiagonalNode =>
              node !== null && !used.has(`${node.string}:${node.fret}`),
          )
        : nextRealNodes(current, positions.get(target) ?? [], direction, used)

    let best: BiDiagonalNode[] = []
    for (const candidate of candidates) {
      const nextUsed = new Set(used)
      nextUsed.add(`${candidate.string}:${candidate.fret}`)
      const path = [
        candidate,
        ...continuePath(candidate, cycleIndex + 1, nextUsed),
      ]
      if (path.length > best.length) best = path
      if (path.length === cycle.length - cycleIndex) return path
    }
    return best
  }

  const used = new Set([`${anchor.string}:${anchor.fret}`])
  return {
    direction,
    nodes: [anchor, ...continuePath(anchor, 0, used)],
  }
}

export function computeBiDiagonal(
  root: number,
  anchorString: number,
  scale: ScaleTemplate,
): BiDiagonalResult {
  const anchor = middleRoot(root, anchorString)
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
    anchor,
    structure,
    missing,
    nut: computePath(root, scale, anchor, structure, 'nut'),
    body: computePath(root, scale, anchor, structure, 'body'),
    context,
  }
}
