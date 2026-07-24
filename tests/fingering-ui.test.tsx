import assert from 'node:assert/strict'
import test from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { FingeringFretboard } from '../components/fingering-fretboard'
import { FingeringVisualizer } from '../components/fingering-visualizer'
import { computeAllFingerings, computeFingering } from '../lib/fingering'

test('the fingering view explains major-scale and 3NPS geometry', () => {
  const html = renderToStaticMarkup(<FingeringVisualizer />)

  assert.match(html, /Major-scale geometry/)
  assert.match(html, /3 notes per string/)
  assert.match(html, /Other scale tones/)
  assert.match(html, />18</)
})

test('Show All uses dashed outlines while a single fingering stays solid', () => {
  const showAll = renderToStaticMarkup(
    <FingeringFretboard
      results={computeAllFingerings(0, 0)}
      labelMode="degree"
      showAll
    />,
  )
  const single = renderToStaticMarkup(
    <FingeringFretboard
      results={[computeFingering(0, 0, 3)]}
      labelMode="degree"
      showAll={false}
    />,
  )

  assert.equal(showAll.match(/rx="16"/g)?.length, 3)
  assert.equal(showAll.match(/stroke-dasharray="4 4"/g)?.length, 3)
  assert.equal(showAll.match(/fill="transparent"/g)?.length, 3)
  assert.equal(showAll.match(/stroke-opacity="0.5"/g)?.length, 3)
  assert.doesNotMatch(showAll, /fill-opacity/)
  assert.doesNotMatch(showAll, /<polygon/)
  assert.match(single, /<polygon/)
  assert.doesNotMatch(single, /stroke-dasharray/)
  assert.doesNotMatch(single, /fill-opacity/)
})
