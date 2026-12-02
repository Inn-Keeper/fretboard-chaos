import { useEffect, useRef, useState } from 'react'
import { cagedShapeWindow, notesForCagedShape } from '@/lib/caged-scale'
import { OPEN_STRING_PITCHES } from '@/lib/fingering'
import { degreeNoteName, noteName, SCALE_DEGREE_COLORS, SCALE_DEGREE_LABELS, STRING_LABELS, type ScaleDegree, type ShapeId } from '@/lib/music'
import { cn } from '@/lib/utils'
import { scaleStructure, type ScaleTemplate } from '@/lib/scales'

export function findTargets(root: number, scale: ScaleTemplate, shape: ShapeId) {
  const available = new Set(notesForCagedShape(shape, root, scale).map(note => note.degree))
  const { third, fifth } = scaleStructure(scale)
  const tones = scale.tones.filter(tone => available.has(tone.degree))
  const structural = tones.filter(tone => tone.degree === 'R' || tone.degree === third || tone.degree === fifth)
  return structural.length > 1 ? structural : tones.slice(0, 3)
}

type Props = { root: number; scale: ScaleTemplate; shapes: ShapeId[]; onClose: () => void }
type Found = { string: number; fret: number; degree: ScaleDegree; name: string }
type Miss = { string: number; fret: number; id: number }

// Pause after a correct tap so the dot animates before the next tone is asked for.
const ADVANCE_MS = 600

export function FindPractice({ root, scale, shapes, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const audio = useRef<AudioContext | null>(null)
  const [audioError, setAudioError] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [round, setRound] = useState(0)
  const [step, setStep] = useState(0)
  const [found, setFound] = useState<Found[]>([])
  const [miss, setMiss] = useState<Miss | null>(null)
  const advance = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const shape = shapes[round % shapes.length]
  const window = cagedShapeWindow(shape, root)!
  const targets = findTargets(root, scale, shape)
  const complete = step >= targets.length
  const target = targets[Math.min(step, targets.length - 1)]
  const nameOf = (semitones: number, degree: ScaleDegree) => degreeNoteName(noteName(root), (root + semitones) % 12, degree)
  const frets = Array.from({ length: window.maxFret - window.minFret + 1 }, (_, i) => window.minFret + i)
  const action = 'min-h-10 rounded-md border border-border px-3 text-sm hover:bg-accent'

  useEffect(() => {
    const element = dialog.current!
    element.showModal()
    return () => {
      clearTimeout(advance.current)
      element.close()
      void audio.current?.close()
      audio.current = null
    }
  }, [])

  async function hear(semitones = target.semitones) {
    try {
      const context = audio.current ??= new AudioContext()
      await context.resume()
      if (audio.current !== context) return
      const start = context.currentTime
      // C4 register: an octave lower is too thin on laptop and phone speakers.
      const rootMidi = 60 + root
      // A unison is inaudible as an interval, so the root is heard against its octave.
      const second = rootMidi + (semitones === 0 ? 12 : semitones)
      for (const [index, note] of [rootMidi, second].entries()) {
        const at = start + index * 0.55
        const oscillator = context.createOscillator()
        const gain = context.createGain()
        oscillator.type = 'triangle'
        oscillator.frequency.value = 440 * 2 ** ((note - 69) / 12)
        gain.gain.setValueAtTime(0.001, at)
        gain.gain.exponentialRampToValueAtTime(0.12, at + 0.015)
        gain.gain.exponentialRampToValueAtTime(0.001, at + 0.48)
        oscillator.connect(gain).connect(context.destination)
        oscillator.start(at)
        oscillator.stop(at + 0.5)
      }
      setAudioError(false)
      setPlaying(true)
      setTimeout(() => setPlaying(false), 1050)
    } catch { setAudioError(true) }
  }

  // A tap during the pause after a correct answer counts toward the next tone.
  function tap(string: number, fret: number) {
    let current = step
    if (advance.current !== undefined && found.length > step) {
      clearTimeout(advance.current)
      advance.current = undefined
      current = step + 1
      setStep(current)
      if (current >= targets.length) return
    }
    const tone = targets[current]
    const midi = OPEN_STRING_PITCHES[string] + fret
    if (midi % 12 !== (root + tone.semitones) % 12) {
      setMiss({ string, fret, id: Date.now() })
      return
    }
    if (found.length > current) return
    setMiss(null)
    setFound([...found, { string, fret, degree: tone.degree, name: nameOf(tone.semitones, tone.degree) }])
    void hear(tone.semitones)
    advance.current = setTimeout(() => {
      advance.current = undefined
      setStep(current + 1)
    }, ADVANCE_MS)
  }

  function nextRound() {
    clearTimeout(advance.current)
    advance.current = undefined
    setRound(round + 1)
    setStep(0)
    setFound([])
    setMiss(null)
  }

  return (
    <dialog ref={dialog} onCancel={onClose} aria-labelledby="find-heading"
      className="fixed inset-0 m-auto max-h-[90dvh] w-[min(30rem,96vw)] overflow-auto rounded-xl border border-border bg-card p-4 text-foreground shadow-xl backdrop:bg-black/65">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">{noteName(root)} · {shape} shape</p>
        <button type="button" className={action} onClick={onClose}>Close</button>
      </div>
      <div className="my-2 flex items-center justify-between gap-3">
        <h2 id="find-heading" aria-live="polite" key={complete ? 'done' : step}
          className="find-heading text-xl font-semibold">
          {complete ? 'Window complete' : `Find the ${SCALE_DEGREE_LABELS[target.degree].toLowerCase()}`}
        </h2>
        <ol aria-label={`${found.length} of ${targets.length} found`} className="flex gap-1.5">
          {targets.map((tone, index) => (
            <li key={tone.degree} title={SCALE_DEGREE_LABELS[tone.degree]}
              className={cn('find-progress size-3 rounded-full border-2', index < found.length && 'is-found')}
              style={{ borderColor: SCALE_DEGREE_COLORS[tone.degree], backgroundColor: index < found.length ? SCALE_DEGREE_COLORS[tone.degree] : 'transparent' }} />
          ))}
        </ol>
      </div>
      <div className="mb-3 flex min-h-10 items-center justify-between gap-2 text-sm">
        {complete
          ? <p className="find-heading font-mono text-base">{targets.map(t => nameOf(t.semitones, t.degree)).join(' · ')}</p>
          : <span className="text-muted-foreground">{Math.min(step, targets.length - 1) + 1} of {targets.length} · Tap any matching fret.</span>}
        {complete
          ? <button type="button" className={cn(action, 'find-heading border-primary bg-primary font-medium text-primary-foreground hover:bg-primary/90')} onClick={nextRound}>
              {shapes.length > 1 ? 'Try the next shape' : 'Play again'}
            </button>
          : <button type="button" aria-pressed={playing} className={cn(action, playing && 'find-playing border-primary text-primary')} onClick={() => void hear()}>
              {playing ? 'Playing…' : 'Hear interval'}
            </button>}
      </div>
      <div className={cn('grid gap-y-1 text-center text-sm', complete && 'is-complete')}
        style={{ gridTemplateColumns: `3.25rem repeat(${frets.length}, minmax(0, 1fr))` }}>
        <span aria-hidden="true" />
        {frets.map(fret => <span key={fret} className="pb-1 font-mono text-xs text-muted-foreground">{fret || 'Open'}</span>)}
        {[5, 4, 3, 2, 1, 0].map(string =>
          <div className="contents" key={string}>
            <span className="self-center pr-2 text-right text-xs text-muted-foreground">{['Low E','A','D','G','B','High E'][string]}</span>
            {frets.map(fret => {
              const hit = found.findIndex(note => note.string === string && note.fret === fret)
              const wrong = miss?.string === string && miss.fret === fret
              return <button key={fret} type="button"
                aria-label={`String ${6 - string} (${STRING_LABELS[string]}), fret ${fret}${hit >= 0 ? `, ${found[hit].name}` : ''}`}
                aria-disabled={complete}
                onClick={() => { if (!complete) tap(string, fret) }}
                className={cn('find-cell relative flex min-h-11 items-center justify-center border-y border-r border-border bg-secondary/60 hover:bg-accent',
                  fret === 0 && 'border-r-4 border-r-foreground/40',
                  fret === frets[0] && 'border-l')}>
                <span aria-hidden="true" className="absolute inset-x-0 top-1/2 h-px bg-foreground/25" />
                {hit >= 0 && (
                  <span className="find-dot relative flex size-8 items-center justify-center rounded-full font-semibold text-black"
                    style={{ backgroundColor: SCALE_DEGREE_COLORS[found[hit].degree], animationDelay: complete ? `${hit * 120}ms` : undefined }}>
                    {found[hit].name}
                  </span>
                )}
                {wrong && hit < 0 && <span key={miss.id} aria-hidden="true" className="find-miss relative text-lg font-bold text-red-400">✕</span>}
              </button>
            })}
          </div>)}
      </div>
      <p role="status" className="mt-3 min-h-5 text-sm">
        {complete ? '' : miss ? 'Try another fret.' : found.length > step ? `Correct · ${found[step].name} (${found[step].degree})` : ''}
      </p>
      {audioError && <p role="status">Audio unavailable. You can still use the fretboard.</p>}
    </dialog>
  )
}
