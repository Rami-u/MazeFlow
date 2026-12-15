package edu.mazeflow.ds;

import edu.mazeflow.model.Cell;
import java.util.NoSuchElementException;

/** Singly linked list of maze cells. */
public final class LinkedList {
    private Node head;
    private int size;

    /** Insert a new head, linking it to the old one. */
    public void addFirst(Cell cell) {
        head = new Node(cell, head);
        size++;
    }

    /** Save the first cell before moving the head to the next node. */
    public Cell removeFirst() {
        Cell cell = peekFirst();
        head = head.next;
        size--;
        return cell;
    }

    /** Read the head without unlinking it. */
    public Cell peekFirst() {
        if (head == null) throw new NoSuchElementException("The list is empty");
        return head.cell;
    }

    public boolean isEmpty() { return head == null; }
    public int size() { return size; }

    /** Release the list's references to the chain. */
    public void clear() {
        head = null;
        size = 0;
    }

    /** Walk the links in order without removing elements. */
    public Cell[] toArray() {
        Cell[] cells = new Cell[size];
        Node current = head;
        for (int i = 0; i < size; i++) {
            cells[i] = current.cell;
            current = current.next;
        }
        return cells;
    }
}
