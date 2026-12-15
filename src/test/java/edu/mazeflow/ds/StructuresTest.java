package edu.mazeflow.ds;

import edu.mazeflow.model.Cell;
import org.junit.jupiter.api.Test;
import java.util.NoSuchElementException;
import static org.junit.jupiter.api.Assertions.*;

class StructuresTest {
    private final Cell start = new Cell(0, 0);
    private final Cell next = new Cell(0, 1);
    private final Cell turn = new Cell(1, 0);

    @Test void bothStacksUseLifoAndHaveDefinedEmptyBehavior() {
        checkStack(new LinkedStack());
        checkStack(new ArrayStack(2));
    }

    private void checkStack(Stack stack) {
        assertTrue(stack.isEmpty());
        assertThrows(NoSuchElementException.class, stack::pop);
        assertThrows(NoSuchElementException.class, stack::peek);
        stack.push(start);
        stack.push(next);
        assertEquals(next, stack.peek());
        assertArrayEquals(new Cell[]{next, start}, stack.fromTop());
        assertEquals(2, stack.size());
        assertEquals(next, stack.pop());
        stack.push(turn);
        assertEquals(turn, stack.pop());
        assertEquals(start, stack.pop());
        stack.push(next);
        stack.clear();
        assertEquals(0, stack.size());
        assertTrue(stack.isEmpty());
        assertEquals(0, stack.fromTop().length);
    }

    @Test void capacityGuardDoesNotChangeStack() {
        ArrayStack stack = new ArrayStack(1);
        stack.push(start);
        assertThrows(IllegalStateException.class, () -> stack.push(next));
        assertEquals(start, stack.pop());
    }

    @Test void headAndSizeStayConsistent() {
        LinkedList list = new LinkedList();
        list.addFirst(next);
        list.addFirst(start);
        assertEquals(2, list.size());
        assertEquals(start, list.peekFirst());
        assertArrayEquals(new Cell[]{start, next}, list.toArray());
        assertEquals(start, list.removeFirst());
        assertEquals(next, list.removeFirst());
        assertTrue(list.isEmpty());
        list.addFirst(turn);
        list.clear();
        assertThrows(NoSuchElementException.class, list::removeFirst);
        list.addFirst(start);
        assertEquals(start, list.removeFirst());
    }

    @Test void snapshotsCannotChangeTheStack() {
        for (Stack stack : new Stack[]{new LinkedStack(), new ArrayStack(3)}) {
            stack.push(start);
            stack.push(next);
            Cell[] copy = stack.fromTop();
            copy[0] = turn;
            assertEquals(next, stack.peek());
            assertEquals(2, stack.size());
        }
    }
}
