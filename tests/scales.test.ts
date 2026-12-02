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
  dorian: ['R', '2', '♭3', '4', '5', '6', '♭7'],
  phrygian: ['R', '♭2', '♭3', '4', '5', '♭6', '♭7'],
  locrian: ['R', '♭2', '♭3', '4', '♭5', '♭6', '♭7'],
  'harmonic-minor': ['R', '2', '♭3', '4', '5', '♭6', '7'],
  'locrian-natural-6': ['R', '♭2', '♭3', '4', '♭5', '6', '♭7'],
  'ionian-sharp-5': ['R', '2', '3', '4', '♯5', '6', '7'],
  'dorian-sharp-4': ['R', '2', '♭3', '♯4', '5', '6', '♭7'],
  'phrygian-dominant': ['R', '♭2', '3', '4', '5', '♭6', '♭7'],
  'lydian-sharp-2': ['R', '♯2', '3', '♯4', '5', '6', '7'],
  'ultra-locrian': ['R', '♭2', '♭3', '♭4', '♭5', '♭6', '♭♭7'],
  'melodic-minor': ['R', '2', '♭3', '4', '5', '6', '7'],
  'dorian-flat-2': ['R', '♭2', '♭3', '4', '5', '6', '♭7'],
  'lydian-augmented': ['R', '2', '3', '♯4', '♯5', '6', '7'],
  'lydian-dominant': ['R', '2', '3', '♯4', '5', '6', '♭7'],
  'mixolydian-flat-6': ['R', '2', '3', '4', '5', '♭6', '♭7'],
  'locrian-natural-2': ['R', '2', '♭3', '4', '♭5', '♭6', '♭7'],
  altered: ['R', '♭2', '♯2', '3', '♭5', '♯5', '♭7'],
  'major-pentatonic': ['R', '2', '3', '5', '6'],
  'major-7-pentatonic': ['R', '2', '3', '5', '7'],
  'minor-7-pentatonic': ['R', '♭3', '4', '5', '♭7'],
  'minor-6-pentatonic': ['R', '♭3', '4', '5', '6'],
  'half-diminished-pentatonic': ['R', '♭2', '♭3', '♭5', '♭7'],
  'augmented-major-7-pentatonic': ['R', '2', '3', '♯5', '7'],
  'minor-blues': ['R', '♭3', '4', '♭5', '5', '♭7'],
}

test('the registry contains every approved scale formula and NPS behavior', () => {
  assert.equal(SCALE_TEMPLATES.length, Object.keys(EXPECTED_FORMULAS).length)

  for (const [id, formula] of Object.entries(EXPECTED_FORMULAS)) {
    const template = scaleTemplateById(id)
    assert.ok(template, `missing ${id}`)
    assert.deepEqual(template.tones.map((tone) => tone.degree), formula)
    assert.equal(template.notesPerString, id === 'minor-blues' || formula.length <= 5 ? 2 : 3)
  }
})

test('templates can be selected by family', () => {
  assert.deepEqual(
    scaleTemplatesForFamily('major').map((template) => template.id),
    ['major', 'lydian', 'mixolydian', 'harmonic-major'],
  )
  assert.deepEqual(
    scaleTemplatesForFamily('minor').map((template) => template.id),
    [
      'natural-minor',
      'dorian',
      'phrygian',
      'locrian',
      'harmonic-minor',
      'locrian-natural-6',
      'ionian-sharp-5',
      'dorian-sharp-4',
      'phrygian-dominant',
      'lydian-sharp-2',
      'ultra-locrian',
      'melodic-minor',
      'dorian-flat-2',
      'lydian-augmented',
      'lydian-dominant',
      'mixolydian-flat-6',
      'locrian-natural-2',
      'altered',
    ],
  )
  assert.equal(scaleTemplatesForFamily('pentatonic').length, 7)
  assert.deepEqual(
    [...new Set(scaleTemplatesForFamily('pentatonic').map((template) => template.group))],
    ['Major pentatonic modes', 'Minor pentatonic modes'],
  )
})

test('harmonic and melodic minor mode formulas are rotations of their parent scale', () => {
  const systems = [
    [
      'harmonic-minor',
      ['harmonic-minor', 'locrian-natural-6', 'ionian-sharp-5', 'dorian-sharp-4', 'phrygian-dominant', 'lydian-sharp-2', 'ultra-locrian'],
    ],
    [
      'melodic-minor',
      ['melodic-minor', 'dorian-flat-2', 'lydian-augmented', 'lydian-dominant', 'mixolydian-flat-6', 'locrian-natural-2', 'altered'],
    ],
  ] as const

  for (const [parentId, modeIds] of systems) {
    const parent = scaleTemplateById(parentId)!.tones.map((tone) => tone.semitones)
    modeIds.forEach((modeId, index) => {
      const offset = parent[index]
      const rotated = [...parent.slice(index), ...parent.slice(0, index).map((tone) => tone + 12)]
        .map((tone) => tone - offset)
      assert.deepEqual(
        scaleTemplateById(modeId)!.tones.map((tone) => tone.semitones),
        rotated,
        modeId,
      )
    })
  }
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

test('mode display names stand alone while named scales keep their family', () => {
  assert.equal(scaleDisplayName(scaleTemplateById('major')!), 'Ionian')
  assert.equal(scaleDisplayName(scaleTemplateById('natural-minor')!), 'Aeolian')
  assert.equal(scaleDisplayName(scaleTemplateById('dorian')!), 'Dorian')
  assert.equal(scaleDisplayName(scaleTemplateById('harmonic-major')!), 'Harmonic Major')
  assert.equal(scaleDisplayName(scaleTemplateById('harmonic-minor')!), 'Harmonic minor')
})

test('spells scale tones by their letter distance from the tonic', async () => {
  const { degreeNoteName } = await import('../lib/music')
  assert.equal(degreeNoteName('F', 10, '4'), 'B♭')
  assert.equal(degreeNoteName('C', 3, '♭3'), 'E♭')
  assert.equal(degreeNoteName('C#', 0, '7'), 'B#')
})

test('note names never use double sharps or flats', async () => {
  const { degreeNoteName } = await import('../lib/music')
  assert.equal(degreeNoteName('A#', 2, '3'), 'D')
  // A# major stays sharp-based; only the doubles fall back.
  assert.equal([0, 2, 4, 5, 7, 9, 11].map((s, i) => degreeNoteName('A#', (10 + s) % 12, ['R', '2', '3', '4', '5', '6', '7'][i])).join(' '), 'A# B# D D# E# G A')
  assert.equal(degreeNoteName('E♭', 9, '♭5'), 'A')
  assert.equal(degreeNoteName('D♭', 10, '♭♭7'), 'B♭')
  assert.equal(degreeNoteName('C', 6, '♭5'), 'G♭')
  for (const root of ['C', 'C#', 'D♭', 'D#', 'E♭', 'F#', 'G♭', 'G#', 'A♭', 'A#', 'B♭', 'B'])
    for (let pitch = 0; pitch < 12; pitch++)
      for (const degree of ['♭2', '2', '♯2', '♭3', '3', '4', '♯4', '♭5', '5', '♯5', '♭6', '6', '♭♭7', '♭7', '7'])
        assert.doesNotMatch(degreeNoteName(root, pitch, degree), /##|♭♭/)
})

test('the Find button names the same 5th the Find dialog asks for', async () => {
  const { findButtonTones } = await import('../lib/scales')
  const degrees = (id: string) => findButtonTones(scaleTemplateById(id)!).map(tone => tone.degree).join(' ')
  assert.equal(degrees('major'), 'R 3 5')
  assert.equal(degrees('minor-blues'), 'R ♭3 ♭5')
  assert.equal(degrees('locrian'), 'R ♭3 ♭5')
  assert.equal(degrees('lydian-augmented'), 'R 3 ♯5')
})
