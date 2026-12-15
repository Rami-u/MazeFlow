import { useEffect, useRef, useState } from 'react'
import { Grid3X3, Shuffle, X } from 'lucide-react'
import type { Grid } from './maze'

export default function Dimensions({
  grid,
  close,
  generate,
}: {
  grid: Grid
  close: () => void
  generate: (rows: number, cols: number) => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const [rows, setRows] = useState(grid.length)
  const [cols, setCols] = useState(grid[0].length)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog
      ref={ref}
      onCancel={close}
      aria-labelledby="size-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault()
          close()
          generate(rows, cols)
        }}
      >
        <div className="flex items-center justify-between gap-4">
          <h2 id="size-title">
            <Grid3X3 />
            Maze size
          </h2>
          <button type="button" className="icon ghost" aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            [21, 11],
            [33, 17],
            [41, 21],
            [50, 50],
          ].map(([w, h]) => (
            <button
              type="button"
              className="btn"
              key={w}
              onClick={() => {
                setRows(h)
                setCols(w)
              }}
              aria-pressed={w === cols && h === rows}
            >
              {w} × {h}
            </button>
          ))}
        </div>
        <div className="flex gap-4">
          <label>
            Columns
            <input
              type="number"
              required
              min={1}
              max={50}
              value={cols || ''}
              onChange={(e) => setCols(+e.target.value)}
            />
          </label>
          <label>
            Rows
            <input
              type="number"
              required
              min={1}
              max={50}
              value={rows || ''}
              onChange={(e) => setRows(+e.target.value)}
            />
          </label>
        </div>
        <button className="btn primary">
          <Shuffle />
          Generate maze
        </button>
      </form>
    </dialog>
  )
}
