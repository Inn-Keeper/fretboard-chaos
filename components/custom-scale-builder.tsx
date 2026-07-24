'use client'

import {
  CUSTOM_DEGREE_OPTIONS,
  createCustomScaleTemplate,
} from '@/lib/scales'
import { cn } from '@/lib/utils'

type Props = {
  selectedSemitones: readonly number[]
  onChange: (semitones: number[]) => void
}

export function CustomScaleBuilder({ selectedSemitones, onChange }: Props) {
  const selected = new Set(selectedSemitones)
  selected.add(0)
  const scale = createCustomScaleTemplate([...selected])
  const nonRootCount = scale.tones.length - 1

  const toggle = (semitones: number) => {
    const next = new Set(selected)
    if (next.has(semitones)) next.delete(semitones)
    else next.add(semitones)
    onChange(CUSTOM_DEGREE_OPTIONS.filter((tone) => next.has(tone.semitones)).map(
      (tone) => tone.semitones,
    ))
  }

  return (
    <fieldset className="mb-5 rounded-xl border border-border bg-secondary/30 p-4">
      <legend className="px-1 text-xs font-medium uppercase tracking-widest text-muted-foreground">
        Build your scale
      </legend>
      <div className="flex flex-wrap gap-1.5">
        {CUSTOM_DEGREE_OPTIONS.map((tone) => {
          const active = selected.has(tone.semitones)
          const disabled = tone.semitones === 0 || (active && nonRootCount === 1)
          return (
            <button
              key={tone.semitones}
              type="button"
              disabled={disabled}
              aria-pressed={active}
              onClick={() => toggle(tone.semitones)}
              className={cn(
                'min-h-10 min-w-11 rounded-lg border px-3 font-mono text-sm font-medium transition-colors',
                active
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-secondary text-muted-foreground hover:text-foreground',
                disabled && tone.semitones !== 0 && 'cursor-not-allowed opacity-50',
              )}
            >
              {tone.degree}
            </button>
          )
        })}
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
        <p className="text-foreground">
          <span className="text-muted-foreground">Formula </span>
          <span className="font-mono">{scale.tones.map((tone) => tone.degree).join(' · ')}</span>
        </p>
        <p className="text-muted-foreground">{scale.notesPerString} notes per string</p>
      </div>
    </fieldset>
  )
}
