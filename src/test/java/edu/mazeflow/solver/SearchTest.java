package edu.mazeflow.solver;

import edu.mazeflow.model.Cell;
import edu.mazeflow.model.Maze;
import edu.mazeflow.model.MazeGenerator;
import org.junit.jupiter.api.Test;
import static edu.mazeflow.solver.Search.Action.*;
import static edu.mazeflow.solver.Search.Algorithm.*;
import static edu.mazeflow.solver.Search.Storage.*;
import static org.junit.jupiter.api.Assertions.*;

class SearchTest {
    @Test void deadEndPopsWithoutForgettingTheCell() {
        Maze maze = new Maze(new String[]{"S..", "#.#", "#E#"});
        Search solver = Search.create(maze, DFS, LINKED);
        for (int i = 0; i < 3; i++) {
            assertEquals(new Search.Step(PUSH, new Cell(0, i)), solver.step());
            assertEquals(i + 1, solver.size());
        }
        assertEquals(new Search.Step(POP, new Cell(0, 2)), solver.step());
        assertTrue(solver.wasVisited(new Cell(0, 2)));
        assertEquals(2, solver.size());
        assertFalse(solver.isFinished());
        solver.step();
        solver.step();
        assertTrue(solver.isSolved());
        assertEquals(4, solver.getPath().size());
        assertEquals(4, solver.size());
        assertThrows(IllegalStateException.class, solver::step);
    }

    @Test void enclosedStartAndUnreachableGoal() {
        for (String[] grid : new String[][]{{"S#E"}, {"S..", "###", "..E"}}) {
            Maze maze = new Maze(grid);
            for (Search.Storage storage : Search.Storage.values()) {
                Search solver = Search.create(maze, DFS, storage);
                var result = solver.run(true);
                assertFalse(result.solved());
                assertEquals(0, solver.size());
                assertEquals(0, result.path().length);
                assertEquals(2 * result.visited(), result.steps().length);
            }
        }
    }

    @Test void sharedStartAndGoalTakeOneCell() {
        Maze maze = new Maze(new String[]{"X"});
        var result = Search.create(maze, DFS, LINKED).run(true);
        assertEquals(1, result.steps().length);
        assertEquals(1, result.path().length);
        assertArrayEquals(result.path(), Search.create(maze, DFS, ARRAY).run(true).path());
    }

    @Test void bothStacksReturnThePathFromStartToExitInDfsOrder() {
        Maze maze = new Maze(new String[]{"S..","E.."});
        Cell[] expected = {
                new Cell(0, 0), new Cell(0, 1), new Cell(0, 2),
                new Cell(1, 2), new Cell(1, 1), new Cell(1, 0)
        };
        for (Search.Storage storage : Search.Storage.values()) {
            assertArrayEquals(expected, Search.create(maze, DFS, storage).run(true).path());
        }
    }

    @Test void allSmallWallPatternsProduceIdenticalStepsAndPaths() {
        for (int mask = 0; mask < 128; mask++) {
            StringBuilder board = new StringBuilder("S");
            for (int bit = 0; bit < 7; bit++) board.append((mask & (1 << bit)) == 0 ? '.' : '#');
            board.append('E');
            Maze maze = new Maze(new String[]{board.substring(0,3), board.substring(3,6), board.substring(6)});
            Search.Result linked = Search.create(maze, DFS, LINKED).run(true);
            Search.Result array = Search.create(maze, DFS, ARRAY).run(true);
            assertEquals(linked.solved(), array.solved());
            assertArrayEquals(linked.steps(), array.steps());
            assertArrayEquals(linked.path(), array.path());
            assertEquals(linked.visited(), array.visited());
            assertEquals(linked.peakSize(), array.peakSize());
        }
    }

    @Test void reproducibleSolvableGridsAndIdenticalStacks() {
        for (int h : new int[]{1, 2, 7, 20, 49, 50}) {
            for (int w : new int[]{1, 2, 8, 17, 20, 50}) {
                String[] grid = MazeGenerator.generate(h, w, 29);
                assertArrayEquals(grid, MazeGenerator.generate(h, w, 29));
                Maze maze = new Maze(grid);
                var linked = Search.create(maze, DFS, LINKED).run(true);
                var array = Search.create(maze, DFS, ARRAY).run(true);
                assertArrayEquals(linked.steps(), array.steps());
                assertArrayEquals(linked.path(), array.path());
                for (var result : new Search.Result[]{linked, array}) {
                    assertTrue(result.solved());
                    assertTrue(result.steps().length <= maze.capacity() * 2);
                    assertTrue(result.visited() <= maze.capacity());
                    Cell previous = null;
                    boolean[][] seen = new boolean[h][w];
                    for (Cell cell : result.path()) {
                        assertTrue(maze.isOpen(cell));
                        assertFalse(seen[cell.row()][cell.col()]);
                        seen[cell.row()][cell.col()] = true;
                        if (previous == null) assertEquals(maze.start(), cell);
                        else assertEquals(1, Math.abs(cell.col()-previous.col())+Math.abs(cell.row()-previous.row()));
                        previous = cell;
                    }
                    assertEquals(maze.end(), previous);
                }
            }
        }
    }

    @Test void rejectInvalidGridInputs() {
        assertThrows(IllegalArgumentException.class, () -> new Maze(null));
        for (String[] bad : new String[][]{{}, {""}, {"S.E", ".."}, {"S?E"}, {"SSE"}, {"S.."},
                {"XX"}, {"X.E"}, {"S", null}, {"S" + ".".repeat(49) + "E"}}) {
            assertThrows(IllegalArgumentException.class, () -> new Maze(bad));
        }
    }
}
