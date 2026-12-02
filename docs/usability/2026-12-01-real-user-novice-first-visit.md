# Real-user run: novice first visit

Date: 2026-12-01
Agent: `real-user` (ai-room)

**Persona:** novice. Doesn't know the app's jargon and reads labels literally.
**Target / environment:** `http://localhost:5173` (local dev server), in the Claude desktop built-in browser pane at about 800×600, desktop layout. Browser storage was not cleared, so this isn't guaranteed to be a true first visit.
**Goal:** work out what the app is for and do one useful thing.
**Outcome:** Completed with friction.

## Journey

1. Opened the app and landed on Fretboard maps. Expected a line saying what the app does. Instead there's a "Fretboard" logo, a "CAGED Scale Geometry" card, and a fretboard covered in colored dots. The only words above it are jargon: Ionian, CAGED, Bi-diagonal, Recall.
2. Clicked the orange "Find C · E · G →", the link that stands out most. It only scrolled down to the same fretboard, where C, E and G were already highlighted. Nothing new happened.
3. Looked for help. The only explanation is "How CAGED works", a collapsed section at the very bottom, below four stacked tools. Opening it shows one sentence. It never says what CAGED stands for.
4. In Recall Geometry, switched Memory phase from Study to Recall. The instruction changed to "Tap the frets where the hidden tones belong," with a "0 / 3 found" counter.
5. Tapped a wrong fret on purpose. It showed a red ✕ and the counter stayed at 0, which is clear.
6. Tapped the three correct frets. The counter went to "3 / 3 found" and the notes appeared. No message said the exercise was finished, no next step was suggested, and the red ✕ stayed on the board.
7. Went back to the start and opened Through changes. This tab has a page title, a one-sentence explanation and a clear "Now play" box with "Start tempo" and "Hold chord" buttons.

## Findings (most severe first)

- **[major] Fretboard maps, first screen:** no page title or line explaining the app. The phrase "Learn the neck. Make it move." only appears in the browser tab title. A novice faces a dense fretboard and jargon with no obvious place to start. Expected: a short line saying what it does and one suggested first step. Reproduce: open the app. Reproduced: once.
- **[major] Fretboard maps, page structure:** CAGED, Fingering, Bi-diagonal and Recall are four tools stacked on one long page, and the toolbar links just jump between them. The easiest hands-on exercise, Recall, is last. Hypothesis: a novice would give up before scrolling that far. Reproduce: scroll from the top of Fretboard maps. Reproduced: once.
- **[minor, out of date after f538f0a] "Find C · E · G →":** the button now opens a step-by-step practice dialog that ends with "Window complete" and "Try the next shape". Original finding: looks like a call to action, but only scrolls to a board that already shows those notes. Expected: something to try or a change on screen. Reproduce: click it from the top of the page. Reproduced: once.
- **[minor] "How CAGED works":** collapsed at the very bottom, one sentence long, and doesn't explain the term. Expected: help near the CAGED card. Reproduced: once.
- **[minor] Recall at 3 / 3:** no completion message or next step (such as "try 7th chord" or "next root"), and the earlier ✕ stays visible. Reproduce: Recall phase, tap the three hidden notes. Reproduced: once.

## Notes

**Diagnostics:** no console errors on the Through changes tab at the end of the run. Other pages not checked.
**What worked:** Recall's tap-to-answer loop. The instruction is clear, the counter updates live, and wrong taps are marked clearly. Through changes also opens with a clear "Now play" next step.
**Limits / untested:** desktop size only; no phone size, keyboard-only or screen-reader testing; no audio playback (Start tempo not pressed); Through changes settings not changed.
**Test data / cleanup:** none created.
