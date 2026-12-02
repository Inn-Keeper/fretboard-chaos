import { useEffect, useRef, useState } from 'react'
import { cagedShapeWindow, notesForCagedShape } from '@/lib/caged-scale'
import { OPEN_STRING_PITCHES } from '@/lib/fingering'
import { degreeNoteName, noteName, SCALE_DEGREE_LABELS, STRING_LABELS, type ShapeId } from '@/lib/music'
import { scaleStructure, type ScaleTemplate } from '@/lib/scales'

export function findTargets(root: number, scale: ScaleTemplate, shape: ShapeId) {
  const available = new Set(notesForCagedShape(shape, root, scale).map(note => note.degree))
  const { third, fifth } = scaleStructure(scale)
  const tones = scale.tones.filter(tone => available.has(tone.degree))
  const structural = tones.filter(tone => tone.degree === 'R' || tone.degree === third || tone.degree === fifth)
  return structural.length > 1 ? structural : tones.slice(0, 3)
}

type Props = { root: number; scale: ScaleTemplate; shapes: ShapeId[]; onClose: () => void }
type Guess = { string: number; fret: number }

export function FindPractice({ root, scale, shapes, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const audio = useRef<AudioContext | null>(null)
  const [audioError, setAudioError] = useState(false)
  const [round, setRound] = useState(0)
  const [step, setStep] = useState(0)
  const [guess, setGuess] = useState<Guess | null>(null)
  const shape = shapes[round % shapes.length]
  const window = cagedShapeWindow(shape, root)!
  const targets = findTargets(root, scale, shape)
  const target = targets[step % targets.length]
  const pitch = (root + target.semitones) % 12
  const name = degreeNoteName(noteName(root), pitch, target.degree)
  const correct = guess !== null && (OPEN_STRING_PITCHES[guess.string] + guess.fret) % 12 === pitch
  const complete = step === targets.length
  const frets = Array.from({ length: window.maxFret - window.minFret + 1 }, (_, i) => window.minFret + i)
  const action = 'min-h-10 rounded-md border border-border px-3 text-sm hover:bg-accent'

  useEffect(() => {
    const element = dialog.current!
    element.showModal()
    return () => {
      element.close()
      void audio.current?.close()
      audio.current = null
    }
  }, [])

  async function hear(midi?: number) {
    try {
      const context = audio.current ??= new AudioContext()
      await context.resume()
      if (audio.current !== context) return
      const start = context.currentTime
      const rootMidi = 48 + root
      for (const [index, note] of [rootMidi, midi ?? rootMidi + target.semitones].entries()) {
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
    } catch { setAudioError(true) }
  }

  return (
    <dialog ref={dialog} onCancel={onClose} aria-labelledby="find-heading"
      className="fixed inset-0 m-auto max-h-[90dvh] w-[min(30rem,96vw)] overflow-auto rounded-xl border border-border bg-card p-4 text-foreground shadow-xl backdrop:bg-black/65">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">{noteName(root)} · {shape} shape</p>
        <button type="button" className={action} onClick={onClose}>Close</button>
      </div>
      <h2 id="find-heading" aria-live="polite" className="my-2 text-xl font-semibold">
        {complete ? 'Window complete' : `Find the ${SCALE_DEGREE_LABELS[target.degree].toLowerCase()}`}
      </h2>
      {complete ? <>
        <p>{targets.map(t => degreeNoteName(noteName(root), (root + t.semitones) % 12, t.degree)).join(' · ')}</p>
        <button className={action} onClick={() => { setRound(round + 1); setStep(0); setGuess(null) }}>
          {shapes.length > 1 ? 'Try the next shape' : 'Play again'}
        </button>
      </> : <>
        <div className="mb-3 flex items-center justify-between gap-2 text-sm">
          <span>{step + 1} of {targets.length} · Tap any matching fret.</span>
          <button className={action} onClick={() => void hear()}>Hear interval</button>
        </div>
        <div className="grid gap-1 text-center text-sm" style={{ gridTemplateColumns: `3rem repeat(${frets.length}, minmax(0, 1fr))` }}>
          <span aria-hidden="true" />
          {frets.map(fret => <span key={fret}>{fret || 'Open'}</span>)}
          {[5, 4, 3, 2, 1, 0].map(string =>
            <div className="contents" key={string}>
              <span className="self-center text-muted-foreground">{['Low E','A','D','G','B','High E'][string]}</span>
              {frets.map(fret => {
                const marked = guess?.string === string && guess.fret === fret
                return <button key={fret} aria-label={`String ${6 - string} (${STRING_LABELS[string]}), fret ${fret}`}
                  aria-disabled={correct} className="min-h-11 rounded border border-border bg-secondary font-semibold hover:bg-accent"
                  onClick={() => {
                    if (correct) return
                    setGuess({ string, fret })
                    const midi = OPEN_STRING_PITCHES[string] + fret
                    if (midi % 12 === pitch) void hear(midi)
                  }}>{marked ? correct ? name : '×' : '·'}</button>
              })}
            </div>)}
        </div>
        <div className="mt-3 flex min-h-11 items-center justify-between gap-2">
          <p role="status" className="text-sm">{guess && (correct ? `Correct · ${name} (${target.degree})` : 'Try another fret.')}</p>
          {correct && <button className={action} onClick={() => { setStep(step + 1); setGuess(null) }}>
            {step + 1 === targets.length ? 'Finish' : 'Next tone'}
          </button>}
        </div>
      </>}
      {audioError && <p role="status">Audio unavailable. You can still use the fretboard.</p>}
    </dialog>
  )
}
