package edu.mazeflow.ds;

import edu.mazeflow.model.Cell;

/** Last in, first out. Both implementations share this contract. */
public interface Stack {
    void push(Cell cell);
    Cell pop();
    Cell peek();
    boolean isEmpty();
    int size();
    void clear();

    /** Copy the cells from top to bottom without popping them. */
    Cell[] fromTop();
}
