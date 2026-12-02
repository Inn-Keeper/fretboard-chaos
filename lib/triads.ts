import { NUM_FRETS, OPEN_STRINGS } from './music'
import { scaleStructure, type ScaleDegree, type ScaleTemplate } from './scales'

export type Inversion = 'root' | 'first' | 'second'

// Adjacent three-string groups, low to high (0 = low E): E-A-D … G-B-E.
export const STRING_SETS = [
  [0, 1, 2],
  [1, 2, 3],
  [2, 3, 4],
  [3, 4, 5],
] as const

export const INVERSIONS: readonly Inversion[] = ['root', 'first', 'second']

export type TriadNote = { string: number; fret: number; pitchClass: number; degree: ScaleDegree }

export type TriadShape = {
  stringSet: number
  inversion: Inversion
  notes: [TriadNote, TriadNote, TriadNote]
}

const MAX_SPAN = 5

// The key's own triad (R, 3rd, 5th from scaleStructure) as closed voicings:
// one note per string, each the next triad tone above the one below it.
// Returns null when the scale lacks a 3rd or a 5th.
export function triadShapes(root: number, scale: ScaleTemplate): TriadShape[] | null {
  const structure = scaleStructure(scale)
  const third = structure.third
  // A custom scale can hold both ♯4/♭5 and 5; the plain triad uses the perfect 5th.
  const fifth = scale.tones.some(tone => tone.degree === '5') ? '5' : structure.fifth
  if (!third || !fifth) return null
  const semitonesOf = (degree: ScaleDegree) => scale.tones.find(tone => tone.degree === degree)!.semitones
  const triad: ScaleDegree[] = ['R', third, fifth]

  const shapes: TriadShape[] = []
  STRING_SETS.forEach((strings, stringSet) => {
    INVERSIONS.forEach((inversion, rotation) => {
      const order = [0, 1, 2].map(i => triad[(i + rotation) % 3])
      for (let firstFret = 0; firstFret <= NUM_FRETS; firstFret++) {
        const notes: TriadNote[] = []
        let previous = firstFret + 4 // lets the first string start at firstFret
        for (const [i, string] of strings.entries()) {
          const pitchClass = (root + semitonesOf(order[i])) % 12
          // Lowest matching fret no more than 4 below the previous note. A
          // closed triad moves at most 3 frets down per string, including
          // across the G-B gap, so this finds the next tone up.
          let fret = Math.max(0, previous - 4)
          while ((OPEN_STRINGS[string] + fret) % 12 !== pitchClass) fret++
          notes.push({ string, fret, pitchClass, degree: order[i] })
          previous = fret
        }
        const frets = notes.map(note => note.fret)
        if (frets[0] !== firstFret) continue
        if (Math.max(...frets) > NUM_FRETS || Math.max(...frets) - Math.min(...frets) > MAX_SPAN) continue
        shapes.push({ stringSet, inversion, notes: notes as TriadShape['notes'] })
      }
    })
  })
  return shapes
}
