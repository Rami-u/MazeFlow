package edu.mazeflow.solver;

import edu.mazeflow.ds.ArrayStack;
import edu.mazeflow.ds.LinkedList;
import edu.mazeflow.ds.LinkedStack;
import edu.mazeflow.model.Cell;
import edu.mazeflow.model.Maze;
import java.util.Arrays;

/** Single-use search. Each step pushes or pops one cell. */
public abstract class Search {
    public enum Algorithm { DFS }
    public enum Storage { LINKED, ARRAY }
    public enum Action { PUSH, POP }
    public record Step(Action action, Cell cell) {}
    public record Result(boolean solved, Step[] steps, Cell[] path, int visited, int peakSize) {}

    protected final Maze maze;
    private final boolean[][] visited;
    protected boolean solved;
    protected boolean finished;
    private int count;
    private int peak;
    private int operations;

    protected Search(Maze maze) {
        this.maze = maze;
        visited = new boolean[maze.rows()][maze.cols()];
    }

    public static Search create(Maze maze, Algorithm algorithm, Storage storage) {
        if (algorithm == null || storage == null) {
            throw new IllegalArgumentException("Choose an algorithm and storage.");
        }
        if (storage == Storage.ARRAY) {
            return new MazeSolver(maze, new ArrayStack(maze.capacity()));
        }
        return new MazeSolver(maze, new LinkedStack());
    }

    protected abstract Step advance();
    public abstract int size();
    public abstract LinkedList getPath();

    public final boolean wasVisited(Cell cell) { return visited[cell.row()][cell.col()]; }
    public final boolean isFinished() { return finished; }
    public final boolean isSolved() { return solved; }
    public final int operations() { return operations; }

    public final Step step() {
        if (finished) throw new IllegalStateException("Search is complete");
        Step event = advance();
        if (event.action() == Action.PUSH) {
            Cell cell = event.cell();
            visited[cell.row()][cell.col()] = true;
            count++;
            peak = Math.max(peak, size());
        }
        operations++;
        return event;
    }

    /** No event buffer is needed when benchmarking. */
    public final Result run(boolean record) {
        if (operations != 0) throw new IllegalStateException("Run requires a fresh search");
        Step[] events = record ? new Step[2 * maze.capacity()] : null;
        while (!finished) {
            Step event = step();
            if (record) events[operations - 1] = event;
        }
        Cell[] path = getPath().toArray();
        return new Result(solved, record ? Arrays.copyOf(events, operations) : new Step[0],
                path, count, peak);
    }
}
