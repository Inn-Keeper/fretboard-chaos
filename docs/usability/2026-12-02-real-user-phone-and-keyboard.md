# Usability passes: phone width and keyboard only — 2026-12-02

Two simulated `real-user` runs against the dev server (`http://localhost:5173/`) in Playwright Chromium. Goal for both: finish one Find exercise and one Recall figure, then change one step in Through changes. No audio, no screen reader, no real touch hardware.

## Phone pass (375×667, novice)

Outcome: completed with minor friction. No horizontal overflow (page 360 px wide), no clipping, 0 console errors or warnings.

| Severity | Finding | Status |
| --- | --- | --- |
| Minor | Fingering card option buttons were narrow: Root on string "A"/"D" about 23 px, Starting finger "1–3" about 19–22 px, CAGED "On"/"Off" 30–32 px. Under the ~44 px touch target. | Fixed: compact phone option buttons now have `min-width: 2.75rem` (44 px). |
| Minor, unconfirmed | One label in the Through changes diagram measured about 8 px tall. Which label it was is unknown. | Open |

Worked well: Find fret targets are 66×48 px with clear progress text ("1 of 3 found") and completion ("Window complete"). Recall targets are 47×37 px and show "Figure complete". Through changes option groups wrap cleanly at 375 px.

## Keyboard-only pass (1280×800)

Outcome: completed with friction. Find took about 18 key presses, Recall about 22 and Through changes about 29. 0 console errors or warnings.

| Severity | Finding | Status |
| --- | --- | --- |
| Major | Closing Find with Escape or Close left focus on `<body>`. The next Tab skipped the Find button and the geometry links. | Fixed: the dialog now closes in a layout-effect cleanup, before React removes it, so the browser returns focus to the Find button. Verified for both Escape and Close. |
| Minor | Every fret in the Find and Recall grids is its own Tab stop (24 in Find), and arrow keys don't move between frets. | Open: consider one Tab stop per grid with arrow-key movement. |
| Minor | It's unclear whether progress text in Find, Recall and Through changes is announced to screen readers. | Open: needs a screen-reader pass. |

Worked well: a skip link, tab order that follows the layout, visible focus rings everywhere, anchor links that move focus, `aria-pressed` on toggles, and labelled sliders.

## Not covered

Screen readers, audio playback, real touch devices, "Try the next shape" and "Try the next root anchor".
