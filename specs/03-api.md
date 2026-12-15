# HTTP contract

All endpoints are same-origin JSON. Coordinates are objects with integer `row` and `col` fields. The HTTP 400 body for invalid input has one `error` string.

## Grid format

A grid is an array of equal-length strings, each representing one row. Both dimensions range from 1 to 50. A period is open, # is a wall, S is the start and E is the exit. X represents a shared start and exit in place of S and E. The text file format uses these rows separated by LF or CRLF with an optional final newline.

## POST /api/solve

```json
{"grid":["S.#","..E"],"algorithm":"DFS","storage":"LINKED"}
```

Use DFS with LINKED or ARRAY. Other algorithms are rejected with HTTP 400. A success returns `solved`, an ordered `steps` array, the final `path` of cells, `visited` and `peakSize`. Each step contains an `action` (PUSH or POP) and a `cell`. No route is a valid 200 response with an empty path.

## POST /api/compare

```json
{"grid":["S.#","..E"]}
```

The response has a `runs` repetition count and two DFS results in `results`, first LINKED and then ARRAY. Each result includes algorithm, storage, solved, steps, visited, pathLength, peakSize, medianNanos and allocatedBytes. The latter is null if the JVM has no enabled per-thread allocation counter.

## GET /api/generate?rows=17&cols=31&seed=42

Returns a `grid` and its numeric `seed`. The seed is optional. Identical inputs and seed reproduce the same solvable maze.
