package edu.mazeflow.model;

import edu.mazeflow.ds.LinkedStack;
import java.util.Arrays;
import java.util.Random;

/** Randomized iterative backtracking. Carve two cells at a time. */
public final class MazeGenerator {
    private MazeGenerator() {}

    public static String[] generate(int rows, int cols, int seed) {
        Maze.checkSize(rows, cols);
        Random random = new Random(seed);
        char[][] tiles = new char[rows][cols];
        for (char[] row : tiles) Arrays.fill(row, '#');
        LinkedStack trail = new LinkedStack();
        trail.push(new Cell(0, 0));
        tiles[0][0] = '.';
        int[] options = new int[4];

        while (!trail.isEmpty()) {
            Cell from = trail.peek();
            int count = 0;
            for (int direction = 0; direction < 4; direction++) {
                Cell to = from.move(direction, 2);
                if (to.row() >= 0 && to.row() < rows && to.col() >= 0 && to.col() < cols
                        && tiles[to.row()][to.col()] == '#') {
                    options[count++] = direction;
                }
            }
            if (count == 0) {
                trail.pop();
            } else {
                int direction = options[random.nextInt(count)];
                Cell through = from.move(direction, 1);
                Cell to = from.move(direction, 2);
                tiles[through.row()][through.col()] = tiles[to.row()][to.col()] = '.';
                trail.push(to);
            }
        }
        // Connect an even-sized last row/column to the last carved lattice point.
        if (rows % 2 == 0 && cols % 2 == 0) tiles[rows - 2][cols - 1] = '.';
        tiles[0][0] = 'S';
        tiles[rows - 1][cols - 1] = rows * cols == 1 ? 'X' : 'E';
        String[] result = new String[rows];
        for (int r = 0; r < rows; r++) result[r] = new String(tiles[r]);
        return result;
    }
}
