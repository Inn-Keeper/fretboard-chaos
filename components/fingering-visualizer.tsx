import { SelectionTrack } from './selection-track'
import { useState } from 'react'
import { FingeringFretboard } from '@/components/fingering-fretboard'
import {
  ANCHOR_LABELS,
  ANCHOR_STRINGS,
  FINGER_COLORS,
  FINGER_DIRECTION,
  FINGER_LABELS,
  computeAllFingerings,
  computeFingering,
  computeTraditionalPositions,
  type FingerId,
} from '@/lib/fingering'
import {
  POSITION_COLORS,
  SCALE_DEGREE_COLORS,
  SCALE_DEGREE_LABELS,
  noteName,
} from '@/lib/music'
import {
  emphasizedDegrees,
  otherDegrees,
  scaleDisplayName,
  type ScaleTemplate,
} from '@/lib/scales'
import { cn } from '@/lib/utils'

type LabelMode = 'finger' | 'note' | 'degree'

const FINGERS: FingerId[] = [1, 2, 3]

export function FingeringVisualizer({
  root,
  scale,
}: {
  root: number
  scale: ScaleTemplate
}) {
  const [anchorString, setAnchorString] = useState(0) // low E
  const [startFinger, setStartFinger] = useState<FingerId>(1)
  const [labelMode, setLabelMode] = useState<LabelMode>('degree')
  const [showAll, setShowAll] = useState(false)
  const [octavesOnly, setOctavesOnly] = useState(false)
  const [showTraditional, setShowTraditional] = useState(false)
  const [showAllTraditional, setShowAllTraditional] = useState(false)
  const scaleName = scaleDisplayName(scale)
  const traditionalEnabled =
    showTraditional && scale.family !== 'custom'
  const allTraditionalEnabled =
    traditionalEnabled && showAllTraditional
  const traditionalPositions = traditionalEnabled
    ? computeTraditionalPositions(root, scale)
    : []

  // "Fingers" labels are ambiguous when several positions overlap, so fall
  // back to scale-degree labels in the show-all view.
  const effectiveLabel: LabelMode =
    showAll && labelMode === 'finger' ? 'degree' : labelMode

  const results = octavesOnly
    ? [computeFingering(root, anchorString, startFinger, scale)]
    : showAll
      ? computeAllFingerings(root, anchorString, scale)
      : [computeFingering(root, anchorString, startFinger, scale)]

  return (
    <div id="fingering-tool" className="scroll-mt-20">
      <div className="rounded-2xl border border-border bg-card p-3 shadow-2xl sm:p-6">
        {/* Readout */}
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <div>
            <h2 className="text-lg font-semibold">Fingering Geometry</h2>
            <span className="sr-only">{noteName(root)} <span>{scaleName}</span></span>
          </div>
          <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
            {traditionalEnabled
              ? allTraditionalEnabled
                ? `Connected root geometry with all traditional ${scale.notesPerString}NPS positions in reference.`
                : `Connected root geometry with the nearest traditional ${scale.notesPerString}NPS position and neighboring exits in reference.`
              : octavesOnly
              ? `Repeat the two-string figure anchored with your ${FINGER_LABELS[startFinger].toLowerCase()} in each higher octave.`
              : showAll
              ? `All three ${scaleName} geometries from the root on the ${ANCHOR_LABELS[anchorString]} string, overlaid across the neck.`
              : startFinger === 1
                ? `Start on the ${ANCHOR_LABELS[anchorString]}-string root with your index finger, then follow ${scale.notesPerString} notes per string toward the higher strings.`
                : `Anchor the ${ANCHOR_LABELS[anchorString]}-string root with your ${FINGER_LABELS[
                    startFinger
                  ].toLowerCase()} finger and see the ${scaleName} tones inside the compact position.`}
          </p>
        </div>

        <div className="mb-4 flex flex-wrap items-end gap-x-2 gap-y-2 sm:grid sm:grid-cols-3">
          {/* Anchor string */}
          <div>
            <p className="mb-1 text-xs font-medium uppercase tracking-wider text-muted-foreground sm:tracking-widest">
              Root on string
            </p>
            <SelectionTrack className="compact-track inline-flex w-full rounded-lg border border-border bg-secondary sm:p-1">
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
            </SelectionTrack>
          </div>

          {/* Starting finger */}
          <div>
            <p className="mb-1 text-xs font-medium uppercase tracking-wider text-muted-foreground sm:tracking-widest">
              Starting finger
            </p>
            <SelectionTrack
              className={cn(
                'compact-track inline-flex w-full rounded-lg border border-border bg-secondary sm:p-1 transition-opacity',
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
            </SelectionTrack>
          </div>

          {/* Labels */}
          <div>
            <p className="mb-1 text-xs font-medium uppercase tracking-wider text-muted-foreground sm:tracking-widest">
              Labels
            </p>
            <SelectionTrack className="compact-track inline-flex w-full rounded-lg border border-border bg-secondary sm:p-1">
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
            </SelectionTrack>
          </div>
        </div>

        <details className="mb-3">
          <summary className="cursor-pointer py-1 text-sm font-medium">Fingering overlays</summary>
          <div className="mt-2 grid gap-2 lg:grid-cols-3">
          {/* Show all toggle */}
          <div
            className={cn(
              'flex items-center justify-between rounded-lg border border-border bg-secondary/50 px-3 py-1.5 transition-opacity',
              (octavesOnly || traditionalEnabled) && 'opacity-40',
            )}
          >
            <div>
              <p className="text-sm font-medium text-foreground">Show all starting fingers</p>
              <p className="text-xs text-muted-foreground">
                Overlay the {scale.notesPerString}NPS and both compact positions.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-label="Show all starting fingers"
              aria-checked={showAll}
              disabled={octavesOnly || traditionalEnabled}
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

          {/* Octave isolation toggle */}
          <div className="flex items-center justify-between rounded-lg border border-border bg-secondary/50 px-3 py-1.5">
            <div>
              <p className="text-sm font-medium text-foreground">Octave groups only</p>
              <p className="text-xs text-muted-foreground">
                Repeat the same figure on each two-string group.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-label="Octave groups only"
              aria-checked={octavesOnly}
              onClick={() => {
                const next = !octavesOnly
                setOctavesOnly(next)
                if (next) {
                  setShowAll(false)
                  setShowTraditional(false)
                }
              }}
              className={cn(
                'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors',
                octavesOnly ? 'bg-primary' : 'bg-muted',
              )}
            >
              <span
                className={cn(
                  'inline-block h-4 w-4 transform rounded-full bg-background transition-transform',
                  octavesOnly ? 'translate-x-6' : 'translate-x-1',
                )}
              />
            </button>
          </div>

          {/* Traditional position reference */}
          <div
            className={cn(
              'flex items-center justify-between rounded-lg border border-border bg-secondary/50 px-3 py-1.5',
              scale.family === 'custom' && 'opacity-40',
            )}
          >
            <div>
              <p className="text-sm font-medium text-foreground">
                Traditional position reference
              </p>
              <p className="text-xs text-muted-foreground">
                {scale.family === 'custom'
                  ? 'Available for standard scale families.'
                  : `Reveal the matching ${scale.notesPerString}NPS box and neighboring exits.`}
              </p>
              <button
                type="button"
                onClick={() => {
                  if (!traditionalEnabled) {
                    setShowTraditional(true)
                    setShowAll(false)
                    setOctavesOnly(false)
                  }
                  setShowAllTraditional(!allTraditionalEnabled)
                }}
                disabled={scale.family === 'custom'}
                aria-pressed={allTraditionalEnabled}
                className="mt-2 text-xs font-medium text-primary transition-opacity disabled:opacity-30"
              >
                {allTraditionalEnabled ? 'Show matched position' : 'Show all positions'}
              </button>
            </div>
            <button
              type="button"
              role="switch"
              aria-label="Traditional position reference"
              aria-checked={traditionalEnabled}
              disabled={scale.family === 'custom'}
              onClick={() => {
                const next = !showTraditional
                setShowTraditional(next)
                setShowAllTraditional(false)
                if (next) {
                  setShowAll(false)
                  setOctavesOnly(false)
                }
              }}
              className={cn(
                'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors',
                traditionalEnabled ? 'bg-primary' : 'bg-muted',
              )}
            >
              <span
                className={cn(
                  'inline-block h-4 w-4 transform rounded-full bg-background transition-transform',
                  traditionalEnabled ? 'translate-x-6' : 'translate-x-1',
                )}
              />
            </button>
          </div>
        </div>

        </details>

        {/* Board */}
        <FingeringFretboard
          results={results}
          labelMode={effectiveLabel}
          showAll={showAll}
          octavesOnly={octavesOnly}
          scaleLabel={scaleName}
          traditionalPositions={traditionalPositions}
          showAllTraditional={allTraditionalEnabled}
        />

        {/* Legend */}
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-border pt-2">
          {allTraditionalEnabled ? (
            traditionalPositions.map((position) => (
              <div key={position.index} className="flex items-center gap-2">
                <span
                  className="h-3.5 w-3.5 rounded-full"
                  style={{
                    backgroundColor:
                      POSITION_COLORS[
                        (position.index - 1) % POSITION_COLORS.length
                      ],
                  }}
                />
                <span className="text-sm text-muted-foreground">
                  Position {position.index} · {position.anchorDegree}
                </span>
              </div>
            ))
          ) : (
            <>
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
            </>
          )}
          <div className="flex items-center gap-2">
            <span className="h-3.5 w-6 rounded-full border-2 border-dashed border-primary" />
            <span className="text-sm text-muted-foreground">
              {octavesOnly ? 'Two-string octave group' : 'Octave pair'}
            </span>
          </div>
          {traditionalEnabled && !allTraditionalEnabled && (
            <>
              <div className="flex items-center gap-2">
                <span className="h-3.5 w-6 rounded-sm border-2 border-dashed border-muted-foreground" />
                <span className="text-sm text-muted-foreground">
                  Traditional position
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-3.5 w-3.5 rounded-full border-2 border-dashed border-primary" />
                <span className="text-sm text-muted-foreground">
                  Position transition
                </span>
              </div>
            </>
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
      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        {FINGERS.map((f) => {
          const on = !octavesOnly && !showAll && startFinger === f
          return (
            <button
              key={f}
              type="button"
              onClick={() => {
                setOctavesOnly(false)
                setShowAll(false)
                setStartFinger(f)
              }}
              aria-pressed={on}
              className={cn(
                'rounded-xl border p-3 text-left transition-colors',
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
