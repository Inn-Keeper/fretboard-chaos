import { SelectionTrack } from './selection-track'
import { useBoardTransition } from './use-board-transition'
import { useState } from 'react'
import { ANCHOR_LABELS, ANCHOR_STRINGS } from '@/lib/fingering'
import {
  OPEN_STRINGS,
  SCALE_DEGREE_COLORS,
  STRING_LABELS,
  noteName,
} from '@/lib/music'
import {
  scaleDisplayName,
  scaleStructure,
  scaleToneOf,
  type ScaleDegree,
  type ScaleTemplate,
} from '@/lib/scales'
import { cn } from '@/lib/utils'

export type RecallLevel =
  | 'octaves'
  | 'triad-tones'
  | 'seventh-chord'
  | 'full-scale'
type RecallPhase = 'study' | 'recall' | 'reveal'

export type RecallNote = {
  string: number
  fret: number
  pitchClass: number
  degree: ScaleDegree
  isAnchor: boolean
}

export type RecallGeometry = {
  rootFret: number
  windowStart: number
  windowEnd: number
  strings: number[]
  notes: RecallNote[]
}

export function computeRecallGeometry(
  root: number,
  anchorString: number,
  scale: ScaleTemplate,
  level: RecallLevel,
): RecallGeometry {
  let rootFret = (((root - OPEN_STRINGS[anchorString]) % 12) + 12) % 12
  if (rootFret < 3) rootFret += 12

  const windowStart = rootFret - 2
  const windowEnd = rootFret + 3
  const strings = [anchorString, anchorString + 1, anchorString + 2]
  const structure = scaleStructure(scale)
  const triadDegrees = new Set<ScaleDegree>(
    ['R', structure.third, structure.fifth].filter(
      (degree): degree is ScaleDegree => degree !== null,
    ),
  )
  const notes: RecallNote[] = []

  for (const string of strings) {
    for (let fret = windowStart; fret <= windowEnd; fret++) {
      const pitchClass = (OPEN_STRINGS[string] + fret) % 12
      const tone = scaleToneOf(pitchClass, root, scale)
      if (!tone) continue
      if (level === 'octaves' && tone.degree !== 'R') continue
      if (level === 'triad-tones' && !triadDegrees.has(tone.degree)) continue
      if (
        level === 'seventh-chord' &&
        !triadDegrees.has(tone.degree) &&
        !tone.degree.endsWith('7')
      ) {
        continue
      }
      notes.push({
        string,
        fret,
        pitchClass,
        degree: tone.degree,
        isAnchor: string === anchorString && fret === rootFret,
      })
    }
  }

  return { rootFret, windowStart, windowEnd, strings, notes }
}

const LEVELS: { value: RecallLevel; label: string }[] = [
  { value: 'octaves', label: 'Octaves' },
  { value: 'triad-tones', label: 'Triad' },
  { value: 'seventh-chord', label: '7th chord' },
  { value: 'full-scale', label: 'Full scale' },
]

const PHASES: { value: RecallPhase; label: string }[] = [
  { value: 'study', label: 'Study' },
  { value: 'recall', label: 'Recall' },
  { value: 'reveal', label: 'Reveal' },
]

const noteKey = (string: number, fret: number) => `${string}:${fret}`

export function RecallVisualizer({
  root,
  scale,
}: {
  root: number
  scale: ScaleTemplate
}) {
  const [anchorString, setAnchorString] = useState(0)
  const [level, setLevel] = useState<RecallLevel>('triad-tones')
  const [phase, setPhase] = useState<RecallPhase>('study')
  const [correct, setCorrect] = useState<Set<string>>(new Set())
  const [incorrect, setIncorrect] = useState<Set<string>>(new Set())
  const geometry = computeRecallGeometry(root, anchorString, scale, level)
  const targets = new Map(
    geometry.notes.map((note) => [noteKey(note.string, note.fret), note]),
  )
  const answerCount = geometry.notes.filter((note) => !note.isAnchor).length
  const levels = scale.tones.some((tone) => tone.degree.endsWith('7'))
    ? LEVELS
    : LEVELS.filter((option) => option.value !== 'seventh-chord')

  const reset = (nextPhase: RecallPhase = 'study') => {
    setPhase(nextPhase)
    setCorrect(new Set())
    setIncorrect(new Set())
  }

  const guess = (string: number, fret: number) => {
    if (phase !== 'recall') return
    const key = noteKey(string, fret)
    const target = targets.get(key)
    if (target?.isAnchor) return
    if (target) {
      setCorrect((previous) => new Set(previous).add(key))
      setIncorrect((previous) => {
        const next = new Set(previous)
        next.delete(key)
        return next
      })
    } else {
      setIncorrect((previous) => new Set(previous).add(key))
    }
  }

  const scaleName = scaleDisplayName(scale)
  const complete = phase === 'recall' && correct.size === answerCount
  const nextAnchor = () => {
    setAnchorString(ANCHOR_STRINGS[(ANCHOR_STRINGS.indexOf(anchorString as (typeof ANCHOR_STRINGS)[number]) + 1) % ANCHOR_STRINGS.length])
    reset()
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-3 shadow-2xl sm:p-6">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <div>
          <h2 className="text-lg font-semibold">Recall Geometry</h2>
            <span className="sr-only">{noteName(root)} <span>{scaleName}</span></span>
        </div>
        <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
          Study the shape, then rebuild it from the root.
        </p>
      </div>

      <div className="mb-4 flex flex-wrap items-end gap-x-2 gap-y-2 lg:grid lg:grid-cols-3">
        <fieldset>
          <legend className="mb-1 text-xs font-medium uppercase tracking-wider text-muted-foreground sm:tracking-widest">
            Root anchor
          </legend>
          <Segmented>
            {ANCHOR_STRINGS.map((string) => (
              <button
                key={string}
                type="button"
                onClick={() => {
                  setAnchorString(string)
                  reset()
                }}
                aria-pressed={anchorString === string}
                className={segmentClass(anchorString === string)}
              >
                {ANCHOR_LABELS[string]}
              </button>
            ))}
          </Segmented>
        </fieldset>

        <fieldset>
          <legend className="mb-1 text-xs font-medium uppercase tracking-wider text-muted-foreground sm:tracking-widest">
            Difficulty
          </legend>
          <Segmented>
            {levels.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => {
                  setLevel(option.value)
                  reset()
                }}
                aria-pressed={level === option.value}
                className={segmentClass(level === option.value)}
              >
                {option.label}
              </button>
            ))}
          </Segmented>
        </fieldset>

        <fieldset>
          <legend className="mb-1 text-xs font-medium uppercase tracking-wider text-muted-foreground sm:tracking-widest">
            Memory phase
          </legend>
          <Segmented>
            {PHASES.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() =>
                  option.value === 'recall' ? reset('recall') : setPhase(option.value)
                }
                aria-pressed={phase === option.value}
                className={segmentClass(phase === option.value)}
              >
                {option.label}
              </button>
            ))}
          </Segmented>
        </fieldset>
      </div>

      <div className="mb-3 flex min-h-6 flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
        <span>
          {phase === 'study' && 'Memorize the figure relative to the outlined root.'}
          {phase === 'recall' && !complete && 'Tap the frets where the hidden tones belong.'}
          {complete && (
            <>
              Figure complete.{' '}
              <button type="button" onClick={nextAnchor} className="font-semibold text-primary hover:underline">
                Try the next root anchor →
              </button>
            </>
          )}
          {phase === 'reveal' && 'Compare the complete figure with your remembered shape.'}
        </span>
        {phase === 'recall' && (
          <span aria-live="polite" className="font-mono text-foreground">
            {correct.size} / {answerCount} found
          </span>
        )}
      </div>

      <RecallBoard
        root={root}
        scale={scale}
        geometry={geometry}
        phase={phase}
        correct={correct}
        incorrect={complete ? new Set() : incorrect}
        onGuess={guess}
      />
    </div>
  )
}

function Segmented({ children }: { children: React.ReactNode }) {
  return (
    <SelectionTrack className="compact-track inline-flex w-full rounded-lg border border-border bg-secondary sm:p-1">
      {children}
    </SelectionTrack>
  )
}

function segmentClass(selected: boolean) {
  return cn(
    'min-h-9 flex-1 rounded-md px-2 text-sm font-medium transition-colors',
    selected
      ? 'bg-primary text-primary-foreground'
      : 'text-muted-foreground hover:text-foreground',
  )
}

const BOARD_LEFT = 56
const FRET_WIDTH = 68
const STRING_GAP = 54
const TOP = 40

function RecallBoard({
  root,
  scale,
  geometry,
  phase,
  correct,
  incorrect,
  onGuess,
}: {
  root: number
  scale: ScaleTemplate
  geometry: RecallGeometry
  phase: RecallPhase
  correct: Set<string>
  incorrect: Set<string>
  onGuess: (string: number, fret: number) => void
}) {
  const boardRef = useBoardTransition(
    [root, scale.id, geometry.strings, geometry.notes.map(n => n.fret), phase].join('|'),
  )
  const fretCount = geometry.windowEnd - geometry.windowStart + 1
  const width = BOARD_LEFT + fretCount * FRET_WIDTH + 20
  const height = TOP + (geometry.strings.length - 1) * STRING_GAP + 58
  const fretX = (fret: number) =>
    BOARD_LEFT + (fret - geometry.windowStart + 0.5) * FRET_WIDTH
  const stringY = (string: number) =>
    TOP + (geometry.strings.length - 1 - geometry.strings.indexOf(string)) * STRING_GAP
  const targetMap = new Map(
    geometry.notes.map((note) => [noteKey(note.string, note.fret), note]),
  )

  return (
    <div
      className="-mx-4 w-[calc(100%+2rem)] pb-2 sm:mx-0 sm:w-full"
      role="group"
      aria-label={`${noteName(root)} ${scaleDisplayName(scale)} recall figure in ${phase} phase`}
    >
      <svg ref={boardRef}
        viewBox={`0 0 ${width} ${height}`}
        width={width}
        height={height}
        className="block h-auto w-full"
      >
        <rect
          x={BOARD_LEFT}
          y={TOP - 22}
          width={fretCount * FRET_WIDTH}
          height={(geometry.strings.length - 1) * STRING_GAP + 44}
          rx={6}
          fill="oklch(0.235 0.012 260)"
          stroke="oklch(1 0 0 / 8%)"
        />

        {Array.from({ length: fretCount + 1 }).map((_, index) => (
          <line
            key={`wire-${index}`}
            x1={BOARD_LEFT + index * FRET_WIDTH}
            y1={TOP - 22}
            x2={BOARD_LEFT + index * FRET_WIDTH}
            y2={TOP + (geometry.strings.length - 1) * STRING_GAP + 22}
            stroke="oklch(0.5 0.01 260)"
            strokeWidth={2}
          />
        ))}

        {geometry.strings.map((string) => (
          <g key={`string-${string}`}>
            <line
              x1={BOARD_LEFT}
              y1={stringY(string)}
              x2={BOARD_LEFT + fretCount * FRET_WIDTH}
              y2={stringY(string)}
              stroke="oklch(0.72 0.01 260)"
              strokeWidth={0.8 + string * 0.55}
            />
            <text
              x={18}
              y={stringY(string) + 4}
              textAnchor="middle"
              className="font-mono recall-label"
              fontSize={12}
              fill="oklch(0.6 0.01 260)"
            >
              {STRING_LABELS[string]}
            </text>
          </g>
        ))}

        {geometry.strings.flatMap((string) =>
          Array.from({ length: fretCount }, (_, index) => {
            const fret = geometry.windowStart + index
            const key = noteKey(string, fret)
            const target = targetMap.get(key)
            const visible =
              phase !== 'recall' || target?.isAnchor || correct.has(key)
            return (
              <g
                key={`cell-${key}`}
                role={phase === 'recall' ? 'button' : undefined}
                tabIndex={phase === 'recall' ? 0 : undefined}
                aria-label={
                  phase === 'recall'
                    ? `Fret ${fret} on ${STRING_LABELS[string]} string`
                    : undefined
                }
                onClick={() => onGuess(string, fret)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    onGuess(string, fret)
                  }
                }}
                className={
                  phase === 'recall'
                    ? 'cursor-crosshair focus-visible:outline-2 focus-visible:outline-primary'
                    : undefined
                }
              >
                {phase === 'recall' && (
                  <rect
                    x={BOARD_LEFT + index * FRET_WIDTH}
                    y={stringY(string) - STRING_GAP / 2}
                    width={FRET_WIDTH}
                    height={STRING_GAP}
                    fill="transparent"
                    stroke={incorrect.has(key) ? '#f87171' : 'transparent'}
                    strokeWidth={2}
                  />
                )}
                {incorrect.has(key) && !target && (
                  <text
                    x={fretX(fret)}
                    y={stringY(string) + 5}
                    textAnchor="middle"
                    fontSize={18}
                    fontWeight={700}
                    fill="#f87171"
                  >
                    ×
                  </text>
                )}
                {target && visible && (
                  <>
                    <circle
                      cx={fretX(fret)}
                      cy={stringY(string)}
                      r={16}
                      fill={SCALE_DEGREE_COLORS[target.degree]}
                      stroke={
                        target.isAnchor
                          ? 'oklch(0.98 0.01 90)'
                          : 'oklch(0.16 0.008 260)'
                      }
                      strokeWidth={target.isAnchor ? 3 : 1.5}
                    />
                    <text
                      x={fretX(fret)}
                      y={stringY(string) + 4}
                      textAnchor="middle"
                      className="font-mono recall-note"
                      fontSize={12}
                      fontWeight={600}
                      fill="oklch(0.18 0.02 60)"
                    >
                      {target.degree}
                    </text>
                  </>
                )}
              </g>
            )
          }),
        )}

        {Array.from({ length: fretCount }, (_, index) => {
          const fret = geometry.windowStart + index
          return (
            <text
              key={`number-${fret}`}
              x={fretX(fret)}
              y={height - 14}
              textAnchor="middle"
              className="font-mono recall-label"
              fontSize={12}
              fill="oklch(0.55 0.01 260)"
            >
              {fret}
            </text>
          )
        })}
      </svg>
    </div>
  )
}
