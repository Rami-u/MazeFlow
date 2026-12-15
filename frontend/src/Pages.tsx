import { useEffect, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Footprints,
  BookOpen,
  Braces,
  CheckCircle2,
  GitCompareArrows,
  Layers3,
  ListOrdered,
  RefreshCw,
  Timer,
} from 'lucide-react'
import { compareStacks, type Grid, type Comparison, type Measurement } from './maze'

const name = (row: Measurement) =>
  row.storage === 'LINKED' ? 'DFS · Linked stack' : 'DFS · Array stack'

const micros = (row: Measurement) => (row.medianNanos / 1000).toFixed(2)

export function Compare({ grid, back }: { grid: Grid; back: () => void }) {
  const [data, setData] = useState<Comparison>()
  const [iteration, setIteration] = useState(0)
  const [error, setError] = useState('')
  useEffect(() => {
    const controller = new AbortController()
    setError('')
    setData(undefined)
    compareStacks(grid, controller.signal)
      .then((value) => {
        if (!controller.signal.aborted) setData(value)
      })
      .catch((e) => {
        if (!controller.signal.aborted) setError(e.message)
      })
    return () => controller.abort()
  }, [grid, iteration])
  const rows = data?.results
  const max = rows ? Math.max(...rows.map((r) => r.medianNanos), 1) : 1
  return (
    <>
      <div className="page-head">
        <h1>Compare runs</h1>
        <div className="actions">
          <button className="btn" onClick={back}>
            <ArrowLeft />
            Visualizer
          </button>
          <button
            className="btn primary"
            disabled={!data && !error}
            onClick={() => setIteration((i) => i + 1)}
          >
            <RefreshCw />
            Run again
          </button>
        </div>
      </div>
      {error ? (
        <p role="alert" className="error">
          {error}
        </p>
      ) : !rows ? (
        <p role="status">Comparing both stacks…</p>
      ) : (
        <div className="pages">
          <section className="panel info">
            <div className="flex flex-wrap justify-between items-center gap-3">
              <h2>
                <GitCompareArrows />
                Same maze, two stacks
              </h2>
              <span className="count">
                {grid[0].length} columns × {grid.length} rows
              </span>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    {[
                      'Implementation',
                      'Steps',
                      'Visited',
                      'Peak size',
                      'Path cells',
                      'Time (µs)',
                      'Allocated (KiB)',
                    ].map((x) => (
                      <th scope="col" key={x}>
                        {x}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={name(row)}>
                      <th scope="row">{name(row)}</th>
                      <td data-label="Steps">{row.steps}</td>
                      <td data-label="Visited">{row.visited}</td>
                      <td data-label="Peak size">{row.peakSize}</td>
                      <td data-label="Path cells">{row.solved ? row.pathLength : 'No path'}</td>
                      <td data-label="Time (µs)">{micros(row)}</td>
                      <td data-label="Alloc. (KiB)">
                        {row.allocatedBytes === null ? 'N/A' : (row.allocatedBytes / 1024).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p>
              Java medians over {data.runs} runs after warm-up, including setup and path extraction.
              Allocation counts new bytes on the solver thread. It does not measure peak heap usage.
              Timing varies between runs.
            </p>
          </section>
          <div className="two-cols">
            <section className="panel info">
              <h2>
                <Timer />
                Median solver time
              </h2>
              {rows.map((row) => (
                <div className="bar" key={name(row)}>
                  <div className="flex justify-between">
                    <span>{name(row)}</span>
                    <b>{micros(row)} µs</b>
                  </div>
                  <div>
                    <i
                      style={{
                        width: (row.medianNanos / max) * 100 + '%',
                        background: row.storage === 'ARRAY' ? '#4985e6' : 'var(--green)',
                      }}
                    />
                  </div>
                </div>
              ))}
            </section>
            <section className="panel info">
              <h2>
                <CheckCircle2 />
                What changed?
              </h2>
              <p>
                Both DFS runs check up, right, down and left in that order. Switching storage keeps the
                route and operation count identical.
              </p>
              <p>
                {rows[0].solved
                  ? 'The linked stack creates one node per push. The array reserves ' +
                    grid.length * grid[0].length +
                    ' slots up front. Peak stack size was ' +
                    rows[0].peakSize +
                    '.'
                  : 'Both stacks emptied before reaching the exit. Try removing a wall.'}
              </p>
            </section>
          </div>
        </div>
      )}
    </>
  )
}

export function Guide({ back, demo }: { back: () => void; demo: () => void }) {
  return (
    <>
      <div className="page-head">
        <h1>How it works</h1>
        <button className="btn" onClick={back}>
          <ArrowLeft />
          Visualizer
        </button>
      </div>
      <div className="pages">
        <section className="panel info">
          <h2>
            <BookOpen />
            Follow a dead end
          </h2>
          <p>
            Load the example, then use Step. On step 11 the stack holds the current route. Step 12 pops a
            dead end and leaves it gray so the search won’t visit it again.
          </p>
          <div className="example">
            <b>top</b>
            <ArrowRight />
            <code>(1, 7)</code>
            <ArrowRight />
            <code>(1, 6)</code>
            <ArrowRight />
            <code>(1, 5)</code>
            <span>…</span>
          </div>
          <button className="btn primary" onClick={demo}>
            Load example <ArrowRight />
          </button>
        </section>
        <div className="two-cols">
          <section className="panel info">
            <h2>
              <Layers3 />
              Linked stack
            </h2>
            <p>
              DFS pushes one unvisited neighbor at a time. The head is the top. Each node stores a cell
              and a link to the previous top. Popping moves the head to the next node.
            </p>
            <code>push → addFirst · pop → removeFirst</code>
          </section>
          <section className="panel info">
            <h2>
              <ListOrdered />
              Array stack
            </h2>
            <p>
              DFS uses the same rules with a preallocated array. The top is at size − 1. Both stacks push
              and pop in constant time. DFS can take a longer route than necessary.
            </p>
            <code>capacity = rows × columns</code>
          </section>
          <section className="panel info">
            <h2>
              <Footprints />
              Backtracking
            </h2>
            <p>
              If no unvisited neighbor is open, DFS pops the current cell. The new top is the previous
              cell on the route. When the exit reaches the top, the stack holds the complete path,
              including the start and exit.
            </p>
          </section>
          <section className="panel info">
            <h2>
              <Braces />
              Editing and text files
            </h2>
            <p>
              Draw or erase walls by dragging. Drag an endpoint or use Start and End to place it. Arrow
              keys move the cursor on a focused board and Enter edits. Coordinates start at (0, 0).
            </p>
            <p>
              Import equal-length rows of up to 50 × 50 cells. Use # for a wall, . for open space, S and
              E for the endpoints, or X for both.
            </p>
          </section>
        </div>
      </div>
    </>
  )
}
