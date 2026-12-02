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

  for (const path of [result.nut, result.body]) {
    assert.equal(path.nodes[0].string, 2)
    assert.equal(path.nodes[0].degree, 'R')
  }
  assert.deepEqual(
    result.nut.nodes.slice(0, 3).map((node) => node.degree),
    ['R', '3', '5'],
  )
  // The body path takes whichever triad tone is next up, so only its root is fixed.
  assert.equal(result.body.nodes[0].degree, 'R')
  assert.ok(result.body.nodes.every((node) => ['R', '3', '5'].includes(node.degree!)))
  assert.ok(result.nut.nodes.at(-1)!.fret < result.nut.nodes[0].fret)
  assert.ok(result.body.nodes.at(-1)!.fret > result.body.nodes[0].fret)
})

test('path selection avoids a cleaner-looking step that would truncate the triad', () => {
  const result = computeBiDiagonal(4, 0, scaleTemplateById('natural-minor')!)

  assert.deepEqual(
    result.nut.nodes.slice(0, 3).map((node) => node.degree),
    ['R', '♭3', '5'],
  )
})

test('the anchor control supports Low E, A, and D strings', () => {
  const scale = scaleTemplateById('mixolydian')!
  for (const string of [0, 1, 2]) {
    const result = computeBiDiagonal(7, string, scale)
    for (const path of [result.nut, result.body]) {
      assert.equal(path.nodes[0].string, string)
      assert.equal(path.nodes[0].pitchClass, 7)
    }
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

test('paths climb strings in order and follow their fret direction', () => {
  for (const scale of SCALE_TEMPLATES) {
    for (let root = 0; root < 12; root++) {
      for (const anchorString of ANCHOR_STRINGS) {
        const result = computeBiDiagonal(root, anchorString, scale)
        for (const path of [result.nut, result.body]) {
          const sign = path.direction === 'nut' ? -1 : 1
          const nodes = path.nodes.filter((node) => node.pitchClass !== null)
          nodes.slice(1).forEach((b, index) => {
            const a = nodes[index]
            const label = `${scale.id} root ${root} string ${anchorString} ${path.direction} step ${index}`
            const climb = b.string - a.string
            assert.equal(climb, 1, label)
            assert.ok(absolutePitch(b) > absolutePitch(a), label)
            // The B string sits a semitone closer, so G → B may move one fret back.
            assert.ok(sign * (b.fret - a.fret) >= (a.string === 3 && b.string === 4 ? -1 : 0), label)
          })
        }
      }
    }
  }
})

test('C major nut path from low E covers every string', () => {
  const result = computeBiDiagonal(0, 0, scaleTemplateById('major')!)
  assert.deepEqual(result.nut.nodes.map((node) => [node.string, node.fret]), [
    [0, 8], [1, 7], [2, 5], [3, 5], [4, 5], [5, 3],
  ])
})

test('major nut paths reach high E from every anchor', () => {
  for (let root = 0; root < 12; root++) {
    for (const anchorString of ANCHOR_STRINGS) {
      const result = computeBiDiagonal(root, anchorString, scaleTemplateById('major')!)
      assert.equal(result.nut.nodes.at(-1)!.string, 5, `root ${root} string ${anchorString}`)
    }
  }
})

test('Custom formulas ghost only the structural tone they omit', () => {
  const withoutThird = computeBiDiagonal(0, 2, createCustomScaleTemplate([0, 2, 7]))
  assert.deepEqual(withoutThird.missing, ['third'])
  assert.ok(withoutThird.nut.nodes.some((node) => node.ghost === 'third'))
  assert.ok([...withoutThird.nut.nodes, ...withoutThird.body.nodes].every((node) => node.ghost !== 'fifth'))

  const withoutFifth = computeBiDiagonal(0, 2, createCustomScaleTemplate([0, 4, 9]))
  assert.deepEqual(withoutFifth.missing, ['fifth'])
  assert.ok(withoutFifth.nut.nodes.some((node) => node.ghost === 'fifth'))
  assert.ok([...withoutFifth.nut.nodes, ...withoutFifth.body.nodes].every((node) => node.ghost !== 'third'))
})

test('both paths fan out from the root and reach high E in major', () => {
  for (let root = 0; root < 12; root++) {
    for (const anchorString of ANCHOR_STRINGS) {
      const result = computeBiDiagonal(root, anchorString, scaleTemplateById('major')!)
      for (const path of [result.nut, result.body]) {
        assert.equal(path.nodes.at(-1)!.string, 5, `root ${root} string ${anchorString} ${path.direction}`)
      }
    }
  }
})

test('C major body path from the D string climbs one string per note', () => {
  const result = computeBiDiagonal(0, 2, scaleTemplateById('major')!)
  assert.deepEqual(result.body.nodes.map((node) => [node.string, node.fret, node.degree]), [
    [2, 10, 'R'], [3, 12, '5'], [4, 13, 'R'], [5, 15, '5'],
  ])
})

test('the along-string body path keeps R, 3rd, 5th on each string', () => {
  const result = computeBiDiagonal(0, 2, scaleTemplateById('major')!, 'string')
  assert.deepEqual(result.body.nodes.map((node) => [node.string, node.fret, node.degree]), [
    [2, 10, 'R'], [2, 14, '3'], [2, 17, '5'], [3, 17, 'R'], [4, 17, '3'],
  ])
  assert.deepEqual(result.nut, computeBiDiagonal(0, 2, scaleTemplateById('major')!).nut)
})

test('along-string body paths never skip or return to a string and keep a full triad', () => {
  for (const scale of SCALE_TEMPLATES) {
    for (let root = 0; root < 12; root++) {
      for (const anchorString of ANCHOR_STRINGS) {
        const { body } = computeBiDiagonal(root, anchorString, scale, 'string')
        const label = `${scale.id} root ${root} string ${anchorString}`
        body.nodes.slice(1).forEach((b, index) => {
          const a = body.nodes[index]
          assert.ok(b.string - a.string === 0 || b.string - a.string === 1, label)
          assert.ok(b.fret >= a.fret - (a.string === 3 && b.string === 4 ? 1 : 0), label)
        })
        if (scale.id === 'major') assert.ok(body.nodes.length >= 3, label)
      }
    }
  }
})
