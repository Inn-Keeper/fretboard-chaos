import assert from 'node:assert/strict'
import test from 'node:test'
import { findTargets } from '../components/find-practice'
import { notesForCagedShape } from '../lib/caged-scale'
import { SHAPE_ORDER } from '../lib/music'
import { SCALE_TEMPLATES, createCustomScaleTemplate } from '../lib/scales'

test('Find offers playable degrees in each selected window', () => {
  for (const scale of [...SCALE_TEMPLATES, createCustomScaleTemplate([0, 1])]) {
    for (let root = 0; root < 12; root++) {
      for (const shape of SHAPE_ORDER) {
        const targets = findTargets(root, scale, shape)
        const notes = notesForCagedShape(shape, root, scale)
        assert.ok(targets.length > 0)
        for (const tone of targets) assert.ok(notes.some(note => note.degree === tone.degree))
      }
    }
  }
})
