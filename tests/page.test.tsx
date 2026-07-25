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
    /Choose one root and scale, then see it through CAGED windows, playable fingerings, two R–3–5 directions, and a compact recall exercise/,
  )
  assert.match(html, /href="#recall-geometry"/)
  assert.match(html, /See the shape\. Hide it\. Rebuild it\./)
  assert.match(html, /href="#\/maps"/)
  assert.match(html, /href="#\/through-changes"/)
  assert.match(html, /src="\/icon\.svg"/)
  assert.match(html, /href="#main-content"/)
  assert.match(html, /id="main-content"/)
  assert.match(html, /Fretboard maps/)
  assert.match(html, /Through changes/)
  assert.ok(
    html.indexOf('Learn the whole fretboard') <
      html.indexOf('Fretboard geometry, visualized'),
  )
})
