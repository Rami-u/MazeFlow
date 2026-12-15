package edu.mazeflow.model;

/** Zero-based row and column. */
public record Cell(int row, int col) {
    private static final int[] DR = {-1, 0, 1, 0};
    private static final int[] DC = {0, 1, 0, -1};

    /** Clockwise from north. */
    public Cell move(int direction, int distance) {
        return new Cell(row + distance * DR[direction], col + distance * DC[direction]);
    }
}
