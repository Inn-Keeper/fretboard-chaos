import assert from 'node:assert/strict'
import test from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { FingeringVisualizer } from '../components/fingering-visualizer'

test('the fingering view explains major-scale and 3NPS geometry', () => {
  const html = renderToStaticMarkup(<FingeringVisualizer />)

  assert.match(html, /Major-scale geometry/)
  assert.match(html, /3 notes per string/)
  assert.match(html, /Other scale tones/)
  assert.match(html, />18</)
})
