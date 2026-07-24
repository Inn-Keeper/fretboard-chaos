'use client'

import { useState } from 'react'
import { Fretboard } from '@/components/fretboard'
import { SHAPE_INFO } from '@/lib/caged-notes'
import {
  INTERVAL_COLORS,
  INTERVAL_LABELS,
  NOTE_NAMES,
  SHAPE_COLORS,
  SHAPE_ORDER,
  noteName,
  type Interval,
  type ShapeId,
} from '@/lib/music'
import { cn } from '@/lib/utils'

type ColorMode = 'interval' | 'shape'
type LabelMode = 'note' | 'degree'

export function CagedVisualizer() {
  const [root, setRoot] = useState(0) // C
  const [activeShapes, setActiveShapes] = useState<ShapeId[]>([...SHAPE_ORDER])
  const [colorMode, setColorMode] = useState<ColorMode>('interval')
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
    <section id="visualizer" className="scroll-mt-20">
      <div className="rounded-2xl border border-border bg-card p-4 shadow-2xl sm:p-6">
        {/* Chord readout */}
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
              Now viewing
            </p>
            <h2 className="mt-1 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              {noteName(root)} <span className="text-primary">major</span>
            </h2>
          </div>
          <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
            The same chord, mapped five ways across the neck. Every shape shares the exact
            same notes.
          </p>
        </div>

        {/* Root selector */}
        <Control label="Root note">
          <div className="flex flex-wrap gap-1.5">
            {NOTE_NAMES.map((name, i) => (
              <button
                key={name}
                type="button"
                onClick={() => setRoot(i)}
                aria-pressed={root === i}
                className={cn(
                  'min-h-11 min-w-11 rounded-lg px-3 font-mono text-sm font-medium transition-colors',
                  root === i
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-secondary text-secondary-foreground hover:bg-accent',
                )}
              >
                {name}
              </button>
            ))}
          </div>
        </Control>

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
              { value: 'interval', label: 'Interval' },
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
          shapes={activeShapes}
          colorMode={colorMode}
          labelMode={labelMode}
          showOutlines={showOutlines}
        />

        {/* Legend */}
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border pt-4">
          {colorMode === 'interval'
            ? (['R', '3', '5'] as Interval[]).map((iv) => (
                <LegendItem key={iv} color={INTERVAL_COLORS[iv]} label={INTERVAL_LABELS[iv]} />
              ))
            : SHAPE_ORDER.map((id) => (
                <LegendItem key={id} color={SHAPE_COLORS[id]} label={`${id} shape`} />
              ))}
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
    </section>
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
