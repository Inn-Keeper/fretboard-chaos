import { CustomScaleBuilder } from '@/components/custom-scale-builder'
import { ScaleSelector } from '@/components/scale-selector'
import { NOTE_NAMES } from '@/lib/music'
import { cn } from '@/lib/utils'
import { scaleDisplayName, scaleTemplateById, type ScaleFamily } from '@/lib/scales'
import { useEffect, useRef, useState } from 'react'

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
  // One panel at a time: the key grid or the scale picker.
  const [open, setOpen] = useState<'key' | 'scale' | null>(null)
  const bar = useRef<HTMLElement>(null)
  const keyTrigger = useRef<HTMLButtonElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const close = () => {
    (open === 'key' ? keyTrigger : trigger).current?.focus()
    setOpen(null)
  }
  const template = scaleTemplateById(props.templateId)
  const label = props.family === 'custom' || !template ? 'Custom' : scaleDisplayName(template)

  useEffect(() => {
    if (!open) return
    const dismiss = (event: Event) => {
      if (event.target instanceof Node && !bar.current?.contains(event.target)) setOpen(null)
    }
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
    }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('focusin', dismiss)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('focusin', dismiss)
      document.removeEventListener('keydown', escape)
    }
  }, [open])

  return (
    <section ref={bar} aria-label="Root and scale"
      className="flex min-w-0 items-center gap-1">
      <button ref={keyTrigger} type="button" aria-expanded={open === 'key'} aria-controls="key-options"
        onClick={() => setOpen(open === 'key' ? null : 'key')}
        className="context-picker font-mono">
        <span className="sr-only">Root note </span>{NOTE_NAMES[props.root]}
      </button>
      <button ref={trigger} type="button" aria-expanded={open === 'scale'} aria-controls="scale-options"
        onClick={() => setOpen(open === 'scale' ? null : 'scale')}
        className="context-picker">
        <span className="sr-only">Scale </span><span className="block max-w-24 truncate sm:max-w-none">{label}</span>
      </button>
      <div id="key-options" role="group" aria-label="Choose a root" hidden={open !== 'key'}
        className="absolute inset-x-0 top-full mt-1 rounded-xl border border-border bg-card p-3 shadow-xl sm:right-auto sm:w-fit">
        <div className="grid grid-cols-6 gap-1">
          {NOTE_NAMES.map((name, pitchClass) => (
            <button key={name} type="button" aria-pressed={props.root === pitchClass}
              onClick={() => { props.onRootChange(pitchClass); close() }}
              className={cn(
                'compact-option min-h-11 min-w-11 rounded-md px-2 font-mono text-sm font-medium transition-colors md:min-h-9',
                props.root === pitchClass
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-secondary text-muted-foreground hover:text-foreground',
              )}>
              {name}
            </button>
          ))}
        </div>
      </div>
      <div id="scale-options" hidden={open !== 'scale'}
        className="absolute inset-x-0 top-full mt-1 max-h-[calc(100dvh-5rem)] overflow-y-auto overscroll-contain rounded-xl border border-border bg-card p-3 shadow-xl sm:right-auto sm:w-[min(42rem,100%)]">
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
        <button type="button" onClick={close}
          className="min-h-11 rounded-lg bg-primary px-4 font-medium text-primary-foreground">Done</button>
      </div>
    </section>
  )
}
