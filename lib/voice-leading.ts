import { OPEN_STRINGS, degreeNoteName, noteName } from './music'

export type ProgressionId = 'major-251' | 'minor-251'
export type HarmonyLayer = 'guide-tones' | 'seventh-chord' | 'tensions'
export type Subdivision = 1 | 2 | 3
export type RestPattern = 'none' | 'fourth-pulse' | 'beat-four'
export type Motif = 'single-voice' | 'alternate' | 'three-note'

export type HarmonyDegree =
  | 'R'
  | '♭3'
  | '3'
  | '♭5'
  | '5'
  | '♯5'
  | '♭7'
  | '7'
  | '♭9'
  | '9'
  | '11'
  | '♯11'
  | '♭13'
  | '13'

type GuideDegree = Extract<HarmonyDegree, '♭3' | '3' | '♭7' | '7'>
export type ToneRole = 'guide' | 'chord' | 'tension'

export type HarmonyTone = {
  degree: HarmonyDegree
  pitchClass: number
  role: ToneRole
}

type GuideTone = HarmonyTone & { degree: GuideDegree; role: 'guide' }

export type GuideNote = GuideTone & {
  string: number
  fret: number
}

export type GuideVoicing = {
  numeral: string
  name: string
  notes: [GuideNote, GuideNote]
  chordTones: HarmonyTone[]
  tensions: HarmonyTone[]
}

export type PositionedHarmonyTone = HarmonyTone & {
  string: number
  fret: number
}

export type HarmonyReference = Pick<GuideVoicing, 'name' | 'chordTones'>

export const FREE_CHORD_DEGREES: HarmonyDegree[] = [
  'R',
  '♭3',
  '3',
  '♭5',
  '5',
  '♯5',
  '♭7',
  '7',
  '♭9',
  '9',
  '11',
  '♯11',
  '♭13',
  '13',
]

const FREE_CHORD_INTERVALS: Record<HarmonyDegree, number> = {
  R: 0,
  '♭3': 3,
  '3': 4,
  '♭5': 6,
  '5': 7,
  '♯5': 8,
  '♭7': 10,
  '7': 11,
  '♭9': 1,
  '9': 2,
  '11': 5,
  '♯11': 6,
  '♭13': 8,
  '13': 9,
}

export function buildFreeChord(
  root: number,
  degrees: HarmonyDegree[],
): HarmonyReference {
  return {
    name: freeChordSymbol(root, degrees),
    chordTones: degrees.map((degree) => ({
      degree,
      pitchClass: pitchClass(root, FREE_CHORD_INTERVALS[degree]),
      role: ['♭9', '9', '11', '♯11', '♭13', '13'].includes(degree)
        ? 'tension'
        : 'chord',
    })),
  }
}

/** Conventional chord symbol that names exactly the tones selected in the builder. */
export function freeChordSymbol(root: number, degrees: HarmonyDegree[]): string {
  const selected = new Set(degrees)
  const has = (degree: HarmonyDegree) => selected.has(degree)
  const minor = has('♭3')
  const major = has('3')
  const fifth = has('♭5') ? '♭5' : has('♯5') ? '♯5' : has('5') ? '5' : null
  const suspended = !minor && !major && has('11')
  const dominant = has('♭7')
  const majorSeventh = has('7')
  if ((minor && major) || (dominant && majorSeventh) ||
      degrees.filter((degree) => ['♭5', '5', '♯5'].includes(degree)).length > 1) {
    return `${noteName(root)} [${FREE_CHORD_DEGREES.filter(has).join(' ')}]`
  }
  const halfDiminished = minor && dominant && fifth === '♭5'

  let suffix = ''
  if (halfDiminished) suffix = 'm7♭5'
  else if (minor && majorSeventh) suffix = 'm(maj7)'
  else if (minor && dominant) suffix = 'm7'
  else if (major && majorSeventh) suffix = 'maj7'
  else if (major && dominant) suffix = '7'
  else if (suspended && majorSeventh) suffix = 'maj7sus4'
  else if (suspended && dominant) suffix = '7sus4'
  else if (suspended) suffix = 'sus4'
  else if (minor) suffix = 'm'
  else if (!major && !dominant && !majorSeventh && fifth === '5') suffix = '5'
  else if (dominant) suffix = '7'
  else if (majorSeventh) suffix = 'maj7'

  const details: string[] = []
  if (fifth === '♭5' && !halfDiminished) details.push('♭5')
  if (fifth === '♯5') details.push('♯5')
  if (!fifth) details.push('no5')
  if (!minor && !major && !suspended && suffix !== '5') details.unshift('no3')

  ;(['♭9', '9', '11', '♯11', '♭13', '13'] as const).forEach((degree) => {
    if (!has(degree) || (suspended && degree === '11')) return
    details.push(degree === '9' || degree === '11' || degree === '13' ? `add${degree}` : degree)
  })

  return `${noteName(root)}${suffix}${details.length ? `(${details.join(', ')})` : ''}`
}

type Chord = {
  numeral: string
  name: string
  guides: [GuideTone, GuideTone]
  chordTones: HarmonyTone[]
  tensions: HarmonyTone[]
}

const pitchClass = (root: number, semitones: number) =>
  ((root + semitones) % 12 + 12) % 12

function chord(
  root: number,
  numeral: string,
  name: string,
  third: [number, Extract<GuideDegree, '♭3' | '3'>],
  fifth: [number, Extract<HarmonyDegree, '♭5' | '5'>],
  seventh: [number, Extract<GuideDegree, '♭7' | '7'>],
  tensions: [number, Extract<HarmonyDegree, '♭9' | '9' | '11' | '♯11' | '♭13' | '13'>][],
): Chord {
  const thirdTone: GuideTone = {
    degree: third[1],
    pitchClass: pitchClass(root, third[0]),
    role: 'guide',
  }
  const seventhTone: GuideTone = {
    degree: seventh[1],
    pitchClass: pitchClass(root, seventh[0]),
    role: 'guide',
  }

  return {
    numeral,
    name,
    guides: [thirdTone, seventhTone],
    chordTones: [
      { degree: 'R', pitchClass: root, role: 'chord' },
      thirdTone,
      {
        degree: fifth[1],
        pitchClass: pitchClass(root, fifth[0]),
        role: 'chord',
      },
      seventhTone,
    ],
    tensions: tensions.map(([semitones, degree]) => ({
      degree,
      pitchClass: pitchClass(root, semitones),
      role: 'tension',
    })),
  }
}

function progression(key: number, id: ProgressionId): Chord[] {
  const second = pitchClass(key, 2)
  const fifth = pitchClass(key, 7)

  if (id === 'minor-251') {
    return [
      chord(
        second,
        'iiø7',
        `${degreeNoteName(noteName(key), second, '2')}m7♭5`,
        [3, '♭3'],
        [6, '♭5'],
        [10, '♭7'],
        [
          [2, '9'],
          [5, '11'],
          [8, '♭13'],
        ],
      ),
      chord(
        fifth,
        'V7',
        `${degreeNoteName(noteName(key), fifth, '5')}7`,
        [4, '3'],
        [7, '5'],
        [10, '♭7'],
        [
          [1, '♭9'],
          [8, '♭13'],
        ],
      ),
      chord(
        key,
        'iMaj7',
        `${noteName(key)}m(maj7)`,
        [3, '♭3'],
        [7, '5'],
        [11, '7'],
        [
          [2, '9'],
          [5, '11'],
          [9, '13'],
        ],
      ),
    ]
  }

  return [
    chord(
      second,
      'ii7',
      `${degreeNoteName(noteName(key), second, '2')}m7`,
      [3, '♭3'],
      [7, '5'],
      [10, '♭7'],
      [
        [2, '9'],
        [5, '11'],
        [9, '13'],
      ],
    ),
    chord(
      fifth,
      'V7',
      `${degreeNoteName(noteName(key), fifth, '5')}7`,
      [4, '3'],
      [7, '5'],
      [10, '♭7'],
      [
        [2, '9'],
        [9, '13'],
      ],
    ),
    chord(
      key,
      'Imaj7',
      `${noteName(key)}maj7`,
      [4, '3'],
      [7, '5'],
      [11, '7'],
      [
        [2, '9'],
        [6, '♯11'],
        [9, '13'],
      ],
    ),
  ]
}

function fretsFor(string: number, targetPitchClass: number): number[] {
  return Array.from({ length: 18 }, (_, index) => index + 1).filter(
    (fret) => (OPEN_STRINGS[string] + fret) % 12 === targetPitchClass,
  )
}

function voicingCandidates(
  source: Chord,
  strings: readonly [number, number],
): GuideVoicing[] {
  const assignments = [
    [source.guides[0], source.guides[1]],
    [source.guides[1], source.guides[0]],
  ] as const
  const candidates: GuideVoicing[] = []

  for (const assignment of assignments) {
    for (const firstFret of fretsFor(strings[0], assignment[0].pitchClass)) {
      for (const secondFret of fretsFor(strings[1], assignment[1].pitchClass)) {
        if (Math.abs(firstFret - secondFret) > 5) continue
        candidates.push({
          numeral: source.numeral,
          name: source.name,
          notes: [
            { ...assignment[0], string: strings[0], fret: firstFret },
            { ...assignment[1], string: strings[1], fret: secondFret },
          ],
          chordTones: source.chordTones,
          tensions: source.tensions,
        })
      }
    }
  }

  return candidates
}

export function computeGuideTonePath(
  key: number,
  progressionId: ProgressionId,
  strings: readonly [number, number],
): GuideVoicing[] {
  const candidates = progression(key, progressionId).map((source) =>
    voicingCandidates(source, strings),
  )
  let paths = candidates[0].map((voicing) => ({
    cost:
      Math.abs((voicing.notes[0].fret + voicing.notes[1].fret) / 2 - 7) +
      Math.abs(voicing.notes[0].fret - voicing.notes[1].fret) / 4,
    voicings: [voicing],
  }))

  for (const nextCandidates of candidates.slice(1)) {
    paths = nextCandidates.map((next) =>
      paths.reduce<(typeof paths)[number] | null>((best, path) => {
        const previous = path.voicings[path.voicings.length - 1]
        const movement = previous.notes.reduce(
          (sum, note, index) =>
            sum + Math.abs(note.fret - next.notes[index].fret),
          0,
        )
        const candidate = {
          cost:
            path.cost +
            movement +
            Math.abs(next.notes[0].fret - next.notes[1].fret) / 4,
          voicings: [...path.voicings, next],
        }
        return !best || candidate.cost < best.cost ? candidate : best
      }, null)!,
    )
  }

  return paths.reduce((best, path) =>
    path.cost < best.cost ? path : best,
  ).voicings
}

export function harmonyDegrees(
  voicing: GuideVoicing,
  layer: HarmonyLayer,
): HarmonyDegree[] {
  if (layer === 'guide-tones') {
    return voicing.notes.map((note) => note.degree)
  }
  const tones =
    layer === 'seventh-chord'
      ? voicing.chordTones
      : [...voicing.chordTones, ...voicing.tensions]
  return tones.map((tone) => tone.degree)
}

export function positionHarmonyTones(
  voicing: GuideVoicing,
  layer: HarmonyLayer,
  windowStart: number,
  windowEnd: number,
): PositionedHarmonyTone[] {
  if (layer === 'guide-tones') return []
  const tones =
    layer === 'seventh-chord'
      ? voicing.chordTones
      : [...voicing.chordTones, ...voicing.tensions]
  const toneByPitch = new Map(tones.map((tone) => [tone.pitchClass, tone]))
  const positioned: PositionedHarmonyTone[] = []

  for (let string = 0; string < OPEN_STRINGS.length; string++) {
    for (let fret = windowStart; fret <= windowEnd; fret++) {
      const tone = toneByPitch.get((OPEN_STRINGS[string] + fret) % 12)
      if (tone) positioned.push({ ...tone, string, fret })
    }
  }

  return positioned
}

export function practicePrompt(
  tick: number,
  subdivision: Subdivision,
  rests: RestPattern,
  motif: Motif,
): { voice: 0 | 1 } | null {
  const pulseInBar = tick % (4 * subdivision)
  if (rests === 'fourth-pulse' && tick % 4 === 3) return null
  if (rests === 'beat-four' && pulseInBar >= 3 * subdivision) return null

  const pattern: (0 | 1)[] =
    motif === 'single-voice'
      ? [0]
      : motif === 'alternate'
        ? [0, 1]
        : [0, 1, 0]
  return { voice: pattern[Math.floor(tick / subdivision) % pattern.length] }
}
