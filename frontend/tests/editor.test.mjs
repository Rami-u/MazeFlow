import test from 'node:test'
import assert from 'node:assert/strict'
import { parseMaze, paint, stroke, sample } from '../src/maze.ts'
import { Timeline } from '../src/timeline.ts'

test('sample and text files round-trip with LF, CRLF or BOM', () => {
  assert.deepEqual(parseMaze(sample.join('\n')), sample)
  assert.deepEqual(parseMaze('\uFEFF' + sample.join('\r\n') + '\r\n'), sample)
  for (const bad of ['', 'S.', 'S..\n.E', 'SXX', '.e.', 'X\n\n', 'S#E\n###E', 'X'.padEnd(51, '.')]) {
    assert.throws(() => parseMaze(bad))
  }
})

test('drags fill gaps and protect endpoints', () => {
  const grid = ['S...E']
  const draw = stroke(grid, { row: 0, col: 0 }, { row: 0, col: 4 }, 'Wall')
  assert.deepEqual(draw, ['S###E'])
  assert.deepEqual(stroke(draw, { row: 0, col: 4 }, { row: 0, col: 0 }, 'Erase'), grid)
  assert.deepEqual(grid, ['S...E'])
})

test('endpoints may overlap, separate and move onto a wall', () => {
  const joined = paint(['S#E'], { row: 0, col: 2 }, 'Start')
  assert.deepEqual(joined, ['.#X'])
  assert.deepEqual(paint(joined, { row: 0, col: 1 }, 'End'), ['.ES'])
})

test('rewinding a pop restores the stack and keeps the dead end visited', () => {
  const a = { row: 0, col: 0 },
    b = { row: 0, col: 1 },
    c = { row: 1, col: 0 }
  const t = new Timeline({
    steps: [
      { action: 'PUSH', cell: a },
      { action: 'PUSH', cell: b },
      { action: 'POP', cell: b },
      { action: 'PUSH', cell: c },
    ],
    solved: true,
    path: [a, c],
  })
  t.seek(10)
  assert.deepEqual(t.stack, [a, c])
  assert.equal(t.seen.size, 3)
  assert.deepEqual(t.path, [a, c])
  t.seek(2)
  assert.deepEqual(t.stack, [a, b])
  assert.equal(t.removed.size, 0)
  assert.deepEqual(t.path, [])
  t.seek(-5)
  assert.equal(t.position, 0)
  assert.equal(t.seen.size, 0)
  assert.equal(t.event, undefined)
  t.seek(3)
  assert.equal(t.removed.size, 1)
  assert.equal(t.seen.size, 2)
  assert.deepEqual(t.stack, [a])
})
