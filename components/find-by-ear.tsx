import { useEffect, useRef, useState } from 'react'
import { OPEN_STRING_PITCHES } from '@/lib/fingering'
import { ASCENDING_INTERVALS, nextInterval } from '@/lib/ear-training'
import { NOTE_NAMES, STRING_LABELS, degreeNoteName } from '@/lib/music'
import { cn } from '@/lib/utils'
import { computeGuideTonePath, type GuideVoicing } from '@/lib/voice-leading'
import { playChordAndTarget, sound } from './practice-audio'

type Position = { string: number; fret: number }
type StringPair = readonly [number, number]

export type EarHandoff = { chord: GuideVoicing; strings: StringPair; volume: number }

const STRING_PAIRS = [[2, 3], [3, 4], [4, 5]] as const
const INTERVAL_STRING = 3
const REFERENCE_FRET = 2
const CONTROL = 'min-h-11 rounded-lg border px-3 text-sm font-medium'
const OPTION = `${CONTROL} border-border bg-secondary text-secondary-foreground`
const PRIMARY = `${CONTROL} border-primary bg-primary text-primary-foreground`

export function FindByEar({ handoff }: { handoff?: EarHandoff }) {
  const [mode, setMode] = useState<'chord' | 'interval'>('chord')
  const [key, setKey] = useState(0)
  const [chordIndex, setChordIndex] = useState(0)
  const [pairIndex, setPairIndex] = useState(1)
  const [useHandoff, setUseHandoff] = useState(Boolean(handoff))
  const strings = STRING_PAIRS[pairIndex]
  const chords = computeGuideTonePath(key, 'major-251', strings)
  const context = (useHandoff && handoff) || { chord: chords[chordIndex], strings, volume: 1 }

  return (
    <section className="pb-14">
      <h1 className="py-5 text-2xl font-semibold">Find by ear</h1>
      {handoff && (
        <a href="#/through-changes" className="mb-4 inline-block text-sm text-primary">
          Back to through changes
        </a>
      )}
      <div className="rounded-2xl border border-border bg-card p-4 sm:p-6">
        <fieldset className="mb-4 flex flex-wrap gap-2">
          <legend className="mb-2 text-sm text-muted-foreground">Exercise</legend>
          {([{ id: 'chord', label: 'Chord tones' }, { id: 'interval', label: 'Intervals' }] as const).map(({ id, label }) => (
            <button key={id} type="button" aria-pressed={mode === id} onClick={() => setMode(id)}
              className={mode === id ? PRIMARY : OPTION}>
              {label}
            </button>
          ))}
        </fieldset>

        {mode === 'interval' ? <IntervalPractice /> : (
          <>
            <ChordPractice
              key={useHandoff ? 'transition' : `${key}-${chordIndex}-${pairIndex}`}
              {...context}
            />
            {useHandoff ? (
              <button type="button" onClick={() => setUseHandoff(false)} className={cn(OPTION, 'mt-4')}>
                Choose another chord
              </button>
            ) : (
              <div className="mt-4 flex flex-wrap gap-3">
                <label className="grid gap-1 text-sm">Key
                  <select value={key} onChange={(event) => setKey(Number(event.target.value))} className={OPTION}>
                    {NOTE_NAMES.map((name, index) => <option key={name} value={index}>{name}</option>)}
                  </select>
                </label>
                <label className="grid gap-1 text-sm">Chord
                  <select value={chordIndex} onChange={(event) => setChordIndex(Number(event.target.value))} className={OPTION}>
                    {chords.map((chord, index) => <option key={index} value={index}>{chord.name}</option>)}
                  </select>
                </label>
                <label className="grid gap-1 text-sm">Strings
                  <select value={pairIndex} onChange={(event) => setPairIndex(Number(event.target.value))} className={OPTION}>
                    {STRING_PAIRS.map((pair, index) => <option key={index} value={index}>{pair.map((string) => STRING_LABELS[string]).join('–')}</option>)}
                  </select>
                </label>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  )
}

function ChordPractice({ chord, strings, volume }: EarHandoff) {
  const [round, setRound] = useState(0)
  const target = chord.notes[round % 2]
  const firstFret = Math.max(1, Math.min(...chord.notes.map((note) => note.fret)) - 2)
  const lastFret = Math.min(18, Math.max(firstFret + 5, ...chord.notes.map((note) => note.fret + 2)))

  return (
    <EarRound key={round} title={chord.name} focusListen={round > 0}
      instruction="Hear the chord and find its hidden third or seventh on the selected strings."
      target={target} strings={strings} firstFret={firstFret} lastFret={lastFret}
      answer={`${degreeNoteName(chord.name, target.pitchClass, target.degree)}, the ${target.degree} of ${chord.name}`}
      play={(context) => playChordAndTarget(context, chord, target, volume)}
      nextLabel="Try the other note" onNext={() => setRound(round + 1)}
    />
  )
}

function IntervalPractice() {
  const [{ distance, focusListen }, setRound] = useState(() => ({ distance: nextInterval(null), focusListen: false }))
  const fret = REFERENCE_FRET + distance
  return (
    <EarRound key={distance} title="Ascending intervals" focusListen={focusListen}
      instruction="Hear two notes, then find the higher note on the G string."
      target={{ string: INTERVAL_STRING, fret }} strings={[INTERVAL_STRING]}
      referenceFret={REFERENCE_FRET} firstFret={REFERENCE_FRET} lastFret={REFERENCE_FRET + ASCENDING_INTERVALS.length}
      answer={`${ASCENDING_INTERVALS[distance - 1]} · ${distance} semitone${distance === 1 ? '' : 's'}`}
      play={(context) => {
        const openPitch = OPEN_STRING_PITCHES[INTERVAL_STRING]
        const now = context.currentTime
        sound(context, openPitch + REFERENCE_FRET, now, 0.48, 0.12, 'sine')
        sound(context, openPitch + fret, now + 0.55, 0.65, 0.12, 'sine')
      }}
      nextLabel="Next interval" onNext={() => setRound({ distance: nextInterval(distance), focusListen: true })}
    />
  )
}

function EarRound({
  title, instruction, target, strings, referenceFret, firstFret, lastFret, answer, play, nextLabel, onNext, focusListen,
}: {
  title: string
  instruction: string
  target: Position
  strings: readonly number[]
  referenceFret?: number
  firstFret: number
  lastFret: number
  answer: string
  play: (context: AudioContext) => void
  nextLabel: string
  onNext: () => void
  focusListen: boolean
}) {
  const audio = useRef<AudioContext | null>(null)
  const nextButton = useRef<HTMLButtonElement>(null)
  const [heard, setHeard] = useState(false)
  const [guess, setGuess] = useState<Position>()
  const [error, setError] = useState(false)
  const solved = guess?.string === target.string && guess.fret === target.fret
  const frets = Array.from({ length: lastFret - firstFret + 1 }, (_, index) => firstFret + index)

  useEffect(() => () => {
    void audio.current?.close()
    audio.current = null
  }, [])

  useEffect(() => {
    if (solved) nextButton.current?.focus()
  }, [solved])

  async function listen() {
    try {
      // Replace the previous playback so quick replays cannot overlap.
      const previous = audio.current
      const context = new AudioContext()
      audio.current = context
      if (previous) void previous.close()
      await context.resume()
      if (audio.current !== context) return
      play(context)
      setError(false)
      setHeard(true)
    } catch {
      setError(true)
    }
  }

  return (
    <>
      <h2 className="text-xl font-semibold">{title}</h2>
      <p className="my-2 text-sm text-muted-foreground">{instruction}</p>
      <button type="button" autoFocus={focusListen} onClick={() => void listen()} className={PRIMARY}>
        {heard ? 'Replay' : 'Listen'}
      </button>

      <div className="mt-4 grid gap-3">
        {[...strings].reverse().map((string) => (
          <fieldset key={string} className="flex flex-wrap gap-1.5">
            <legend className="mb-1 text-sm text-muted-foreground">{STRING_LABELS[string]} string</legend>
            {frets.map((fret) => {
              const selected = guess?.string === string && guess.fret === fret
              const fretStyle = selected
                ? solved
                  ? 'border-emerald-500 bg-emerald-500/15 text-emerald-300'
                  : 'border-red-400 bg-red-400/15 text-red-300'
                : 'border-border bg-secondary text-secondary-foreground disabled:opacity-50'
              return fret === referenceFret ? (
                <span key={fret} className="inline-flex min-h-11 items-center rounded-lg border border-primary px-3 text-sm">
                  Fret {fret} · reference
                </span>
              ) : (
                <button key={fret} type="button" aria-label={`Fret ${fret} on ${STRING_LABELS[string]} string`}
                  aria-pressed={selected} disabled={!heard || solved}
                  onClick={() => setGuess({ string, fret })}
                  className={cn(CONTROL, 'min-w-11 font-mono', fretStyle)}>
                  {fret}
                </button>
              )
            })}
          </fieldset>
        ))}
      </div>

      <p role="status" className="mt-3 min-h-6 text-sm">
        {error ? 'Audio could not start. Try Listen again.'
          : solved ? `Correct. ${answer} on ${STRING_LABELS[target.string]} fret ${target.fret}.`
          : guess ? 'Try another fret or replay the sound.'
          : heard ? 'Choose the fret that matches the last note.'
          : 'Listen to unlock the frets.'}
      </p>
      {solved && (
        <button type="button" ref={nextButton} onClick={onNext} className={cn(OPTION, 'mt-2')}>{nextLabel}</button>
      )}
    </>
  )
}
