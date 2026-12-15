package edu.mazeflow.model;

/** Immutable grid, validated once at the API boundary. */
public final class Maze {
    public static final int LIMIT = 50;
    private final String[] grid;
    private final Cell start;
    private final Cell end;

    public Maze(String[] grid) {
        if (grid == null || grid.length == 0 || grid[0] == null) {
            throw new IllegalArgumentException("A non-empty grid is required.");
        }
        checkSize(grid.length, grid[0].length());
        this.grid = grid.clone();
        Cell first = null, last = null;
        for (int r = 0; r < rows(); r++) {
            if (grid[r] == null || grid[r].length() != cols()) {
                throw new IllegalArgumentException("All rows must have the same width.");
            }
            for (int c = 0; c < cols(); c++) {
                char ch = grid[r].charAt(c);
                if (".#SEX".indexOf(ch) < 0) {
                    throw new IllegalArgumentException("Use only . # S E or X in the grid.");
                }
                if (ch == 'S' || ch == 'X') {
                    if (first != null) throw new IllegalArgumentException("Use only one start.");
                    first = new Cell(r, c);
                }
                if (ch == 'E' || ch == 'X') {
                    if (last != null) throw new IllegalArgumentException("Use only one exit.");
                    last = new Cell(r, c);
                }
            }
        }
        if (first == null || last == null) {
            throw new IllegalArgumentException("Place both S and E or a single shared X.");
        }
        start = first;
        end = last;
    }

    public static void checkSize(int rows, int cols) {
        if (rows < 1 || cols < 1 || rows > LIMIT || cols > LIMIT) {
            throw new IllegalArgumentException("Rows and columns must each be between 1 and 50.");
        }
    }

    public int rows() { return grid.length; }
    public int cols() { return grid[0].length(); }
    public int capacity() { return rows() * cols(); }
    public Cell start() { return start; }
    public Cell end() { return end; }
    public boolean isOpen(Cell cell) {
        int r = cell.row(), c = cell.col();
        return r >= 0 && r < rows() && c >= 0 && c < cols() && grid[r].charAt(c) != '#';
    }
}
