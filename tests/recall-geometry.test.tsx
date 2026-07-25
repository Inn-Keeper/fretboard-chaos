import assert from 'node:assert/strict'
import test from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import {
  RecallVisualizer,
  computeRecallGeometry,
} from '../components/recall-visualizer'
import { scaleTemplateById } from '../lib/scales'

const major = scaleTemplateById('major')!

test('recall difficulty progressively adds scale tones around one anchor', () => {
  const octaves = computeRecallGeometry(0, 0, major, 'octaves')
  const chordTones = computeRecallGeometry(0, 0, major, 'chord-tones')
  const fullScale = computeRecallGeometry(0, 0, major, 'full-scale')

  assert.deepEqual(new Set(octaves.notes.map((note) => note.degree)), new Set(['R']))
  assert.deepEqual(
    new Set(chordTones.notes.map((note) => note.degree)),
    new Set(['R', '3', '5']),
  )
  assert.ok(octaves.notes.length < chordTones.notes.length)
  assert.ok(chordTones.notes.length < fullScale.notes.length)
  assert.equal(chordTones.notes.filter((note) => note.isAnchor).length, 1)
})

test('recall uses three adjacent strings and keeps the anchor inside its six-fret window', () => {
  const geometry = computeRecallGeometry(6, 2, major, 'full-scale')

  assert.deepEqual(geometry.strings, [2, 3, 4])
  assert.equal(geometry.windowEnd - geometry.windowStart + 1, 6)
  assert.ok(geometry.rootFret >= geometry.windowStart)
  assert.ok(geometry.rootFret <= geometry.windowEnd)
  assert.ok(geometry.notes.every((note) => geometry.strings.includes(note.string)))
})

test('recall board exposes the memory loop and compact default figure', () => {
  const html = renderToStaticMarkup(<RecallVisualizer root={0} scale={major} />)

  assert.match(html, /C Ionian/)
  assert.match(html, />Study</)
  assert.match(html, />Recall</)
  assert.match(html, />Reveal</)
  assert.match(html, />Octaves</)
  assert.match(html, />Chord tones</)
  assert.match(html, />Full scale</)
  assert.match(html, /C Ionian recall figure in study phase/)
})
