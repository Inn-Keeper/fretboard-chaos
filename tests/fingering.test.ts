import assert from 'node:assert/strict'
import test from 'node:test'
import { ANCHOR_STRINGS, computeFingering, type FingerId } from '../lib/fingering'

const MAJOR_DEGREES = ['R', '2', '3', '4', '5', '6', '7']

test('fingers 2 and 3 expose all major-scale degrees inside compact positions', () => {
  for (let root = 0; root < 12; root++) {
    for (const anchorString of ANCHOR_STRINGS) {
      for (const startFinger of [2, 3] as FingerId[]) {
        const result = computeFingering(root, anchorString, startFinger)
        const anchor = result.notes.find((note) => note.isAnchor)

        assert.equal(anchor?.finger, startFinger)
        assert.deepEqual(
          [...new Set(result.notes.map((note) => note.degree))].sort(),
          [...MAJOR_DEGREES].sort(),
        )
        assert.ok(result.notes.every((note) => note.fret >= result.windowStart))
        assert.ok(result.notes.every((note) => note.fret <= result.windowEnd))
        assert.equal(result.windowEnd - result.windowStart, startFinger === 3 ? 4 : 3)
      }
    }
  }
})

test('finger 3 includes the A-string 2 when C is anchored on low E', () => {
  const result = computeFingering(0, 0, 3)
  const second = result.notes.find((note) => note.string === 1 && note.degree === '2')

  assert.equal(second?.fret, 5)
  assert.equal(result.notes.find((note) => note.isAnchor)?.finger, 3)
})

test('finger 1 produces three scale notes per string from the anchor upward', () => {
  for (let root = 0; root < 12; root++) {
    for (const anchorString of ANCHOR_STRINGS) {
      const result = computeFingering(root, anchorString, 1)
      const strings = new Map<number, typeof result.notes>()

      for (const note of result.notes) {
        strings.set(note.string, [...(strings.get(note.string) ?? []), note])
      }

      assert.equal(result.pattern, 'three-notes-per-string')
      assert.deepEqual([...strings.keys()], [0, 1, 2, 3, 4, 5].slice(anchorString))
      assert.ok([...strings.values()].every((notes) => notes.length === 3))
      assert.ok([...strings.values()].every((notes) => notes[0].finger === 1))
      assert.ok([...strings.values()].every((notes) => notes[2].finger === 4))
      assert.equal(result.notes.find((note) => note.isAnchor)?.finger, 1)
      assert.ok(result.notes.every((note) => note.fret <= 18))
    }
  }
})
