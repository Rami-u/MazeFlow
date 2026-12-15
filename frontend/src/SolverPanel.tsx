import { useEffect, useRef, useState, type CSSProperties } from 'react'
import {
  ArrowDown,
  ChartNoAxesColumn,
  CircleDot,
  CornerDownLeft,
  Footprints,
  Layers3,
  ListOrdered,
  Pause,
  Play,
  Redo,
  RotateCcw,
  Route,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  Waypoints,
} from 'lucide-react'
import { coords, type Cell } from './maze'
import type { Solver } from './useSolver'

const speeds = [0.25, 0.5, 1, 2, 4, 8, 16]
const fill = (percent: number) => ({ '--fill': percent + '%' }) as CSSProperties

export function SolverControls({ solver: s }: { solver: Solver }) {
  const busy = s.loading || s.running
  const t = s.timeline
  const speedIndex = speeds.indexOf(s.speed)
  const label = s.loading
    ? 'Loading…'
    : s.running
      ? 'Pause'
      : t?.done
        ? 'Replay'
        : s.position
          ? 'Resume'
          : 'Solve maze'
  return (
    <section className="panel controls">
      <h2>
        <SlidersHorizontal />
        Solver controls
      </h2>
      <div className="field">
        <span className="input-label">Algorithm</span>
        <div className="algorithm">
          <Route size={16} />
          Depth-first search (DFS)
        </div>
      </div>
      <div className="field">
        <span className="input-label">Stack implementation</span>
        <div className="segmented" role="group" aria-label="Stack implementation">
          <button
            aria-pressed={s.storage === 'LINKED'}
            disabled={busy}
            onClick={() => s.chooseStorage('LINKED')}
          >
            <Waypoints />
            Linked list
          </button>
          <button
            aria-pressed={s.storage === 'ARRAY'}
            disabled={busy}
            onClick={() => s.chooseStorage('ARRAY')}
          >
            <ListOrdered />
            Array
          </button>
        </div>
      </div>
      <div className="field speed">
        <div className="flex items-center justify-between">
          <label htmlFor="speed">Playback speed</label>
          <output>{s.speed}×</output>
        </div>
        <input
          id="speed"
          type="range"
          min="0"
          max={speeds.length - 1}
          value={speedIndex}
          style={fill((100 * speedIndex) / (speeds.length - 1))}
          aria-valuetext={s.speed + ' times'}
          onChange={(e) => s.setSpeed(speeds[+e.target.value])}
        />
      </div>
      <div className="run-actions">
        <button className="btn primary" disabled={s.loading} onClick={() => s.start(true)}>
          {s.running ? <Pause fill="currentColor" /> : t?.done ? <Redo /> : <Play fill="currentColor" />}
          {label}
        </button>
        <button
          className="btn"
          title="Advance one operation"
          disabled={busy || t?.done}
          onClick={() => s.start(false)}
        >
          <SkipForward />
          Step
        </button>
        <button
          className="btn icon"
          aria-label="Reset solution"
          title="Reset solution"
          disabled={!t && !s.loading}
          onClick={s.reset}
        >
          <RotateCcw />
        </button>
      </div>
    </section>
  )
}

export function Scrubber({ solver: s }: { solver: Solver }) {
  const t = s.timeline
  if (!t) return null
  return (
    <div className="scrub">
      <button
        aria-label="Previous step"
        title="Previous step"
        className="ghost icon"
        disabled={!s.position}
        onClick={() => s.seek(s.position - 1)}
      >
        <SkipBack />
      </button>
      <input
        type="range"
        min="0"
        max={t.length}
        aria-label="Replay position"
        value={s.position}
        onChange={(e) => s.seek(+e.target.value)}
        style={fill((100 * s.position) / t.length)}
      />
      <button
        aria-label="Next step"
        title="Next step"
        className="ghost icon"
        disabled={t.done}
        onClick={() => s.seek(s.position + 1)}
      >
        <SkipForward />
      </button>
      <span>
        {s.position} / {t.length}
      </span>
    </div>
  )
}

export function Stats({ solver: s }: { solver: Solver }) {
  const t = s.timeline
  const values = [
    { label: 'Steps', value: s.position, icon: Footprints, color: 'green' },
    { label: 'Visited cells', value: t?.seen.size ?? 0, icon: CircleDot, color: 'purple' },
    {
      label: 'Backtracks',
      value: t?.removed.size ?? 0,
      icon: CornerDownLeft,
      color: 'orange',
    },
    { label: 'Path length', value: t?.path.length ?? 0, icon: Route, color: 'blue' },
  ]
  return (
    <section className="stats" aria-label="Run statistics">
      {values.map(({ label, value, icon: Icon, color }) => (
        <div className="stat" key={label}>
          <div className={'stat-icon ' + color}>
            <Icon size={19} />
          </div>
          <div>
            <div className="stat-label">{label}</div>
            <strong>{value}</strong>
          </div>
        </div>
      ))}
    </section>
  )
}

function EmptyStack() {
  return (
    <svg className="empty-stack" width="108" height="78" viewBox="0 0 108 78" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
        <path d="M54 33 87 48Q90 50 87 52L54 68 21 52Q18 50 21 48Z" fill="var(--layer-1)" />
        <path d="M54 21 87 36Q90 38 87 40L54 56 21 40Q18 38 21 36Z" fill="var(--layer-2)" />
        <path d="M54 8 87 23Q90 25 87 27L54 43 21 27Q18 25 21 23Z" fill="var(--layer-3)" />
        <path d="M36 25 54 17 72 25 54 34Z" fill="none" strokeDasharray="3 3" />
        <path d="M12 18h6m-3-3v6m76 34h7m-3.5-3.5v7M88 10h4m-2-2v4" strokeLinecap="round" />
      </g>
    </svg>
  )
}

// Render only the visible slice even when a 50 × 50 maze fills the stack.
function Nodes({ cells, array, step }: { cells: Cell[]; array: boolean; step: number }) {
  const viewport = useRef<HTMLDivElement>(null)
  const [offset, setOffset] = useState(0)
  const rowHeight = 42
  useEffect(() => {
    if (viewport.current) viewport.current.scrollTop = 0
    setOffset(0)
  }, [step])
  const start = Math.max(0, Math.floor(offset / rowHeight) - 1)
  const rows = []
  for (let i = start; i < Math.min(start + 20, cells.length); i++) {
    const index = cells.length - 1 - i
    const cell = cells[index]
    rows.push(
      <div
        key={i}
        className={'node-row ' + (i === 0 ? 'head' : '')}
        style={{ height: rowHeight, top: i * rowHeight }}
      >
        <span>{i === 0 ? 'Top' : ''}</span>
        <code>{coords(cell)}</code>
        <span className="pointer">
          {array ? (
            '[' + index + ']'
          ) : i === cells.length - 1 ? (
            'null'
          ) : (
            <>
              next <ArrowDown size={12} />
            </>
          )}
        </span>
      </div>,
    )
  }
  return (
    <div className="nodes" ref={viewport} onScroll={(e) => setOffset(e.currentTarget.scrollTop)}>
      <div style={{ height: cells.length * rowHeight, position: 'relative' }}>{rows}</div>
    </div>
  )
}

export function LivePanel({ solver: s }: { solver: Solver }) {
  const t = s.timeline
  const cells = t?.stack ?? []
  const event = t?.event
  return (
    <section className="panel live">
      <div className="live-head">
        <h2>
          <Layers3 />
          Live stack
        </h2>
        <span className="count">
          {cells.length} {cells.length === 1 ? 'cell' : 'cells'}
        </span>
      </div>
      {event && (
        <div className="operation">
          <span>Last operation</span>
          <code>
            {event.action.toLowerCase()}
            {coords(event.cell)}
          </code>
        </div>
      )}
      {cells.length ? (
        <Nodes cells={cells} array={s.storage === 'ARRAY'} step={s.position} />
      ) : (
        <div className="empty-state">
          <EmptyStack />
          <strong>Stack is empty</strong>
          <span>
            {t?.done
              ? t.result.solved
                ? 'Search complete.'
                : 'No reachable exit.'
              : 'Run the solver to see live updates.'}
          </span>
        </div>
      )}
      {t && (
        <div className="peak">
          <ChartNoAxesColumn size={14} />
          Peak size <b>{t.result.peakSize}</b>
          <span>Full run</span>
        </div>
      )}
    </section>
  )
}
