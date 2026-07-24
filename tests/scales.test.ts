import assert from 'node:assert/strict'
import test from 'node:test'
import {
  CUSTOM_DEGREE_OPTIONS,
  SCALE_TEMPLATES,
  createCustomScaleTemplate,
  scaleDisplayName,
  scaleStructure,
  scaleTemplateById,
  scaleTemplatesForFamily,
  scaleToneOf,
} from '../lib/scales'

const EXPECTED_FORMULAS: Record<string, string[]> = {
  major: ['R', '2', '3', '4', '5', '6', '7'],
  lydian: ['R', '2', '3', '♯4', '5', '6', '7'],
  mixolydian: ['R', '2', '3', '4', '5', '6', '♭7'],
  'harmonic-major': ['R', '2', '3', '4', '5', '♭6', '7'],
  'natural-minor': ['R', '2', '♭3', '4', '5', '♭6', '♭7'],
  'harmonic-minor': ['R', '2', '♭3', '4', '5', '♭6', '7'],
  'melodic-minor': ['R', '2', '♭3', '4', '5', '6', '7'],
  'major-pentatonic': ['R', '2', '3', '5', '6'],
  'major-7-pentatonic': ['R', '2', '3', '5', '7'],
  'minor-7-pentatonic': ['R', '♭3', '4', '5', '♭7'],
  'minor-6-pentatonic': ['R', '♭3', '4', '5', '6'],
  'half-diminished-pentatonic': ['R', '♭2', '♭3', '♭5', '♭7'],
  'augmented-major-7-pentatonic': ['R', '2', '3', '♯5', '7'],
}

test('the registry contains every approved scale formula and NPS behavior', () => {
  assert.equal(SCALE_TEMPLATES.length, Object.keys(EXPECTED_FORMULAS).length)

  for (const [id, formula] of Object.entries(EXPECTED_FORMULAS)) {
    const template = scaleTemplateById(id)
    assert.ok(template, `missing ${id}`)
    assert.deepEqual(template.tones.map((tone) => tone.degree), formula)
    assert.equal(template.notesPerString, formula.length <= 5 ? 2 : 3)
  }
})

test('templates can be selected by family', () => {
  assert.deepEqual(
    scaleTemplatesForFamily('major').map((template) => template.id),
    ['major', 'lydian', 'mixolydian', 'harmonic-major'],
  )
  assert.deepEqual(
    scaleTemplatesForFamily('minor').map((template) => template.id),
    ['natural-minor', 'harmonic-minor', 'melodic-minor'],
  )
  assert.equal(scaleTemplatesForFamily('pentatonic').length, 6)
})

test('scale tone lookup returns the template degree relative to any root', () => {
  const harmonicMinor = scaleTemplateById('harmonic-minor')!

  assert.equal(scaleToneOf(0, 9, harmonicMinor)?.degree, '♭3')
  assert.equal(scaleToneOf(8, 9, harmonicMinor)?.degree, '7')
  assert.equal(scaleToneOf(6, 9, harmonicMinor), null)
})

test('custom formulas stay in pitch order and choose 2NPS or 3NPS by size', () => {
  const pentatonic = createCustomScaleTemplate([11, 0, 4, 7, 2])
  const heptatonic = createCustomScaleTemplate([0, 2, 3, 5, 7, 9, 10])

  assert.deepEqual(
    pentatonic.tones.map((tone) => tone.semitones),
    [0, 2, 4, 7, 11],
  )
  assert.equal(pentatonic.notesPerString, 2)
  assert.equal(heptatonic.notesPerString, 3)
})

test('custom degree options expose the approved chromatic formula choices', () => {
  assert.deepEqual(
    CUSTOM_DEGREE_OPTIONS.map((option) => option.degree),
    ['R', '♭2', '2', '♭3', '3', '4', '♯4/♭5', '5', '♯5/♭6', '6', '♭7', '7'],
  )
})

test('scale structure preserves altered thirds and fifths without inventing tones', () => {
  assert.deepEqual(scaleStructure(scaleTemplateById('half-diminished-pentatonic')!), {
    third: '♭3',
    fifth: '♭5',
  })
  assert.deepEqual(scaleStructure(scaleTemplateById('augmented-major-7-pentatonic')!), {
    third: '3',
    fifth: '♯5',
  })
  assert.deepEqual(scaleStructure(createCustomScaleTemplate([0, 2, 9])), {
    third: null,
    fifth: null,
  })
  assert.deepEqual(scaleStructure(createCustomScaleTemplate([0, 3, 6])), {
    third: '♭3',
    fifth: '♯4/♭5',
  })
})

test('Major display names do not duplicate the word major', () => {
  assert.equal(scaleDisplayName(scaleTemplateById('major')!), 'Natural major')
  assert.equal(scaleDisplayName(scaleTemplateById('harmonic-major')!), 'Harmonic Major')
})
