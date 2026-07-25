import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import test from 'node:test'

test('the static shell contains the app root and public metadata', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')

  assert.match(html, /<div id="root"><\/div>/)
  assert.match(html, /Fretboard — Learn the neck\. Make it move\./)
  assert.match(html, /name="description"/)
  assert.match(html, /property="og:image" content="\/og-image\.png"/)
  assert.match(html, /property="og:site_name" content="Fretboard"/)
  assert.match(html, /name="twitter:card" content="summary_large_image"/)
  assert.match(html, /application\/ld\+json/)
  assert.match(html, /href="\/icon\.svg"/)
  assert.ok(existsSync(new URL('../public/og-image.png', import.meta.url)))
  assert.ok(existsSync(new URL('../public/robots.txt', import.meta.url)))
  assert.match(html, /src="\/main\.tsx"/)
})
