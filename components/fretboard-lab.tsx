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
        Find {scale.tones.filter(tone => ['R', '3', '♭3', '5'].includes(tone.degree)).map(tone =>
          degreeNoteName(noteName(root), (root + tone.semitones) % 12, tone.degree)
        ).join(' · ')} →
      </button>

      <nav aria-label="Geometry views" className="mt-5 flex flex-wrap gap-2">
        {[
          ['#caged-scale-geometry', 'CAGED Scale Geometry'],
          ['#fingering-geometry', 'Fingering Geometry'],
          ['#bi-diagonal-harmony', 'Bi-diagonal Harmony'],
          ['#recall-geometry', 'Recall Geometry'],
        ].map(([href, label]) => (
          <a
            key={href}
            href={href}
            className="min-h-11 rounded-lg border border-border bg-secondary px-4 py-3 text-sm font-medium text-secondary-foreground transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {label}
          </a>
        ))}
      </nav>

      <section id="caged-scale-geometry" className="scroll-mt-20 py-14 sm:py-20">
        <SectionHeader
          label="CAGED Scale Geometry"
          title="Five chord windows. One connected neck."
          description="See one selected scale repeat through the five familiar CAGED shapes."
        />
        <div className="mt-10">
          <CagedVisualizer root={root} scale={scale} finding={finding} onCloseFind={() => setFinding(false)} />
        </div>
      </section>

      <section id="fingering-geometry" className="scroll-mt-20 border-t border-border py-14 sm:py-20">
        <SectionHeader
          label="Fingering Geometry"
          title="One root, three fingers, three scale geometries."
          description="Follow a scale-appropriate notes-per-string path with the index, or use the middle and ring fingers to reveal two compact positions with their root-to-root octave pairs outlined."
        />
        <div className="mt-10">
          <FingeringVisualizer root={root} scale={scale} />
        </div>
      </section>

      <section
        id="bi-diagonal-harmony"
        className="scroll-mt-20 border-t border-border py-14 sm:py-20"
      >
        <SectionHeader
          label="Bi-diagonal Harmony"
          title="One triad spine. Two directions."
          description="Anchor one root and see R–3–5 travel toward the nut and toward higher notes, with the selected scale held quietly in context."
        />
        <div className="mt-10">
          <BiDiagonalVisualizer root={root} scale={scale} />
        </div>
      </section>

      <section
        id="recall-geometry"
        className="scroll-mt-20 border-t border-border py-14 sm:py-20"
      >
        <SectionHeader
          label="Recall Geometry"
          title="See the shape. Hide it. Rebuild it."
          description="Study one small constellation, then reconstruct its octave, triad, seventh-chord, or complete scale figure from a single anchored root."
        />
        <div className="mt-10">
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
