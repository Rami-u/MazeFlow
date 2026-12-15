export type Grid = string[]
export type Tool = 'Wall' | 'Erase' | 'Start' | 'End'
export type Cell = { row: number; col: number }
export type Storage = 'LINKED' | 'ARRAY'
export type Step = { action: 'PUSH' | 'POP'; cell: Cell }
export type Result = { solved: boolean; path: Cell[]; steps: Step[]; peakSize: number; visited: number }
export type Measurement = {
  algorithm: 'DFS'
  storage: Storage
  solved: boolean
  steps: number
  visited: number
  pathLength: number
  peakSize: number
  medianNanos: number
  allocatedBytes: number | null
}
export type Comparison = { runs: number; results: Measurement[] }

export const sample = [
  '#################################',
  '#S#.....#.......#.......#.......#',
  '#.#.#.###.###.#.###.###.###.###.#',
  '#...#.....#...#...#.#.#...#.#...#',
  '###.#####.#.#####.#.#.###.#.#.###',
  '#.#.....#.#.....#...#.....#.#...#',
  '#.#####.#.#####.#####.#####.#####',
  '#.#.....#.#...#.#.#...#...#.....#',
  '#.#.#######.#.#.#.#.###.#.#.###.#',
  '#.#.#.......#...#.#.#...#...#...#',
  '#.#.#.###########.#.#####.###.###',
  '#.#.#.#...#.......#.....#...#...#',
  '#.#.#.#.#.#.#.###.#####.#######.#',
  '#.#...#.#...#.#.....#...#...#...#',
  '#.#.###.#######.###.#.###.#.#.#.#',
  '#.................#.......#...#E#',
  '#################################',
]

export const key = (c: Cell) => c.row * 50 + c.col
export const coords = (c: Cell) => '(' + c.row + ', ' + c.col + ')'

export function parseMaze(text: string): Grid {
  const grid = text
    .replace(/^\uFEFF/, '')
    .replace(/\r\n/g, '\n')
    .replace(/\n$/, '')
    .split('\n')
  if (grid.length > 50 || !grid[0].length || grid[0].length > 50) {
    throw Error('Choose a non-empty maze up to 50 rows and 50 columns.')
  }
  if (grid.some((row) => row.length !== grid[0].length || /[^.#SEX]/.test(row))) {
    throw Error('Use equal-length rows with just . # S E or X.')
  }
  const cells = grid.join('')
  if (cells.split(/[SX]/).length !== 2 || cells.split(/[EX]/).length !== 2) {
    throw Error('Place one S and one E, or a single X for a shared endpoint.')
  }
  return grid
}

function replaceAt(row: string, col: number, value: string) {
  return row.slice(0, col) + value + row.slice(col + 1)
}

export function paint(grid: Grid, { row, col }: Cell, tool: Tool): Grid {
  const current = grid[row]?.[col]
  if (!current) return grid
  if (tool === 'Wall' || tool === 'Erase') {
    if (current !== (tool === 'Wall' ? '.' : '#')) return grid
    const copy = grid.slice()
    copy[row] = replaceAt(copy[row], col, tool === 'Wall' ? '#' : '.')
    return copy
  }
  const marker = tool === 'Start' ? 'S' : 'E'
  const other = marker === 'S' ? 'E' : 'S'
  if (current === marker || current === 'X') return grid
  const copy = grid.map((line) => line.replace(marker, '.').replace('X', other))
  copy[row] = replaceAt(copy[row], col, current === other ? 'X' : marker)
  return copy
}

// Cover cells between pointer events when drawing quickly.
export function stroke(grid: Grid, from: Cell, to: Cell, tool: Tool): Grid {
  if (tool === 'Start' || tool === 'End') return paint(grid, to, tool)
  const dy = to.row - from.row,
    dx = to.col - from.col
  const length = Math.max(1, Math.abs(dx), Math.abs(dy))
  for (let i = 0; i <= length; i++) {
    grid = paint(
      grid,
      { row: from.row + Math.round((dy * i) / length), col: from.col + Math.round((dx * i) / length) },
      tool,
    )
  }
  return grid
}

export function exportMaze(grid: Grid) {
  const url = URL.createObjectURL(new Blob([grid.join('\n') + '\n'], { type: 'text/plain' }))
  const link = document.createElement('a')
  link.download = 'maze-' + grid[0].length + 'x' + grid.length + '.txt'
  link.href = url
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

async function request(path: string, body?: object, signal?: AbortSignal) {
  const response = await fetch('/api/' + path, {
    signal,
    method: body ? 'POST' : 'GET',
    headers: body && { 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  })
  const data = await response.json().catch(() => null)
  if (!response.ok || !data)
    throw Error(data?.error || 'Could not reach the Java solver. Check that Spring Boot is running.')
  return data
}

export function solveMaze(grid: Grid, storage: Storage, signal: AbortSignal): Promise<Result> {
  return request('solve', { grid, algorithm: 'DFS', storage }, signal)
}

export function compareStacks(grid: Grid, signal: AbortSignal): Promise<Comparison> {
  return request('compare', { grid }, signal)
}

export function generateMaze(rows: number, cols: number): Promise<{ grid: Grid; seed: number }> {
  return request('generate?rows=' + rows + '&cols=' + cols)
}
