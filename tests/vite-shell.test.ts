import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

test('the static shell contains the app root and public metadata', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')

  assert.match(html, /<div id="root"><\/div>/)
  assert.match(html, /Fretboard — Learn the Guitar Neck with CAGED/)
  assert.match(html, /name="description"/)
  assert.match(html, /src="\/main\.tsx"/)
})
