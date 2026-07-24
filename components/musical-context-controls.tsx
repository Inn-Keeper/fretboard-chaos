import { CustomScaleBuilder } from '@/components/custom-scale-builder'
import { ScaleSelector } from '@/components/scale-selector'
import { NOTE_NAMES } from '@/lib/music'
import type { ScaleFamily } from '@/lib/scales'
import { cn } from '@/lib/utils'

export type MusicalContextControlsProps = {
  root: number
  family: ScaleFamily
  templateId: string
  customSemitones: readonly number[]
  onRootChange: (root: number) => void
  onFamilyChange: (family: ScaleFamily) => void
  onTemplateChange: (templateId: string) => void
  onCustomChange: (semitones: number[]) => void
}

export function MusicalContextControls(props: MusicalContextControlsProps) {
  return (
    <section
      aria-labelledby="musical-context-title"
      className="rounded-2xl border border-border bg-card/70 p-4 shadow-xl sm:p-6"
    >
      <div>
        <p className="text-xs font-medium uppercase tracking-widest text-primary">
          Musical context
        </p>
        <h2
          id="musical-context-title"
          className="mt-1 text-2xl font-semibold tracking-tight text-foreground"
        >
          Choose one root and scale.
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Shared by every geometry map.
        </p>
      </div>

      <fieldset className="mt-5">
        <legend className="mb-2 text-xs font-medium uppercase tracking-widest text-muted-foreground">
          Root note
        </legend>
        <div className="flex flex-wrap gap-1.5">
          {NOTE_NAMES.map((name, index) => (
            <button
              key={name}
              type="button"
              onClick={() => props.onRootChange(index)}
              aria-pressed={props.root === index}
              className={cn(
                'min-h-11 min-w-11 rounded-lg px-3 font-mono text-sm font-medium transition-colors',
                props.root === index
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-secondary text-secondary-foreground hover:bg-accent',
              )}
            >
              {name}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="mt-5">
        <ScaleSelector
          family={props.family}
          templateId={props.templateId}
          onFamilyChange={props.onFamilyChange}
          onTemplateChange={props.onTemplateChange}
        />
        {props.family === 'custom' && (
          <CustomScaleBuilder
            selectedSemitones={props.customSemitones}
            onChange={props.onCustomChange}
          />
        )}
      </div>
    </section>
  )
}
