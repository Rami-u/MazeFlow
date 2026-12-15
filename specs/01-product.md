# MazeFlow · Web project specification

A student can draw a maze, follow each Java data structure operation and compare two implementations on exactly the same input. The deliverable is a React web UI and a Spring Boot server. This supersedes the Swing, desktop and no-network sections of the original Word brief. The algorithm and data structure packages still use only the JDK.

## User flow and acceptance criteria

| ID from the brief | Acceptance criteria |
| --- | --- |
| FR-01–03 | Startup loads a fixed, editable rectangular maze. One open start and one open goal are required. A shared endpoint is allowed. |
| FR-04–05 | Java runs iterative DFS. Each displayed event pushes or pops exactly one cell. Animation uses the returned trace without network calls per tick. |
| FR-06–08 | Solve, pause, resume and reset are available where applicable. Reset keeps the maze. The final stack marks the blue path. An exhausted stack shows “No path”. |
| FR-09–11 | Show the stack top first with coordinates, size and links, or array indices. Show current operation, speed, visited cells, operation count and solution length. Count cells including endpoints. |
| FR-12 | Draw walls, erase or place endpoints. A drag is one edit. Undo and redo are available. Edits clear stale solver state. |
| FR-13 | Generate new solvable rectangular mazes using a stack. Support at least 20 × 20 and 50 × 50. |
| FR-14 | Download and re-open plain text grids. Invalid input leaves the current board intact. |
| FR-15 | The optional shortest-path feature in the original brief is outside this release. The comparison covers the two DFS stacks. |
| FR-16 | Step forward or backward, seek, replay and control speed using recorded operations. |
| WEB-01 | Both stacks store only maze cells. Default to a linked stack. Switching DFS to array storage changes the container only. All coordinates and operation traces must match. |
| WEB-02 | Show measured Java timings and, when supported by the JVM, allocation measurements. Explain what was measured. |
| WEB-03 | Provide a responsive editor with accessible controls, a legend and guidance on how the algorithms and implementations work. |

## Boundaries

Only four orthogonal directions, no weights, no diagonal movement. DFS need not find the shortest route. There are no accounts, shared sessions or database. The browser owns the working grid and edit history. The server is local by default and stores no maze data between requests.
