import { FindPractice } from './find-practice'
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
      <div className="rounded-2xl border border-border bg-card p-4 shadow-2xl sm:p-6">
        {/* Chord readout */}
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
              Now viewing
            </p>
            <h2 className="mt-1 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              {noteName(root)} <span className="text-primary">{scaleDisplayName(scale)}</span>
            </h2>
          </div>
          <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
            Five chord-rooted windows filled with the same selected scale.
          </p>
        </div>

        {/* Shape toggles */}
        <Control label="CAGED shapes">
          <div className="flex flex-wrap items-center gap-1.5">
            {SHAPE_ORDER.map((id) => {
              const on = activeShapes.includes(id)
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => toggleShape(id)}
                  aria-pressed={on}
                  className={cn(
                    'flex min-h-11 items-center gap-2 rounded-lg border px-3.5 font-mono text-sm font-semibold transition-colors',
                    on
                      ? 'border-transparent text-primary-foreground'
                      : 'border-border bg-secondary text-muted-foreground hover:bg-accent',
                  )}
                  style={on ? { backgroundColor: SHAPE_COLORS[id], color: 'oklch(0.18 0.02 60)' } : undefined}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: on ? 'oklch(0.18 0.02 60)' : SHAPE_COLORS[id] }}
                  />
                  {id}
                </button>
              )
            })}
            <button
              type="button"
              onClick={setAll}
              className="min-h-11 rounded-lg border border-border bg-transparent px-3.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent"
            >
              {allOn ? 'Clear all' : 'Show all'}
            </button>
          </div>
        </Control>

        {/* View options */}
        <div className="mb-6 grid gap-4 sm:grid-cols-3">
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
            value={showOutlines ? 'on' : 'off'}
            onChange={(v) => setShowOutlines(v === 'on')}
            options={[
              { value: 'on', label: 'On' },
              { value: 'off', label: 'Off' },
            ]}
          />
        </div>

        {/* The board */}
        <Fretboard
          root={root}
          scale={scale}
          shapes={activeShapes}
          colorMode={colorMode}
          labelMode={labelMode}
          showOutlines={showOutlines}
        />

        {/* Legend */}
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border pt-4">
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
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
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
                'rounded-xl border p-4 text-left transition-colors',
                on ? 'border-transparent bg-card' : 'border-border bg-card/40 hover:bg-card',
              )}
              style={on ? { boxShadow: `inset 3px 0 0 0 ${SHAPE_COLORS[id]}` } : undefined}
            >
              <div className="flex items-center gap-2">
                <span
                  className="flex h-7 w-7 items-center justify-center rounded-md font-mono text-sm font-bold"
                  style={{ backgroundColor: SHAPE_COLORS[id], color: 'oklch(0.18 0.02 60)' }}
                >
                  {id}
                </span>
                <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {info.rootString}
                </span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{info.blurb}</p>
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
      <p className="mb-2 text-xs font-medium uppercase tracking-widest text-muted-foreground">
        {label}
      </p>
      {children}
    </div>
  )
}

function Segmented({
  label,
  value,
  onChange,
  options,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  options: { value: string; label: string }[]
}) {
  return (
    <div>
      <p className="mb-2 text-xs font-medium uppercase tracking-widest text-muted-foreground">
        {label}
      </p>
      <div className="inline-flex w-full rounded-lg border border-border bg-secondary p-1">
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
      </div>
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
