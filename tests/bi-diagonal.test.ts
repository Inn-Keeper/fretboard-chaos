import assert from 'node:assert/strict'
import test from 'node:test'
import { computeBiDiagonal } from '../lib/bi-diagonal'
import { ANCHOR_STRINGS, OPEN_STRING_PITCHES } from '../lib/fingering'
import {
  SCALE_TEMPLATES,
  createCustomScaleTemplate,
  scaleTemplateById,
} from '../lib/scales'

const absolutePitch = (node: { string: number; fret: number }) =>
  OPEN_STRING_PITCHES[node.string] + node.fret

test('both paths trace R, third, fifth while moving in opposite fret directions', () => {
  const result = computeBiDiagonal(0, 2, scaleTemplateById('major')!)

  assert.equal(result.anchor.string, 2)
  assert.equal(result.anchor.degree, 'R')
  assert.deepEqual(
    result.nut.nodes.slice(0, 3).map((node) => node.degree),
    ['R', '3', '5'],
  )
  assert.deepEqual(
    result.body.nodes.slice(0, 3).map((node) => node.degree),
    ['R', '3', '5'],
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

test('path selection avoids a cleaner-looking step that would truncate the triad', () => {
  const result = computeBiDiagonal(4, 0, scaleTemplateById('natural-minor')!)

  assert.deepEqual(
    result.body.nodes.slice(0, 3).map((node) => node.degree),
    ['R', '♭3', '5'],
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

test('every real path step follows its fret direction and body steps rise in pitch', () => {
  for (const scale of SCALE_TEMPLATES) {
    for (let root = 0; root < 12; root++) {
      for (const anchorString of ANCHOR_STRINGS) {
        const result = computeBiDiagonal(root, anchorString, scale)
        for (const path of [result.nut, result.body]) {
          const sign = path.direction === 'nut' ? -1 : 1
          const realNodes = path.nodes.filter((node) => node.pitchClass !== null)
          assert.ok(
            realNodes.slice(1).every(
              (node, index) =>
                sign * (node.fret - realNodes[index].fret) > 0 &&
                (path.direction === 'nut' ||
                  absolutePitch(node) > absolutePitch(realNodes[index])),
            ),
            `${scale.id} root ${root} string ${anchorString} ${path.direction}`,
          )
        }
      }
    }
  }
})

test('Custom formulas ghost only the structural tone they omit', () => {
  const withoutThird = computeBiDiagonal(0, 2, createCustomScaleTemplate([0, 2, 7]))
  assert.deepEqual(withoutThird.missing, ['third'])
  assert.ok(withoutThird.body.nodes.some((node) => node.ghost === 'third'))
  assert.ok(withoutThird.body.nodes.every((node) => node.ghost !== 'fifth'))

  const withoutFifth = computeBiDiagonal(0, 2, createCustomScaleTemplate([0, 4, 9]))
  assert.deepEqual(withoutFifth.missing, ['fifth'])
  assert.ok(withoutFifth.body.nodes.some((node) => node.ghost === 'fifth'))
  assert.ok(withoutFifth.body.nodes.every((node) => node.ghost !== 'third'))
})
