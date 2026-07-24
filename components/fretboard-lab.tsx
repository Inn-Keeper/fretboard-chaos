import { useState } from 'react'
import { CagedVisualizer } from '@/components/caged-visualizer'
import { FingeringVisualizer } from '@/components/fingering-visualizer'
import { NOTE_NAMES } from '@/lib/music'
import { cn } from '@/lib/utils'

export function FretboardLab() {
  const [root, setRoot] = useState(0)

  return (
    <div>
      <SharedRootSelector root={root} onChange={setRoot} />

      <section id="visualizer" className="scroll-mt-20 py-14 sm:py-20">
        <SectionHeader
          label="Chord Geometry — CAGED"
          title="Five chord windows. One connected neck."
          description="See one major chord repeat through the five familiar CAGED shapes."
        />
        <div className="mt-10">
          <CagedVisualizer root={root} />
        </div>
      </section>

      <section id="fingering" className="scroll-mt-20 border-t border-border py-14 sm:py-20">
        <SectionHeader
          label="Scale Geometry"
          title="One root, three fingers, three scale geometries."
          description="Follow a scale-appropriate notes-per-string path with the index, or use the middle and ring fingers to reveal two compact positions."
        />
        <div className="mt-10">
          <FingeringVisualizer root={root} />
        </div>
      </section>
    </div>
  )
}

export function SharedRootSelector({
  root,
  onChange,
}: {
  root: number
  onChange: (root: number) => void
}) {
  return (
    <section
      aria-labelledby="musical-context-title"
      className="rounded-2xl border border-border bg-card/70 p-4 shadow-xl sm:p-6"
    >
      <div className="grid items-end gap-5 lg:grid-cols-[minmax(220px,0.7fr)_minmax(0,1.3fr)]">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-primary">
            Musical context
          </p>
          <h2
            id="musical-context-title"
            className="mt-1 text-2xl font-semibold tracking-tight text-foreground"
          >
            Choose one root.
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Shared by both geometry maps.
          </p>
        </div>
        <fieldset>
          <legend className="mb-2 text-xs font-medium uppercase tracking-widest text-muted-foreground">
            Root note
          </legend>
          <div className="flex flex-wrap gap-1.5">
            {NOTE_NAMES.map((name, index) => (
              <button
                key={name}
                type="button"
                onClick={() => onChange(index)}
                aria-pressed={root === index}
                className={cn(
                  'min-h-11 min-w-11 rounded-lg px-3 font-mono text-sm font-medium transition-colors',
                  root === index
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-secondary text-secondary-foreground hover:bg-accent',
                )}
              >
                {name}
              </button>
            ))}
          </div>
        </fieldset>
      </div>
    </section>
  )
}

function SectionHeader({
  label,
  title,
  description,
}: {
  label: string
  title: string
  description: string
}) {
  return (
    <>
      <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
        <span className="h-1.5 w-1.5 rounded-full bg-primary" />
        {label}
      </p>
      <h2 className="max-w-3xl text-balance text-3xl font-semibold leading-tight tracking-tight text-foreground sm:text-4xl">
        {title}
      </h2>
      <p className="mt-5 max-w-2xl text-pretty text-lg leading-relaxed text-muted-foreground">
        {description}
      </p>
    </>
  )
}
