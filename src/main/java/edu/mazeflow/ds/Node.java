package edu.mazeflow.ds;

import edu.mazeflow.model.Cell;

/** One maze cell and a link to the node below it. */
final class Node {
    final Cell cell;
    final Node next;

    Node(Cell cell, Node next) {
        this.cell = cell;
        this.next = next;
    }
}
