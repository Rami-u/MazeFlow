package edu.mazeflow.solver;

import edu.mazeflow.ds.LinkedList;
import edu.mazeflow.ds.Stack;
import edu.mazeflow.model.Cell;
import edu.mazeflow.model.Maze;

/** Depth-first search. The stack is exactly the current path, with no siblings. */
public final class MazeSolver extends Search {
    private final Stack stack;

    public MazeSolver(Maze maze, Stack stack) {
        super(maze);
        if (!stack.isEmpty()) throw new IllegalArgumentException("Use an empty stack");
        this.stack = stack;
    }

    @Override protected Step advance() {
        if (stack.isEmpty()) return enter(maze.start());

        Cell current = stack.peek();
        for (int d = 0; d < 4; d++) {
            Cell neighbor = current.move(d, 1);
            if (maze.isOpen(neighbor) && !wasVisited(neighbor)) return enter(neighbor);
        }
        // No unvisited way forward. Leave the visited flag set after backtracking.
        Cell deadEnd = stack.pop();
        finished = stack.isEmpty();
        return new Step(Action.POP, deadEnd);
    }

    private Step enter(Cell cell) {
        stack.push(cell);
        solved = cell.equals(maze.end());
        finished = solved;
        return new Step(Action.PUSH, cell);
    }

    @Override public int size() { return stack.size(); }

    @Override public LinkedList getPath() {
        LinkedList path = new LinkedList();
        if (!solved) return path;

        // The exit is on top. Prepending each cell puts the start first.
        for (Cell cell : stack.fromTop()) {
            path.addFirst(cell);
        }
        return path;
    }
}
