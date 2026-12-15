import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { coords, key, paint, stroke, type Cell, type Grid, type Tool } from './maze'
import type { Timeline } from './timeline'

export const colors = {
  wall: '#263645',
  open: '#ffffff',
  start: '#0aaa77',
  end: '#f05460',
  current: '#ff942e',
  stack: '#ffdf79',
  removed: '#d3dbe3',
  solution: '#4394ee',
}
const darkColors = { ...colors, wall: '#101c27', open: '#c3d1db', removed: '#7f93a5' }

type Props = {
  grid: Grid
  timeline: Timeline | null
  tool: Tool
  dark: boolean
  locked: boolean
  onEdit: (grid: Grid) => void
}

type Drag = { grid: Grid; point: Cell; tool: Tool; id: number }

export default function Board({ grid, timeline, tool, dark, locked, onEdit }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const drag = useRef<Drag | null>(null)
  const [draft, setDraft] = useState<Grid>()
  const [cursor, setCursor] = useState<Cell>()
  const [focused, setFocused] = useState(false)
  const display = draft ?? grid
  const rows = grid.length,
    cols = grid[0].length
  const frame = draft ? null : timeline
  const position = frame?.position

  useEffect(() => {
    const el = canvas.current!
    function draw() {
      const dpr = Math.max(1, window.devicePixelRatio)
      const w = Math.round(el.getBoundingClientRect().width * dpr)
      const h = Math.round(el.getBoundingClientRect().height * dpr)
      if (!w || !h) return
      if (el.width !== w) el.width = w
      if (el.height !== h) el.height = h
      const ctx = el.getContext('2d')!
      const path = new Set(frame?.path.map(key))
      const current = frame?.stack.at(-1)
      const strokeColor = dark ? '#536577' : '#e2e7ec'
      ctx.fillStyle = strokeColor
      ctx.fillRect(0, 0, w, h)

      for (let r = 0; r < rows; r++)
        for (let c = 0; c < cols; c++) {
          const cell = display[r][c]
          const id = key({ row: r, col: c })
          const x = Math.round((c * w) / cols),
            y = Math.round((r * h) / rows)
          const cw = Math.round(((c + 1) * w) / cols) - x,
            ch = Math.round(((r + 1) * h) / rows) - y
          const centerX = x + cw / 2,
            centerY = y + ch / 2,
            size = Math.min(cw, ch)
          const hovered = !locked && cursor?.row === r && cursor.col === c
          const isCurrent = !frame?.done && current && key(current) === id
          const wall = cell === '#'
          const marker = cell === 'S' || cell === 'E' || cell === 'X'
          const palette = dark ? darkColors : colors
          const color = wall
            ? palette.wall
            : cell === 'E'
              ? palette.end
              : marker
                ? palette.start
                : isCurrent
                  ? palette.current
                  : path.has(id)
                    ? palette.solution
                    : frame?.removed.has(id)
                      ? palette.removed
                      : frame?.seen.has(id)
                        ? palette.stack
                        : palette.open
          ctx.fillStyle = color
          const gap = !wall && !marker && size >= 9 ? 1 : 0
          ctx.fillRect(x, y, cw - gap, ch - gap)
          if (wall && size >= 16) {
            ctx.fillStyle = 'rgba(255,255,255,0.028)'
            ctx.fillRect(x, y, cw, 1)
            ctx.fillRect(x, y, 1, ch)
          }
          if (marker && size >= 8) {
            ctx.fillStyle = '#fff'
            ctx.beginPath()
            if (cell === 'S') {
              ctx.moveTo(x + cw * 0.35, y + ch * 0.23)
              ctx.lineTo(x + cw * 0.77, centerY)
              ctx.lineTo(x + cw * 0.35, y + ch * 0.77)
              ctx.closePath()
              ctx.fill()
            } else {
              ctx.fillRect(x + cw * 0.29, y + ch * 0.22, cw * 0.07, ch * 0.6)
              ctx.moveTo(x + cw * 0.33, y + ch * 0.22)
              ctx.lineTo(x + cw * 0.78, y + ch * 0.22)
              ctx.lineTo(x + cw * 0.7, y + ch * 0.38)
              ctx.lineTo(x + cw * 0.78, y + ch * 0.54)
              ctx.lineTo(x + cw * 0.33, y + ch * 0.54)
              ctx.fill()
              if (cell === 'X') {
                ctx.fillStyle = colors.end
                ctx.fillRect(x + cw * 0.4, y + ch * 0.27, cw * 0.23, ch * 0.22)
              }
            }
          }
          if (isCurrent || hovered) {
            ctx.strokeStyle = hovered ? (focused ? '#6553e0' : '#19c89e') : colors.current
            const border = Math.min(size / 4, 2 * dpr)
            ctx.lineWidth = border
            ctx.strokeRect(x + border / 2, y + border / 2, cw - border, ch - border)
            if (isCurrent && !marker) {
              ctx.beginPath()
              ctx.arc(centerX, centerY, size * 0.16, 0, Math.PI * 2)
              ctx.fillStyle = '#fff'
              ctx.fill()
            }
          }
        }
    }
    draw()
    const observer = new ResizeObserver(draw)
    observer.observe(el)
    return () => observer.disconnect()
  }, [display, rows, cols, dark, frame, position, cursor, locked, focused])

  function point(e: PointerEvent<HTMLCanvasElement>): Cell {
    const box = e.currentTarget.getBoundingClientRect()
    return {
      col: Math.max(0, Math.min(cols - 1, Math.floor(((e.clientX - box.left) * cols) / box.width))),
      row: Math.max(0, Math.min(rows - 1, Math.floor(((e.clientY - box.top) * rows) / box.height))),
    }
  }
  function begin(e: PointerEvent<HTMLCanvasElement>) {
    if (locked || drag.current || (e.button !== 0 && e.button !== 2)) return
    e.currentTarget.setPointerCapture(e.pointerId)
    const p = point(e)
    const cell = grid[p.row][p.col]
    const active =
      e.button === 2
        ? 'Erase'
        : tool !== 'Wall'
          ? tool
          : cell === '#'
            ? 'Erase'
            : cell === 'S'
              ? 'Start'
              : cell === 'E'
                ? 'End'
                : 'Wall'
    const next = paint(grid, p, active)
    drag.current = { point: p, tool: active, grid: next, id: e.pointerId }
    setDraft(next)
    setCursor(p)
  }
  function move(e: PointerEvent<HTMLCanvasElement>) {
    const p = point(e)
    const state = drag.current
    if (state?.id === e.pointerId) {
      state.grid = stroke(state.grid, state.point, p, state.tool)
      state.point = p
      setDraft(state.grid)
    }
    setCursor(p)
  }
  function finish(e: PointerEvent<HTMLCanvasElement>) {
    const state = drag.current
    if (state?.id !== e.pointerId) return
    drag.current = null
    setDraft(undefined)
    setCursor(undefined)
    if (!locked && e.type === 'pointerup') onEdit(stroke(state.grid, state.point, point(e), state.tool))
  }
  return (
    <div className="board-wrap">
      <canvas
        ref={canvas}
        className="board"
        tabIndex={0}
        role="application"
        aria-label={
          'Editable maze, ' +
          rows +
          ' rows, ' +
          cols +
          ' columns. Arrow keys to move, Enter to use ' +
          tool +
          '.'
        }
        style={{
          width: 'min(100%, calc(var(--board-h) * ' + cols / rows + '))',
          aspectRatio: cols + '/' + rows,
          cursor: locked ? 'default' : 'crosshair',
        }}
        onPointerDown={begin}
        onPointerMove={move}
        onPointerUp={finish}
        onPointerCancel={finish}
        onLostPointerCapture={finish}
        onPointerLeave={() => {
          if (!drag.current) setCursor(undefined)
        }}
        onContextMenu={(e) => e.preventDefault()}
        onFocus={() => {
          setFocused(true)
          setCursor((p) => p ?? { row: 0, col: 0 })
        }}
        onBlur={() => {
          setFocused(false)
          setCursor(undefined)
        }}
        onKeyDown={(e) => {
          if (locked) return
          const p = cursor ?? { row: 0, col: 0 }
          const directions: Record<string, number[]> = {
            ArrowLeft: [0, -1],
            ArrowRight: [0, 1],
            ArrowDown: [1, 0],
            ArrowUp: [-1, 0],
          }
          const d = directions[e.key]
          if (d) {
            e.preventDefault()
            setCursor({
              row: Math.min(rows - 1, Math.max(0, p.row + d[0])),
              col: Math.min(cols - 1, Math.max(0, p.col + d[1])),
            })
          } else if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onEdit(paint(grid, p, tool === 'Wall' && grid[p.row][p.col] === '#' ? 'Erase' : tool))
          }
        }}
      />
      <span className="sr-only" aria-live="polite">
        {focused && cursor && coords(cursor) + ' ' + display[cursor.row]?.[cursor.col]}
      </span>
    </div>
  )
}

export function Legend({ dark }: { dark: boolean }) {
  const palette = dark ? darkColors : colors
  const labels: Record<keyof typeof colors, string> = {
    start: 'Start',
    end: 'End',
    wall: 'Wall',
    open: 'Open',
    current: 'Current',
    stack: 'In stack',
    removed: 'Backtracked',
    solution: 'Solution',
  }
  return (
    <div className="legend">
      {Object.entries(labels).map(([name, label]) => (
        <span key={name}>
          <i style={{ background: palette[name as keyof typeof colors] }} />
          {label}
        </span>
      ))}
    </div>
  )
}
