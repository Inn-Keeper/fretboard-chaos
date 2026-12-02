import { SelectionTrack } from './selection-track'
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
  const groups = [...new Set(variants.map((template) => template.group ?? ''))]
  const activeGroup =
    variants.find((template) => template.id === templateId)?.group ?? groups[0] ?? ''
  const visibleVariants = variants.filter(
    (template) => (template.group ?? '') === activeGroup,
  )

  return (
    <div
      className={cn(
        'mb-4 grid gap-2',
        family === 'custom' ? 'sm:max-w-xl' : 'sm:grid-cols-2',
      )}
    >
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

      {family !== 'custom' && groups.length > 1 && (
        <Selector label="Parent scale">
          {groups.map((group) => (
            <button
              key={group}
              type="button"
              aria-pressed={activeGroup === group}
              onClick={() =>
                onTemplateChange(
                  variants.find((template) => template.group === group)!.id,
                )
              }
              className={cn(
                'min-h-9 flex-1 rounded-md px-3 text-sm font-medium transition-colors',
                activeGroup === group
                  ? 'bg-primary/15 text-primary ring-1 ring-inset ring-primary/40'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {group.replace(/ modes$/, '')}
            </button>
          ))}
        </Selector>
      )}

      {family !== 'custom' && (
        <div className={cn(groups.length > 1 && 'sm:col-span-2')}>
          <Selector label="Scale / mode">
            {visibleVariants.map((template) => (
              <button
                key={template.id}
                type="button"
                aria-pressed={templateId === template.id}
                onClick={() => onTemplateChange(template.id)}
                className={modeButtonClass(templateId === template.id)}
              >
                {template.label}
              </button>
            ))}
          </Selector>
        </div>
      )}
    </div>
  )
}

function Selector({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-1 text-xs font-medium uppercase tracking-widest text-muted-foreground">
        {label}
      </legend>
      <SelectionTrack className="flex min-h-11 flex-wrap gap-1 rounded-lg border border-border bg-secondary p-1">
        {children}
      </SelectionTrack>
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

function modeButtonClass(active: boolean): string {
  return cn(
    'min-h-9 rounded-md px-4 text-sm font-medium transition-colors',
    active
      ? 'bg-primary text-primary-foreground'
      : 'text-muted-foreground hover:bg-accent hover:text-foreground',
  )
}
