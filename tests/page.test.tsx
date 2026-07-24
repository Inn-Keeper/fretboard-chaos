import assert from 'node:assert/strict'
import test from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import Page from '../app/page'

test('the footer credits Dalton Castro and links his profiles and band', () => {
  const html = renderToStaticMarkup(<Page />)

  assert.match(html, /Developed by Dalton Castro/)
  assert.ok(html.includes('href="https://se.linkedin.com/in/dalton-castro-5a724963"'))
  assert.ok(html.includes('href="https://github.com/Inn-Keeper"'))
  assert.ok(html.includes('href="https://ignitedband.com"'))
})
