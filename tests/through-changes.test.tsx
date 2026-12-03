import assert from 'node:assert/strict'
import test from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { ThroughChanges } from '../components/through-changes'
import {
  computeGuideTonePath,
  buildFreeChord,
  freeChordSymbol,
  harmonyDegrees,
  practicePrompt,
} from '../lib/voice-leading'

test('major ii–V–I guide tones use minimal third-to-seventh movement', () => {
  const path = computeGuideTonePath(0, 'major-251', [3, 4])

  assert.deepEqual(
    path.map((voicing) => voicing.name),
    ['Dm7', 'G7', 'Cmaj7'],
  )
  assert.deepEqual(
    path.map((voicing) => voicing.notes.map((note) => note.degree)),
    [
      ['♭7', '♭3'],
      ['3', '♭7'],
      ['7', '3'],
    ],
  )
  assert.deepEqual(
    path.map((voicing) => voicing.notes.map((note) => note.fret)),
    [
      [5, 6],
      [4, 6],
      [4, 5],
    ],
  )
})

test('every key and string pair produces compact playable guide tones', () => {
  for (let key = 0; key < 12; key++) {
    for (const progression of ['major-251', 'minor-251'] as const) {
      for (const strings of [
        [2, 3],
        [3, 4],
        [4, 5],
      ] as const) {
        const path = computeGuideTonePath(key, progression, strings)

        assert.equal(path.length, 3)
        assert.ok(
          path.every((voicing) =>
            voicing.notes.every(
              (note) => note.fret >= 1 && note.fret <= 18,
            ),
          ),
        )
        for (let index = 1; index < path.length; index++) {
          assert.ok(
            path[index].notes.every(
              (note, voice) =>
                Math.abs(note.fret - path[index - 1].notes[voice].fret) <= 3,
            ),
          )
        }
      }
    }
  }
})

test('minor ii–V–i resolves into a minor-major seventh tonic', () => {
  const path = computeGuideTonePath(0, 'minor-251', [3, 4])

  assert.deepEqual(
    path.map((voicing) => voicing.name),
    ['Dm7♭5', 'G7', 'Cm(maj7)'],
  )
  assert.deepEqual(
    new Set(path[2].notes.map((note) => note.degree)),
    new Set(['♭3', '7']),
  )
})

test('harmony layers add complete seventh chords and contextual tensions', () => {
  const [minorSeven, dominant, majorSeven] = computeGuideTonePath(
    0,
    'major-251',
    [3, 4],
  )

  assert.deepEqual(
    new Set(harmonyDegrees(minorSeven, 'seventh-chord')),
    new Set(['R', '♭3', '5', '♭7']),
  )
  assert.deepEqual(
    new Set(harmonyDegrees(minorSeven, 'tensions')),
    new Set(['R', '♭3', '5', '♭7', '9', '11', '13']),
  )
  assert.deepEqual(
    new Set(harmonyDegrees(dominant, 'tensions')),
    new Set(['R', '3', '5', '♭7', '9', '13']),
  )
  assert.deepEqual(
    new Set(harmonyDegrees(majorSeven, 'tensions')),
    new Set(['R', '3', '5', '7', '9', '♯11', '13']),
  )
})

test('minor dominant tensions follow harmonic-minor function', () => {
  const dominant = computeGuideTonePath(0, 'minor-251', [3, 4])[1]

  assert.deepEqual(
    new Set(harmonyDegrees(dominant, 'tensions')),
    new Set(['R', '3', '5', '♭7', '♭9', '♭13']),
  )
})

test('free chords support chord tones and selected extensions outside a progression', () => {
  const chord = buildFreeChord(0, ['R', '3', '5', '♭7', '♯11'])

  assert.equal(chord.name, 'C7(♯11)')
  assert.deepEqual(
    chord.chordTones.map((tone) => [tone.degree, tone.pitchClass]),
    [
      ['R', 0],
      ['3', 4],
      ['5', 7],
      ['♭7', 10],
      ['♯11', 6],
    ],
  )
})

test('free chord symbols use conventional qualities and explicit additions', () => {
  assert.equal(
    freeChordSymbol(5, ['R', '5', '11', '♭13']),
    'Fsus4(♭13)',
  )
  assert.equal(
    freeChordSymbol(0, ['R', '3', '5', '♭7', '♭9', '♯11']),
    'C7(♭9, ♯11)',
  )
  assert.equal(freeChordSymbol(0, ['R', '3', '5', '7', '9']), 'Cmaj7(add9)')
})

test('time prompts apply subdivisions, rests, and motif constraints', () => {
  assert.deepEqual(practicePrompt(0, 2, 'none', 'alternate'), { voice: 0 })
  assert.deepEqual(practicePrompt(1, 2, 'none', 'alternate'), { voice: 0 })
  assert.deepEqual(practicePrompt(2, 2, 'none', 'alternate'), { voice: 1 })
  assert.equal(practicePrompt(3, 2, 'fourth-pulse', 'alternate'), null)
  assert.equal(practicePrompt(6, 2, 'beat-four', 'three-note'), null)
  assert.deepEqual(practicePrompt(2, 3, 'none', 'three-note'), { voice: 0 })
})

test('the contemporary page exposes progression, region, and motion controls', () => {
  const html = renderToStaticMarkup(<ThroughChanges />)

  assert.match(html, /Through changes/)
  assert.match(html, /Major ii–V–I/)
  assert.match(html, /Minor iiø–V–i/)
  assert.match(html, /D–G/)
  assert.match(html, /G–B/)
  assert.match(html, /B–E/)
  assert.match(html, />Guide tones</)
  assert.match(html, />Seventh chord</)
  assert.match(html, />Tensions</)
  assert.match(html, /Find the note by ear/)
  assert.match(html, /Play progression/)
  assert.match(html, /aria-keyshortcuts="Space"/)
  assert.match(html, /Sustain Dm7/)
  assert.match(html, /Chord source/)
  assert.match(html, /Selected change: /)
  assert.match(html, /Free chord/)
  assert.match(html, /Sustain with beat/)
  assert.match(html, /Now play/)
  assert.match(html, /Cue teleprompter/)
  assert.match(html, /Move C down 1 fret to B on the G string/)
  assert.match(html, /Keep F on the B string/)
  assert.ok(html.indexOf('Dm7 harmony moving to G7') < html.indexOf('Fretboard settings'))
  assert.ok(html.indexOf('Find the note by ear') < html.indexOf('Dm7 harmony moving to G7'))
  assert.match(html, /quiet seventh-chord backing/)
  assert.match(html, /Chord volume/)
  assert.match(html, /Metronome volume/)
  assert.match(html, />Metronome</)
  assert.match(html, />On</)
  assert.match(html, />Off</)
  assert.match(html, />Subdivision</)
  assert.match(html, />Rests</)
  assert.match(html, />Motif</)
  assert.match(html, /Dm7 harmony moving to G7/)
  assert.doesNotMatch(html, /overflow-x-auto|min-w-\[/)
})

test('custom chord symbols preserve selected sevenths and split thirds', () => {
  assert.equal(freeChordSymbol(0, ['R', '5', '♭7']), 'C7(no3)')
  assert.equal(freeChordSymbol(0, ['R', '5', '7']), 'Cmaj7(no3)')
  assert.equal(freeChordSymbol(0, ['R', '♭3', '3', '5']), 'C [R ♭3 3 5]')
})
