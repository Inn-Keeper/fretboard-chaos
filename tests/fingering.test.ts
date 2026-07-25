import assert from 'node:assert/strict'
import test from 'node:test'
import {
  ANCHOR_STRINGS,
  OPEN_STRING_PITCHES,
  computeAllFingerings,
  computeFingering,
  computeOctaveGroups,
  computeOctavePairs,
  computeTraditionalPositions,
  type FingerId,
} from '../lib/fingering'
import {
  SCALE_TEMPLATES,
  createCustomScaleTemplate,
} from '../lib/scales'

const MAJOR_DEGREES = ['R', '2', '3', '4', '5', '6', '7']

test('show-all fingerings share the next playable root octave near the nut', () => {
  const results = computeAllFingerings(4, 2)

  assert.deepEqual(results.map((result) => result.rootFret), [14, 14, 14])
  assert.deepEqual(
    results.map((result) => result.notes.find((note) => note.isAnchor)?.finger),
    [1, 2, 3],
  )
  assert.ok(
    results.every((result) =>
      result.notes.every((note) => note.fret >= 1 && note.fret <= 18),
    ),
  )
})

test('octave guides advance one octave across each two-string group', () => {
  assert.deepEqual(computeOctavePairs(0, 8), [
    { from: { string: 0, fret: 8 }, to: { string: 2, fret: 10 } },
    { from: { string: 2, fret: 10 }, to: { string: 4, fret: 13 } },
  ])
  assert.deepEqual(computeOctavePairs(1, 3), [
    { from: { string: 1, fret: 3 }, to: { string: 3, fret: 5 } },
    { from: { string: 3, fret: 5 }, to: { string: 5, fret: 8 } },
  ])

  for (const pair of computeOctavePairs(2, 10)) {
    assert.equal(pair.to.string - pair.from.string, 2)
    assert.equal(
      OPEN_STRING_PITCHES[pair.to.string] +
        pair.to.fret -
        (OPEN_STRING_PITCHES[pair.from.string] + pair.from.fret),
      12,
    )
  }
})

test('two-string fingering figures repeat unchanged in each higher octave', () => {
  const groups = computeOctaveGroups(computeFingering(0, 0, 1))

  assert.deepEqual(groups.map((group) => group.strings), [
    [0, 1],
    [2, 3],
    [4, 5],
  ])
  assert.deepEqual(
    groups.map((group) => group.notes.map((note) => note.degree)),
    groups.map(() => ['R', '2', '3', '4', '5', '6']),
  )
  assert.deepEqual(
    groups.map((group) => group.notes.map((note) => note.fret)),
    [
      [8, 10, 12, 8, 10, 12],
      [10, 12, 14, 10, 12, 14],
      [13, 15, 17, 13, 15, 17],
    ],
  )
})

test('octave groups preserve each selected starting-finger geometry', () => {
  for (const finger of [1, 2, 3] as FingerId[]) {
    const groups = computeOctaveGroups(computeFingering(0, 0, finger))
    const sourceDegrees = groups[0].notes.map((note) => note.degree)
    const sourceFingers = groups[0].notes.map((note) => note.finger)

    assert.equal(groups.length, 3)
    assert.ok(
      groups.every(
        (group) =>
          group.notes.map((note) => note.degree).join() === sourceDegrees.join(),
      ),
    )
    assert.ok(
      groups.every(
        (group) =>
          group.notes.map((note) => note.finger).join() === sourceFingers.join(),
      ),
    )
  }
})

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

      assert.equal(result.pattern, 'notes-per-string')
      assert.equal(result.notesPerString, 3)
      assert.deepEqual([...strings.keys()], [0, 1, 2, 3, 4, 5].slice(anchorString))
      assert.ok([...strings.values()].every((notes) => notes.length === 3))
      assert.ok([...strings.values()].every((notes) => notes[0].finger === 1))
      assert.ok([...strings.values()].every((notes) => notes[2].finger === 4))
      assert.equal(result.notes.find((note) => note.isAnchor)?.finger, 1)
      assert.ok(result.notes.every((note) => note.fret <= 18))
    }
  }
})

test('finger 1 follows each template 2NPS or 3NPS behavior', () => {
  for (const scale of SCALE_TEMPLATES) {
    for (let root = 0; root < 12; root++) {
      for (const anchorString of ANCHOR_STRINGS) {
        const result = computeFingering(root, anchorString, 1, scale)
        const notesByString = new Map<number, typeof result.notes>()

        for (const note of result.notes) {
          notesByString.set(note.string, [...(notesByString.get(note.string) ?? []), note])
        }

        assert.equal(result.pattern, 'notes-per-string')
        assert.equal(result.notesPerString, scale.notesPerString)
        assert.ok(
          [...notesByString.values()].every(
            (notes) => notes.length === scale.notesPerString,
          ),
          `${scale.id} should use ${scale.notesPerString}NPS`,
        )
        assert.ok(result.notes.every((note) => note.fret >= 1 && note.fret <= 18))
      }
    }
  }
})

test('compact positions expose the whole selected predefined scale', () => {
  for (const scale of SCALE_TEMPLATES) {
    const expected = [...scale.tones.map((tone) => tone.degree)].sort()
    for (let root = 0; root < 12; root++) {
      for (const anchorString of ANCHOR_STRINGS) {
        for (const finger of [2, 3] as FingerId[]) {
          const result = computeFingering(root, anchorString, finger, scale)
          assert.deepEqual(
            [...new Set(result.notes.map((note) => note.degree))].sort(),
            expected,
            `${scale.id}, root ${root}, string ${anchorString}, finger ${finger}`,
          )
          assert.equal(result.notes.find((note) => note.isAnchor)?.finger, finger)
        }
      }
    }
  }
})

test('sparse custom formulas remain inside the rendered fretboard', () => {
  const scale = createCustomScaleTemplate([0, 11])

  for (let root = 0; root < 12; root++) {
    for (const anchorString of ANCHOR_STRINGS) {
      const result = computeFingering(root, anchorString, 1, scale)
      assert.ok(result.notes.every((note) => note.fret >= 1 && note.fret <= 18))
    }
  }
})

test('traditional references derive complete playable NPS positions', () => {
  for (const scale of SCALE_TEMPLATES) {
    for (let root = 0; root < 12; root++) {
      const positions = computeTraditionalPositions(root, scale)
      const expectedPositions = scale.id === 'minor-blues' ? 5 : scale.tones.length

      assert.equal(positions.length, expectedPositions, scale.id)
      for (const position of positions) {
        assert.equal(
          position.notes.length,
          6 * scale.notesPerString,
          `${scale.id}, root ${root}, position ${position.index}`,
        )
        assert.ok(
          position.notes.every((note) => note.fret >= 1 && note.fret <= 18),
          `${scale.id}, root ${root}, position ${position.index}`,
        )
        for (let string = 0; string < 6; string++) {
          assert.equal(
            position.notes.filter((note) => note.string === string).length,
            scale.notesPerString,
          )
        }
      }
    }
  }
})

test('minor blues keeps five pentatonic boxes and treats the blue note as color', () => {
  const scale = SCALE_TEMPLATES.find((candidate) => candidate.id === 'minor-blues')!
  const positions = computeTraditionalPositions(0, scale)

  assert.equal(positions.length, 5)
  assert.ok(
    positions.every((position) =>
      position.notes.every((note) => note.degree !== '♭5'),
    ),
  )
  assert.ok(
    computeFingering(0, 0, 1, scale).notes.some((note) => note.degree === '♭5'),
  )
})
