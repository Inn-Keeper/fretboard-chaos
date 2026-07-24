import assert from 'node:assert/strict'
import test from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { CustomScaleBuilder } from '../components/custom-scale-builder'
import { ScaleSelector } from '../components/scale-selector'

test('scale selector exposes families and only the active family variants', () => {
  const minor = renderToStaticMarkup(
    <ScaleSelector
      family="minor"
      templateId="natural-minor"
      onFamilyChange={() => {}}
      onTemplateChange={() => {}}
    />,
  )

  for (const family of ['Major', 'Minor', 'Pentatonic', 'Custom']) {
    assert.match(minor, new RegExp(`>${family}<`))
  }
  assert.match(minor, />Natural</)
  assert.match(minor, />Harmonic</)
  assert.match(minor, />Melodic</)
  assert.doesNotMatch(minor, />Major 7</)
  assert.match(minor, /aria-pressed="true"[^>]*>Minor</)

  const major = renderToStaticMarkup(
    <ScaleSelector
      family="major"
      templateId="mixolydian"
      onFamilyChange={() => {}}
      onTemplateChange={() => {}}
    />,
  )
  for (const variant of ['Natural', 'Lydian', 'Mixolydian', 'Harmonic Major']) {
    assert.match(major, new RegExp(`>${variant}<`))
  }
})

test('custom builder locks the root and previews the formula in pitch order', () => {
  const html = renderToStaticMarkup(
    <CustomScaleBuilder
      selectedSemitones={[0, 3, 5, 7, 10]}
      onChange={() => {}}
    />,
  )

  assert.match(html, /disabled=""[^>]*aria-pressed="true"[^>]*>R</)
  assert.match(html, />♯5\/♭6</)
  assert.match(html, /Formula/)
  assert.match(html, /R · ♭3 · 4 · 5 · ♭7/)
  assert.match(html, /2 notes per string/)
})

test('custom builder prevents removal of the final non-root tone', () => {
  const html = renderToStaticMarkup(
    <CustomScaleBuilder selectedSemitones={[0, 7]} onChange={() => {}} />,
  )

  assert.match(html, /disabled=""[^>]*aria-pressed="true"[^>]*>5</)
})
