import assert from 'node:assert/strict'
import test from 'node:test'
import { ANCHOR_STRINGS, computeFingering, type FingerId } from '../lib/fingering'

const MAJOR_DEGREES = ['R', '2', '3', '4', '5', '6', '7']

test('fingers 2 and 3 expose all major-scale degrees inside four frets', () => {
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
        assert.equal(result.windowEnd - result.windowStart, 3)
      }
    }
  }
})
