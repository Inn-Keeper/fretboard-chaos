import { TriadVisualizer } from './triad-visualizer'
import { degreeNoteName, noteName } from '@/lib/music'
import { useState } from 'react'
import { BiDiagonalVisualizer } from '@/components/bi-diagonal-visualizer'
import { CagedVisualizer } from '@/components/caged-visualizer'
import { FingeringVisualizer } from '@/components/fingering-visualizer'
import { MusicalContextControls } from '@/components/musical-context-controls'
import { RecallVisualizer } from '@/components/recall-visualizer'
import {
  DEFAULT_CUSTOM_SEMITONES,
  MAJOR_SCALE,
  createCustomScaleTemplate,
  scaleTemplateById,
  scaleTemplatesForFamily,
  type ScaleFamily,
  findButtonTones,
} from '@/lib/scales'

export function FretboardLab() {
  const [finding, setFinding] = useState(false)
  const [root, setRoot] = useState(0)
  const [family, setFamily] = useState<ScaleFamily>('major')
  const [templateId, setTemplateId] = useState(MAJOR_SCALE.id)
  const [customSemitones, setCustomSemitones] = useState<number[]>([
    ...DEFAULT_CUSTOM_SEMITONES,
  ])

  const scale =
    family === 'custom'
      ? createCustomScaleTemplate(customSemitones)
      : (scaleTemplateById(templateId) ?? MAJOR_SCALE)

  const selectFamily = (nextFamily: ScaleFamily) => {
    setFamily(nextFamily)
    const firstTemplate = scaleTemplatesForFamily(nextFamily)[0]
    if (firstTemplate) setTemplateId(firstTemplate.id)
  }

  return (
    <div>
      <div className="sticky top-0 z-20 mt-2 flex flex-wrap items-center gap-x-1 rounded-lg border border-border bg-card px-1 shadow-sm">
      <MusicalContextControls
        root={root}
        family={family}
        templateId={templateId}
        customSemitones={customSemitones}
        onRootChange={setRoot}
        onFamilyChange={selectFamily}
        onTemplateChange={setTemplateId}
        onCustomChange={setCustomSemitones}
      />

      <button type="button" onClick={() => setFinding(true)} className="inline-flex min-h-11 shrink-0 items-center px-2 text-xs font-semibold text-primary hover:underline md:order-last md:ml-auto md:min-h-9">
        Find {findButtonTones(scale).map(tone =>
          degreeNoteName(noteName(root), (root + tone.semitones) % 12, tone.degree)
        ).join(' · ')} →
      </button>
      <nav aria-label="Geometry views" className="flex w-full items-center justify-between border-t border-border md:w-auto md:justify-start md:border-0 md:border-l md:pl-1">
        {[
          ['#caged-scale-geometry', 'CAGED'],
          ['#fingering-geometry', 'Fingering'],
          ['#triad-geometry', 'Triads'],
          ['#bi-diagonal-harmony', 'Bi-diagonal'],
          ['#recall-geometry', 'Recall'],
        ].map(([href, label]) => (
          <a
            key={href}
            href={href}
            className="inline-flex min-h-11 items-center rounded-md px-1.5 text-xs font-medium text-secondary-foreground hover:bg-accent md:min-h-9 md:px-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {label}
          </a>
        ))}
      </nav>
      </div>

      <section id="caged-scale-geometry" className="scroll-mt-28 md:scroll-mt-14 py-3 sm:py-4">
        <div>
          <CagedVisualizer root={root} scale={scale} finding={finding} onCloseFind={() => setFinding(false)} />
        </div>
      </section>

      <section id="fingering-geometry" className="scroll-mt-28 md:scroll-mt-14 border-t border-border py-3 sm:py-4">
        <div>
          <FingeringVisualizer root={root} scale={scale} />
        </div>
      </section>

      <section id="triad-geometry" className="scroll-mt-28 md:scroll-mt-14 border-t border-border py-3 sm:py-4">
        <TriadVisualizer root={root} scale={scale} />
      </section>

      <section
        id="bi-diagonal-harmony"
        className="scroll-mt-28 md:scroll-mt-14 border-t border-border py-3 sm:py-4"
      >
        <div>
          <BiDiagonalVisualizer root={root} scale={scale} />
        </div>
      </section>

      <section
        id="recall-geometry"
        className="scroll-mt-28 md:scroll-mt-14 border-t border-border py-3 sm:py-4"
      >
        <div>
          <RecallVisualizer
            key={`${root}-${scale.tones.map((tone) => tone.semitones).join('-')}`}
            root={root}
            scale={scale}
          />
        </div>
      </section>
    </div>
  )
}
