import { useBoardTransition } from './use-board-transition'
import { NeckViewport } from './neck-viewport'
import {
  DOUBLE_MARKERS,
  FRET_MARKERS,
  NUM_FRETS,
  OPEN_STRINGS,
  OTHER_SCALE_TONE,
  SCALE_DEGREE_COLORS,
  STRING_LABELS,
  SHAPE_COLORS,
  noteName,
  degreeNoteName,
  type ShapeId,
} from '@/lib/music'
import {
  cagedShapeWindow,
  notesForCagedShape,
  type CagedScaleNote,
} from '@/lib/caged-scale'
import { scaleDisplayName, type ScaleTemplate } from '@/lib/scales'

type ColorMode = 'degree' | 'shape'
type LabelMode = 'note' | 'degree'

type FretboardProps = {
  root: number
  scale: ScaleTemplate
  shapes: ShapeId[]
  colorMode: ColorMode
  labelMode: LabelMode
  showOutlines: boolean
}

// Board geometry (SVG user units).
const BOARD_LEFT = 76
const FRET_W = 62
const STRING_GAP = 40
const TOP = 44
const NUM_STRINGS = 6
const OPEN_X = BOARD_LEFT - 34
const WIDTH = BOARD_LEFT + NUM_FRETS * FRET_W + 24
const HEIGHT = TOP + (NUM_STRINGS - 1) * STRING_GAP + 56

const stringY = (s: number) => TOP + (NUM_STRINGS - 1 - s) * STRING_GAP
const fretWireX = (f: number) => BOARD_LEFT + f * FRET_W
const noteX = (f: number) => (f === 0 ? OPEN_X : BOARD_LEFT + (f - 0.5) * FRET_W)

export function Fretboard({
  root,
  scale,
  shapes,
  colorMode,
  labelMode,
  showOutlines,
}: FretboardProps) {
  const boardRef = useBoardTransition(
    [root, scale.id, scale.tones.map(t => t.semitones), shapes, labelMode, colorMode, showOutlines].join('|'),
  )
  // Scale notes grouped per CAGED window (for outlines) and flattened (for dots).
  const perShape = shapes.map((id) => ({
    id,
    window: cagedShapeWindow(id, root),
    notes: notesForCagedShape(id, root, scale),
  }))

  // Collapse to one dot per (string, fret); remember which shapes share it.
  const dotMap = new Map<string, CagedScaleNote & { shapes: ShapeId[] }>()
  for (const { id, notes } of perShape) {
    for (const n of notes) {
      const key = `${n.string}:${n.fret}`
      const existing = dotMap.get(key)
      if (existing) {
        if (!existing.shapes.includes(id)) existing.shapes.push(id)
      } else {
        dotMap.set(key, { ...n, shapes: [id] })
      }
    }
  }
  const dots = [...dotMap.values()]

  const colorForDot = (dot: CagedScaleNote & { shapes: ShapeId[] }) =>
    colorMode === 'degree'
      ? SCALE_DEGREE_COLORS[dot.degree]
      : SHAPE_COLORS[dot.shapes[0]]

  return (
    <NeckViewport label={`Guitar fretboard showing ${noteName(root)} ${scaleDisplayName(scale)} ${shapeSummary(shapes, dots)}`}
    >
      <svg ref={boardRef}
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        width={WIDTH}
        height={HEIGHT}
        className="block h-auto w-full"
      >
        {/* Fretboard surface */}
        <rect
          x={BOARD_LEFT}
          y={TOP - 18}
          width={NUM_FRETS * FRET_W}
          height={(NUM_STRINGS - 1) * STRING_GAP + 36}
          rx={6}
          fill="oklch(0.235 0.012 260)"
          stroke="oklch(1 0 0 / 8%)"
        />

        {/* Inlay markers */}
        {FRET_MARKERS.filter((f) => f <= NUM_FRETS).map((f) => (
          <circle
            key={`m-${f}`}
            cx={noteX(f)}
            cy={TOP + ((NUM_STRINGS - 1) * STRING_GAP) / 2}
            r={7}
            fill="oklch(1 0 0 / 9%)"
          />
        ))}
        {DOUBLE_MARKERS.filter((f) => f <= NUM_FRETS).map((f) => (
          <g key={`dm-${f}`}>
            <circle cx={noteX(f)} cy={TOP + STRING_GAP * 1} r={7} fill="oklch(1 0 0 / 12%)" />
            <circle cx={noteX(f)} cy={TOP + STRING_GAP * 3} r={7} fill="oklch(1 0 0 / 12%)" />
          </g>
        ))}

        {/* Fret wires */}
        {Array.from({ length: NUM_FRETS + 1 }).map((_, f) => (
          <line
            key={`fw-${f}`}
            x1={fretWireX(f)}
            y1={TOP - 18}
            x2={fretWireX(f)}
            y2={TOP + (NUM_STRINGS - 1) * STRING_GAP + 18}
            stroke={f === 0 ? 'oklch(0.9 0.01 260)' : 'oklch(0.5 0.01 260)'}
            strokeWidth={f === 0 ? 6 : 2}
            strokeLinecap="round"
          />
        ))}

        {/* Strings */}
        {Array.from({ length: NUM_STRINGS }).map((_, s) => (
          <g key={`str-${s}`}>
            <line
              x1={BOARD_LEFT}
              y1={stringY(s)}
              x2={fretWireX(NUM_FRETS)}
              y2={stringY(s)}
              stroke="oklch(0.72 0.01 260)"
              strokeWidth={0.8 + s * 0.55}
            />
            <text
              x={14}
              y={stringY(s) + 4}
              textAnchor="middle"
              className="font-mono"
              fontSize={12}
              fill="oklch(0.6 0.01 260)"
            >
              {STRING_LABELS[s]}
            </text>
          </g>
        ))}

        {/* Fret numbers */}
        {Array.from({ length: NUM_FRETS }).map((_, i) => {
          const f = i + 1
          return (
            <text
              key={`fn-${f}`}
              x={noteX(f)}
              y={HEIGHT - 14}
              textAnchor="middle"
              className="font-mono"
              fontSize={12}
              fill="oklch(0.55 0.01 260)"
            >
              {f}
            </text>
          )
        })}

        {/* Shape outlines */}
        {showOutlines &&
          perShape.map(({ id, window }) => {
            if (!window) return null
            const x1 = noteX(window.minFret) - 20
            const x2 = noteX(window.maxFret) + 20
            const y1 = stringY(5) - 20
            const y2 = stringY(0) + 20
            return (
              <g key={`outline-${id}`}>
                <rect
                  data-shape={id}
                  data-min-fret={window.minFret}
                  data-max-fret={window.maxFret}
                  x={x1}
                  y={y1}
                  width={x2 - x1}
                  height={y2 - y1}
                  rx={16}
                  fill="transparent"
                  stroke={SHAPE_COLORS[id]}
                  strokeOpacity={0.5}
                  strokeWidth={1.5}
                  strokeDasharray="4 4"
                />
                {/* Names the box so shapes stay identifiable when colors look alike. */}
                <text
                  x={x1 + 14}
                  y={y1 - 6}
                  className="font-mono shape-label"
                  fontSize={11}
                  fontWeight={700}
                  fill={SHAPE_COLORS[id]}
                >
                  {id}
                </text>
              </g>
            )
          })}

        {/* Note dots */}
        {dots.map((dot) => {
          const cx = noteX(dot.fret)
          const cy = stringY(dot.string)
          const color = colorForDot(dot)
          const isRoot = dot.degree === 'R'
          const label = labelMode === 'note' ? degreeNoteName(noteName(root), dot.pitchClass, dot.degree) : dot.degree
          return (
            <g key={`dot-${dot.string}-${dot.fret}`} opacity={color === OTHER_SCALE_TONE ? 0.55 : 1}>
              <circle
                cx={cx}
                cy={cy}
                r={15}
                fill={color}
                stroke={isRoot ? 'oklch(0.98 0.01 90)' : 'oklch(0.16 0.008 260)'}
                strokeWidth={isRoot ? 2.5 : 1.5}
              />
              <text
                x={cx}
                y={cy + 4}
                textAnchor="middle"
                className="font-mono"
                fontSize={12}
                fontWeight={600}
                fill={color === OTHER_SCALE_TONE ? 'oklch(0.85 0.01 260)' : 'oklch(0.18 0.02 60)'}
              >
                {label}
              </text>
            </g>
          )
        })}
      </svg>
      </NeckViewport>
  )
}

// Helper exported for the open-note reference used elsewhere if needed.
// Screen-reader summary of what the board draws: which shapes, and the fret span their notes cover.
function shapeSummary(shapes: ShapeId[], dots: { fret: number }[]): string {
  if (!shapes.length || !dots.length) return 'in CAGED scale windows'
  const frets = dots.map((dot) => dot.fret)
  const span = `frets ${Math.min(...frets)}–${Math.max(...frets)}`
  if (shapes.length === 1) return `in the CAGED ${shapes[0]} shape, ${span}`
  return `in CAGED ${shapes.slice(0, -1).join(', ')} and ${shapes.at(-1)} shapes, ${span}`
}

export function openNoteName(stringIndex: number): string {
  return noteName(OPEN_STRINGS[stringIndex])
}
