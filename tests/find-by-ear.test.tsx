import assert from 'node:assert/strict'
import test from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { FindByEar } from '../components/find-by-ear'
import { ASCENDING_INTERVALS, nextInterval } from '../lib/ear-training'
import { computeGuideTonePath } from '../lib/voice-leading'

test('Find by ear offers both exercises with a chord ready to hear', () => {
  const html = renderToStaticMarkup(<FindByEar />)
  assert.match(html, /Chord tones/)
  assert.match(html, /Intervals/)
  assert.match(html, />Dm7</)
  assert.match(html, />Listen</)
  assert.match(html, /G string/)
  assert.match(html, /B string/)
})

test('Through changes hands off the destination chord and the selected strings', () => {
  const strings = [2, 3] as const
  const chord = computeGuideTonePath(0, 'major-251', strings)[1]
  const html = renderToStaticMarkup(<FindByEar handoff={{ chord, strings, volume: 1 }} />)
  assert.match(html, />G7</)
  assert.match(html, /D string/)
  assert.match(html, /G string/)
  assert.doesNotMatch(html, /B string/)
  assert.match(html, /href="#\/through-changes"/)
})

test('interval selection covers one semitone through an octave and skips repeats', () => {
  const count = ASCENDING_INTERVALS.length
  assert.equal(nextInterval(null, 0), 1)
  assert.equal(nextInterval(null, 0.999), 12)
  for (let previous = 1; previous <= count; previous++) {
    const distances = Array.from({ length: count - 1 }, (_, index) =>
      nextInterval(previous, index / (count - 1)),
    )
    assert.deepEqual(distances, Array.from({ length: count }, (_, index) => index + 1)
      .filter((distance) => distance !== previous))
  }
})
