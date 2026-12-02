import { SelectionTrack } from './selection-track'
import { useState } from 'react'
import {
  BiDiagonalFretboard,
  type BiDiagonalLabelMode,
} from '@/components/bi-diagonal-fretboard'
import { computeBiDiagonal } from '@/lib/bi-diagonal'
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
  const [anchorString, setAnchorString] = useState(2)
  const [labelMode, setLabelMode] = useState<BiDiagonalLabelMode>('degree')
  const result = computeBiDiagonal(root, anchorString, scale)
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

      <div className="mb-4 flex flex-wrap items-end gap-x-2 gap-y-2 sm:grid sm:grid-cols-2">
        <fieldset>
          <legend className="mb-1 text-xs font-medium uppercase tracking-wider text-muted-foreground sm:tracking-widest">
            Root anchor
          </legend>
          <SelectionTrack className="compact-track inline-flex w-full rounded-lg border border-border bg-secondary sm:p-1">
            {ANCHOR_STRINGS.map((string) => (
              <button
                key={string}
                type="button"
                onClick={() => setAnchorString(string)}
                aria-pressed={anchorString === string}
                className={cn(
                  'min-h-9 flex-1 rounded-md px-3 text-sm font-medium',
                  anchorString === string
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {ANCHOR_LABELS[string]}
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

      <BiDiagonalFretboard result={result} scale={scale} labelMode={labelMode} />
    </div>
  )
}
