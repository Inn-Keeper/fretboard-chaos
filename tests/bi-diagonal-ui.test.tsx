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
      result={computeBiDiagonal(0, 0, scaleTemplateById('major')!)}
      scale={scaleTemplateById('major')!}
      labelMode="degree"
    />,
  )
  const nut = html.match(/points="([^"]+)"[^>]*marker-end="url\(#nut-arrow\)"/)
  assert.ok(nut, 'nut path polyline')
  assert.equal(nut[1].split(' ').length, 6)
})
