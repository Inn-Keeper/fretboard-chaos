import assert from 'node:assert/strict'
import { test } from 'node:test'
import { JSDOM } from 'jsdom'
import { act, createElement } from 'react'
import { createRoot } from 'react-dom/client'
import App from '../src/App'
import { STRING_LABELS } from '../lib/music'
import { computeGuideTonePath } from '../lib/voice-leading'

test('practice controls keep playback in sync and preserve the ear-training handoff', async (t) => {
  const { window } = new JSDOM('<div id="root"></div>', {
    url: 'http://localhost/#/through-changes',
  })
  const oscillators = []
  let pulse
  window.setInterval = (callback) => {
    pulse = callback
    return 1
  }
  window.clearInterval = () => { pulse = undefined }

  class AudioContext {
    currentTime = 0
    destination = {}
    state = 'running'
    async resume() {}
    async close() {}
    createGain() {
      return {
        connect() {},
        gain: {
          value: 0.0001,
          cancelScheduledValues() {},
          setValueAtTime() {},
          exponentialRampToValueAtTime() {},
        },
      }
    }
    createOscillator() {
      const oscillator = {
        frequency: { value: 0 },
        stops: [],
        connect(gain) { return gain },
        start() {},
        stop(time) { this.stops.push(time) },
      }
      oscillators.push(oscillator)
      return oscillator
    }
  }

  const globals = {
    window, document: window.document, Element: window.Element, AudioContext,
    ResizeObserver: class { observe() {} disconnect() {} },
    IS_REACT_ACT_ENVIRONMENT: true,
  }
  const descriptors = Object.keys(globals).map((name) => [name, Object.getOwnPropertyDescriptor(globalThis, name)])
  Object.assign(globalThis, globals)
  const root = createRoot(document.querySelector('#root'))
  t.after(async () => {
    await act(() => root.unmount())
    window.close()
    for (const [name, descriptor] of descriptors) {
      if (descriptor) Object.defineProperty(globalThis, name, descriptor)
      else delete globalThis[name]
    }
  })

  const control = (selector, label) => {
    const element = [...document.querySelectorAll(selector)]
      .find((element) => !element.closest('[hidden]') && element.textContent.trim() === label)
    assert.ok(element, `Missing ${label}`)
    return element
  }
  const click = (label) => act(async () => control('button', label).click())
  const navigate = (label) => act(async () => {
    const changed = new Promise((resolve) => window.addEventListener('hashchange', resolve, { once: true }))
    control('a', label).click()
    await changed
  })
  const chordHeading = () => [...document.querySelectorAll('main h2')].find((heading) => !heading.closest('[hidden]')).textContent.trim()

  await act(() => root.render(createElement(App)))
  await click('Off')
  await click('Play progression')
  await act(() => {
    for (let index = 0; index < 8; index++) pulse()
  })
  assert.equal(chordHeading(), 'Cmaj7 → Dm7')
  const lastChord = oscillators.slice(-4)
  await click('Eighths')
  assert.equal(chordHeading(), 'Cmaj7 → Dm7')
  assert.deepEqual(oscillators.slice(-4).map((note) => note.frequency.value), lastChord.map((note) => note.frequency.value))
  const restartedChord = oscillators.slice(-4)
  await click('Stop progression')
  for (const note of restartedChord) assert.equal(note.stops.at(-1), 0.05)
  assert.equal(pulse, undefined)

  await click('D–G')
  await click('V7G7')
  assert.equal(chordHeading(), 'G7 → Cmaj7')
  await navigate('Find the note by ear')
  assert.match(document.querySelector('main h1:not([hidden] h1)').textContent, /Find by ear/)
  assert.equal(chordHeading(), 'Cmaj7')
  assert.ok(control('button', 'Chord tones').classList.contains('bg-primary'))
  assert.ok(!control('button', 'Chord tones').classList.contains('bg-secondary'))
  assert.ok(control('button', 'Listen').classList.contains('bg-primary'))
  assert.ok(!control('button', 'Listen').classList.contains('bg-secondary'))
  const frets = () => [...document.querySelectorAll('button[aria-label^="Fret "]')]
  assert.ok(frets().every((button) => button.disabled))
  assert.ok(frets().some((button) => button.getAttribute('aria-label').endsWith('D string')))
  assert.ok(frets().every((button) => !button.getAttribute('aria-label').endsWith('B string')))

  await click('Listen')
  const target = computeGuideTonePath(0, 'major-251', [2, 3])[2].notes[0]
  const targetButton = frets().find((button) => button.getAttribute('aria-label') ===
    `Fret ${target.fret} on ${STRING_LABELS[target.string]} string`)
  await act(() => targetButton.click())
  assert.equal(document.activeElement.textContent, 'Try the other note')
  assert.ok(targetButton.classList.contains('bg-emerald-500/15'))
  assert.ok(!targetButton.classList.contains('disabled:opacity-50'))
  await click('Try the other note')
  assert.equal(document.activeElement.textContent, 'Listen')
  assert.ok(frets().every((button) => button.disabled))

  await navigate('Back to through changes')
  assert.equal(chordHeading(), 'G7 → Cmaj7')
  assert.equal(control('button', 'D–G').getAttribute('aria-pressed'), 'true')
})
