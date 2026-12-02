import { useBoardTransition } from './use-board-transition'
import { NeckViewport } from './neck-viewport'
import {
  DOUBLE_MARKERS,
  FRET_MARKERS,
  POSITION_COLORS,
  SCALE_DEGREE_COLORS,
  STRING_LABELS,
  noteName,
  degreeNoteName,
} from '@/lib/music'
import {
  FINGER_COLORS,
  FINGERING_FRETS,
  computeOctaveGroups,
  computeOctavePairs,
  type FingeringResult,
  type FingerNote,
  type TraditionalPosition,
} from '@/lib/fingering'

type LabelMode = 'finger' | 'note' | 'degree'

type Props = {
  results: FingeringResult[]
  labelMode: LabelMode
  showAll: boolean
  octavesOnly?: boolean
  scaleLabel?: string
  traditionalPositions?: TraditionalPosition[]
  showAllTraditional?: boolean
}

// Shared board geometry (matches the CAGED board).
const BOARD_LEFT = 76
const FRET_W = 62
const STRING_GAP = 40
const TOP = 44
const NUM_STRINGS = 6
const WIDTH = BOARD_LEFT + FINGERING_FRETS * FRET_W + 24
const HEIGHT = TOP + (NUM_STRINGS - 1) * STRING_GAP + 56

const stringY = (s: number) => TOP + (NUM_STRINGS - 1 - s) * STRING_GAP
const fretWireX = (f: number) => BOARD_LEFT + f * FRET_W
const noteX = (f: number) => BOARD_LEFT + (f - 0.5) * FRET_W
const traditionalColor = (position: number) =>
  POSITION_COLORS[(position - 1) % POSITION_COLORS.length]

type Pt = { x: number; y: number }

// Andrew's monotone-chain convex hull — the outer polygon of a scale position.
function convexHull(points: Pt[]): Pt[] {
  const pts = [...points].sort((a, b) => a.x - b.x || a.y - b.y)
  if (pts.length <= 2) return pts
  const cross = (o: Pt, a: Pt, b: Pt) =>
    (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x)
  const lower: Pt[] = []
  for (const p of pts) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0)
      lower.pop()
    lower.push(p)
  }
  const upper: Pt[] = []
  for (let i = pts.length - 1; i >= 0; i--) {
    const p = pts[i]
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0)
      upper.pop()
    upper.push(p)
  }
  lower.pop()
  upper.pop()
  return lower.concat(upper)
}

// A note in the deduped union across the drawn positions.
type UnionNote = FingerNote

export function FingeringFretboard({
  results,
  labelMode,
  showAll,
  octavesOnly = false,
  scaleLabel = 'Major',
  traditionalPositions = [],
  showAllTraditional = false,
}: Props) {
  // Union of the notes across every drawn position, deduped by string+fret.
  const unionMap = new Map<string, UnionNote>()
  for (const r of results) {
    for (const n of r.notes) {
      const key = `${n.string}-${n.fret}`
      const existing = unionMap.get(key)
      // Keep the anchor flag if any position marks it as the anchor.
      if (!existing) unionMap.set(key, n)
      else if (n.isAnchor) unionMap.set(key, n)
    }
  }
  const unionNotes = [...unionMap.values()]
  const boardRef = useBoardTransition(
    [results[0].root, results[0].anchorString, results.map(r => r.startFinger), scaleLabel, unionNotes.map(n => n.degree), labelMode, showAll, octavesOnly, traditionalPositions.length, showAllTraditional].join('|'),
  )
  const octavePairs = computeOctavePairs(
    results[0].anchorString,
    results[0].rootFret,
  )
  const octaveGroups = computeOctaveGroups(results[0])
  const visibleRoots = new Set(
    unionNotes
      .filter((note) => note.degree === 'R')
      .map((note) => `${note.string}-${note.fret}`),
  )
  const octaveGuideNodes = [
    ...new Map(
      octavePairs
        .flatMap((pair) => [pair.from, pair.to])
        .map((note) => [`${note.string}-${note.fret}`, note]),
    ).values(),
  ].filter((note) => !visibleRoots.has(`${note.string}-${note.fret}`))
  const displayedNotes = octavesOnly
    ? octaveGroups.flatMap((group) => group.notes)
    : unionNotes
  const displayedKeys = new Set(
    displayedNotes.map((note) => `${note.string}-${note.fret}`),
  )
  const renderedNotes = showAllTraditional
    ? [
        ...new Map(
          [
            ...traditionalPositions.flatMap((position) => position.notes),
            ...displayedNotes,
          ].map((note) => [`${note.string}-${note.fret}`, note]),
        ).values(),
      ]
    : displayedNotes
  const traditionalPositionByDegree = new Map(
    traditionalPositions.map((position) => [
      position.anchorDegree,
      position.index,
    ]),
  )
  const activeTraditional = traditionalPositions.reduce<TraditionalPosition | null>(
    (best, position) => {
      if (!best) return position
      const overlap = position.notes.filter((note) =>
        displayedKeys.has(`${note.string}-${note.fret}`),
      ).length
      const bestOverlap = best.notes.filter((note) =>
        displayedKeys.has(`${note.string}-${note.fret}`),
      ).length
      return overlap > bestOverlap ? position : best
    },
    null,
  )
  const neighboringTraditional = activeTraditional
    ? traditionalPositions.filter((position) => {
        const previous =
          ((activeTraditional.index - 2 + traditionalPositions.length) %
            traditionalPositions.length) +
          1
        const next = (activeTraditional.index % traditionalPositions.length) + 1
        return position.index === previous || position.index === next
      })
    : []
  const visibleTraditional = showAllTraditional
    ? traditionalPositions
    : activeTraditional
      ? [activeTraditional, ...neighboringTraditional]
      : []
  const activeTraditionalKeys = new Set(
    activeTraditional?.notes.map((note) => `${note.string}-${note.fret}`) ?? [],
  )
  const neighboringTraditionalKeys = new Set(
    neighboringTraditional.flatMap((position) =>
      position.notes.map((note) => `${note.string}-${note.fret}`),
    ),
  )
  const positionExitNotes = [
    ...new Map(
      (showAllTraditional ? [] : neighboringTraditional)
        .map((position) =>
          position.notes
            .filter((note) => {
              const key = `${note.string}-${note.fret}`
              return !activeTraditionalKeys.has(key) && !displayedKeys.has(key)
            })
            .sort((a, b) => {
              const distanceToActive = (note: FingerNote) =>
                Math.min(
                  ...(activeTraditional?.notes ?? []).map(
                    (activeNote) =>
                      Math.abs(note.fret - activeNote.fret) +
                      Math.abs(note.string - activeNote.string) * 2,
                  ),
                )
              return distanceToActive(a) - distanceToActive(b)
            })[0],
        )
        .filter((note): note is FingerNote => Boolean(note))
        .map((note) => [`${note.string}-${note.fret}`, note]),
    ).values(),
  ]

  // Per-position hulls (the "geometry figure" for each starting finger).
  const hulls = results.map((r) => {
    const pts: Pt[] = r.notes.map((n) => ({ x: noteX(n.fret), y: stringY(n.string) }))
    const xs = pts.map((point) => point.x)
    const ys = pts.map((point) => point.y)
    return {
      finger: r.startFinger,
      hull: convexHull(pts),
      region: {
        x: Math.min(...xs) - 20,
        y: Math.min(...ys) - 20,
        width: Math.max(...xs) - Math.min(...xs) + 40,
        height: Math.max(...ys) - Math.min(...ys) + 40,
      },
    }
  })

  // Single-position extras: direction arrow from the anchored root.
  const single = !showAll && !octavesOnly ? results[0] : null
  const arrow = (() => {
    if (!single) return null
    const anchorX = noteX(single.rootFret)
    const anchorYPix = stringY(single.anchorString)
    const dir = single.centroidFret >= single.rootFret ? 1 : -1
    return {
      fromX: anchorX + dir * 22,
      toX: anchorX + dir * 66,
      y: anchorYPix,
      show: Math.abs(single.centroidFret - single.rootFret) > 0.15,
    }
  })()

  return (
    <NeckViewport label={`Guitar fretboard showing ${noteName(results[0].root)} ${scaleLabel} ${octavesOnly ? 'repeated two-string octave groups' : `scale fingering geometry with octave pair guides${activeTraditional ? ` and ${showAllTraditional ? 'all traditional position references' : 'traditional position reference'}` : ''}`}`}
    >
      <svg ref={boardRef}
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        width={WIDTH}
        height={HEIGHT}
        className="block h-auto w-full"
      >
        <defs>
          <marker
            id="fingerArrow"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill="oklch(0.98 0.01 90)" />
          </marker>
        </defs>

        {/* Fretboard surface */}
        <rect
          x={BOARD_LEFT}
          y={TOP - 18}
          width={FINGERING_FRETS * FRET_W}
          height={(NUM_STRINGS - 1) * STRING_GAP + 36}
          rx={6}
          fill="oklch(0.235 0.012 260)"
          stroke="oklch(1 0 0 / 8%)"
        />

        {/* Active hand-position window (single view only) */}
        {single && (
          <rect
            x={fretWireX(single.windowStart - 1)}
            y={TOP - 18}
            width={fretWireX(single.windowEnd) - fretWireX(single.windowStart - 1)}
            height={(NUM_STRINGS - 1) * STRING_GAP + 36}
            fill="oklch(0.8 0.15 68 / 6%)"
            stroke="oklch(0.8 0.15 68 / 25%)"
            strokeWidth={1}
          />
        )}

        {/* Inlay markers */}
        {FRET_MARKERS.filter((f) => f <= FINGERING_FRETS).map((f) => (
          <circle
            key={`m-${f}`}
            cx={noteX(f)}
            cy={TOP + ((NUM_STRINGS - 1) * STRING_GAP) / 2}
            r={7}
            fill="oklch(1 0 0 / 9%)"
          />
        ))}
        {DOUBLE_MARKERS.filter((f) => f <= FINGERING_FRETS).map((f) => (
          <g key={`dm-${f}`}>
            <circle cx={noteX(f)} cy={TOP + STRING_GAP} r={7} fill="oklch(1 0 0 / 12%)" />
            <circle cx={noteX(f)} cy={TOP + STRING_GAP * 3} r={7} fill="oklch(1 0 0 / 12%)" />
          </g>
        ))}

        {/* Fret wires */}
        {Array.from({ length: FINGERING_FRETS + 1 }).map((_, f) => (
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
              x2={fretWireX(FINGERING_FRETS)}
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
        {Array.from({ length: FINGERING_FRETS }).map((_, i) => {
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

        {/* Traditional boxes stay subordinate to the connected root geometry. */}
        {!octavesOnly && visibleTraditional.map((position) => {
          const points = convexHull(
            position.notes.map((note) => ({
              x: noteX(note.fret),
              y: stringY(note.string),
            })),
          )
          const xs = position.notes.map((note) => noteX(note.fret))
          const ys = position.notes.map((note) => stringY(note.string))
          const region = {
            x: Math.min(...xs) - 20,
            y: Math.min(...ys) - 20,
            width: Math.max(...xs) - Math.min(...xs) + 40,
            height: Math.max(...ys) - Math.min(...ys) + 40,
          }
          const active = position.index === activeTraditional?.index
          const positionColor = traditionalColor(position.index)
          const topLeft = points.reduce(
            (best, point) =>
              point.y < best.y || (point.y === best.y && point.x < best.x)
                ? point
                : best,
            points[0],
          )
          return (
            <g
              key={`traditional-${position.index}`}
              data-traditional-position={position.index}
              data-position-color={showAllTraditional ? positionColor : undefined}
              opacity={active ? 0.72 : showAllTraditional ? 0.5 : 0.2}
            >
              {showAllTraditional ? (
                <rect
                  data-traditional-window={position.index}
                  x={region.x}
                  y={region.y}
                  width={region.width}
                  height={region.height}
                  rx={16}
                  fill="transparent"
                  stroke={positionColor}
                  strokeWidth={active ? 2 : 1.5}
                  strokeDasharray="4 4"
                />
              ) : (
                <polygon
                  points={points.map((point) => `${point.x},${point.y}`).join(' ')}
                  fill="none"
                  stroke="oklch(0.9 0.01 260)"
                  strokeWidth={active ? 2 : 1.5}
                  strokeDasharray={active ? '8 5' : '4 6'}
                  strokeLinejoin="round"
                />
              )}
              <text
                x={showAllTraditional ? region.x + 8 : topLeft.x}
                y={showAllTraditional ? region.y - 7 : topLeft.y - 10}
                textAnchor={showAllTraditional ? 'start' : 'middle'}
                className="font-mono"
                fontSize={10}
                fontWeight={600}
                fill={showAllTraditional ? positionColor : 'oklch(0.9 0.01 260)'}
              >
                P{position.index} · {position.anchorDegree} ·{' '}
                {position.notesPerString}NPS
              </text>
            </g>
          )
        })}

        {/* Geometry figures: one convex hull per drawn position */}
        {!octavesOnly && hulls.map(({ finger, hull, region }) => {
          const color = showAll ? FINGER_COLORS[finger] : 'oklch(0.8 0.15 68)'
          const path = hull.map((p) => `${p.x},${p.y}`).join(' ')
          const topLeft = hull.reduce(
            (acc, p) => (p.y < acc.y || (p.y === acc.y && p.x < acc.x) ? p : acc),
            hull[0],
          )
          return (
            <g key={`hull-${finger}`}>
              {showAll ? (
                <rect
                  x={region.x}
                  y={region.y}
                  width={region.width}
                  height={region.height}
                  rx={16}
                  fill="transparent"
                  stroke={color}
                  strokeOpacity={0.5}
                  strokeWidth={1.5}
                  strokeDasharray="4 4"
                />
              ) : hull.length >= 3 ? (
                <polygon
                  points={path}
                  fill="oklch(0.8 0.15 68 / 10%)"
                  stroke={color}
                  strokeWidth={2}
                  strokeLinejoin="round"
                />
              ) : (
                <polyline points={path} fill="none" stroke={color} strokeWidth={2} />
              )}
              {showAll && topLeft && (
                <g>
                  <circle cx={topLeft.x} cy={topLeft.y - 22} r={11} fill={color} />
                  <text
                    x={topLeft.x}
                    y={topLeft.y - 18}
                    textAnchor="middle"
                    className="font-mono"
                    fontSize={12}
                    fontWeight={700}
                    fill="oklch(0.16 0.02 60)"
                  >
                    {finger}
                  </text>
                </g>
              )}
            </g>
          )
        })}

        {/* The same two-string scale figure transposed through each octave. */}
        {octavesOnly && octaveGroups.map((group, index) => {
          const xs = group.notes.map((note) => noteX(note.fret))
          const ys = group.notes.map((note) => stringY(note.string))
          const x = Math.min(...xs) - 22
          const y = Math.min(...ys) - 22
          const width = Math.max(...xs) - Math.min(...xs) + 44
          const height = Math.max(...ys) - Math.min(...ys) + 44
          return (
            <g key={`octave-group-${group.strings[0]}`}>
              <rect
                data-octave-group={`${group.strings[0]}-${group.strings[1]}`}
                x={x}
                y={y}
                width={width}
                height={height}
                rx={18}
                fill="oklch(0.8 0.15 68 / 5%)"
                stroke={SCALE_DEGREE_COLORS.R}
                strokeOpacity={0.75}
                strokeWidth={2}
                strokeDasharray="7 5"
              />
              <text
                x={x + 8}
                y={y - 7}
                className="font-mono"
                fontSize={11}
                fontWeight={600}
                fill={SCALE_DEGREE_COLORS.R}
              >
                Octave {index + 1}
              </text>
            </g>
          )
        })}

        {/* Root-to-root octave figures, grouped across two strings. */}
        {!octavesOnly && octavePairs.map((pair) => {
          const fromX = noteX(pair.from.fret)
          const fromY = stringY(pair.from.string)
          const toX = noteX(pair.to.fret)
          const toY = stringY(pair.to.string)
          const centerX = (fromX + toX) / 2
          const centerY = (fromY + toY) / 2
          const length = Math.hypot(toX - fromX, toY - fromY) + 44
          const angle = Math.atan2(toY - fromY, toX - fromX) * (180 / Math.PI)
          return (
            <rect
              key={`octave-${pair.from.string}-${pair.from.fret}`}
              data-octave-pair={`${pair.from.string}:${pair.from.fret}-${pair.to.string}:${pair.to.fret}`}
              x={-length / 2}
              y={-21}
              width={length}
              height={42}
              rx={21}
              transform={`translate(${centerX} ${centerY}) rotate(${angle})`}
              fill="none"
              stroke={SCALE_DEGREE_COLORS.R}
              strokeOpacity={0.7}
              strokeWidth={2}
              strokeDasharray="7 5"
            />
          )
        })}

        {!octavesOnly && octaveGuideNodes.map((node) => (
          <g
            key={`octave-guide-${node.string}-${node.fret}`}
            data-octave-guide={`${node.string}:${node.fret}`}
          >
            <circle
              cx={noteX(node.fret)}
              cy={stringY(node.string)}
              r={15}
              fill="oklch(0.235 0.012 260)"
              stroke={SCALE_DEGREE_COLORS.R}
              strokeWidth={2}
              strokeDasharray="4 3"
            />
            <text
              x={noteX(node.fret)}
              y={stringY(node.string) + 4}
              textAnchor="middle"
              className="font-mono"
              fontSize={12}
              fontWeight={600}
              fill={SCALE_DEGREE_COLORS.R}
            >
              R
            </text>
          </g>
        ))}

        {/* Direction arrow from the anchored root (single view only) */}
        {arrow?.show && (
          <line
            x1={arrow.fromX}
            y1={arrow.y}
            x2={arrow.toX}
            y2={arrow.y}
            stroke="oklch(0.98 0.01 90)"
            strokeWidth={2.5}
            strokeLinecap="round"
            markerEnd="url(#fingerArrow)"
          />
        )}

        {/* One nearby note from each neighboring box makes the exits concrete. */}
        {positionExitNotes.map((note) => {
          const label =
            labelMode === 'note'
              ? degreeNoteName(noteName(results[0].root), note.pitchClass, note.degree)
              : labelMode === 'degree'
                ? note.degree
                : String(note.finger)
          return (
            <g
              key={`position-exit-${note.string}-${note.fret}`}
              data-position-exit="true"
            >
              <circle
                cx={noteX(note.fret)}
                cy={stringY(note.string)}
                r={13}
                fill="oklch(0.235 0.012 260)"
                stroke="oklch(0.8 0.15 68)"
                strokeOpacity={0.85}
                strokeWidth={2}
                strokeDasharray="3 3"
              />
              <text
                x={noteX(note.fret)}
                y={stringY(note.string) + 4}
                textAnchor="middle"
                className="font-mono"
                fontSize={10}
                fontWeight={600}
                fill="oklch(0.9 0.01 260)"
              >
                {label}
              </text>
            </g>
          )
        })}

        {/* Scale notes, with root, third, and fifth functions emphasized. */}
        {renderedNotes.map((n) => {
          const cx = noteX(n.fret)
          const cy = stringY(n.string)
          const key = `${n.string}-${n.fret}`
          const traditionalOverlap = activeTraditionalKeys.has(key)
          const positionExit =
            !showAllTraditional &&
            !traditionalOverlap &&
            neighboringTraditionalKeys.has(key)
          const traditionalPosition = traditionalPositionByDegree.get(n.degree)
          const color =
            showAllTraditional && traditionalPosition
              ? traditionalColor(traditionalPosition)
              : SCALE_DEGREE_COLORS[n.degree]
          const label =
            labelMode === 'note'
              ? degreeNoteName(noteName(results[0].root), n.pitchClass, n.degree)
              : labelMode === 'degree'
                ? n.degree
                : String(n.finger)
          return (
            <g
              key={`n-${n.string}-${n.fret}`}
              data-fingering-note={n.degree}
              data-fingering-finger={n.finger}
              data-position-group={
                showAllTraditional ? traditionalPosition : undefined
              }
              data-position-color={
                showAllTraditional && traditionalPosition ? color : undefined
              }
              data-traditional-overlap={traditionalOverlap || undefined}
              data-position-exit={positionExit || undefined}
            >
              {positionExit && (
                <circle
                  cx={cx}
                  cy={cy}
                  r={20}
                  fill="none"
                  stroke="oklch(0.8 0.15 68)"
                  strokeOpacity={0.75}
                  strokeWidth={2}
                  strokeDasharray="3 3"
                />
              )}
              <circle
                cx={cx}
                cy={cy}
                r={15}
                fill={color}
                stroke={
                  n.isAnchor
                    ? 'oklch(0.98 0.01 90)'
                    : traditionalOverlap
                      ? 'oklch(0.9 0.01 260 / 70%)'
                      : 'oklch(0.16 0.008 260)'
                }
                strokeWidth={n.isAnchor ? 3 : traditionalOverlap ? 2 : 1.5}
              />
              <text
                x={cx}
                y={cy + 4}
                textAnchor="middle"
                className="font-mono"
                fontSize={12}
                fontWeight={600}
                fill="oklch(0.18 0.02 60)"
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
