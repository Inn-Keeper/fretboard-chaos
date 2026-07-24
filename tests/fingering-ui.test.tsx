import assert from 'node:assert/strict'
import test from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { FingeringFretboard } from '../components/fingering-fretboard'
import { FingeringVisualizer } from '../components/fingering-visualizer'
import { computeAllFingerings, computeFingering } from '../lib/fingering'
import { scaleTemplateById } from '../lib/scales'

test('the fingering view exposes scale families and the default 3NPS geometry', () => {
  const html = renderToStaticMarkup(<FingeringVisualizer root={9} />)

  assert.match(html, /Now viewing/)
  assert.match(html, /Scale family/)
  assert.match(html, />Pentatonic</)
  assert.match(html, />Custom</)
  assert.match(html, /3 notes per string/)
  assert.match(html, /Other scale tones/)
  assert.match(html, />18</)
  assert.match(html, /Guitar fretboard showing A Natural major scale fingering geometry/)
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

test('the fretboard accessibility label follows the active scale', () => {
  const scale = scaleTemplateById('minor-7-pentatonic')!
  const html = renderToStaticMarkup(
    <FingeringFretboard
      results={[computeFingering(9, 0, 1, scale)]}
      labelMode="degree"
      showAll={false}
      scaleLabel="Minor 7 pentatonic"
    />,
  )

  assert.match(html, /Guitar fretboard showing A Minor 7 pentatonic scale fingering geometry/)
  assert.match(html, />♭3</)
  assert.doesNotMatch(html, /major-scale fingering/)
})
