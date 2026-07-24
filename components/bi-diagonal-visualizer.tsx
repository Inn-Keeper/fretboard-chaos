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
    <div className="rounded-2xl border border-border bg-card p-4 shadow-2xl sm:p-6">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
            Now viewing
          </p>
          <h3 className="mt-1 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            {noteName(root)} <span className="text-primary">{scaleName}</span>
          </h3>
        </div>
        <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
          Follow the R–3–5 spine toward the nut or toward higher notes while the
          rest of the selected scale stays quietly visible.
        </p>
      </div>

      <div className="mb-5 grid gap-4 sm:grid-cols-2">
        <fieldset>
          <legend className="mb-2 text-xs font-medium uppercase tracking-widest text-muted-foreground">
            Root anchor
          </legend>
          <div className="inline-flex w-full rounded-lg border border-border bg-secondary p-1">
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
          </div>
        </fieldset>

        <fieldset>
          <legend className="mb-2 text-xs font-medium uppercase tracking-widest text-muted-foreground">
            Labels
          </legend>
          <div className="inline-flex w-full rounded-lg border border-border bg-secondary p-1">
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
          </div>
        </fieldset>
      </div>

      <BiDiagonalFretboard result={result} scale={scale} labelMode={labelMode} />
    </div>
  )
}
