import { useEffect, useRef, useState } from 'react'
import { OPEN_STRING_PITCHES } from '@/lib/fingering'
import {
  FRET_MARKERS,
  NOTE_NAMES,
  OPEN_STRINGS,
  STRING_LABELS,
  noteName,
} from '@/lib/music'
import { cn } from '@/lib/utils'
import {
  buildFreeChord,
  computeGuideTonePath,
  FREE_CHORD_DEGREES,
  harmonyDegrees,
  positionHarmonyTones,
  practicePrompt,
  type GuideNote,
  type GuideVoicing,
  type HarmonyDegree,
  type HarmonyReference,
  type HarmonyLayer,
  type Motif,
  type ProgressionId,
  type RestPattern,
  type Subdivision,
} from '@/lib/voice-leading'

type LabelMode = 'degree' | 'note'
type EarResult = 'ready' | 'listening' | 'incorrect' | 'correct'
type HeldTone = { oscillator: OscillatorNode; gain: GainNode }
type HoldSource = 'change' | 'free'

function practiceInstruction(
  tick: number,
  subdivision: Subdivision,
  rests: RestPattern,
  motif: Motif,
  voicings: GuideVoicing[],
  labelMode: LabelMode,
) {
  const chord = voicings[Math.floor(tick / (4 * subdivision)) % voicings.length]
  const prompt = practicePrompt(tick, subdivision, rests, motif)
  if (!prompt) return `Rest · ${chord.name}`
  const note = chord.notes[prompt.voice]
  const label = labelMode === 'note' ? noteName(note.pitchClass) : note.degree
  return `Play ${label} · ${STRING_LABELS[note.string]} string · ${chord.name}`
}

const STRING_PAIRS = [
  { label: 'D–G', strings: [2, 3] as const },
  { label: 'G–B', strings: [3, 4] as const },
  { label: 'B–E', strings: [4, 5] as const },
]

const PROGRESSIONS: { value: ProgressionId; label: string }[] = [
  { value: 'major-251', label: 'Major ii–V–I' },
  { value: 'minor-251', label: 'Minor iiø–V–i' },
]

const HARMONY_LAYERS: { value: HarmonyLayer; label: string }[] = [
  { value: 'guide-tones', label: 'Guide tones' },
  { value: 'seventh-chord', label: 'Seventh chord' },
  { value: 'tensions', label: 'Tensions' },
]

const SUBDIVISIONS: { value: Subdivision; label: string }[] = [
  { value: 1, label: 'Quarter' },
  { value: 2, label: 'Eighths' },
  { value: 3, label: 'Triplets' },
]

const RESTS: { value: RestPattern; label: string }[] = [
  { value: 'none', label: 'No rests' },
  { value: 'fourth-pulse', label: '4th pulse' },
  { value: 'beat-four', label: 'Beat 4' },
]

const FREE_PRESETS: { label: string; suffix: string; degrees: HarmonyDegree[] }[] = [
  { label: 'maj7', suffix: 'maj7', degrees: ['R', '3', '5', '7'] },
  { label: 'm7', suffix: 'm7', degrees: ['R', '♭3', '5', '♭7'] },
  { label: '7', suffix: '7', degrees: ['R', '3', '5', '♭7'] },
  { label: 'm7♭5', suffix: 'm7♭5', degrees: ['R', '♭3', '♭5', '♭7'] },
  { label: 'm(maj7)', suffix: 'm(maj7)', degrees: ['R', '♭3', '5', '7'] },
]

const MOTIFS: { value: Motif; label: string }[] = [
  { value: 'single-voice', label: 'One voice' },
  { value: 'alternate', label: 'Alternate' },
  { value: 'three-note', label: 'A–B–A' },
]

export function ThroughChanges() {
  return (
    <>
      <section className="py-10 sm:py-14">
        <p className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
          <span className="h-1.5 w-1.5 rounded-full bg-primary" />
          Contemporary practice
        </p>
        <h1 className="mt-5 max-w-3xl text-balance text-3xl font-semibold leading-tight tracking-tight text-foreground sm:text-5xl">
          Learn the map. Then make it move.
        </h1>
        <p className="mt-4 max-w-3xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
          Connect guide tones, reveal complete harmony, train your ear, and
          practice the movement in time without falling back into another box.
        </p>
      </section>

      <HarmonyPractice />

      <section className="border-t border-border py-14 sm:py-20">
        <h2 className="text-balance text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          One progressive method
        </h2>
        <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-5">
          <MethodStep
            n="01"
            title="Guide tones"
            body="Connect each third and seventh with minimum movement."
          />
          <MethodStep
            n="02"
            title="Seventh chords"
            body="Reveal roots and fifths around that harmonic skeleton."
          />
          <MethodStep
            n="03"
            title="Tensions"
            body="Add only colors that fit the chord’s harmonic function."
          />
          <MethodStep
            n="04"
            title="Hear and find"
            body="Hear the destination before locating it on the neck."
          />
          <MethodStep
            n="05"
            title="Play in time"
            body="Apply subdivisions, rests, and short voice-leading motifs."
          />
        </div>
      </section>
    </>
  )
}

function HarmonyPractice() {
  const [key, setKey] = useState(0)
  const [progressionId, setProgressionId] =
    useState<ProgressionId>('major-251')
  const [pairIndex, setPairIndex] = useState(1)
  const [labelMode, setLabelMode] = useState<LabelMode>('degree')
  const [layer, setLayer] = useState<HarmonyLayer>('guide-tones')
  const [step, setStep] = useState(0)
  const [earMode, setEarMode] = useState(false)
  const [earVoice, setEarVoice] = useState<0 | 1>(0)
  const [earResult, setEarResult] = useState<EarResult>('ready')
  const [wrongGuess, setWrongGuess] = useState<{
    string: number
    fret: number
  } | null>(null)
  const [bpm, setBpm] = useState(80)
  const [subdivision, setSubdivision] = useState<Subdivision>(1)
  const [metronome, setMetronome] = useState(true)
  const [chordVolume, setChordVolume] = useState(100)
  const [metronomeVolume, setMetronomeVolume] = useState(100)
  const [rests, setRests] = useState<RestPattern>('none')
  const [motif, setMotif] = useState<Motif>('alternate')
  const [playing, setPlaying] = useState(false)
  const [holding, setHolding] = useState(false)
  const [holdSource, setHoldSource] = useState<HoldSource>('change')
  const [freeRoot, setFreeRoot] = useState(0)
  const [freeDegrees, setFreeDegrees] = useState<HarmonyDegree[]>(
    FREE_PRESETS[0].degrees,
  )
  const [freeSuffix, setFreeSuffix] = useState(FREE_PRESETS[0].suffix)
  const [tick, setTick] = useState(0)
  const tickRef = useRef(0)
  const audioRef = useRef<AudioContext | null>(null)
  const heldChordRef = useRef<HeldTone[]>([])

  const stringPair = STRING_PAIRS[pairIndex]
  const voicings = computeGuideTonePath(key, progressionId, stringPair.strings)
  const voicingsRef = useRef(voicings)
  voicingsRef.current = voicings
  const timedStep =
    Math.floor(tick / (4 * subdivision)) % voicings.length
  const activeStep = holding ? step : playing ? timedStep : step
  const current = voicings[activeStep]
  const freeHarmony = buildFreeChord(
    freeRoot,
    freeDegrees,
  )
  const heldHarmony: HarmonyReference =
    holdSource === 'free' ? freeHarmony : current
  const next = voicings[(activeStep + 1) % voicings.length]
  const earTarget = next.notes[earVoice]
  const prompt = playing && !holding
    ? practicePrompt(tick, subdivision, rests, motif)
    : null
  const cues = playing && !holding
    ? {
        previous:
          tick >= subdivision
            ? practiceInstruction(
                tick - subdivision,
                subdivision,
                rests,
                motif,
                voicings,
                labelMode,
              )
            : 'The first cue starts with the tempo.',
        current: practiceInstruction(
          tick,
          subdivision,
          rests,
          motif,
          voicings,
          labelMode,
        ),
        next: practiceInstruction(
          tick + subdivision,
          subdivision,
          rests,
          motif,
          voicings,
          labelMode,
        ),
      }
    : null

  const ensureAudio = async () => {
    const context = audioRef.current ?? new AudioContext()
    audioRef.current = context
    if (context.state === 'suspended') await context.resume()
    return context
  }

  const stopHeldTones = () => {
    const context = audioRef.current
    if (!context) return
    const now = context.currentTime
    heldChordRef.current.forEach(({ oscillator, gain }) => {
      gain.gain.cancelScheduledValues(now)
      gain.gain.setValueAtTime(Math.max(gain.gain.value, 0.0001), now)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.04)
      oscillator.stop(now + 0.05)
    })
    heldChordRef.current = []
  }

  const releaseHeldChord = () => {
    stopHeldTones()
    setHolding(false)
  }

  const replaceHeldChord = (harmony: HarmonyReference) => {
    const context = audioRef.current
    if (!context) return
    stopHeldTones()
    heldChordRef.current = holdChord(context, harmony, chordVolume / 100)
  }

  const startHeldChord = async (withMetronome = false) => {
    const context = await ensureAudio()
    if (!holding) {
      if (holdSource === 'change') setStep(activeStep)
      setPlaying(false)
      setEarMode(false)
      resetEar()
      releaseHeldChord()
      heldChordRef.current = holdChord(context, heldHarmony, chordVolume / 100)
      setHolding(true)
    }
    if (withMetronome) {
      tickRef.current = 0
      setTick(0)
      if (metronome) metronomeClick(context, true, metronomeVolume / 100)
      setPlaying(true)
    }
  }

  const toggleHeldChord = async () => {
    if (holding) {
      releaseHeldChord()
      setPlaying(false)
      return
    }
    await startHeldChord()
  }

  useEffect(() => {
    return () => {
      void audioRef.current?.close()
    }
  }, [])

  useEffect(() => {
    const context = audioRef.current
    if (!context) return
    const gain = Math.max(0.0001, 0.028 * (chordVolume / 100))
    heldChordRef.current.forEach((tone) =>
      tone.gain.gain.setTargetAtTime(gain, context.currentTime, 0.015),
    )
  }, [chordVolume])

  useEffect(() => {
    if (!holding) return
    replaceHeldChord(holdSource === 'free' ? freeHarmony : current)
  }, [freeDegrees, freeRoot, freeSuffix, holdSource])

  useEffect(() => {
    if (!playing) return
    const interval = window.setInterval(() => {
      tickRef.current += 1
      setTick(tickRef.current)
      if (audioRef.current) {
        if (metronome) {
          metronomeClick(
            audioRef.current,
            tickRef.current % subdivision === 0,
            metronomeVolume / 100,
          )
        }
        if (!holding && tickRef.current % (4 * subdivision) === 0) {
          const chordIndex =
            Math.floor(tickRef.current / (4 * subdivision)) %
            voicingsRef.current.length
          playChord(
            audioRef.current,
            voicingsRef.current[chordIndex],
            (4 * 60) / bpm - 0.05,
            chordVolume / 100,
          )
        }
      }
    }, 60_000 / bpm / subdivision)
    return () => window.clearInterval(interval)
  }, [bpm, chordVolume, holding, metronome, metronomeVolume, playing, subdivision])

  const resetEar = () => {
    setEarResult('ready')
    setWrongGuess(null)
  }

  const resetPractice = (change: () => void) => {
    releaseHeldChord()
    change()
    setStep(0)
    setPlaying(false)
    tickRef.current = 0
    setTick(0)
    setEarMode(false)
    resetEar()
  }

  const startEarChallenge = () => {
    releaseHeldChord()
    setPlaying(false)
    setLayer('guide-tones')
    setEarMode((active) => !active)
    resetEar()
  }

  const hearTarget = async () => {
    const context = await ensureAudio()
    playChordAndTarget(context, next, earTarget, chordVolume / 100)
    setEarResult('listening')
  }

  const nextEarTarget = () => {
    setEarVoice((voice) => (voice === 0 ? 1 : 0))
    resetEar()
  }

  const guessTarget = (string: number, fret: number) => {
    if (!earMode || earResult === 'correct') return
    if (string === earTarget.string && fret === earTarget.fret) {
      setEarResult('correct')
      setWrongGuess(null)
    } else {
      setEarResult('incorrect')
      setWrongGuess({ string, fret })
    }
  }

  const toggleTempo = async () => {
    if (playing) {
      setPlaying(false)
      return
    }
    const context = await ensureAudio()
    setEarMode(false)
    resetEar()
    tickRef.current = 0
    setTick(0)
    if (metronome) metronomeClick(context, true, metronomeVolume / 100)
    if (!holding) {
      playChord(context, voicings[0], (4 * 60) / bpm - 0.05, chordVolume / 100)
    }
    setPlaying(true)
  }

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.code !== 'Space' || event.repeat) return
      if (
        event.target instanceof HTMLElement &&
        event.target.closest('button, input, select, textarea, [contenteditable="true"]')
      ) {
        return
      }
      event.preventDefault()
      void toggleTempo()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [toggleTempo])

  const chooseFreePreset = (preset: (typeof FREE_PRESETS)[number]) => {
    setFreeDegrees(preset.degrees)
    setFreeSuffix(preset.suffix)
  }

  const toggleFreeDegree = (degree: HarmonyDegree) => {
    if (degree === 'R') return
    setFreeDegrees((degrees) =>
      degrees.includes(degree)
        ? degrees.filter((item) => item !== degree)
        : [...degrees, degree],
    )
    setFreeSuffix(' custom')
  }

  const layerDegrees = harmonyDegrees(current, layer)

  return (
    <section className="pb-14 sm:pb-20">
      <div className="rounded-2xl border border-border bg-card p-4 shadow-2xl sm:p-6">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
              Through changes
            </p>
            <h2 className="mt-1 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              {current.name}{' '}
              <span className="text-primary">→ {next.name}</span>
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
            Build outward from the moving third and seventh, then remove the
            visual help and play the same connection by ear and in time.
          </p>
        </div>

        <fieldset className="mb-5">
          <legend className="mb-2 text-xs font-medium uppercase tracking-widest text-muted-foreground">
            Key center
          </legend>
          <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-12">
            {NOTE_NAMES.map((name, pitchClass) => (
              <button
                key={name}
                type="button"
                onClick={() => resetPractice(() => setKey(pitchClass))}
                aria-pressed={key === pitchClass}
                className={cn(
                  'min-h-10 rounded-lg px-2 font-mono text-sm font-medium transition-colors',
                  key === pitchClass
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-secondary text-muted-foreground hover:text-foreground',
                )}
              >
                {name}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="mb-5 grid gap-4 lg:grid-cols-2">
          <Control
            label="Progression"
            options={PROGRESSIONS}
            value={progressionId}
            onChange={(value) =>
              resetPractice(() => setProgressionId(value as ProgressionId))
            }
          />
          <Control
            label="Harmony layer"
            options={HARMONY_LAYERS}
            value={layer}
            onChange={(value) => {
              setLayer(value as HarmonyLayer)
              setEarMode(false)
              resetEar()
            }}
          />
          <Control
            label="String pair"
            options={STRING_PAIRS.map((pair, index) => ({
              value: String(index),
              label: pair.label,
            }))}
            value={String(pairIndex)}
            onChange={(value) =>
              resetPractice(() => setPairIndex(Number(value)))
            }
          />
          <Control
            label="Labels"
            options={[
              { value: 'degree', label: 'Degrees' },
              { value: 'note', label: 'Notes' },
            ]}
            value={labelMode}
            onChange={(value) => setLabelMode(value as LabelMode)}
          />
        </div>

        <fieldset className="mb-4">
          <legend className="mb-2 text-xs font-medium uppercase tracking-widest text-muted-foreground">
            Harmonic step
          </legend>
          <div className="inline-flex w-full rounded-lg border border-border bg-secondary p-1">
            {voicings.map((voicing, index) => (
              <button
                key={`${voicing.numeral}-${voicing.name}`}
                type="button"
                onClick={() => {
                  releaseHeldChord()
                  setPlaying(false)
                  setStep(index)
                  resetEar()
                }}
                aria-pressed={activeStep === index}
                className={cn(
                  'min-h-11 flex-1 rounded-md px-2 text-sm font-medium transition-colors',
                  activeStep === index
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                <span className="block font-mono text-xs">{voicing.numeral}</span>
                <span>{voicing.name}</span>
              </button>
            ))}
          </div>
        </fieldset>

        <p className="mb-4 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <span className="font-medium text-foreground">{current.name}</span>
          {layerDegrees.map((degree) => (
            <span
              key={degree}
              className={cn(
                'rounded-md border px-2 py-1 font-mono text-xs',
                current.tensions.some((tone) => tone.degree === degree)
                  ? 'border-[#f08a76]/40 text-[#f5a08f]'
                  : 'border-border',
              )}
            >
              {degree}
            </span>
          ))}
          {layer === 'tensions' && (
            <span>Available colors follow the selected chord function.</span>
          )}
        </p>

        <section
          aria-live="polite"
          aria-label="Cue teleprompter"
          className={cn(
            'mb-4 rounded-xl border border-primary/40 bg-primary/10 px-4 py-3',
            playing && !holding && 'sticky top-16 z-10 bg-card shadow-xl',
          )}
        >
          <p className="text-xs font-medium uppercase tracking-widest text-primary">
            Now play
          </p>
          <div className="mt-2 flex w-full flex-wrap items-start justify-between gap-3 sm:flex-nowrap">
            <div className="min-w-0 flex-1">
              {!playing && !holding && 'Start the tempo or hold a chord when you are ready.'}
              {holding && <p className="text-lg font-semibold text-foreground sm:text-xl">Explore <span className="font-mono text-primary">{heldHarmony.name}</span> freely.</p>}
              {cues && (
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Previous · {cues.previous}</p>
                  <div
                    key={Math.floor(tick / subdivision)}
                    aria-live="polite"
                    className="cue-arrival rounded-lg border border-primary/50 bg-primary/15 px-3 py-2"
                  >
                    <p className="text-xs font-medium uppercase tracking-widest text-primary">Now</p>
                    <p className="mt-0.5 text-xl font-semibold text-foreground sm:text-2xl">
                      {cues.current}
                    </p>
                  </div>
                  <p className="text-sm text-primary/80">Next · {cues.next}</p>
                </div>
              )}
            </div>
            <div className="flex shrink-0 gap-2">
              <button
                type="button"
                onClick={() => void toggleHeldChord()}
                aria-pressed={holding}
                className="min-h-10 rounded-lg border border-primary/40 px-4 text-sm font-medium text-primary transition-colors hover:bg-primary/10"
              >
                {holding ? 'Release chord' : 'Hold chord'}
              </button>
              <button
                type="button"
                onClick={() => void toggleTempo()}
                aria-pressed={playing}
                aria-keyshortcuts="Space"
                title="Space"
                className="min-h-10 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:brightness-110"
              >
                {playing ? 'Stop' : 'Start tempo'}
              </button>
            </div>
          </div>
          {playing && (
            <p className="mt-1 text-sm text-muted-foreground">
              Beat {Math.floor(tick / subdivision) % 4 + 1} of 4
            </p>
          )}
        </section>

        <HarmonyBoard
          current={current}
          next={next}
          strings={stringPair.strings}
          labelMode={labelMode}
          layer={layer}
          earMode={earMode}
          earTarget={earTarget}
          earSolved={earResult === 'correct'}
          wrongGuess={wrongGuess}
          activeVoice={prompt?.voice ?? null}
          cueIndex={Math.floor(tick / subdivision)}
          onGuess={guessTarget}
        />

        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <section className="rounded-xl border border-border bg-background/35 p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
                  Hear and find
                </p>
                <h3 className="mt-1 text-lg font-semibold text-foreground">
                  Locate the destination by ear
                </h3>
              </div>
              <button
                type="button"
                onClick={startEarChallenge}
                aria-pressed={earMode}
                className={cn(
                  'min-h-10 rounded-lg px-4 text-sm font-medium transition-colors',
                  earMode
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-secondary text-foreground',
                )}
              >
                {earMode ? 'End challenge' : 'Start challenge'}
              </button>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Hear the destination chord, then one hidden guide tone. Find its
              exact fret inside the selected string pair.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                disabled={!earMode}
                onClick={() => void hearTarget()}
                className="min-h-10 rounded-lg bg-secondary px-4 text-sm font-medium text-foreground disabled:cursor-not-allowed disabled:opacity-40"
              >
                Hear target
              </button>
              <button
                type="button"
                disabled={!earMode}
                onClick={nextEarTarget}
                className="min-h-10 rounded-lg border border-border px-4 text-sm font-medium text-muted-foreground disabled:cursor-not-allowed disabled:opacity-40"
              >
                New target
              </button>
            </div>
            <p
              aria-live="polite"
              className={cn(
                'mt-3 min-h-10 text-sm leading-relaxed',
                earResult === 'correct'
                  ? 'text-emerald-400'
                  : earResult === 'incorrect'
                    ? 'text-red-400'
                    : 'text-muted-foreground',
              )}
            >
              {!earMode && 'Start the challenge when the visual movement is clear.'}
              {earMode &&
                earResult === 'ready' &&
                'Listen first, then choose a fret on the selected strings.'}
              {earMode &&
                earResult === 'listening' &&
                'Now locate the hidden destination tone.'}
              {earMode &&
                earResult === 'incorrect' &&
                'Not there yet. Listen again or try another fret.'}
              {earMode &&
                earResult === 'correct' &&
                `Correct — ${noteName(earTarget.pitchClass)}, the ${
                  earTarget.degree
                } of ${next.name}, on ${STRING_LABELS[earTarget.string]} fret ${
                  earTarget.fret
                }.`}
            </p>
          </section>

          <section className="rounded-xl border border-border bg-background/35 p-4">
            <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
              Play in time
            </p>
            <h3 className="mt-1 text-lg font-semibold text-foreground">
              {bpm} BPM · {SUBDIVISIONS.find((item) => item.value === subdivision)?.label}
            </h3>

            <label className="mt-4 block text-xs font-medium uppercase tracking-widest text-muted-foreground">
              Tempo
              <input
                type="range"
                min={50}
                max={180}
                step={1}
                value={bpm}
                onChange={(event) => setBpm(Number(event.target.value))}
                className="mt-2 w-full accent-[var(--color-primary)]"
              />
            </label>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <label className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
                Chord volume · {chordVolume}%
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={chordVolume}
                  onChange={(event) => setChordVolume(Number(event.target.value))}
                  className="mt-2 w-full accent-[var(--color-primary)]"
                />
              </label>
              <label className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
                Metronome volume · {metronomeVolume}%
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={metronomeVolume}
                  onChange={(event) => setMetronomeVolume(Number(event.target.value))}
                  className="mt-2 w-full accent-[var(--color-primary)]"
                />
              </label>
            </div>

            <div className="mt-4 grid gap-3 rounded-xl border border-border bg-secondary/45 p-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
                    Chord hold
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {holdSource === 'change' ? 'Selected change: ' : 'Free chord: '}
                    <span className="font-mono font-medium text-foreground">
                      {heldHarmony.name}
                    </span>
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={playing}
                    onClick={() => void startHeldChord(true)}
                    className="min-h-9 rounded-lg bg-emerald-500 px-3 text-sm font-medium text-zinc-950 transition-colors hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {holding ? 'Start tempo' : 'Play chord'}
                  </button>
                  <button
                    type="button"
                    disabled={!holding && !playing}
                    onClick={() => {
                      releaseHeldChord()
                      setPlaying(false)
                    }}
                    className="min-h-9 rounded-lg border border-red-400/40 bg-red-400/10 px-3 text-sm font-medium text-red-300 transition-colors hover:bg-red-400/20 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Stop
                  </button>
                </div>
              </div>
              <Control
                label="Hold source"
                options={[
                  { value: 'change', label: 'Selected change' },
                  { value: 'free', label: 'Free chord' },
                ]}
                value={holdSource}
                onChange={(value) => {
                  setHoldSource(value as HoldSource)
                }}
              />

              {holdSource === 'free' && (
                <>
                  <fieldset>
                    <legend className="mb-2 text-xs font-medium uppercase tracking-widest text-muted-foreground">
                      Free chord root
                    </legend>
                    <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-12">
                      {NOTE_NAMES.map((name, pitchClass) => (
                        <button
                          key={name}
                          type="button"
                          onClick={() => {
                            setFreeRoot(pitchClass)
                          }}
                          aria-pressed={freeRoot === pitchClass}
                          className={cn(
                            'min-h-9 rounded-lg px-1 font-mono text-xs font-medium transition-colors',
                            freeRoot === pitchClass
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-secondary text-muted-foreground hover:text-foreground',
                          )}
                        >
                          {name}
                        </button>
                      ))}
                    </div>
                  </fieldset>

                  <Control
                    label="Chord preset"
                    options={FREE_PRESETS.map((preset) => ({
                      value: preset.suffix,
                      label: preset.label,
                    }))}
                    value={freeSuffix}
                    onChange={(value) => {
                      const preset = FREE_PRESETS.find(
                        (item) => item.suffix === value,
                      )
                      if (preset) chooseFreePreset(preset)
                    }}
                  />

                  <fieldset>
                    <legend className="mb-2 text-xs font-medium uppercase tracking-widest text-muted-foreground">
                      Custom chord tones
                    </legend>
                    <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-7">
                      {FREE_CHORD_DEGREES.map((degree) => (
                        <button
                          key={degree}
                          type="button"
                          disabled={degree === 'R'}
                          onClick={() => toggleFreeDegree(degree)}
                          aria-pressed={freeDegrees.includes(degree)}
                          className={cn(
                            'min-h-9 rounded-lg px-1 font-mono text-xs font-medium transition-colors disabled:cursor-default',
                            freeDegrees.includes(degree)
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-secondary text-muted-foreground hover:text-foreground',
                          )}
                        >
                          {degree}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                </>
              )}
            </div>

            <div className="mt-4 grid gap-3">
              <Control
                label="Metronome"
                options={[
                  { value: 'on', label: 'On' },
                  { value: 'off', label: 'Off' },
                ]}
                value={metronome ? 'on' : 'off'}
                onChange={(value) => setMetronome(value === 'on')}
              />
              <Control
                label="Subdivision"
                options={SUBDIVISIONS.map((item) => ({
                  value: String(item.value),
                  label: item.label,
                }))}
                value={String(subdivision)}
                onChange={(value) =>
                  setSubdivision(Number(value) as Subdivision)
                }
              />
              <Control
                label="Rests"
                options={RESTS}
                value={rests}
                onChange={(value) => setRests(value as RestPattern)}
              />
              <Control
                label="Motif"
                options={MOTIFS}
                value={motif}
                onChange={(value) => setMotif(value as Motif)}
              />
            </div>

            <PracticeSequence
              tick={tick}
              subdivision={subdivision}
              rests={rests}
              motif={motif}
              voicings={voicings}
              playing={playing && !holding}
              labelMode={labelMode}
            />
            <p className="mt-3 text-sm text-muted-foreground">
              A quiet seventh-chord backing changes every four beats. Play only
              the highlighted guide tone against it.
            </p>
          </section>
        </div>
      </div>
    </section>
  )
}

function Control({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: readonly { value: string; label: string }[]
  value: string
  onChange: (value: string) => void
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-xs font-medium uppercase tracking-widest text-muted-foreground">
        {label}
      </legend>
      <div className="inline-flex w-full rounded-lg border border-border bg-secondary p-1">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            aria-pressed={value === option.value}
            className={cn(
              'min-h-10 flex-1 rounded-md px-2 text-sm font-medium transition-colors',
              value === option.value
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {option.label}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

const BOARD_LEFT = 62
const FRET_WIDTH = 92
const TOP = 42
const STRING_GAP = 43

function fretWindow(current: GuideVoicing, next: GuideVoicing) {
  const frets = [...current.notes, ...next.notes].map((note) => note.fret)
  let start = Math.max(1, Math.min(...frets) - 2)
  let end = Math.min(18, Math.max(...frets) + 2)
  while (end - start < 5) {
    if (start > 1) start--
    else if (end < 18) end++
    else break
  }
  return { start, end }
}

function HarmonyBoard({
  current,
  next,
  strings,
  labelMode,
  layer,
  earMode,
  earTarget,
  earSolved,
  wrongGuess,
  activeVoice,
  cueIndex,
  onGuess,
}: {
  current: GuideVoicing
  next: GuideVoicing
  strings: readonly [number, number]
  labelMode: LabelMode
  layer: HarmonyLayer
  earMode: boolean
  earTarget: GuideNote
  earSolved: boolean
  wrongGuess: { string: number; fret: number } | null
  activeVoice: 0 | 1 | null
  cueIndex: number
  onGuess: (string: number, fret: number) => void
}) {
  const window = fretWindow(current, next)
  const fretCount = window.end - window.start + 1
  const width = BOARD_LEFT + fretCount * FRET_WIDTH + 18
  const height = TOP + (OPEN_STRINGS.length - 1) * STRING_GAP + 58
  const noteX = (fret: number) =>
    BOARD_LEFT + (fret - window.start + 0.5) * FRET_WIDTH
  const stringY = (string: number) =>
    TOP + (OPEN_STRINGS.length - 1 - string) * STRING_GAP
  const labelFor = (note: { pitchClass: number; degree: string }) =>
    labelMode === 'note' ? noteName(note.pitchClass) : note.degree
  const reserved = [...current.notes, ...next.notes]
  const context = positionHarmonyTones(
    current,
    layer,
    window.start,
    window.end,
  ).filter(
    (note) =>
      !reserved.some(
        (guide) => guide.string === note.string && guide.fret === note.fret,
      ),
  )
  const destinationNotes = earMode
    ? earSolved
      ? [earTarget]
      : []
    : next.notes

  return (
    <>
      <div className="mb-3 grid gap-2 sm:grid-cols-2">
        {current.notes.map((note, index) => {
          const destination = next.notes[index]
          const movement = destination.fret - note.fret
          return (
            <p
              key={note.string}
              className="rounded-lg border border-border bg-background/40 px-3 py-2 text-sm text-muted-foreground"
            >
              <span className="font-mono text-foreground">
                {STRING_LABELS[note.string]}
              </span>{' '}
              · {noteName(note.pitchClass)} {note.degree}{' '}
              <span className="text-primary">
                {movement === 0
                  ? 'holds'
                  : `→ ${noteName(destination.pitchClass)} ${
                      destination.degree
                    } · ${movement > 0 ? '+' : '−'}${Math.abs(movement)} fret${
                      Math.abs(movement) === 1 ? '' : 's'
                    }`}
              </span>
            </p>
          )
        })}
      </div>

      <div
        className="-mx-4 w-[calc(100%+2rem)] sm:mx-0 sm:w-full"
        role={earMode ? 'group' : 'img'}
        aria-label={`${current.name} harmony moving to ${next.name} on the ${strings
          .map((string) => STRING_LABELS[string])
          .join(' and ')} strings`}
      >
        <svg
          viewBox={`0 0 ${width} ${height}`}
          width={width}
          height={height}
          className="block h-auto w-full"
        >
          <defs>
            <marker
              id="guide-tone-arrow"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#4db5ed" />
            </marker>
          </defs>

          <rect
            x={BOARD_LEFT}
            y={TOP - 20}
            width={fretCount * FRET_WIDTH}
            height={(OPEN_STRINGS.length - 1) * STRING_GAP + 40}
            rx={8}
            fill="oklch(0.235 0.012 260)"
            stroke="oklch(1 0 0 / 8%)"
          />

          {FRET_MARKERS.filter(
            (fret) => fret >= window.start && fret <= window.end,
          ).map((fret) => (
            <circle
              key={`marker-${fret}`}
              cx={noteX(fret)}
              cy={TOP + ((OPEN_STRINGS.length - 1) * STRING_GAP) / 2}
              r={7}
              fill="oklch(1 0 0 / 8%)"
            />
          ))}

          {Array.from({ length: fretCount + 1 }, (_, index) => (
            <line
              key={`fret-${index}`}
              x1={BOARD_LEFT + index * FRET_WIDTH}
              y1={TOP - 20}
              x2={BOARD_LEFT + index * FRET_WIDTH}
              y2={TOP + (OPEN_STRINGS.length - 1) * STRING_GAP + 20}
              stroke="oklch(0.5 0.01 260)"
              strokeWidth={2}
            />
          ))}

          {OPEN_STRINGS.map((_, string) => (
            <g key={string}>
              <line
                x1={BOARD_LEFT}
                y1={stringY(string)}
                x2={BOARD_LEFT + fretCount * FRET_WIDTH}
                y2={stringY(string)}
                stroke="oklch(0.72 0.01 260)"
                strokeWidth={0.8 + string * 0.4}
              />
              <text
                x={20}
                y={stringY(string) + 4}
                textAnchor="middle"
                className="font-mono"
                fontSize={13}
                fill={
                  strings.includes(string)
                    ? 'oklch(0.9 0.02 80)'
                    : 'oklch(0.58 0.01 260)'
                }
              >
                {STRING_LABELS[string]}
              </text>
            </g>
          ))}

          {Array.from({ length: fretCount }, (_, index) => window.start + index).map(
            (fret) => (
              <text
                key={`number-${fret}`}
                x={noteX(fret)}
                y={height - 12}
                textAnchor="middle"
                className="font-mono"
                fontSize={12}
                fill="oklch(0.58 0.01 260)"
              >
                {fret}
              </text>
            ),
          )}

          {context.map((note) => (
            <g key={`context-${note.string}-${note.fret}-${note.degree}`}>
              <circle
                cx={noteX(note.fret)}
                cy={stringY(note.string)}
                r={12}
                fill={
                  note.role === 'tension'
                    ? 'oklch(0.72 0.15 35)'
                    : 'oklch(0.63 0.08 215)'
                }
                opacity={note.role === 'tension' ? 0.9 : 0.72}
                stroke="oklch(0.16 0.008 260)"
                strokeWidth={1}
              />
              <text
                x={noteX(note.fret)}
                y={stringY(note.string) + 4}
                textAnchor="middle"
                className="font-mono"
                fontSize={10}
                fontWeight={600}
                fill="oklch(0.96 0.01 80)"
              >
                {labelFor(note)}
              </text>
            </g>
          ))}

          {!earMode &&
            current.notes.map((note, index) => {
              const destination = next.notes[index]
              if (destination.fret === note.fret) return null
              const direction = Math.sign(destination.fret - note.fret)
              return (
                <line
                  key={`movement-${note.string}`}
                  x1={noteX(note.fret) + direction * 16}
                  y1={stringY(note.string)}
                  x2={noteX(destination.fret) - direction * 22}
                  y2={stringY(destination.string)}
                  stroke="#4db5ed"
                  strokeWidth={3}
                  strokeDasharray="7 5"
                  markerEnd="url(#guide-tone-arrow)"
                />
              )
            })}

          {destinationNotes.map((note) => {
            const index = next.notes.indexOf(note)
            const held =
              index >= 0 && current.notes[index]?.fret === note.fret
            return (
              <g key={`next-${note.string}-${note.fret}`}>
                <circle
                  cx={noteX(note.fret)}
                  cy={stringY(note.string)}
                  r={18}
                  fill="oklch(0.235 0.012 260)"
                  stroke="#4db5ed"
                  strokeWidth={held ? 5 : 3}
                  strokeDasharray={held ? undefined : '5 4'}
                />
                <text
                  x={noteX(note.fret)}
                  y={stringY(note.string) + 4}
                  textAnchor="middle"
                  className="font-mono"
                  fontSize={12}
                  fontWeight={700}
                  fill="#80c8f2"
                >
                  {labelFor(note)}
                </text>
              </g>
            )
          })}

          {current.notes.map((note, index) => (
            <g key={`current-${note.string}-${note.fret}`}>
              {activeVoice === index && (
                <g
                  key={`active-cue-${cueIndex}`}
                  className="cue-ring"
                >
                  <circle
                    cx={noteX(note.fret)}
                    cy={stringY(note.string)}
                    r={27}
                    fill="oklch(0.8 0.15 68 / 18%)"
                  />
                  <circle
                    cx={noteX(note.fret)}
                    cy={stringY(note.string)}
                    r={22}
                    fill="transparent"
                    stroke="oklch(0.98 0.01 90)"
                    strokeWidth={3}
                  />
                </g>
              )}
              <circle
                cx={noteX(note.fret)}
                cy={stringY(note.string)}
                r={14}
                fill="oklch(0.8 0.15 68)"
                stroke="oklch(0.16 0.008 260)"
                strokeWidth={1.5}
              />
              <text
                x={noteX(note.fret)}
                y={stringY(note.string) + 4}
                textAnchor="middle"
                className="font-mono"
                fontSize={11}
                fontWeight={700}
                fill="oklch(0.18 0.02 60)"
              >
                {labelFor(note)}
              </text>
            </g>
          ))}

          {earMode &&
            strings.flatMap((string) =>
              Array.from(
                { length: fretCount },
                (_, index) => window.start + index,
              ).map((fret) => {
                const wrong =
                  wrongGuess?.string === string && wrongGuess.fret === fret
                return (
                  <g
                    key={`guess-${string}-${fret}`}
                    role="button"
                    tabIndex={0}
                    aria-label={`Fret ${fret} on ${STRING_LABELS[string]} string`}
                    onClick={() => onGuess(string, fret)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault()
                        onGuess(string, fret)
                      }
                    }}
                    className="cursor-crosshair"
                  >
                    <rect
                      x={BOARD_LEFT + (fret - window.start) * FRET_WIDTH}
                      y={stringY(string) - STRING_GAP / 2}
                      width={FRET_WIDTH}
                      height={STRING_GAP}
                      fill="transparent"
                      stroke={wrong ? '#f87171' : 'transparent'}
                      strokeWidth={2}
                    />
                    {wrong && (
                      <text
                        x={noteX(fret)}
                        y={stringY(string) + 6}
                        textAnchor="middle"
                        fontSize={20}
                        fontWeight={700}
                        fill="#f87171"
                      >
                        ×
                      </text>
                    )}
                  </g>
                )
              }),
            )}
        </svg>
      </div>

      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
        <LegendDot color="bg-primary" label={`${current.name} guide tones`} />
        <span className="inline-flex items-center gap-2">
          <span className="h-3 w-3 rounded-full border-2 border-[#4db5ed]" />
          {next.name} destination
        </span>
        {layer !== 'guide-tones' && (
          <LegendDot color="bg-[#5798b5]" label="Seventh-chord context" />
        )}
        {layer === 'tensions' && (
          <LegendDot color="bg-[#d9735e]" label="Available tensions" />
        )}
        <span>Thick blue ring · common tone</span>
      </div>
    </>
  )
}

function PracticeSequence({
  tick,
  subdivision,
  rests,
  motif,
  voicings,
  playing,
  labelMode,
}: {
  tick: number
  subdivision: Subdivision
  rests: RestPattern
  motif: Motif
  voicings: GuideVoicing[]
  playing: boolean
  labelMode: LabelMode
}) {
  const pulses = Array.from({ length: 8 }, (_, offset) => {
    const pulse = tick + offset
    const chordIndex =
      Math.floor(pulse / (4 * subdivision)) % voicings.length
    const prompt = practicePrompt(pulse, subdivision, rests, motif)
    return {
      prompt,
      chord: voicings[chordIndex],
    }
  })

  return (
    <div className="mt-4">
      <div className="grid grid-cols-8 gap-1">
        {pulses.map(({ prompt, chord }, index) => (
          <span
            key={`${tick}-${index}`}
            className={cn(
              'rounded-md border px-1 py-2 text-center font-mono text-xs',
              index === 0 && playing
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border text-muted-foreground',
            )}
          >
            {prompt
              ? labelMode === 'note'
                ? noteName(chord.notes[prompt.voice].pitchClass)
                : chord.notes[prompt.voice].degree
              : '—'}
          </span>
        ))}
      </div>
    </div>
  )
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span className={cn('h-3 w-3 rounded-full', color)} />
      {label}
    </span>
  )
}

function midiFrequency(midi: number) {
  return 440 * 2 ** ((midi - 69) / 12)
}

function sound(
  context: AudioContext,
  midi: number,
  start: number,
  duration: number,
  gainValue: number,
  type: OscillatorType,
) {
  const oscillator = context.createOscillator()
  const gain = context.createGain()
  oscillator.type = type
  oscillator.frequency.value = midiFrequency(midi)
  gain.gain.setValueAtTime(0.0001, start)
  gain.gain.exponentialRampToValueAtTime(gainValue, start + 0.02)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
  oscillator.connect(gain).connect(context.destination)
  oscillator.start(start)
  oscillator.stop(start + duration + 0.02)
}

function playChord(
  context: AudioContext,
  destination: GuideVoicing,
  duration = 0.65,
  volume = 1,
) {
  const now = context.currentTime
  let previousMidi = 47
  destination.chordTones.forEach((tone) => {
    let midi = 48 + tone.pitchClass
    while (midi <= previousMidi) midi += 12
    previousMidi = midi
    sound(
      context,
      midi,
      now,
      duration,
      0.028 * volume,
      'triangle',
    )
  })
}

function holdChord(
  context: AudioContext,
  destination: HarmonyReference,
  volume: number,
): HeldTone[] {
  const now = context.currentTime
  let previousMidi = 47
  return destination.chordTones.map((tone) => {
    let midi = 48 + tone.pitchClass
    while (midi <= previousMidi) midi += 12
    previousMidi = midi
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    oscillator.type = 'triangle'
    oscillator.frequency.value = midiFrequency(midi)
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.exponentialRampToValueAtTime(
      Math.max(0.0001, 0.028 * volume),
      now + 0.02,
    )
    oscillator.connect(gain).connect(context.destination)
    oscillator.start(now)
    return { oscillator, gain }
  })
}

function playChordAndTarget(
  context: AudioContext,
  destination: GuideVoicing,
  target: GuideNote,
  chordVolume: number,
) {
  playChord(context, destination, 0.65, chordVolume)
  const now = context.currentTime
  sound(
    context,
    OPEN_STRING_PITCHES[target.string] + target.fret,
    now + 0.82,
    0.8,
    0.12,
    'sine',
  )
}

function metronomeClick(
  context: AudioContext,
  accent: boolean,
  volume = 1,
) {
  const midi = accent ? 84 : 79
  sound(context, midi, context.currentTime, 0.06, 0.08 * volume, 'square')
}

function MethodStep({
  n,
  title,
  body,
}: {
  n: string
  title: string
  body: string
}) {
  return (
    <div>
      <span className="font-mono text-sm font-semibold text-primary">{n}</span>
      <h3 className="mt-3 text-lg font-semibold text-foreground">{title}</h3>
      <p className="mt-2 text-pretty leading-relaxed text-muted-foreground">
        {body}
      </p>
    </div>
  )
}
