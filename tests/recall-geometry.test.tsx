import assert from 'node:assert/strict'
import test from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import {
  RecallVisualizer,
  computeRecallGeometry,
} from '../components/recall-visualizer'
import { scaleTemplateById } from '../lib/scales'

const major = scaleTemplateById('major')!
const aeolian = scaleTemplateById('natural-minor')!
const majorPentatonic = scaleTemplateById('major-pentatonic')!

test('recall difficulty progressively adds scale tones around one anchor', () => {
  const octaves = computeRecallGeometry(0, 0, major, 'octaves')
  const triadTones = computeRecallGeometry(0, 0, major, 'triad-tones')
  const seventhChord = computeRecallGeometry(0, 0, major, 'seventh-chord')
  const fullScale = computeRecallGeometry(0, 0, major, 'full-scale')

  assert.deepEqual(new Set(octaves.notes.map((note) => note.degree)), new Set(['R']))
  assert.deepEqual(
    new Set(triadTones.notes.map((note) => note.degree)),
    new Set(['R', '3', '5']),
  )
  assert.deepEqual(
    new Set(seventhChord.notes.map((note) => note.degree)),
    new Set(['R', '3', '5', '7']),
  )
  assert.ok(octaves.notes.length < triadTones.notes.length)
  assert.ok(triadTones.notes.length < seventhChord.notes.length)
  assert.ok(seventhChord.notes.length < fullScale.notes.length)
  assert.equal(seventhChord.notes.filter((note) => note.isAnchor).length, 1)
})

test('seventh chords follow the selected mode quality', () => {
  const geometry = computeRecallGeometry(4, 0, aeolian, 'seventh-chord')

  assert.deepEqual(
    new Set(geometry.notes.map((note) => note.degree)),
    new Set(['R', '♭3', '5', '♭7']),
  )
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
  assert.match(html, />Triad</)
  assert.match(html, />7th chord</)
  assert.match(html, />Full scale</)
  assert.match(html, /C Ionian recall figure in study phase/)
})

test('recall omits the seventh-chord level when the scale has no seventh', () => {
  const html = renderToStaticMarkup(
    <RecallVisualizer root={0} scale={majorPentatonic} />,
  )

  assert.doesNotMatch(html, />7th chord</)
})
