import assert from 'node:assert/strict'
import test from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { CagedVisualizer } from '../components/caged-visualizer'
import { FingeringVisualizer } from '../components/fingering-visualizer'
import { FretboardLab } from '../components/fretboard-lab'

test('both visualizers display a supplied root without rendering root selectors', () => {
  const caged = renderToStaticMarkup(<CagedVisualizer root={2} />)
  const scales = renderToStaticMarkup(<FingeringVisualizer root={2} />)

  assert.match(caged, />D <span[^>]*>major</)
  assert.match(scales, />D <span[^>]*>Major</)
  assert.doesNotMatch(caged, /Root note/)
  assert.doesNotMatch(scales, /Root note/)
})

test('the fretboard lab renders one shared root and two clearly named areas', () => {
  const html = renderToStaticMarkup(<FretboardLab />)

  assert.equal(html.match(/Root note/g)?.length, 1)
  assert.match(html, /Shared by both geometry maps/)
  assert.match(html, /Chord Geometry — CAGED/)
  assert.match(html, /Scale Geometry/)
  assert.match(html, /aria-pressed="true"[^>]*>C</)
})
