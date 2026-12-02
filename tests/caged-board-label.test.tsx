import assert from 'node:assert/strict'
import test from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { Fretboard } from '../components/fretboard'
import { MAJOR_SCALE } from '../lib/scales'

const board = (shapes: ('C' | 'A' | 'G' | 'E' | 'D')[]) => renderToStaticMarkup(
  <Fretboard root={0} scale={MAJOR_SCALE} shapes={shapes} colorMode="shape" labelMode="degree" showOutlines />,
)

test('the CAGED board label names the visible shapes and their fret span', () => {
  assert.match(board(['C']), /aria-label="Guitar fretboard showing C Ionian in the CAGED C shape, frets 0–\d+"/)
  assert.match(board(['C', 'A']), /in CAGED C and A shapes, frets 0–\d+"/)
})

test('the CAGED board label stays general with no shapes selected', () => {
  assert.match(board([]), /aria-label="Guitar fretboard showing C Ionian in CAGED scale windows"/)
})
