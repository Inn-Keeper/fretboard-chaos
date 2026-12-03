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
  assert.match(html, /How CAGED works/)
  assert.match(html, /Learn the neck\. Make it move\./)
  assert.match(html, /href="#recall-geometry"/)
  assert.match(html, /Recall Geometry/)
  assert.match(html, /href="#\/maps"/)
  assert.match(html, /href="#\/through-changes"/)
  assert.match(html, /src="\/icon\.svg"/)
  assert.match(html, /href="#main-content"/)
  assert.match(html, /id="main-content"/)
  assert.match(html, /Fretboard maps/)
  assert.match(html, /Through changes/)
  assert.match(html, /href="#\/find-by-ear"/)
  assert.ok(
    html.indexOf('Fretboard maps') <
      html.indexOf('Find C'),
  )
})
