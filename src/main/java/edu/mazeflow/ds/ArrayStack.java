package edu.mazeflow.ds;

import edu.mazeflow.model.Cell;
import java.util.NoSuchElementException;

/** The maze bounds the maximum depth. No growing or copying during DFS. */
public final class ArrayStack implements Stack {
    private final Cell[] elements;
    private int size;

    public ArrayStack(int capacity) {
        if (capacity < 1) throw new IllegalArgumentException("Capacity must be positive");
        elements = new Cell[capacity];
    }

    /** Append just beyond the current top. */
    @Override public void push(Cell cell) {
        if (size == elements.length) throw new IllegalStateException("Stack is full");
        elements[size] = cell;
        size++;
    }

    /** Drop the reference so the removed cell can be collected. */
    @Override public Cell pop() {
        Cell cell = peek();
        size--;
        elements[size] = null;
        return cell;
    }

    @Override public Cell peek() {
        if (isEmpty()) throw new NoSuchElementException("The stack is empty");
        return elements[size - 1];
    }

    @Override public boolean isEmpty() { return size == 0; }
    @Override public int size() { return size; }

    @Override public void clear() {
        while (!isEmpty()) pop();
    }

    @Override public Cell[] fromTop() {
        Cell[] cells = new Cell[size];
        for (int i = 0; i < size; i++) {
            cells[i] = elements[size - 1 - i];
        }
        return cells;
    }
}
