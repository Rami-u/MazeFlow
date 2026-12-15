# Acceptance tests

## Repeatable checks

| Scope | Command from the project root on Windows |
| --- | --- |
| Java structures, search and API | `.\mvnw.cmd test` |
| Editing, text format and replay | `npm.cmd --prefix frontend test` |
| Browser, with the jar running on port 18081 and Chrome installed | `npm.cmd --prefix frontend run test:browser` |

Use Node.js 24 and install the locked frontend packages before running frontend tests. The browser suite uses an isolated headless Chrome session. The optional SCREENSHOTS environment variable names an output directory. Pass a different port with `npm.cmd --prefix frontend run test:browser -- 8090`.

## Coverage of the original test scenarios

| ID | Expected evidence | Test |
| --- | --- | --- |
| T-01 | The example DFS ends with 85 cells. Every path starts and ends correctly, stays open and moves one cell at a time. | SearchTest, browser.cjs |
| T-02 | Step 12 pops (1, 7). Rewind restores that node. The cell remains visited on a forward pop. | SearchTest, browser.cjs |
| T-03 | An unreachable goal exhausts the search and returns no path. | SearchTest |
| T-04 | A shared endpoint has a one-cell path. | SearchTest, browser.cjs |
| T-05 | A surrounded start leaves an empty stack and shows No path. | SearchTest, browser.cjs |
| T-06 | Reset during playback stops progress and returns to Ready. | browser.cjs |
| T-07 | Both stack implementations maintain LIFO order, handle empty access and clear references. | StructuresTest |
| T-08 | Head and size remain consistent across insertions, removals and clear. | StructuresTest |
| T-09 | Both DFS variants solve 50 × 50 without recursion. | SearchTest, browser.cjs |

Additional regression cases include all 128 wall masks for fixed opposite corners on a 3 × 3 grid, 36 seeded rectangular sizes, identical complete DFS traces, independent stack snapshots, invalid API inputs, undo and redo, interrupted playback, a malformed import, file export and viewport widths of 320–1440 pixels.

## Short live demo

1. Open the default board and go to step 11. Step once and point to the gray cell and the new top.
2. Finish the run and show how the stack size equals the path length. Compare linked and array storage.
3. Import `examples/shorter-route.txt`. Both stacks produce a six-cell route even though the exit is directly below the start. DFS checks right before down.
4. Import `examples/no-path.txt` and run DFS. Observe the empty stack. Move the exit into the reachable area and run again.
5. Generate a 50 × 50 maze, start at high speed and try pause, seek and reset.
