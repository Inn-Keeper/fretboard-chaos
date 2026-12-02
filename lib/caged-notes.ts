import type { ShapeId } from '@/lib/music'

export const SHAPE_INFO: Record<ShapeId, { title: string; blurb: string; rootString: string }> = {
  C: {
    title: 'C shape',
    blurb: 'Try a partial grip for the wide stretch.',
    rootString: '5th string',
  },
  A: {
    title: 'A shape',
    blurb: 'A compact barre above the C shape.',
    rootString: '5th string',
  },
  G: {
    title: 'G shape',
    blurb: 'Links the A and E shapes.',
    rootString: '6th & 1st strings',
  },
  E: {
    title: 'E shape',
    blurb: 'Move this barre along the neck.',
    rootString: '6th string',
  },
  D: {
    title: 'D shape',
    blurb: 'Leads back to C one octave higher.',
    rootString: '4th string',
  },
}
