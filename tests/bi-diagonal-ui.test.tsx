import assert from 'node:assert/strict'
import test from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { BiDiagonalFretboard } from '../components/bi-diagonal-fretboard'
import { BiDiagonalVisualizer } from '../components/bi-diagonal-visualizer'
import { computeBiDiagonal } from '../lib/bi-diagonal'
import { createCustomScaleTemplate, scaleTemplateById } from '../lib/scales'

test('bi-diagonal renders both named directions and quiet Lydian context', () => {
  const html = renderToStaticMarkup(
    <BiDiagonalVisualizer root={0} scale={scaleTemplateById('lydian')!} />,
  )

  assert.match(html, /C Lydian/)
  assert.match(html, /Toward nut · lower frets/)
  assert.match(html, /Toward body · higher notes/)
  assert.match(html, />♯4</)
  assert.match(html, /marker-end="url\(#nut-arrow\)"/)
  assert.match(html, /marker-end="url\(#body-arrow\)"/)
  assert.match(html, /Guitar fretboard showing C Lydian bi-diagonal harmony/)
})

test('bi-diagonal exposes Low E, A, and D root anchors', () => {
  const html = renderToStaticMarkup(
    <BiDiagonalVisualizer root={0} scale={scaleTemplateById('major')!} />,
  )
  for (const label of ['Low E', 'A', 'D']) assert.match(html, new RegExp(`>${label}<`))
})

test('Custom missing structure is visible and never mislabeled as a selected tone', () => {
  const html = renderToStaticMarkup(
    <BiDiagonalVisualizer root={0} scale={createCustomScaleTemplate([0, 2, 9])} />,
  )
  assert.match(html, /Add a third/)
  assert.match(html, /Add a fifth/)
  assert.match(html, />3\?</)
  assert.match(html, />5\?</)
  assert.match(html, /ghost placeholders for missing third and fifth/)
})

test('bi-diagonal draws every path node', () => {
  const html = renderToStaticMarkup(
    <BiDiagonalFretboard
      results={[computeBiDiagonal(0, 0, scaleTemplateById("major")!)]}
      scale={scaleTemplateById('major')!}
      labelMode="degree"
    />,
  )
  const nut = html.match(/points="([^"]+)"[^>]*marker-end="url\(#nut-arrow\)"/)
  assert.ok(nut, 'nut path polyline')
  assert.equal(nut[1].split(' ').length, 6)
})

test('bi-diagonal Show all draws both paths from every root anchor with string labels', () => {
  const major = scaleTemplateById('major')!
  const html = renderToStaticMarkup(
    <BiDiagonalFretboard
      results={[0, 1, 2].map((string) => computeBiDiagonal(0, string, major))}
      scale={major}
      labelMode="degree"
    />,
  )
  assert.equal(html.match(/marker-end="url\(#nut-arrow\)"/g)?.length, 3)
  assert.equal(html.match(/marker-end="url\(#body-arrow\)"/g)?.length, 3)
  const labels = [...html.matchAll(/data-anchor-label="([^"]+)"/g)].map((m) => m[1])
  for (const string of ['Low E', 'A', 'D']) assert.ok(labels.includes(string), labels.join(','))
})

test('bi-diagonal exposes a Show all switch for the root anchors', () => {
  const html = renderToStaticMarkup(<BiDiagonalVisualizer root={0} scale={scaleTemplateById('major')!} />)
  assert.match(html, /role="switch"[^>]*aria-label="Show all root anchors"|aria-label="Show all root anchors"[^>]*role="switch"/)
})

test('bi-diagonal anchor chips are not announced as pressed while Show all is on', async () => {
  const { BiDiagonalAnchorChips } = await import('../components/bi-diagonal-visualizer')
  const html = renderToStaticMarkup(<BiDiagonalAnchorChips anchorString={2} showAll onSelect={() => {}} />)
  assert.doesNotMatch(html, /aria-pressed="true"/)
})

test('bi-diagonal offers a Body path choice', () => {
  const html = renderToStaticMarkup(<BiDiagonalVisualizer root={0} scale={scaleTemplateById('major')!} />)
  assert.match(html, /Body path/)
  assert.match(html, /aria-pressed="true"[^>]*>Diagonal</)
  assert.match(html, />Along string</)
})
