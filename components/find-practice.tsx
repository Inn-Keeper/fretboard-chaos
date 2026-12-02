import { useLayoutEffect, useRef, useState } from 'react'
import { cagedShapeWindow, notesForCagedShape } from '@/lib/caged-scale'
import { OPEN_STRING_PITCHES } from '@/lib/fingering'
import { degreeNoteName, DOUBLE_MARKERS, FRET_MARKERS, noteName, SCALE_DEGREE_COLORS, SCALE_DEGREE_LABELS, STRING_LABELS, type ScaleDegree, type ShapeId } from '@/lib/music'
import { cn } from '@/lib/utils'
import { scaleDisplayName, scaleStructure, type ScaleTemplate } from '@/lib/scales'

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

// Board geometry mirrors the main Fretboard (SVG user units) so the window reads as a slice of it.
const LEFT = 34
const FRET_W = 62
const STRING_GAP = 46
const TOP = 30
const BOARD_BOTTOM = TOP + 5 * STRING_GAP
const stringY = (string: number) => TOP + (5 - string) * STRING_GAP

export function FindPractice({ root, scale, shapes, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const audio = useRef<AudioContext | null>(null)
  const [audioError, setAudioError] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [sounding, setSounding] = useState<{ dot: number; id: number } | null>(null)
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

  // Layout-effect cleanup runs before React detaches the dialog, so close() still
  // returns focus to the control that opened it (the browser's built-in restore).
  useLayoutEffect(() => {
    const element = dialog.current!
    element.showModal()
    return () => {
      clearTimeout(advance.current)
      element.close()
      void audio.current?.close()
      audio.current = null
    }
  }, [])

  // Plays tones at offsets (seconds). `dot` marks which found note pulses while its tone sounds.
  async function play(tones: { midi: number; at: number; dot?: number }[]) {
    try {
      const context = audio.current ??= new AudioContext()
      await context.resume()
      if (audio.current !== context) return
      const start = context.currentTime
      for (const tone of tones) {
        const at = start + tone.at
        const oscillator = context.createOscillator()
        const gain = context.createGain()
        oscillator.type = 'triangle'
        oscillator.frequency.value = 440 * 2 ** ((tone.midi - 69) / 12)
        gain.gain.setValueAtTime(0.001, at)
        gain.gain.exponentialRampToValueAtTime(0.12, at + 0.015)
        gain.gain.exponentialRampToValueAtTime(0.001, at + 0.48)
        oscillator.connect(gain).connect(context.destination)
        oscillator.start(at)
        oscillator.stop(at + 0.5)
        if (tone.dot !== undefined) {
          const dot = tone.dot
          setTimeout(() => setSounding({ dot, id: Date.now() + dot }), tone.at * 1000)
        }
      }
      setAudioError(false)
      setPlaying(true)
      setTimeout(() => setPlaying(false), (Math.max(...tones.map(tone => tone.at)) + 0.5) * 1000)
    } catch { setAudioError(true) }
  }

  // C4 register: an octave lower is too thin on laptop and phone speakers.
  const rootMidi = 60 + root
  const midiOf = (semitones: number) => rootMidi + semitones

  function hear(semitones = target.semitones) {
    // A unison is inaudible as an interval, so the root is heard against its octave.
    void play([{ midi: rootMidi, at: 0 }, { midi: rootMidi + (semitones === 0 ? 12 : semitones), at: 0.55 }])
  }

  // Each found tone in order, then all of them together.
  function hearAll() {
    const arpeggio = targets.map((tone, index) => ({ midi: midiOf(tone.semitones), at: index * 0.5, dot: index }))
    const chordAt = targets.length * 0.5 + 0.15
    void play([...arpeggio, ...targets.map((tone, index) => ({ midi: midiOf(tone.semitones), at: chordAt, dot: index }))])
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
    hear(tone.semitones)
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
      className="fixed inset-0 m-auto max-h-[90dvh] w-[min(30rem,calc(100vw-1rem))] max-w-none overflow-auto rounded-xl border border-border bg-card p-3 sm:p-4 text-foreground shadow-xl backdrop:bg-black/65">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">{noteName(root)} {scaleDisplayName(scale)} · {shape} shape</p>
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
      <div className="mb-3 flex min-h-10 flex-wrap items-center justify-between gap-2 text-sm">
        {complete
          ? <p className="find-heading font-mono text-base">{targets.map(t => nameOf(t.semitones, t.degree)).join(' · ')}</p>
          : <span className="text-muted-foreground">{Math.min(step, targets.length - 1) + 1} of {targets.length} · Tap any matching fret.</span>}
        {complete && <button type="button" aria-pressed={playing}
            className={cn(action, 'find-heading ml-auto', playing && 'find-playing border-primary text-primary')} onClick={hearAll}>
            {playing ? 'Playing…' : 'Hear all'}
          </button>}
        {complete
          ? <button type="button" className={cn(action, 'find-heading border-primary bg-primary font-medium text-primary-foreground hover:bg-primary/90')} onClick={nextRound}>
              {shapes.length > 1 ? 'Try the next shape' : 'Play again'}
            </button>
          : <button type="button" aria-pressed={playing} className={cn(action, playing && 'find-playing border-primary text-primary')} onClick={() => hear()}>
              {playing ? 'Playing…' : 'Hear interval'}
            </button>}
      </div>
      {(() => {
        const colX = (fret: number) => LEFT + frets.indexOf(fret) * FRET_W
        const centerX = (fret: number) => colX(fret) + FRET_W / 2
        const boardStart = frets[0] === 0 ? colX(0) + FRET_W : colX(frets[0])
        const boardEnd = LEFT + frets.length * FRET_W
        const width = boardEnd + 12
        const height = BOARD_BOTTOM + 40
        const midY = TOP + 2.5 * STRING_GAP
        return (
          <svg viewBox={`0 0 ${width} ${height}`} className={cn('block h-auto max-h-[min(55dvh,calc(90dvh-16rem))] w-full', complete && 'is-complete')}
            role="group" aria-label={`Frets ${frets[0]} to ${frets[frets.length - 1]}`}>
            <rect x={boardStart} y={TOP - 18} width={boardEnd - boardStart} height={5 * STRING_GAP + 36} rx={6}
              fill="oklch(0.235 0.012 260)" stroke="oklch(1 0 0 / 8%)" />
            {frets.filter(fret => FRET_MARKERS.includes(fret)).map(fret =>
              <circle key={`m-${fret}`} cx={centerX(fret)} cy={midY} r={7} fill="oklch(1 0 0 / 9%)" />)}
            {frets.filter(fret => DOUBLE_MARKERS.includes(fret)).map(fret => <g key={`dm-${fret}`}>
              <circle cx={centerX(fret)} cy={TOP + STRING_GAP} r={7} fill="oklch(1 0 0 / 12%)" />
              <circle cx={centerX(fret)} cy={TOP + 3 * STRING_GAP} r={7} fill="oklch(1 0 0 / 12%)" />
            </g>)}
            {/* Fret wires on each column's right edge; fret 0's edge is the nut. */}
            {frets[0] > 0 && <line x1={boardStart} y1={TOP - 18} x2={boardStart} y2={BOARD_BOTTOM + 18}
              stroke="oklch(0.5 0.01 260)" strokeWidth={2} strokeLinecap="round" />}
            {frets.map(fret => {
              const x = colX(fret) + FRET_W
              return <line key={`fw-${fret}`} x1={x} y1={TOP - 18} x2={x} y2={BOARD_BOTTOM + 18}
                stroke={fret === 0 ? 'oklch(0.9 0.01 260)' : 'oklch(0.5 0.01 260)'} strokeWidth={fret === 0 ? 6 : 2} strokeLinecap="round" />
            })}
            {[0, 1, 2, 3, 4, 5].map(string => <g key={`s-${string}`}>
              {/* Dashed lead-in shows where open strings ring, outside the fretted board. */}
              {frets[0] === 0 && <line x1={colX(0) + 8} y1={stringY(string)} x2={boardStart} y2={stringY(string)}
                stroke="oklch(0.72 0.01 260 / 55%)" strokeWidth={0.8 + string * 0.55} strokeDasharray="4 5" />}
              <line x1={boardStart} y1={stringY(string)} x2={boardEnd} y2={stringY(string)}
                stroke="oklch(0.72 0.01 260)" strokeWidth={0.8 + string * 0.55} />
              <text x={14} y={stringY(string) + 4} textAnchor="middle" className="font-mono" fontSize={13} fill="oklch(0.6 0.01 260)">
                {STRING_LABELS[string]}
              </text>
            </g>)}
            {frets.map(fret => <text key={`fn-${fret}`} x={centerX(fret)} y={height - 10} textAnchor="middle"
              className="font-mono" fontSize={13} fill="oklch(0.55 0.01 260)">{fret || 'Open'}</text>)}
            {[5, 4, 3, 2, 1, 0].map(string => frets.map(fret => {
              const hit = found.findIndex(note => note.string === string && note.fret === fret)
              const wrong = miss?.string === string && miss.fret === fret && hit < 0
              const cx = centerX(fret)
              const cy = stringY(string)
              // After completion only the found notes stay interactive: each plays its own tone.
              const press = () => {
                if (!complete) tap(string, fret)
                else if (hit >= 0) void play([{ midi: midiOf(targets[hit].semitones), at: 0, dot: hit }])
              }
              const live = !complete || hit >= 0
              return <g key={`${string}:${fret}`} role={live ? 'button' : undefined} tabIndex={live ? 0 : -1}
                aria-label={complete && hit >= 0
                  ? `Play ${found[hit].name}`
                  : `String ${6 - string} (${STRING_LABELS[string]}), fret ${fret}${hit >= 0 ? `, ${found[hit].name}` : ''}`}
                onClick={press}
                onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); press() } }}
                className={cn('find-cell outline-none', live && 'cursor-pointer')}>
                <rect x={colX(fret) + 2} y={cy - STRING_GAP / 2 + 2} width={FRET_W - 4} height={STRING_GAP - 4} rx={6}
                  className="find-hit" fill="transparent" />
                {hit >= 0 && <g key={sounding?.dot === hit ? sounding.id : 'dot'} className={cn('find-dot', sounding?.dot === hit && 'is-sounding')} style={{ animationDelay: complete ? `${hit * 120}ms` : undefined }}>
                  <circle className="find-ring" cx={cx} cy={cy} r={15} fill="none" stroke={SCALE_DEGREE_COLORS[found[hit].degree]} strokeWidth={3} />
                  <circle cx={cx} cy={cy} r={15} fill={SCALE_DEGREE_COLORS[found[hit].degree]}
                    stroke={found[hit].degree === 'R' ? 'oklch(0.98 0.01 90)' : 'oklch(0.16 0.008 260)'}
                    strokeWidth={found[hit].degree === 'R' ? 2.5 : 1.5} />
                  <text x={cx} y={cy + 4} textAnchor="middle" className="font-mono" fontSize={12} fontWeight={600} fill="oklch(0.18 0.02 60)">
                    {found[hit].name}
                  </text>
                </g>}
                {wrong && <text key={miss.id} x={cx} y={cy + 6} textAnchor="middle" fontSize={18} fontWeight={700}
                  fill="#f87171" className="find-miss">✕</text>}
              </g>
            }))}
          </svg>
        )
      })()}
      <p role="status" className="mt-3 min-h-5 text-sm">
        {complete ? '' : miss ? 'Try another fret.' : found.length > step ? `Correct · ${found[step].name} (${found[step].degree})` : ''}
      </p>
      {audioError && <p role="status">Audio unavailable. You can still use the fretboard.</p>}
    </dialog>
  )
}
