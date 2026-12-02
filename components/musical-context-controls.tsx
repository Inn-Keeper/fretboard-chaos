import { CustomScaleBuilder } from '@/components/custom-scale-builder'
import { ScaleSelector } from '@/components/scale-selector'
import { NOTE_NAMES } from '@/lib/music'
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
  const [open, setOpen] = useState(false)
  const bar = useRef<HTMLElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const template = scaleTemplateById(props.templateId)
  const label = props.family === 'custom' || !template ? 'Custom' : scaleDisplayName(template)

  useEffect(() => {
    if (!open) return
    const dismiss = (event: Event) => {
      if (event.target instanceof Node && !bar.current?.contains(event.target)) setOpen(false)
    }
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        trigger.current?.focus()
      }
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
      <label className="flex items-center text-sm">
        <select aria-label="Root note" value={props.root}
          onChange={event => props.onRootChange(Number(event.target.value))}
          className="context-picker">
          {NOTE_NAMES.map((name, index) => <option key={name} value={index}>{name}</option>)}
        </select>
      </label>
      <button ref={trigger} type="button" aria-expanded={open} aria-controls="scale-options"
        onClick={() => setOpen(!open)}
        className="context-picker">
        <span className="sr-only">Scale </span><span className="block max-w-24 truncate sm:max-w-none">{label}</span>
      </button>
      <div id="scale-options" hidden={!open}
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
        <button type="button" onClick={() => { setOpen(false); trigger.current?.focus() }}
          className="min-h-11 rounded-lg bg-primary px-4 font-medium text-primary-foreground">Done</button>
      </div>
    </section>
  )
}
