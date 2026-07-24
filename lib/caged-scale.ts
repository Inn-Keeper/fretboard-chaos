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

export function notesForCagedShape(
  shape: ShapeId,
  root: number,
  scale: ScaleTemplate,
): CagedScaleNote[] {
  const skeleton = placeShape(shape, root).filter((note) => note.fret <= NUM_FRETS)
  const region = shapeRegion(skeleton)
  if (!region) return []

  const notes: CagedScaleNote[] = []
  for (let string = 0; string < OPEN_STRINGS.length; string++) {
    for (
      let fret = Math.max(0, region.minFret);
      fret <= Math.min(NUM_FRETS, region.maxFret);
      fret++
    ) {
      const pitchClass = (OPEN_STRINGS[string] + fret) % 12
      const tone = scaleToneOf(pitchClass, root, scale)
      if (tone) notes.push({ shape, string, fret, pitchClass, degree: tone.degree })
    }
  }
  return notes
}
