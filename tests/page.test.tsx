import assert from 'node:assert/strict'
import test from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import App from '../src/App'

test('the footer credits Dalton Castro and links his profiles and band', () => {
  const html = renderToStaticMarkup(<App />)

  assert.match(html, /Developed by Dalton Castro/)
  assert.ok(html.includes('href="https://se.linkedin.com/in/dalton-castro-5a724963"'))
  assert.ok(html.includes('href="https://github.com/Inn-Keeper"'))
  assert.ok(html.includes('href="https://ignitedband.com"'))
  assert.match(
    html,
    /Choose one root and scale, then see it through CAGED windows, playable fingerings, and two R–3–5 directions across the neck/,
  )
})
