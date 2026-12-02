import { FindPractice } from './find-practice'
import type { CSSProperties } from 'react'
import { SelectionTrack } from './selection-track'
import { useState } from 'react'
import { Fretboard } from '@/components/fretboard'
import { SHAPE_INFO } from '@/lib/caged-notes'
import {
  SCALE_DEGREE_COLORS,
  SCALE_DEGREE_LABELS,
  SHAPE_COLORS,
  SHAPE_ORDER,
  noteName,
  type ShapeId,
} from '@/lib/music'
import {
  emphasizedDegrees,
  otherDegrees,
  scaleDisplayName,
  type ScaleTemplate,
} from '@/lib/scales'
import { cn } from '@/lib/utils'

type ColorMode = 'degree' | 'shape'
type LabelMode = 'note' | 'degree'

export function CagedVisualizer({
  root,
  scale,
  finding = false,
  onCloseFind,
}: {
  root: number
  scale: ScaleTemplate
  finding?: boolean
  onCloseFind?: () => void
}) {
  const [activeShapes, setActiveShapes] = useState<ShapeId[]>([...SHAPE_ORDER])
  const [colorMode, setColorMode] = useState<ColorMode>('degree')
  const [labelMode, setLabelMode] = useState<LabelMode>('note')
  const [showOutlines, setShowOutlines] = useState(true)

  const toggleShape = (id: ShapeId) => {
    setActiveShapes((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...SHAPE_ORDER].filter((s) => prev.includes(s) || s === id),
    )
  }

  const allOn = activeShapes.length === SHAPE_ORDER.length
  const setAll = () => setActiveShapes(allOn ? [] : [...SHAPE_ORDER])

  return (
    <div>
      {finding && onCloseFind && <FindPractice root={root} scale={scale}
        shapes={activeShapes.length ? activeShapes : SHAPE_ORDER} onClose={onCloseFind} />}
      <div className="rounded-2xl border border-border bg-card p-3 shadow-2xl sm:p-6">
        {/* Chord readout */}
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <div>
            <h2 className="text-lg font-semibold">CAGED Scale Geometry</h2>
            <span className="sr-only">{noteName(root)} <span>{scaleDisplayName(scale)}</span></span>
          </div>
          <details className="w-full text-sm">
            <summary className="cursor-pointer font-semibold">How CAGED works</summary>
            <p className="mt-2 max-w-md text-muted-foreground">CAGED names five chord shapes from the open C, A, G, E and D chords. Each shape covers one region of the neck, and the five link end to end. Play open C, then the A shape rooted at fret 3 on the A string: both contain C, E and G.</p>
          </details>
        </div>

        {/* Shape toggles */}
        <Control label="CAGED shapes">
          <div className="flex flex-wrap items-center gap-1 sm:gap-1.5">
            {SHAPE_ORDER.map((id) => {
              const on = activeShapes.includes(id)
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => toggleShape(id)}
                  aria-pressed={on}
                  style={{ '--shape-color': SHAPE_COLORS[id] } as CSSProperties}
                  className="shape-option compact-option flex items-center gap-1.5 rounded-lg border border-border bg-secondary px-1.5 font-mono sm:px-2.5 text-sm font-semibold hover:bg-accent"
                >
                  <span aria-hidden="true" className="shape-dot" style={{ color: SHAPE_COLORS[id] }} />
                  {id}
                </button>
              )
            })}
            <button
              type="button"
              onClick={setAll}
              className="compact-option rounded-lg border border-border bg-transparent px-2 text-sm sm:px-2.5 font-medium text-muted-foreground transition-colors hover:bg-accent"
            >
              {allOn ? 'Clear all' : 'Show all'}
            </button>
          </div>
        </Control>

        {/* View options */}
        <div className="mb-4 flex flex-wrap items-end gap-x-2 gap-y-2 sm:grid sm:grid-cols-3">
          <Segmented
            label="Color by"
            value={colorMode}
            onChange={(v) => setColorMode(v as ColorMode)}
            options={[
              { value: 'degree', label: 'Degree' },
              { value: 'shape', label: 'Shape' },
            ]}
          />
          <Segmented
            label="Labels"
            value={labelMode}
            onChange={(v) => setLabelMode(v as LabelMode)}
            options={[
              { value: 'note', label: 'Notes' },
              { value: 'degree', label: 'Degrees' },
            ]}
          />
          <Segmented
            label="Shape outlines"
            shortLabel="Outlines"
            value={showOutlines ? 'on' : 'off'}
            onChange={(v) => setShowOutlines(v === 'on')}
            options={[
              { value: 'on', label: 'On' },
              { value: 'off', label: 'Off' },
            ]}
          />
        </div>

        {/* The board */}
        <div id="caged-practice-board" className="scroll-mt-32">
        <Fretboard
          root={root}
          scale={scale}
          shapes={activeShapes}
          colorMode={colorMode}
          labelMode={labelMode}
          showOutlines={showOutlines}
        />
        </div>

        {/* Legend */}
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-border pt-2">
          {colorMode === 'degree' ? (
            <>
              {emphasizedDegrees(scale).map((degree) => (
                <LegendItem
                  key={degree}
                  color={SCALE_DEGREE_COLORS[degree]}
                  label={SCALE_DEGREE_LABELS[degree]}
                />
              ))}
              {otherDegrees(scale).length > 0 && (
                <LegendItem
                  color={SCALE_DEGREE_COLORS['2']}
                  label={`Other scale tones · ${otherDegrees(scale).join(', ')}`}
                />
              )}
            </>
          ) : (
            SHAPE_ORDER.map((id) => (
                <LegendItem key={id} color={SHAPE_COLORS[id]} label={`${id} shape`} />
              ))
          )}
        </div>
      </div>

      {/* Shape cards */}
      <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
        {SHAPE_ORDER.map((id) => {
          const on = activeShapes.includes(id)
          const info = SHAPE_INFO[id]
          return (
            <button
              key={id}
              type="button"
              onClick={() => toggleShape(id)}
              aria-pressed={on}
              className={cn(
                'flex flex-col items-start rounded-xl border p-3 text-left transition-colors',
                on ? 'border-transparent bg-card' : 'border-border bg-card/40 hover:bg-card',
              )}
              style={on ? { boxShadow: `inset 3px 0 0 ${SHAPE_COLORS[id]}` } : undefined}
            >
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-md font-mono text-sm font-bold"
                  style={{ backgroundColor: SHAPE_COLORS[id], color: 'var(--primary-foreground)' }}>{id}</span>
                <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {info.rootString}
                </span>
              </div>
              <p className="mt-2 text-sm leading-snug text-muted-foreground">{info.blurb}</p>
            </button>
          )
        })}
      </div>
    </div>
  )
}

function Control({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mb-5">
      <p className="mb-1 text-xs font-medium uppercase tracking-widest text-muted-foreground">
        {label}
      </p>
      {children}
    </div>
  )
}

function Segmented({
  label,
  shortLabel,
  value,
  onChange,
  options,
}: {
  label: string
  // Phones show the short label so the three option groups can share one row.
  shortLabel?: string
  value: string
  onChange: (v: string) => void
  options: { value: string; label: string }[]
}) {
  return (
    <div>
      <p className="mb-1 text-xs font-medium uppercase tracking-wider text-muted-foreground sm:tracking-widest">
        {shortLabel ? <><span className="sm:hidden">{shortLabel}</span><span className="hidden sm:inline">{label}</span></> : label}
      </p>
      <SelectionTrack className="compact-track inline-flex w-full rounded-lg border border-border bg-secondary sm:p-1">
        {options.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            aria-pressed={value === opt.value}
            className={cn(
              'min-h-9 flex-1 rounded-md px-3 text-sm font-medium transition-colors',
              value === opt.value
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {opt.label}
          </button>
        ))}
      </SelectionTrack>
    </div>
  )
}

function LegendItem({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="h-3.5 w-3.5 rounded-full" style={{ backgroundColor: color }} />
      <span className="text-sm text-muted-foreground">{label}</span>
    </div>
  )
}
