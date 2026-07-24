'use client'

import { useState } from 'react'
import { CustomScaleBuilder } from '@/components/custom-scale-builder'
import { FingeringFretboard } from '@/components/fingering-fretboard'
import { ScaleSelector } from '@/components/scale-selector'
import {
  ANCHOR_LABELS,
  ANCHOR_STRINGS,
  FINGER_COLORS,
  FINGER_DIRECTION,
  FINGER_LABELS,
  computeAllFingerings,
  computeFingering,
  type FingerId,
} from '@/lib/fingering'
import {
  NOTE_NAMES,
  SCALE_DEGREE_COLORS,
  SCALE_DEGREE_LABELS,
  noteName,
} from '@/lib/music'
import {
  DEFAULT_CUSTOM_SEMITONES,
  MAJOR_SCALE,
  createCustomScaleTemplate,
  scaleTemplateById,
  scaleTemplatesForFamily,
  type ScaleDegree,
  type ScaleFamily,
  type ScaleTemplate,
} from '@/lib/scales'
import { cn } from '@/lib/utils'

type LabelMode = 'finger' | 'note' | 'degree'

const FINGERS: FingerId[] = [1, 2, 3]

export function FingeringVisualizer() {
  const [root, setRoot] = useState(9) // A
  const [anchorString, setAnchorString] = useState(0) // low E
  const [startFinger, setStartFinger] = useState<FingerId>(1)
  const [labelMode, setLabelMode] = useState<LabelMode>('degree')
  const [showAll, setShowAll] = useState(false)
  const [family, setFamily] = useState<ScaleFamily>('major')
  const [templateId, setTemplateId] = useState(MAJOR_SCALE.id)
  const [customSemitones, setCustomSemitones] = useState<number[]>([
    ...DEFAULT_CUSTOM_SEMITONES,
  ])

  const scale =
    family === 'custom'
      ? createCustomScaleTemplate(customSemitones)
      : (scaleTemplateById(templateId) ?? MAJOR_SCALE)
  const scaleName = displayScaleName(scale)

  // "Fingers" labels are ambiguous when several positions overlap, so fall
  // back to scale-degree labels in the show-all view.
  const effectiveLabel: LabelMode =
    showAll && labelMode === 'finger' ? 'degree' : labelMode

  const results = showAll
    ? computeAllFingerings(root, anchorString, scale)
    : [computeFingering(root, anchorString, startFinger, scale)]

  const selectFamily = (nextFamily: ScaleFamily) => {
    setFamily(nextFamily)
    const firstTemplate = scaleTemplatesForFamily(nextFamily)[0]
    if (firstTemplate) setTemplateId(firstTemplate.id)
  }

  return (
    <div id="fingering-tool" className="scroll-mt-20">
      <div className="rounded-2xl border border-border bg-card p-4 shadow-2xl sm:p-6">
        {/* Readout */}
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
              Scale geometry
            </p>
            <h3 className="mt-1 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              {noteName(root)} <span className="text-primary">{scaleName}</span>
            </h3>
          </div>
          <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
            {showAll
              ? `All three ${scaleName} geometries from the root on the ${ANCHOR_LABELS[anchorString]} string, overlaid across the neck.`
              : startFinger === 1
                ? `Start on the ${ANCHOR_LABELS[anchorString]}-string root with your index finger, then follow ${scale.notesPerString} notes per string toward the higher strings.`
                : `Anchor the ${ANCHOR_LABELS[anchorString]}-string root with your ${FINGER_LABELS[
                    startFinger
                  ].toLowerCase()} finger and see the ${scaleName} tones inside the compact position.`}
          </p>
        </div>

        <ScaleSelector
          family={family}
          templateId={templateId}
          onFamilyChange={selectFamily}
          onTemplateChange={setTemplateId}
        />

        {family === 'custom' && (
          <CustomScaleBuilder
            selectedSemitones={customSemitones}
            onChange={setCustomSemitones}
          />
        )}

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

        <div className="mb-6 grid gap-4 sm:grid-cols-3">
          {/* Anchor string */}
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-widest text-muted-foreground">
              Root on string
            </p>
            <div className="inline-flex w-full rounded-lg border border-border bg-secondary p-1">
              {ANCHOR_STRINGS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setAnchorString(s)}
                  aria-pressed={anchorString === s}
                  className={cn(
                    'min-h-9 flex-1 rounded-md px-3 text-sm font-medium transition-colors',
                    anchorString === s
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  {ANCHOR_LABELS[s]}
                </button>
              ))}
            </div>
          </div>

          {/* Starting finger */}
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-widest text-muted-foreground">
              Starting finger
            </p>
            <div
              className={cn(
                'inline-flex w-full rounded-lg border border-border bg-secondary p-1 transition-opacity',
                showAll && 'pointer-events-none opacity-40',
              )}
            >
              {FINGERS.map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setStartFinger(f)}
                  aria-pressed={startFinger === f}
                  disabled={showAll}
                  className={cn(
                    'min-h-9 flex-1 rounded-md px-3 text-sm font-medium transition-colors',
                    startFinger === f && !showAll
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {/* Labels */}
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-widest text-muted-foreground">
              Labels
            </p>
            <div className="inline-flex w-full rounded-lg border border-border bg-secondary p-1">
              {(
                [
                  { value: 'degree', label: 'Degrees' },
                  { value: 'note', label: 'Notes' },
                  { value: 'finger', label: 'Fingers' },
                ] as const
              ).map((opt) => {
                const disabled = showAll && opt.value === 'finger'
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setLabelMode(opt.value)}
                    aria-pressed={labelMode === opt.value}
                    disabled={disabled}
                    className={cn(
                      'min-h-9 flex-1 rounded-md px-2 text-sm font-medium transition-colors',
                      labelMode === opt.value && !disabled
                        ? 'bg-primary text-primary-foreground'
                        : 'text-muted-foreground hover:text-foreground',
                      disabled && 'cursor-not-allowed opacity-40',
                    )}
                  >
                    {opt.label}
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {/* Show all toggle */}
        <div className="mb-4 flex items-center justify-between rounded-lg border border-border bg-secondary/50 px-4 py-3">
          <div>
            <p className="text-sm font-medium text-foreground">Show all starting fingers</p>
            <p className="text-xs text-muted-foreground">
              Overlay the {scale.notesPerString}NPS and both compact positions.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={showAll}
            onClick={() => setShowAll((v) => !v)}
            className={cn(
              'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors',
              showAll ? 'bg-primary' : 'bg-muted',
            )}
          >
            <span
              className={cn(
                'inline-block h-4 w-4 transform rounded-full bg-background transition-transform',
                showAll ? 'translate-x-6' : 'translate-x-1',
              )}
            />
          </button>
        </div>

        {/* Board */}
        <FingeringFretboard
          results={results}
          labelMode={effectiveLabel}
          showAll={showAll}
          scaleLabel={scaleName}
        />

        {/* Legend */}
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border pt-4">
          {emphasizedDegrees(scale).map((degree) => (
            <div key={degree} className="flex items-center gap-2">
              <span
                className="h-3.5 w-3.5 rounded-full"
                style={{ backgroundColor: SCALE_DEGREE_COLORS[degree] }}
              />
              <span className="text-sm text-muted-foreground">
                {SCALE_DEGREE_LABELS[degree]}
              </span>
            </div>
          ))}
          {otherDegrees(scale).length > 0 && (
            <div className="flex items-center gap-2">
              <span
                className="h-3.5 w-3.5 rounded-full"
                style={{ backgroundColor: SCALE_DEGREE_COLORS['2'] }}
              />
              <span className="text-sm text-muted-foreground">
                Other scale tones · {otherDegrees(scale).join(', ')}
              </span>
            </div>
          )}
          {!showAll && (
            <div className="flex items-center gap-2">
              <span className="h-3.5 w-3.5 rounded-full border-2 border-[oklch(0.98_0.01_90)]" />
              <span className="text-sm text-muted-foreground">Anchored root</span>
            </div>
          )}
          {showAll && (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-l border-border pl-5">
              {FINGERS.map((f) => (
                <div key={f} className="flex items-center gap-2">
                  <span
                    className="h-3.5 w-3.5 rounded-sm"
                    style={{ backgroundColor: FINGER_COLORS[f] }}
                  />
                  <span className="text-sm text-muted-foreground">{FINGER_LABELS[f]}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Finger direction cards */}
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        {FINGERS.map((f) => {
          const on = !showAll && startFinger === f
          return (
            <button
              key={f}
              type="button"
              onClick={() => {
                setShowAll(false)
                setStartFinger(f)
              }}
              aria-pressed={on}
              className={cn(
                'rounded-xl border p-4 text-left transition-colors',
                on ? 'border-transparent bg-card' : 'border-border bg-card/40 hover:bg-card',
              )}
              style={on ? { boxShadow: `inset 3px 0 0 0 ${FINGER_COLORS[f]}` } : undefined}
            >
              <div className="flex items-center gap-2">
                <span
                  className="flex h-7 w-7 items-center justify-center rounded-md font-mono text-sm font-bold"
                  style={{ backgroundColor: FINGER_COLORS[f], color: 'oklch(0.16 0.02 60)' }}
                >
                  {f}
                </span>
                <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {FINGER_LABELS[f]}
                </span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {f === 1
                  ? `The index anchors the root and launches ${scale.notesPerString} scale notes per string toward the higher strings.`
                  : FINGER_DIRECTION[f]}
              </p>
            </button>
          )
        })}
      </div>
    </div>
  )
}

function displayScaleName(scale: ScaleTemplate): string {
  if (scale.family === 'minor') return `${scale.label} minor`
  if (scale.family === 'pentatonic') return `${scale.label} pentatonic`
  return scale.label
}

const EMPHASIZED = new Set<ScaleDegree>(['R', '♭3', '3', '♭5', '5', '♯5', '♯5/♭6'])

function emphasizedDegrees(scale: ScaleTemplate): ScaleDegree[] {
  return scale.tones
    .map((tone) => tone.degree)
    .filter((degree) => EMPHASIZED.has(degree))
}

function otherDegrees(scale: ScaleTemplate): ScaleDegree[] {
  return scale.tones
    .map((tone) => tone.degree)
    .filter((degree) => !EMPHASIZED.has(degree))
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
