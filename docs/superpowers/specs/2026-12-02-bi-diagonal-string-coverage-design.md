# Bi-diagonal string coverage design

## Intent

Bi-diagonal paths should read as diagonals that climb across the strings from
the starting string. Today they choose the next note by nearest fret, so they
skip strings (low E straight to G), double back (A → D → A → D) and often stop
before the high E string.

## Constraint found

Toward the nut, a path that changes string on every note covers every higher
string, because each move up a string costs only 0–2 frets. Toward the body,
climbing in pitch while moving up the neck needs about three notes per string
(about 7 frets each). Covering six strings would take about 35 frets, and the
board has 18. Full coverage is only possible toward the nut.

## Goals

- **Toward the nut:** one note per string, from the starting string up to high
  E. The cycle R → 3rd → 5th → R carries on across strings.
- **Toward the body (revised after review on the board):** one note per
  string as well, climbing to the next string at the same or a higher fret.
  Each step takes whichever triad tone (R, 3rd or 5th) sits next above, so the
  order is not R → 3rd → 5th (in C major it is mostly R, 5, R, 5). The first
  version kept that order and stacked three notes on one string, which read as
  a horizontal line; the owner chose a V of two diagonals instead.
- **Both paths:** pitch rises on every step, each step is the nearest next
  cycle tone in that direction, and no move goes against the path's fret
  direction. Equal frets are allowed, as in the move from D-string fret 5 to
  G-string fret 5. One exception: the step from the G string to the B string
  may move one fret against the direction. The B string is tuned a semitone
  closer, so without this every nut path from the A string stops at G.
- **Starting root (revised during implementation):** each path picks its own
  root occurrence on the chosen string (fret f or f+12, up to 18). The nut
  path prefers the one that reaches high E; the body path prefers the one with
  room for a full R-3rd-5th. Otherwise nearest the middle of the board. One
  shared root left about 3 in 10 body paths without a full triad (for
  example, E on low E is only at fret 0 or 12), so the owner chose separate
  roots.

## Non-goals

- Making the body path reach high E (not physically possible).
- Changing colours, context dots, labels, arrows or the anchor control.

## Approaches

1. **Nut path covers every string, body path keeps climbing until it runs
   out (chosen).** This fixes skips and zigzags in both directions and keeps
   one shared root.
2. Both paths change string on every note. The body path would then drift
   toward the nut, which breaks its meaning. Rejected.
3. Separate starting roots for each direction. First rejected, then chosen
   during implementation for the starting root (see Goals).

## Design

- All changes are in `lib/bi-diagonal.ts`: `middleRoot` picks the starting
  root, and `nextRealNodes` / `computePath` build the paths.
- Candidates for the next note come from the current string or the next
  string only, at a higher pitch, within an octave, and not against the fret
  direction. The nut path takes only next-string candidates. The body path
  prefers the next string and uses the same string only when the next string
  has no candidate in its direction.
- The path stops when no candidate is left or the high E string has been
  used. The fixed six-step limit goes away.
- Missing 3rd or 5th (Custom scales): the ghost placeholder stays, placed on
  the next string (or the same string at high E) two frets along the path's
  direction, as today. It counts as that string's note.
- The component (`components/bi-diagonal-fretboard.tsx`) needs no change
  beyond accepting paths of different lengths. Check its arrows and labels
  with paths of 2–10 nodes.

## Tests (`tests/bi-diagonal.test.ts`)

- For every root (0–11), each anchor (low E, A, D), and the scales `major`,
  `natural-minor` and `locrian`:
  - strings along every path never decrease and never jump by more than 1;
  - the nut path's strings rise by exactly 1 per note;
  - pitch strictly rises;
  - frets never move against the direction, except by at most 1 on the
    G → B step.
- C major from the low E string: the nut path is low E 8, A 7, D 5, G 5, B 5,
  high E 3.
- For every root and anchor in `major`, the nut path reaches the high E
  string (36 of 36 combinations; checked with a prototype of these rules).
- Existing ghost-placeholder tests still pass.

## Builder's calls

- The tie-breaks between candidates beyond "nearest pitch".
- Whether existing tests that assert old path shapes get updated or removed.
  Update them to the new rule; don't delete their intent.
