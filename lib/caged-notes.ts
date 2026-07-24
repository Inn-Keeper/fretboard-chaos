import type { ShapeId } from '@/lib/music'

export const SHAPE_INFO: Record<ShapeId, { title: string; blurb: string; rootString: string }> = {
  C: {
    title: 'C shape',
    blurb: 'Root on the 5th string. The trickiest to barre — most players use it as a partial grip.',
    rootString: '5th string',
  },
  A: {
    title: 'A shape',
    blurb: 'Root on the 5th string. A compact barre chord that sits just above the C shape.',
    rootString: '5th string',
  },
  G: {
    title: 'G shape',
    blurb: 'Root on the 6th (and 1st) string. Wide and stretchy, it bridges the A and E shapes.',
    rootString: '6th string',
  },
  E: {
    title: 'E shape',
    blurb: 'Root on the 6th string. The classic barre chord — the most common movable shape.',
    rootString: '6th string',
  },
  D: {
    title: 'D shape',
    blurb: 'Root on the 4th string. Bright and high on the neck, it links back to the C shape an octave up.',
    rootString: '4th string',
  },
}
