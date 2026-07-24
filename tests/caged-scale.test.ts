import assert from 'node:assert/strict'
import test from 'node:test'
import { notesForCagedShape } from '../lib/caged-scale'
import { SHAPE_ORDER } from '../lib/music'
import { scaleTemplateById } from '../lib/scales'

test('every CAGED window contains only tones from the selected scale', () => {
  const lydian = scaleTemplateById('lydian')!
  const allowed = new Set(lydian.tones.map((tone) => tone.degree))

  for (const shape of SHAPE_ORDER) {
    const notes = notesForCagedShape(shape, 0, lydian)
    assert.ok(notes.length > 0, `${shape} window should contain notes`)
    assert.ok(notes.every((note) => allowed.has(note.degree)))
    assert.ok(notes.some((note) => note.degree === '♯4'), `${shape} should reveal ♯4`)
  }
})

test('CAGED windows reveal each approved Major characteristic tone', () => {
  const expected = {
    lydian: '♯4',
    mixolydian: '♭7',
    'harmonic-major': '♭6',
  } as const

  for (const [id, degree] of Object.entries(expected)) {
    const scale = scaleTemplateById(id)!
    for (const shape of SHAPE_ORDER) {
      assert.ok(
        notesForCagedShape(shape, 0, scale).some((note) => note.degree === degree),
        `${shape} ${id} window should contain ${degree}`,
      )
    }
  }
})

test('window bounds come from the positioned chord skeleton and span all strings', () => {
  const notes = notesForCagedShape('A', 0, scaleTemplateById('major')!)
  assert.deepEqual([...new Set(notes.map((note) => note.string))], [0, 1, 2, 3, 4, 5])
  assert.ok(notes.every((note) => note.fret >= 3 && note.fret <= 5))
})
