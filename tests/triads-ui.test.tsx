import assert from 'node:assert/strict'
import test from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { TriadVisualizer } from '../components/triad-visualizer'
import { createCustomScaleTemplate, scaleTemplateById } from '../lib/scales'

const major = scaleTemplateById('major')!

test('the triads board exposes string sets, inversions, show all and labels', () => {
  const html = renderToStaticMarkup(<TriadVisualizer root={0} scale={major} />)
  assert.match(html, /Triads/)
  for (const label of ['E-A-D', 'A-D-G', 'D-G-B', 'G-B-E', 'Root', '1st', '2nd', 'Degrees', 'Notes'])
    assert.match(html, new RegExp(`>${label}<`))
  assert.match(html, /role="switch"[^>]*aria-label="Show all triads"|aria-label="Show all triads"[^>]*role="switch"/)
})

test('by default only the G-B-E root-position shapes are drawn', () => {
  const html = renderToStaticMarkup(<TriadVisualizer root={0} scale={major} />)
  const shapes = [...html.matchAll(/data-triad-shape="([^"]+)"/g)].map(m => m[1])
  assert.ok(shapes.length > 0)
  assert.ok(shapes.every(s => s === '3-root'), shapes.join(','))
  assert.match(html, /Guitar fretboard showing C Ionian triads/)
})

test('a scale without a 5th has no triad', () => {
  const html = renderToStaticMarkup(<TriadVisualizer root={0} scale={createCustomScaleTemplate([0, 2, 5])} />)
  assert.match(html, /has no triad/)
  assert.doesNotMatch(html, /data-triad-shape/)
})

test('compound fifths show only the fifth half as a degree label', () => {
  const html = renderToStaticMarkup(<TriadVisualizer root={0} scale={createCustomScaleTemplate([0, 4, 6])} />)
  assert.doesNotMatch(html, />♯4\/♭5</)
  assert.match(html, />♭5</)
})
