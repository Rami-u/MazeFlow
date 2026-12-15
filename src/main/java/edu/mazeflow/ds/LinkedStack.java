package edu.mazeflow.ds;

import edu.mazeflow.model.Cell;

/** The head of the list is the top of the stack. */
public final class LinkedStack implements Stack {
    private final LinkedList list = new LinkedList();

    @Override public void push(Cell cell) { list.addFirst(cell); }
    @Override public Cell pop() { return list.removeFirst(); }
    @Override public Cell peek() { return list.peekFirst(); }
    @Override public boolean isEmpty() { return list.isEmpty(); }
    @Override public int size() { return list.size(); }
    @Override public void clear() { list.clear(); }
    @Override public Cell[] fromTop() { return list.toArray(); }
}
