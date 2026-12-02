import assert from 'node:assert/strict'
import test from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { CagedVisualizer } from '../components/caged-visualizer'
import { FingeringVisualizer } from '../components/fingering-visualizer'
import { FretboardLab } from '../components/fretboard-lab'
import { RecallVisualizer } from '../components/recall-visualizer'
import { createCustomScaleTemplate, scaleTemplateById } from '../lib/scales'

test('visualizers display the supplied shared root and scale without duplicate selectors', () => {
  const mixolydian = scaleTemplateById('mixolydian')!
  const caged = renderToStaticMarkup(<CagedVisualizer root={2} scale={mixolydian} />)
  const fingerings = renderToStaticMarkup(
    <FingeringVisualizer root={2} scale={mixolydian} />,
  )
  const recall = renderToStaticMarkup(
    <RecallVisualizer root={2} scale={mixolydian} />,
  )

  assert.match(caged, />D <span[^>]*>Mixolydian</)
  assert.match(fingerings, />D <span[^>]*>Mixolydian</)
  assert.match(recall, />D <span[^>]*>Mixolydian</)
  assert.doesNotMatch(caged, /Scale family/)
  assert.doesNotMatch(fingerings, /Scale family/)
  assert.doesNotMatch(recall, /Scale family/)
})

test('the lab renders one context and keeps every geometry section visible', () => {
  const html = renderToStaticMarkup(<FretboardLab />)

  assert.equal(html.match(/Root note/g)?.length, 1)
  assert.equal(html.match(/Scale family/g)?.length, 1)
  assert.equal(html.match(/Scale \/ mode/g)?.length, 1)
  assert.match(html, /Root and scale/)
  assert.match(html, /CAGED Scale Geometry/)
  assert.match(html, /Fingering Geometry/)
  assert.match(html, /href="#caged-scale-geometry"/)
  assert.match(html, /href="#fingering-geometry"/)
  assert.match(html, /href="#bi-diagonal-harmony"/)
  assert.match(html, /href="#recall-geometry"/)
  assert.match(html, /id="caged-scale-geometry"/)
  assert.match(html, /id="fingering-geometry"/)
  assert.match(html, /id="bi-diagonal-harmony"/)
  assert.match(html, /id="recall-geometry"/)
  assert.match(html, /id="triad-geometry"/)
  const nav = (href: string) => html.indexOf(`href="${href}"`)
  assert.match(html, /href="#triad-geometry"[^>]*>Triads</)
  assert.ok(nav('#fingering-geometry') < nav('#triad-geometry') && nav('#triad-geometry') < nav('#bi-diagonal-harmony'))
  assert.match(html, /Bi-diagonal Harmony/)
  assert.match(html, /Recall Geometry/)
  assert.equal(html.match(/Whole-neck overview/g)?.length, 4)
  assert.equal(html.match(/class="block h-auto w-full"/g)?.length, 5)
})

test('CAGED renders selected scale tones inside unfilled dashed windows', () => {
  const html = renderToStaticMarkup(
    <CagedVisualizer root={0} scale={scaleTemplateById('lydian')!} />,
  )
  assert.match(html, /C Lydian/)
  assert.match(html, /♯4/)
  assert.equal(html.match(/stroke-dasharray="4 4"/g)?.length, 5)
  assert.equal(html.match(/fill="transparent"/g)?.length, 5)
  assert.doesNotMatch(html, /fill-opacity/)
})

test('sparse Custom tones preserve the C shape skeleton outline', () => {
  const html = renderToStaticMarkup(
    <CagedVisualizer root={0} scale={createCustomScaleTemplate([0, 1])} />,
  )
  assert.match(
    html,
    /data-shape="C" data-min-fret="0" data-max-fret="3"/,
  )
})
