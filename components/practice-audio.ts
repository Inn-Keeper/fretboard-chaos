import { OPEN_STRING_PITCHES } from '@/lib/fingering'
import type { GuideNote, GuideVoicing } from '@/lib/voice-leading'

export type PlayingTone = { oscillator: OscillatorNode; gain: GainNode }

export function releaseTones(context: AudioContext, tones: PlayingTone[]) {
  const now = context.currentTime
  for (const { oscillator, gain } of tones) {
    gain.gain.cancelScheduledValues(now)
    gain.gain.setValueAtTime(Math.max(gain.gain.value, 0.0001), now)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.04)
    oscillator.stop(now + 0.05)
  }
}

export function midiFrequency(midi: number) {
  return 440 * 2 ** ((midi - 69) / 12)
}

export function sound(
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
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, gainValue), start + 0.02)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
  oscillator.connect(gain).connect(context.destination)
  oscillator.start(start)
  oscillator.stop(start + duration + 0.02)
  return { oscillator, gain }
}

export function playChord(
  context: AudioContext,
  destination: GuideVoicing,
  duration = 0.65,
  volume = 1,
) {
  const now = context.currentTime
  let previousMidi = 47
  return destination.chordTones.map((tone) => {
    let midi = 48 + tone.pitchClass
    while (midi <= previousMidi) midi += 12
    previousMidi = midi
    return sound(
      context,
      midi,
      now,
      duration,
      0.028 * volume,
      'triangle',
    )
  })
}

export function playChordAndTarget(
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
