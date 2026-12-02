import assert from 'node:assert/strict'
import test from 'node:test'
import { OPEN_STRINGS } from '../lib/music'
import { createCustomScaleTemplate, scaleStructure, scaleTemplateById } from '../lib/scales'
import { STRING_SETS, triadShapes } from '../lib/triads'

const scale = (id: string) => scaleTemplateById(id)!
const degreesOf = (root: number, id: string) =>
  new Set(triadShapes(root, scale(id))!.flatMap(shape => shape.notes.map(note => note.degree)))

test('C major G-B-E root position sits at frets 5-5-3', () => {
  const shapes = triadShapes(0, scale('major'))!
  const shape = shapes.find(s => s.stringSet === 3 && s.inversion === 'root')!
  assert.deepEqual(shape.notes.map(n => n.fret), [5, 5, 3])
  assert.deepEqual(shape.notes.map(n => n.degree), ['R', '3', '5'])
})

test('shapes repeat an octave up when they fit', () => {
  const shapes = triadShapes(0, scale('major'))!
  const key = (s: (typeof shapes)[number], offset: number) =>
    `${s.stringSet}|${s.inversion}|${s.notes.map(n => n.fret + offset).join(',')}`
  const all = new Set(shapes.map(s => key(s, 0)))
  const low = shapes.filter(s => Math.max(...s.notes.map(n => n.fret)) <= 3)
  assert.ok(low.length > 0)
  for (const s of low) assert.ok(all.has(key(s, 12)), key(s, 12))
  assert.ok(!all.has('3|root|17,17,15'))
})

test('every shape is one note per adjacent string with inversion order', () => {
  for (const id of ['major', 'natural-minor', 'locrian', 'lydian-augmented']) {
    const { third, fifth } = scaleStructure(scale(id))
    const lowest = { root: 'R', first: third, second: fifth }
    for (let root = 0; root < 12; root++) {
      const shapes = triadShapes(root, scale(id))!
      assert.equal(new Set(shapes.map(s => `${s.stringSet}|${s.inversion}`)).size, 12, `${id} ${root}`)
      for (const shape of shapes) {
        const frets = shape.notes.map(n => n.fret)
        assert.deepEqual(shape.notes.map(n => n.string), [...STRING_SETS[shape.stringSet]])
        for (const n of shape.notes) {
          assert.equal(n.pitchClass, (OPEN_STRINGS[n.string] + n.fret) % 12)
          assert.ok(n.fret >= 0 && n.fret <= 15)
        }
        assert.equal(shape.notes[0].degree, lowest[shape.inversion])
        assert.deepEqual(shape.notes.map(n => n.degree).sort(), ['R', third!, fifth!].sort())
        assert.ok(Math.max(...frets) - Math.min(...frets) <= 5)
      }
    }
  }
})

test('minor and altered triads follow the scale', () => {
  assert.deepEqual(degreesOf(9, 'natural-minor'), new Set(['R', '♭3', '5']))
  assert.deepEqual(degreesOf(0, 'locrian'), new Set(['R', '♭3', '♭5']))
  assert.deepEqual(degreesOf(0, 'lydian-augmented'), new Set(['R', '3', '♯5']))
  assert.deepEqual(degreesOf(0, 'minor-blues'), new Set(['R', '♭3', '5']))
})

test('scales without a 3rd or 5th have no triad', () => {
  assert.equal(triadShapes(0, createCustomScaleTemplate([0, 2, 5])), null)
})

test('a natural 5 wins over a compound fifth in custom scales', () => {
  const shapes = triadShapes(0, createCustomScaleTemplate([0, 4, 6, 7]))!
  assert.deepEqual(new Set(shapes.flatMap(s => s.notes.map(n => n.degree))), new Set(['R', '3', '5']))
})
