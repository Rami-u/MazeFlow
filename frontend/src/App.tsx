import { useEffect, useRef, useState } from 'react'
import {
  BookOpen,
  BrickWall,
  Check,
  ChevronDown,
  Download,
  Eraser,
  Flag,
  GitCompareArrows,
  Grid3X3,
  LoaderCircle,
  MapPin,
  Moon,
  PanelsTopLeft,
  Redo2,
  Shuffle,
  Sun,
  Trash2,
  Undo2,
  Upload,
  X,
} from 'lucide-react'
import Board, { Legend } from './Board'
import Dimensions from './Dimensions'
import { Compare, Guide } from './Pages'
import { LivePanel, Scrubber, SolverControls, Stats } from './SolverPanel'
import { exportMaze, generateMaze, parseMaze, sample, type Grid, type Tool } from './maze'
import { useSolver } from './useSolver'

const tabs = [
  { label: 'Visualizer', icon: PanelsTopLeft },
  { label: 'Compare', icon: GitCompareArrows },
  { label: 'How it works', icon: BookOpen },
] as const
const tools = [
  { label: 'Wall', icon: BrickWall },
  { label: 'Erase', icon: Eraser },
  { label: 'Start', icon: MapPin },
  { label: 'End', icon: Flag },
] as const
type Page = (typeof tabs)[number]['label']

export default function App() {
  const [page, setPage] = useState<Page>('Visualizer')
  const [dark, setDark] = useState(() => localStorage.getItem('maze-theme') === 'dark')
  const [error, setError] = useState('')
  const [grid, setGrid] = useState<Grid>(sample)
  const [past, setPast] = useState<Grid[]>([])
  const [future, setFuture] = useState<Grid[]>([])
  const [tool, setTool] = useState<Tool>('Wall')
  const [sizing, setSizing] = useState(false)
  const [generating, setGenerating] = useState(false)
  const file = useRef<HTMLInputElement>(null)
  const solver = useSolver(grid, setError)
  const { timeline: t, running, loading } = solver
  const busy = running || generating || loading

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    localStorage.setItem('maze-theme', dark ? 'dark' : 'light')
  }, [dark])

  function navigate(next: Page) {
    if (page !== next) {
      solver.pause()
      setError('')
      setPage(next)
    }
  }

  function edit(next: Grid) {
    if (next.length === grid.length && next.every((row, i) => row === grid[i])) return
    solver.reset()
    setPast((p) => [...p.slice(-99), grid])
    setFuture([])
    setGrid(next)
  }

  function undo() {
    if (!past.length) return
    solver.reset()
    setGrid(past.at(-1)!)
    setFuture((f) => [...f, grid])
    setPast((p) => p.slice(0, -1))
  }

  function redo() {
    if (!future.length) return
    solver.reset()
    setGrid(future.at(-1)!)
    setPast((p) => [...p, grid])
    setFuture((f) => f.slice(0, -1))
  }

  async function generate(rows = grid.length, cols = grid[0].length) {
    setGenerating(true)
    setError('')
    try {
      const generated = await generateMaze(rows, cols)
      solver.reset()
      edit(generated.grid)
      setTool('Wall')
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setGenerating(false)
    }
  }

  async function loadFile(input?: File) {
    if (!input) return
    setGenerating(true)
    setError('')
    try {
      if (input.size > 10000) throw Error('Choose a plain text maze up to 50 × 50 cells.')
      const parsed = parseMaze(await input.text())
      solver.reset()
      edit(parsed)
      setTool('Wall')
      setPage('Visualizer')
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setGenerating(false)
    }
  }

  function example() {
    solver.reset()
    solver.chooseStorage('LINKED')
    edit(sample)
    setTool('Wall')
    navigate('Visualizer')
  }

  const status = generating
    ? 'Loading'
    : loading
      ? 'Solving'
      : running
        ? 'Running'
        : t?.done
          ? t.result.solved
            ? 'Solved'
            : 'No path'
          : t
            ? 'Paused'
            : 'Ready'
  const back = () => navigate('Visualizer')
  return (
    <>
      <header>
        <div className="shell topbar">
          <div className="brand">
            <img src="/maze.svg" alt="" width="36" height="36" />
            MazeFlow
          </div>
          <nav aria-label="Main">
            {tabs.map(({ label, icon: Icon }) => (
              <button
                key={label}
                aria-current={page === label ? 'page' : undefined}
                disabled={generating || loading}
                onClick={() => navigate(label)}
              >
                <Icon />
                {label}
              </button>
            ))}
          </nav>
          <div className="file-actions">
            <input
              hidden
              type="file"
              ref={file}
              accept=".txt,text/plain"
              onChange={(e) => {
                loadFile(e.target.files?.[0])
                e.target.value = ''
              }}
            />
            <button
              className="ghost"
              title="Import a text maze"
              aria-label="Import"
              disabled={busy}
              onClick={() => file.current?.click()}
            >
              <Upload />
              <span>Import</span>
            </button>
            <button
              className="ghost"
              title="Export a text maze"
              aria-label="Export"
              onClick={() => exportMaze(grid)}
            >
              <Download />
              <span>Export</span>
            </button>
            <i className="divider" />
            <button
              className="ghost icon"
              aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
              onClick={() => setDark((d) => !d)}
            >
              {dark ? <Sun /> : <Moon />}
            </button>
          </div>
        </div>
      </header>
      <main className="shell">
        {error && (
          <div className="error" role="alert">
            {error}
            <button className="icon ghost" aria-label="Dismiss error" onClick={() => setError('')}>
              <X />
            </button>
          </div>
        )}
        {page === 'Compare' ? (
          <Compare grid={grid} back={back} />
        ) : page === 'How it works' ? (
          <Guide back={back} demo={example} />
        ) : (
          <>
            <div className="page-head">
              <div className="title-row">
                <h1>Maze visualizer</h1>
                <span role="status" className={'status ' + status.split(' ')[0].toLowerCase()}>
                  {status === 'Solved' ? <Check size={14} /> : <i />}
                  {status}
                </span>
              </div>
              <div className="actions">
                <button
                  className="btn"
                  disabled={busy || !grid.some((row) => row.includes('#'))}
                  onClick={() => edit(grid.map((row) => row.replaceAll('#', '.')))}
                >
                  <Trash2 />
                  Clear walls
                </button>
                <button className="btn generate" disabled={busy} onClick={() => generate()}>
                  {generating ? <LoaderCircle className="animate-spin" /> : <Shuffle />}Generate maze
                </button>
              </div>
            </div>
            <div className="workspace">
              <div className="editor">
                <section className="panel board-panel" aria-label="Maze editor">
                  <div className="board-toolbar">
                    <div role="group" aria-label="Drawing tools" className="tools">
                      {tools.map(({ label, icon: Icon }) => (
                        <button
                          key={label}
                          className={'tool ' + label.toLowerCase()}
                          disabled={busy}
                          onClick={() => setTool(label)}
                          aria-pressed={tool === label}
                        >
                          <Icon />
                          {label}
                        </button>
                      ))}
                    </div>
                    <div className="edit-actions">
                      <button
                        className="icon ghost"
                        aria-label="Undo"
                        title="Undo edit"
                        disabled={busy || !past.length}
                        onClick={undo}
                      >
                        <Undo2 />
                      </button>
                      <button
                        className="icon ghost"
                        aria-label="Redo"
                        title="Redo edit"
                        disabled={busy || !future.length}
                        onClick={redo}
                      >
                        <Redo2 />
                      </button>
                      <i className="divider" />
                      <button
                        className="dimensions"
                        disabled={busy}
                        aria-label="Change maze size"
                        onClick={() => setSizing(true)}
                      >
                        <Grid3X3 />
                        {grid[0].length} × {grid.length}
                        <ChevronDown />
                      </button>
                    </div>
                  </div>
                  <Board grid={grid} tool={tool} locked={busy} onEdit={edit} timeline={t} dark={dark} />
                  <Legend dark={dark} />
                  <Scrubber solver={solver} />
                </section>
                <Stats solver={solver} />
              </div>
              <aside>
                <fieldset disabled={generating}>
                  <SolverControls solver={solver} />
                </fieldset>
                <LivePanel solver={solver} />
              </aside>
            </div>
            {sizing && <Dimensions grid={grid} close={() => setSizing(false)} generate={generate} />}
          </>
        )}
      </main>
    </>
  )
}
