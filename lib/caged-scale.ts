import {
  NUM_FRETS,
  OPEN_STRINGS,
  placeShape,
  shapeRegion,
  type ShapeId,
} from './music'
import { scaleToneOf, type ScaleDegree, type ScaleTemplate } from './scales'

export type CagedScaleNote = {
  shape: ShapeId
  string: number
  fret: number
  pitchClass: number
  degree: ScaleDegree
}

export type CagedShapeWindow = {
  minFret: number
  maxFret: number
}

export function cagedShapeWindow(
  shape: ShapeId,
  root: number,
): CagedShapeWindow | null {
  const skeleton = placeShape(shape, root).filter(
    (note) => note.fret >= 0 && note.fret <= NUM_FRETS,
  )
  const region = shapeRegion(skeleton)
  return region
    ? {
        minFret: Math.max(0, region.minFret),
        maxFret: Math.min(NUM_FRETS, region.maxFret),
      }
    : null
}

export function notesForCagedShape(
  shape: ShapeId,
  root: number,
  scale: ScaleTemplate,
): CagedScaleNote[] {
  const window = cagedShapeWindow(shape, root)
  if (!window) return []

  const notes: CagedScaleNote[] = []
  for (let string = 0; string < OPEN_STRINGS.length; string++) {
    for (let fret = window.minFret; fret <= window.maxFret; fret++) {
      const pitchClass = (OPEN_STRINGS[string] + fret) % 12
      const tone = scaleToneOf(pitchClass, root, scale)
      if (tone) notes.push({ shape, string, fret, pitchClass, degree: tone.degree })
    }
  }
  return notes
}
