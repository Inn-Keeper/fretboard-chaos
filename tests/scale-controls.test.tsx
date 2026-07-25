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
  for (const mode of ['Aeolian', 'Dorian', 'Phrygian', 'Locrian']) {
    assert.match(minor, new RegExp(`>${mode}<`))
  }
  for (const group of ['Diatonic', 'Harmonic minor', 'Melodic minor']) {
    assert.match(minor, new RegExp(`>${group}<`))
  }
  assert.match(minor, />Parent scale</)
  assert.doesNotMatch(minor, />Phrygian dominant</)
  assert.doesNotMatch(minor, />Altered</)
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
  for (const variant of ['Ionian', 'Lydian', 'Mixolydian']) {
    assert.match(major, new RegExp(`>${variant}<`))
  }
  assert.doesNotMatch(major, />Harmonic Major</)
  assert.match(major, />Scale \/ mode</)

  const harmonicMinor = renderToStaticMarkup(
    <ScaleSelector
      family="minor"
      templateId="phrygian-dominant"
      onFamilyChange={() => {}}
      onTemplateChange={() => {}}
    />,
  )
  for (const mode of ['Harmonic minor', 'Phrygian dominant', 'Lydian ♯2']) {
    assert.match(harmonicMinor, new RegExp(`>${mode}<`))
  }
  assert.doesNotMatch(harmonicMinor, />Aeolian</)
  assert.doesNotMatch(harmonicMinor, />Altered</)

  const pentatonic = renderToStaticMarkup(
    <ScaleSelector
      family="pentatonic"
      templateId="minor-blues"
      onFamilyChange={() => {}}
      onTemplateChange={() => {}}
    />,
  )
  assert.match(pentatonic, />Major pentatonic</)
  assert.match(pentatonic, />Minor pentatonic</)
  assert.match(pentatonic, /aria-pressed="true"[^>]*>Minor blues</)
  for (const variant of ['Minor 7', 'Minor 6', 'Half-diminished']) {
    assert.match(pentatonic, new RegExp(`>${variant}<`))
  }
  assert.doesNotMatch(pentatonic, />Major 7</)
  assert.doesNotMatch(pentatonic, />Augmented M7</)

  const majorPentatonic = renderToStaticMarkup(
    <ScaleSelector
      family="pentatonic"
      templateId="augmented-major-7-pentatonic"
      onFamilyChange={() => {}}
      onTemplateChange={() => {}}
    />,
  )
  for (const variant of ['Major', 'Major 7', 'Augmented M7']) {
    assert.match(majorPentatonic, new RegExp(`>${variant}<`))
  }
  assert.doesNotMatch(majorPentatonic, />Minor blues</)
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
