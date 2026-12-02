import { useState } from 'react'
import { NeckViewport } from './neck-viewport'
import { SelectionTrack } from './selection-track'
import {
  DOUBLE_MARKERS,
  FRET_MARKERS,
  NUM_FRETS,
  SCALE_DEGREE_COLORS,
  STRING_LABELS,
  degreeNoteName,
  noteName,
} from '@/lib/music'
import { scaleDisplayName, type ScaleTemplate } from '@/lib/scales'
import { INVERSIONS, STRING_SETS, triadShapes, type Inversion, type TriadNote } from '@/lib/triads'
import { cn } from '@/lib/utils'

type LabelMode = 'degree' | 'note'

const STRING_SET_LABELS = STRING_SETS.map(set => set.map(s => STRING_LABELS[s]).join('-'))
// Compound custom degrees act as the triad's 5th here; show only that half.
const FIFTH_ROLE: Partial<Record<string, string>> = { '♯4/♭5': '♭5', '♯5/♭6': '♯5' }
const INVERSION_LABELS: Record<Inversion, string> = { root: 'Root', first: '1st', second: '2nd' }

// Board geometry matches the CAGED board (components/fretboard.tsx).
// ponytail: copied rather than shared; extract a board shell if a third copy appears.
const BOARD_LEFT = 76
const FRET_W = 62
const STRING_GAP = 40
const TOP = 44
const NUM_STRINGS = 6
const OPEN_X = BOARD_LEFT - 34
const WIDTH = BOARD_LEFT + NUM_FRETS * FRET_W + 24
const HEIGHT = TOP + (NUM_STRINGS - 1) * STRING_GAP + 56
const stringY = (s: number) => TOP + (NUM_STRINGS - 1 - s) * STRING_GAP
const fretWireX = (f: number) => BOARD_LEFT + f * FRET_W
const noteX = (f: number) => (f === 0 ? OPEN_X : BOARD_LEFT + (f - 0.5) * FRET_W)

const LABEL_CLASS = 'mb-1 text-xs font-medium uppercase tracking-wider text-muted-foreground sm:tracking-widest'
const TRACK_CLASS = 'compact-track inline-flex w-full rounded-lg border border-border bg-secondary sm:p-1'
const chipClass = (active: boolean) =>
  cn(
    'min-h-9 flex-1 rounded-md px-2 text-sm font-medium transition-colors',
    active ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground',
  )

export function TriadVisualizer({ root, scale }: { root: number; scale: ScaleTemplate }) {
  const [stringSet, setStringSet] = useState(0) // low E set
  const [inversion, setInversion] = useState<Inversion>('root')
  const [showAll, setShowAll] = useState(false)
  const [labelMode, setLabelMode] = useState<LabelMode>('degree')

  const all = triadShapes(root, scale)
  const shapes = all?.filter(s => showAll || (s.stringSet === stringSet && s.inversion === inversion)) ?? []
  // Show all overlaps shapes on shared frets; draw each dot once.
  const dots = [...new Map(shapes.flatMap(s => s.notes).map(n => [`${n.string}-${n.fret}`, n])).values()]
  const title = `${noteName(root)} ${scaleDisplayName(scale)}`
  const labelOf = (n: TriadNote) =>
    labelMode === 'note' ? degreeNoteName(noteName(root), n.pitchClass, n.degree) : (FIFTH_ROLE[n.degree] ?? n.degree)

  return (
    <div className="rounded-2xl border border-border bg-card p-3 shadow-2xl sm:p-6">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="text-lg font-semibold">Triads</h2>
        <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
          {showAll
            ? `Every ${title} triad shape on all four string sets.`
            : `${INVERSION_LABELS[inversion]}${inversion === 'root' ? ' position' : ' inversion'} on the ${STRING_SET_LABELS[stringSet]} strings.`}
        </p>
      </div>

      <div className="mb-3 flex flex-wrap items-end gap-x-2 gap-y-2 sm:grid sm:grid-cols-3">
        {/* Four chips need the full row on phones. */}
        <div className="basis-full sm:basis-auto">
          <p className={LABEL_CLASS}>String set</p>
          <SelectionTrack className={cn(TRACK_CLASS, 'transition-opacity', showAll && 'pointer-events-none opacity-40')}>
            {STRING_SET_LABELS.map((label, i) => (
              <button key={label} type="button" onClick={() => setStringSet(i)} aria-pressed={stringSet === i}
                disabled={showAll} className={chipClass(stringSet === i && !showAll)}>
                {label}
              </button>
            ))}
          </SelectionTrack>
        </div>
        <div>
          <p className={LABEL_CLASS}>Inversion</p>
          <SelectionTrack className={cn(TRACK_CLASS, 'transition-opacity', showAll && 'pointer-events-none opacity-40')}>
            {INVERSIONS.map(inv => (
              <button key={inv} type="button" onClick={() => setInversion(inv)} aria-pressed={inversion === inv}
                disabled={showAll} className={chipClass(inversion === inv && !showAll)}>
                {INVERSION_LABELS[inv]}
              </button>
            ))}
          </SelectionTrack>
        </div>
        <div>
          <p className={LABEL_CLASS}>Labels</p>
          <SelectionTrack className={TRACK_CLASS}>
            {([['degree', 'Degrees'], ['note', 'Notes']] as const).map(([value, label]) => (
              <button key={value} type="button" onClick={() => setLabelMode(value)} aria-pressed={labelMode === value}
                className={chipClass(labelMode === value)}>
                {label}
              </button>
            ))}
          </SelectionTrack>
        </div>
      </div>

      <div className="mb-3 flex items-center justify-between rounded-lg border border-border bg-secondary/50 px-3 py-1.5">
        <div>
          <p className="text-sm font-medium text-foreground">Show all</p>
          <p className="text-xs text-muted-foreground">Overlay every string set and inversion.</p>
        </div>
        <button type="button" role="switch" aria-label="Show all triads" aria-checked={showAll}
          onClick={() => setShowAll(v => !v)}
          className={cn('relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors',
            showAll ? 'bg-primary' : 'bg-muted')}>
          <span className={cn('inline-block h-4 w-4 transform rounded-full bg-background transition-transform',
            showAll ? 'translate-x-6' : 'translate-x-1')} />
        </button>
      </div>

      {!all ? (
        <p className="text-sm text-muted-foreground">{title} has no triad (needs a 3rd and a 5th).</p>
      ) : (
        <NeckViewport label={`Guitar fretboard showing ${title} triads`}>
          <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} width={WIDTH} height={HEIGHT} className="block h-auto w-full">
            <rect x={BOARD_LEFT} y={TOP - 18} width={NUM_FRETS * FRET_W} height={(NUM_STRINGS - 1) * STRING_GAP + 36}
              rx={6} fill="oklch(0.235 0.012 260)" stroke="oklch(1 0 0 / 8%)" />
            {FRET_MARKERS.filter(f => f <= NUM_FRETS).map(f => (
              <circle key={`m-${f}`} cx={noteX(f)} cy={TOP + ((NUM_STRINGS - 1) * STRING_GAP) / 2} r={7} fill="oklch(1 0 0 / 9%)" />
            ))}
            {DOUBLE_MARKERS.filter(f => f <= NUM_FRETS).map(f => (
              <g key={`dm-${f}`}>
                <circle cx={noteX(f)} cy={TOP + STRING_GAP} r={7} fill="oklch(1 0 0 / 12%)" />
                <circle cx={noteX(f)} cy={TOP + STRING_GAP * 3} r={7} fill="oklch(1 0 0 / 12%)" />
              </g>
            ))}
            {Array.from({ length: NUM_FRETS + 1 }, (_, f) => (
              <line key={`fw-${f}`} x1={fretWireX(f)} y1={TOP - 18} x2={fretWireX(f)} y2={TOP + (NUM_STRINGS - 1) * STRING_GAP + 18}
                stroke={f === 0 ? 'oklch(0.9 0.01 260)' : 'oklch(0.5 0.01 260)'} strokeWidth={f === 0 ? 6 : 2} strokeLinecap="round" />
            ))}
            {STRING_LABELS.map((label, s) => (
              <g key={`str-${s}`}>
                <line x1={BOARD_LEFT} y1={stringY(s)} x2={fretWireX(NUM_FRETS)} y2={stringY(s)}
                  stroke="oklch(0.72 0.01 260)" strokeWidth={0.8 + s * 0.55} />
                <text x={14} y={stringY(s) + 4} textAnchor="middle" className="font-mono" fontSize={12} fill="oklch(0.6 0.01 260)">
                  {label}
                </text>
              </g>
            ))}
            {Array.from({ length: NUM_FRETS }, (_, i) => (
              <text key={`fn-${i + 1}`} x={noteX(i + 1)} y={HEIGHT - 14} textAnchor="middle" className="font-mono"
                fontSize={12} fill="oklch(0.55 0.01 260)">
                {i + 1}
              </text>
            ))}

            {/* Neutral grey connectors so shapes read without adding more colours. */}
            {shapes.map(s => (
              <polyline key={`${s.stringSet}-${s.inversion}-${s.notes[0].fret}`} data-triad-shape={`${s.stringSet}-${s.inversion}`}
                points={s.notes.map(n => `${noteX(n.fret)},${stringY(n.string)}`).join(' ')}
                fill="none" stroke="oklch(0.6 0.01 260)" strokeOpacity={0.6} strokeWidth={2} strokeLinejoin="round" />
            ))}

            {dots.map(n => (
              <g key={`dot-${n.string}-${n.fret}`}>
                <circle cx={noteX(n.fret)} cy={stringY(n.string)} r={15} fill={SCALE_DEGREE_COLORS[n.degree]}
                  stroke={n.degree === 'R' ? 'oklch(0.98 0.01 90)' : 'oklch(0.16 0.008 260)'}
                  strokeWidth={n.degree === 'R' ? 2.5 : 1.5} />
                <text x={noteX(n.fret)} y={stringY(n.string) + 4} textAnchor="middle" className="font-mono"
                  fontSize={12} fontWeight={600} fill="oklch(0.18 0.02 60)">
                  {labelOf(n)}
                </text>
              </g>
            ))}
          </svg>
        </NeckViewport>
      )}
    </div>
  )
}
