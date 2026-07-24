import assert from 'node:assert/strict'
import test from 'node:test'
import { computeBiDiagonal } from '../lib/bi-diagonal'
import { createCustomScaleTemplate, scaleTemplateById } from '../lib/scales'

test('both paths repeat R, third, fifth while moving in opposite fret directions', () => {
  const result = computeBiDiagonal(0, 2, scaleTemplateById('major')!)

  assert.equal(result.anchor.string, 2)
  assert.equal(result.anchor.degree, 'R')
  assert.deepEqual(
    result.nut.nodes.slice(0, 4).map((node) => node.degree),
    ['R', '3', '5', 'R'],
  )
  assert.deepEqual(
    result.body.nodes.slice(0, 4).map((node) => node.degree),
    ['R', '3', '5', 'R'],
  )
  assert.ok(
    result.nut.nodes.slice(1).every((node, index) => node.fret < result.nut.nodes[index].fret),
  )
  assert.ok(
    result.body.nodes
      .slice(1)
      .every((node, index) => node.fret > result.body.nodes[index].fret),
  )
})

test('the anchor control supports Low E, A, and D strings', () => {
  const scale = scaleTemplateById('mixolydian')!
  for (const string of [0, 1, 2]) {
    const result = computeBiDiagonal(7, string, scale)
    assert.equal(result.anchor.string, string)
    assert.equal(result.anchor.pitchClass, 7)
  }
})

test('altered templates preserve their structural third and fifth qualities', () => {
  const diminished = computeBiDiagonal(
    0,
    2,
    scaleTemplateById('half-diminished-pentatonic')!,
  )
  assert.deepEqual(diminished.structure, { third: '♭3', fifth: '♭5' })

  const augmented = computeBiDiagonal(
    0,
    2,
    scaleTemplateById('augmented-major-7-pentatonic')!,
  )
  assert.deepEqual(augmented.structure, { third: '3', fifth: '♯5' })
})

test('Custom formulas report missing structure without inventing degrees', () => {
  const result = computeBiDiagonal(0, 2, createCustomScaleTemplate([0, 2, 9]))
  assert.deepEqual(result.missing, ['third', 'fifth'])
  assert.ok(result.nut.nodes.some((node) => node.ghost === 'third'))
  assert.ok(result.nut.nodes.some((node) => node.ghost === 'fifth'))
  assert.ok(result.nut.nodes.every((node) => node.degree === 'R' || node.degree === null))
})

test('context notes belong to the selected scale but not its triad spine', () => {
  const result = computeBiDiagonal(0, 2, scaleTemplateById('lydian')!)
  assert.ok(result.context.some((note) => note.degree === '♯4'))
  assert.ok(result.context.every((note) => !['R', '3', '5'].includes(note.degree)))
})
