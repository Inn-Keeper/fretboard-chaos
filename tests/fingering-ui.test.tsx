import assert from 'node:assert/strict'
import test from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { FingeringFretboard } from '../components/fingering-fretboard'
import { FingeringVisualizer } from '../components/fingering-visualizer'
import {
  computeAllFingerings,
  computeFingering,
  computeTraditionalPositions,
} from '../lib/fingering'
import { POSITION_COLORS } from '../lib/music'
import { scaleTemplateById } from '../lib/scales'

test('the fingering view exposes scale families and the default 3NPS geometry', () => {
  const html = renderToStaticMarkup(
    <FingeringVisualizer root={9} scale={scaleTemplateById('major')!} />,
  )

  assert.match(html, /Fingering Geometry/)
  assert.match(html, /3 notes per string/)
  assert.match(html, /Other scale tones/)
  assert.match(html, /Octave pair/)
  assert.match(html, /Octave groups only/)
  assert.match(html, /Traditional position reference/)
  assert.match(html, /Show all positions/)
  assert.match(html, />18</)
  assert.match(html, /Guitar fretboard showing A Ionian scale fingering geometry/)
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
  assert.doesNotMatch(single, /stroke-dasharray="4 4"/)
  assert.doesNotMatch(single, /fill-opacity/)
})

test('fingering boards outline consecutive octave pairs across two strings', () => {
  const html = renderToStaticMarkup(
    <FingeringFretboard
      results={[computeFingering(0, 0, 3)]}
      labelMode="degree"
      showAll={false}
    />,
  )

  assert.match(html, /data-octave-pair="0:8-2:10"/)
  assert.match(html, /data-octave-pair="2:10-4:13"/)
  assert.match(html, /data-octave-guide="2:10"/)
  assert.match(html, /data-octave-guide="4:13"/)
})

test('octaves-only mode repeats the first two-string scale figure', () => {
  const html = renderToStaticMarkup(
    <FingeringFretboard
      results={[computeFingering(0, 0, 1)]}
      labelMode="degree"
      showAll={false}
      octavesOnly
    />,
  )

  assert.match(html, /C Major repeated two-string octave groups/)
  assert.match(html, /data-octave-group="0-1"/)
  assert.match(html, /data-octave-group="2-3"/)
  assert.match(html, /data-octave-group="4-5"/)
  assert.doesNotMatch(html, /<polygon/)
  assert.equal(html.match(/data-fingering-note="R"/g)?.length, 3)
  assert.equal(html.match(/data-fingering-note="6"/g)?.length, 3)
})

test('octaves-only mode preserves finger labels from the selected geometry', () => {
  const html = renderToStaticMarkup(
    <FingeringFretboard
      results={[computeFingering(0, 0, 3)]}
      labelMode="finger"
      showAll={false}
      octavesOnly
    />,
  )

  assert.match(html, /data-octave-group="4-5"/)
  assert.equal(html.match(/data-fingering-finger="1"/g)?.length, 6)
  assert.equal(html.match(/data-fingering-finger="2"/g)?.length, 6)
  assert.equal(html.match(/data-fingering-finger="3"/g)?.length, 6)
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

test('traditional references show the nearest position and neighboring exits', () => {
  const scale = scaleTemplateById('major')!
  const html = renderToStaticMarkup(
    <FingeringFretboard
      results={[computeFingering(0, 0, 1, scale)]}
      labelMode="degree"
      showAll={false}
      traditionalPositions={computeTraditionalPositions(0, scale)}
    />,
  )

  assert.match(html, /and traditional position reference/)
  assert.equal(html.match(/data-traditional-position=/g)?.length, 3)
  assert.match(html, /data-traditional-overlap="true"/)
  assert.match(html, /data-position-exit="true"/)
  assert.match(html, /· 3NPS/)
})

test('traditional references can show every scale position at once', () => {
  const scale = scaleTemplateById('major')!
  const result = computeFingering(0, 0, 1, scale)
  const positions = computeTraditionalPositions(0, scale)
  const html = renderToStaticMarkup(
    <FingeringFretboard
      results={[result]}
      labelMode="degree"
      showAll={false}
      traditionalPositions={positions}
      showAllTraditional
    />,
  )
  const expectedNotes = new Set(
    [...positions.flatMap((position) => position.notes), ...result.notes].map(
      (note) => `${note.string}-${note.fret}`,
    ),
  ).size

  assert.match(html, /and all traditional position references/)
  assert.equal(html.match(/data-traditional-position=/g)?.length, 7)
  assert.equal(html.match(/data-traditional-window=/g)?.length, 7)
  assert.equal(html.match(/stroke-dasharray="4 4"/g)?.length, 7)
  assert.equal(html.match(/data-fingering-note=/g)?.length, expectedNotes)
  assert.ok(expectedNotes > result.notes.length)
  assert.equal(new Set(POSITION_COLORS).size, 7)
  for (const color of POSITION_COLORS) {
    assert.ok(html.includes(`data-position-color="${color}"`))
  }
  POSITION_COLORS.forEach((color, index) => {
    assert.ok(
      html.includes(
        `data-position-group="${index + 1}" data-position-color="${color}"`,
      ),
    )
  })
  for (const [index, degree] of ['R', '2', '3', '4', '5', '6', '7'].entries()) {
    const notes =
      html.match(
        new RegExp(`<g[^>]*data-fingering-note="${degree}"[^>]*>`, 'g'),
      ) ?? []
    assert.ok(notes.length > 0)
    assert.ok(
      notes.every((note) =>
        note.includes(`data-position-group="${index + 1}"`),
      ),
    )
  }
  assert.match(html, /P1 · R · 3NPS/)
  assert.match(html, /P7 · 7 · 3NPS/)
  assert.doesNotMatch(html, /data-position-exit="true"/)
})
