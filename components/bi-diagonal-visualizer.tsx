import { SelectionTrack } from './selection-track'
import { useState } from 'react'
import {
  BiDiagonalFretboard,
  type BiDiagonalLabelMode,
} from '@/components/bi-diagonal-fretboard'
import { computeBiDiagonal, type BodyPathStyle } from '@/lib/bi-diagonal'
import { ANCHOR_LABELS, ANCHOR_STRINGS } from '@/lib/fingering'
import { noteName } from '@/lib/music'
import { scaleDisplayName, type ScaleTemplate } from '@/lib/scales'
import { cn } from '@/lib/utils'

export function BiDiagonalVisualizer({
  root,
  scale,
}: {
  root: number
  scale: ScaleTemplate
}) {
  const [anchorString, setAnchorString] = useState(0) // low E
  const [labelMode, setLabelMode] = useState<BiDiagonalLabelMode>('degree')
  const [showAll, setShowAll] = useState(false)
  const [bodyStyle, setBodyStyle] = useState<BodyPathStyle>('diagonal')
  const results = (showAll ? ANCHOR_STRINGS : [anchorString]).map((string) =>
    computeBiDiagonal(root, string, scale, bodyStyle),
  )
  const scaleName = scaleDisplayName(scale)

  return (
    <div className="rounded-2xl border border-border bg-card p-3 shadow-2xl sm:p-6">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <div>
          <h2 className="text-lg font-semibold">Bi-diagonal Harmony</h2>
            <span className="sr-only">{noteName(root)} <span>{scaleName}</span></span>
        </div>
        <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
          Trace the triad in both directions.
        </p>
      </div>

      <div className="mb-4 flex flex-wrap items-end gap-x-2 gap-y-2 sm:grid sm:grid-cols-3">
        <fieldset>
          <legend className="mb-1 text-xs font-medium uppercase tracking-wider text-muted-foreground sm:tracking-widest">
            Root anchor
          </legend>
          <BiDiagonalAnchorChips anchorString={anchorString} showAll={showAll} onSelect={setAnchorString} />
        </fieldset>

        <fieldset>
          <legend className="mb-1 text-xs font-medium uppercase tracking-wider text-muted-foreground sm:tracking-widest">
            Body path
          </legend>
          <SelectionTrack className="compact-track inline-flex w-full rounded-lg border border-border bg-secondary sm:p-1">
            {([['diagonal', 'Diagonal'], ['string', 'Along string']] as const).map(([style, label]) => (
              <button
                key={style}
                type="button"
                onClick={() => setBodyStyle(style)}
                aria-pressed={bodyStyle === style}
                className={cn(
                  'min-h-9 flex-1 rounded-md px-3 text-sm font-medium',
                  bodyStyle === style
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {label}
              </button>
            ))}
          </SelectionTrack>
        </fieldset>

        <fieldset>
          <legend className="mb-1 text-xs font-medium uppercase tracking-wider text-muted-foreground sm:tracking-widest">
            Labels
          </legend>
          <SelectionTrack className="compact-track inline-flex w-full rounded-lg border border-border bg-secondary sm:p-1">
            {(['degree', 'note'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setLabelMode(mode)}
                aria-pressed={labelMode === mode}
                className={cn(
                  'min-h-9 flex-1 rounded-md px-3 text-sm font-medium capitalize',
                  labelMode === mode
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {mode === 'degree' ? 'Degrees' : 'Notes'}
              </button>
            ))}
          </SelectionTrack>
        </fieldset>
      </div>

      <div className="mb-3 flex items-center justify-between rounded-lg border border-border bg-secondary/50 px-3 py-1.5">
        <div>
          <p className="text-sm font-medium text-foreground">Show all</p>
          <p className="text-xs text-muted-foreground">Overlay the paths from every root anchor.</p>
        </div>
        <button
          type="button"
          role="switch"
          aria-label="Show all root anchors"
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

      <BiDiagonalFretboard results={results} scale={scale} labelMode={labelMode} />
    </div>
  )
}

// Disabled while Show all is on; no chip is announced as pressed then.
export function BiDiagonalAnchorChips({
  anchorString,
  showAll,
  onSelect,
}: {
  anchorString: number
  showAll: boolean
  onSelect: (string: number) => void
}) {
  return (
    <SelectionTrack
      className={cn(
        'compact-track inline-flex w-full rounded-lg border border-border bg-secondary sm:p-1 transition-opacity',
        showAll && 'opacity-40',
      )}
    >
      {ANCHOR_STRINGS.map((string) => (
        <button
          key={string}
          type="button"
          onClick={() => onSelect(string)}
          aria-pressed={!showAll && anchorString === string}
          disabled={showAll}
          className={cn(
            'min-h-9 flex-1 rounded-md px-3 text-sm font-medium',
            anchorString === string && !showAll
              ? 'bg-primary text-primary-foreground'
              : 'text-muted-foreground hover:text-foreground',
          )}
        >
          {ANCHOR_LABELS[string]}
        </button>
      ))}
    </SelectionTrack>
  )
}
