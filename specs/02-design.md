# Implementation and invariants

## Java

- `ds` contains a singly linked list with a head and a count. Each node holds one `Cell` and a link to the next node. The linked stack delegates to the head. The array stack uses a fixed `Cell[]` with capacity rows × columns and releases popped references. Push, pop, peek, size and isEmpty are O(1). Empty pop and peek throw NoSuchElementException.
- `model` validates grid bounds and endpoints. Coordinates are zero-based row, column. A seeded stack backtracker carves connected corridors.
- `solver` has no Spring or UI dependencies. DFS marks visited on push, peeks at the current cell and tests neighbors up, right, down, left. A pop leaves the visited flag set. Stop on pushing the goal or popping the last cell. Reading the solution traverses the stack into a custom list in start-to-goal order without consuming it.
- `Stack.fromTop()` returns a new array in exit-to-start order when solved. Prepending these cells to a fresh list puts the start first. Reading the path leaves the stack intact.
- Each cell enters and leaves the stack at most once. Time and memory are O(rows × columns), including the bounded event trace. Search never recurses.
- `api` validates requests and maps errors to readable HTTP 400 responses. Each request creates fresh search objects.

## React

The browser edits grids locally. A completed search produces a bounded event log. Playback uses a doubly linked history of reversible operations and a cursor independent from the algorithm. Moving backwards undoes the previous event without another server call. Start and goal markers remain visible over path coloring. Reset or changing the search settings invalidates the trace. A stale request cannot replace a newer board.

## Comparing runs

Run DFS with each stack on the same validated maze. Alternate run order, warm up and report the median time of repeated runs. Measure construction, search and path extraction. Exclude animation, HTTP, trace serialization and benchmark output. Thread allocation counters, when available, report the bytes allocated during a run. Use operation counts and path equality for correctness. Small timing differences on a live JVM are noisy.
