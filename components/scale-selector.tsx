'use client'

import {
  scaleTemplatesForFamily,
  type ScaleFamily,
} from '@/lib/scales'
import { cn } from '@/lib/utils'

type Props = {
  family: ScaleFamily
  templateId: string
  onFamilyChange: (family: ScaleFamily) => void
  onTemplateChange: (templateId: string) => void
}

const FAMILIES: readonly { id: ScaleFamily; label: string }[] = [
  { id: 'major', label: 'Major' },
  { id: 'minor', label: 'Minor' },
  { id: 'pentatonic', label: 'Pentatonic' },
  { id: 'custom', label: 'Custom' },
]

export function ScaleSelector({
  family,
  templateId,
  onFamilyChange,
  onTemplateChange,
}: Props) {
  const variants = scaleTemplatesForFamily(family)

  return (
    <div className="mb-5 grid gap-4 sm:grid-cols-2">
      <Selector label="Scale family">
        {FAMILIES.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-pressed={family === id}
            onClick={() => onFamilyChange(id)}
            className={buttonClass(family === id)}
          >
            {label}
          </button>
        ))}
      </Selector>

      {family !== 'custom' && (
        <Selector label="Variant">
          {variants.map((template) => (
            <button
              key={template.id}
              type="button"
              aria-pressed={templateId === template.id}
              onClick={() => onTemplateChange(template.id)}
              className={buttonClass(templateId === template.id)}
            >
              {template.label}
            </button>
          ))}
        </Selector>
      )}
    </div>
  )
}

function Selector({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-2 text-xs font-medium uppercase tracking-widest text-muted-foreground">
        {label}
      </legend>
      <div className="flex min-h-11 flex-wrap gap-1 rounded-lg border border-border bg-secondary p-1">
        {children}
      </div>
    </fieldset>
  )
}

function buttonClass(active: boolean): string {
  return cn(
    'min-h-9 flex-1 rounded-md px-3 text-sm font-medium transition-colors',
    active
      ? 'bg-primary text-primary-foreground'
      : 'text-muted-foreground hover:text-foreground',
  )
}
