import assert from 'node:assert/strict'
import test from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { FindPractice } from '../components/find-practice'
import { SCALE_TEMPLATES } from '../lib/scales'

test('the Find header names the key, scale and shape being practiced', () => {
  const dorian = SCALE_TEMPLATES.find(scale => scale.label === 'Dorian')!
  const html = renderToStaticMarkup(<FindPractice root={7} scale={dorian} shapes={['C']} onClose={() => {}} />)
  assert.match(html, />G Dorian · C shape</)
})
