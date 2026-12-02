import { useBoardTransition } from './use-board-transition'
import { NeckViewport } from './neck-viewport'
import type { BiDiagonalResult } from '@/lib/bi-diagonal'
import { ANCHOR_LABELS } from '@/lib/fingering'
import {
  DOUBLE_MARKERS,
  FRET_MARKERS,
  OPEN_STRINGS,
  SCALE_DEGREE_COLORS,
  STRING_LABELS,
  noteName,
  degreeNoteName,
} from '@/lib/music'
import { scaleDisplayName, type ScaleTemplate } from '@/lib/scales'

export type BiDiagonalLabelMode = 'degree' | 'note'

const BOARD_LEFT = 76
const FRET_W = 62
const STRING_GAP = 40
const TOP = 44
const NUM_FRETS = 18
const WIDTH = BOARD_LEFT + NUM_FRETS * FRET_W + 24
const HEIGHT = TOP + (OPEN_STRINGS.length - 1) * STRING_GAP + 70
const stringY = (string: number) =>
  TOP + (OPEN_STRINGS.length - 1 - string) * STRING_GAP
const fretWireX = (fret: number) => BOARD_LEFT + fret * FRET_W
const noteX = (fret: number) => BOARD_LEFT + (fret - 0.5) * FRET_W

export function BiDiagonalFretboard({
  results,
  scale,
  labelMode,
}: {
  // One result per root anchor; Show all passes every anchor.
  results: BiDiagonalResult[]
  scale: ScaleTemplate
  labelMode: BiDiagonalLabelMode
}) {
  // Root, scale, missing structure and context notes are the same for every anchor.
  const result = results[0]
  const paths = results.flatMap((r) => [r.nut, r.body])
  const boardRef = useBoardTransition(
    [result.root, results.map((r) => r.anchorString), scale.id, scale.tones.map(t => t.semitones), labelMode].join('|'),
  )
  const missingDescription =
    result.missing.length > 0
      ? ` with ghost placeholders for missing ${result.missing.join(' and ')}`
      : ''
  const labelFor = (node: (typeof result.nut.nodes)[number]) =>
    node.ghost
      ? node.ghost === 'third'
        ? '3?'
        : '5?'
      : labelMode === 'note' && node.pitchClass !== null && node.degree !== null
        ? degreeNoteName(noteName(result.root), node.pitchClass, node.degree)
        : node.degree
  const points = (nodes: typeof result.nut.nodes) =>
    nodes.map((node) => `${noteX(node.fret)},${stringY(node.string)}`).join(' ')
  const spineNodes = paths.flatMap((path) => path.nodes).filter(
    (node, index, nodes) =>
      nodes.findIndex(
        (candidate) =>
          candidate.string === node.string &&
          candidate.fret === node.fret &&
          candidate.degree === node.degree &&
          candidate.ghost === node.ghost,
      ) === index,
  )

  return (
    <>
      <div className="mb-3 flex flex-wrap justify-between gap-2 text-xs text-muted-foreground">
        <span>Toward nut · lower frets</span>
        <span>Toward body · higher notes</span>
      </div>
      {result.missing.length > 0 && (
        <div className="mb-3 flex flex-wrap gap-2" role="status">
          {result.missing.map((missing) => (
            <span
              key={missing}
              className="rounded-md border border-dashed border-border px-2 py-1 text-xs text-muted-foreground"
            >
              Add a {missing}
            </span>
          ))}
        </div>
      )}
      <NeckViewport label={`Guitar fretboard showing ${noteName(result.root)} ${scaleDisplayName(scale)} bi-diagonal harmony${missingDescription}`}
      >
        <svg ref={boardRef}
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          width={WIDTH}
          height={HEIGHT}
          className="block h-auto w-full"
        >
          <defs>
            {(['nut', 'body'] as const).map((direction) => (
              <marker
                key={direction}
                id={`${direction}-arrow`}
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto"
              >
                <path
                  d="M 0 0 L 10 5 L 0 10 z"
                  fill={direction === 'nut' ? '#ffad45' : '#4db5ed'}
                />
              </marker>
            ))}
          </defs>

          <rect
            x={BOARD_LEFT}
            y={TOP - 18}
            width={NUM_FRETS * FRET_W}
            height={(OPEN_STRINGS.length - 1) * STRING_GAP + 36}
            rx={6}
            fill="oklch(0.235 0.012 260)"
            stroke="oklch(1 0 0 / 8%)"
          />

          {FRET_MARKERS.filter((fret) => fret <= NUM_FRETS).map((fret) => (
            <circle
              key={`marker-${fret}`}
              cx={noteX(fret)}
              cy={TOP + ((OPEN_STRINGS.length - 1) * STRING_GAP) / 2}
              r={7}
              fill="oklch(1 0 0 / 9%)"
            />
          ))}
          {DOUBLE_MARKERS.filter((fret) => fret <= NUM_FRETS).map((fret) => (
            <g key={`double-marker-${fret}`}>
              <circle
                cx={noteX(fret)}
                cy={TOP + STRING_GAP}
                r={7}
                fill="oklch(1 0 0 / 12%)"
              />
              <circle
                cx={noteX(fret)}
                cy={TOP + STRING_GAP * 3}
                r={7}
                fill="oklch(1 0 0 / 12%)"
              />
            </g>
          ))}

          {Array.from({ length: NUM_FRETS + 1 }).map((_, fret) => (
            <line
              key={`fret-${fret}`}
              x1={fretWireX(fret)}
              y1={TOP - 18}
              x2={fretWireX(fret)}
              y2={TOP + (OPEN_STRINGS.length - 1) * STRING_GAP + 18}
              stroke={fret === 0 ? 'oklch(0.9 0.01 260)' : 'oklch(0.5 0.01 260)'}
              strokeWidth={fret === 0 ? 6 : 2}
              strokeLinecap="round"
            />
          ))}

          {OPEN_STRINGS.map((_, string) => (
            <g key={`string-${string}`}>
              <line
                x1={BOARD_LEFT}
                y1={stringY(string)}
                x2={fretWireX(NUM_FRETS)}
                y2={stringY(string)}
                stroke="oklch(0.72 0.01 260)"
                strokeWidth={0.8 + string * 0.55}
              />
              <text
                x={14}
                y={stringY(string) + 4}
                textAnchor="middle"
                className="font-mono"
                fontSize={12}
                fill="oklch(0.6 0.01 260)"
              >
                {STRING_LABELS[string]}
              </text>
            </g>
          ))}

          {Array.from({ length: NUM_FRETS }).map((_, index) => {
            const fret = index + 1
            return (
              <text
                key={`fret-number-${fret}`}
                x={noteX(fret)}
                y={HEIGHT - 14}
                textAnchor="middle"
                className="font-mono"
                fontSize={12}
                fill="oklch(0.55 0.01 260)"
              >
                {fret}
              </text>
            )
          })}

          {result.context.map((node) => (
            <g key={`context-${node.string}-${node.fret}`} opacity={0.38}>
              <circle
                cx={noteX(node.fret)}
                cy={stringY(node.string)}
                r={10}
                fill={SCALE_DEGREE_COLORS[node.degree]}
              />
              <text
                x={noteX(node.fret)}
                y={stringY(node.string) + 3}
                textAnchor="middle"
                fontSize={9}
                fill="oklch(0.18 0.02 60)"
              >
                {labelFor(node)}
              </text>
            </g>
          ))}

          {paths.map((path, index) => (
            <polyline
              key={`${path.direction}-${index}`}
              points={points(path.nodes)}
              fill="none"
              stroke={path.direction === 'nut' ? '#ffad45' : '#4db5ed'}
              strokeWidth={2.5}
              strokeDasharray="6 5"
              markerEnd={`url(#${path.direction}-arrow)`}
            />
          ))}

          {spineNodes.map((node) => (
            <g key={`spine-${node.string}-${node.fret}-${node.degree ?? node.ghost}`}>
              <circle
                cx={noteX(node.fret)}
                cy={stringY(node.string)}
                r={15}
                fill={node.ghost ? 'transparent' : SCALE_DEGREE_COLORS[node.degree!]}
                stroke={node.ghost ? 'oklch(0.7 0.01 260)' : 'oklch(0.16 0.008 260)'}
                strokeWidth={node.ghost ? 2 : 1.5}
                strokeDasharray={node.ghost ? '4 3' : undefined}
              />
              <text
                x={noteX(node.fret)}
                y={stringY(node.string) + 4}
                textAnchor="middle"
                fontSize={12}
                fontWeight={600}
                fill={node.ghost ? 'oklch(0.75 0.01 260)' : 'oklch(0.18 0.02 60)'}
              >
                {labelFor(node)}
              </text>
            </g>
          ))}

          {/* With several anchors, name the string each path starts from. */}
          {results.length > 1 &&
            [...new Map(paths.map((path) => [`${path.nodes[0].string}-${path.nodes[0].fret}`, path.nodes[0]])).values()].map((root) => (
              <text
                key={`anchor-${root.string}-${root.fret}`}
                data-anchor-label={ANCHOR_LABELS[root.string]}
                x={noteX(root.fret)}
                y={stringY(root.string) - 19}
                textAnchor="middle"
                fontSize={12}
                fontWeight={700}
                fill="oklch(0.92 0.01 260)"
                stroke="oklch(0.2 0.01 260)"
                strokeWidth={3}
                paintOrder="stroke"
              >
                {STRING_LABELS[root.string]}
              </text>
            ))}
        </svg>
      </NeckViewport>
    </>
  )
}
