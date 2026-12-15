package edu.mazeflow.solver;

import edu.mazeflow.model.Maze;
import edu.mazeflow.solver.Search.Algorithm;
import edu.mazeflow.solver.Search.Storage;
import java.lang.management.ManagementFactory;
import java.util.Arrays;

/** Classroom comparison on a shared, validated board. No browser or network timing. */
public final class Benchmark {
    private static final int WARMUP = 3;
    private static final int RUNS = 9;
    private static final com.sun.management.ThreadMXBean COUNTER =
            ManagementFactory.getThreadMXBean() instanceof com.sun.management.ThreadMXBean bean
                    && bean.isThreadAllocatedMemorySupported() && bean.isThreadAllocatedMemoryEnabled()
                    ? bean : null;

    public record Measurement(Algorithm algorithm, Storage storage, boolean solved, int steps,
                              int visited, int pathLength, int peakSize, long medianNanos, Long allocatedBytes) {}
    public record Comparison(int runs, Measurement[] results) {}

    private final Storage storage;
    private final long[] durations = new long[RUNS];
    private final long[] bytes = new long[RUNS];
    private int operations;
    private Search.Result result;

    private Benchmark(Storage storage) {
        this.storage = storage;
    }

    public static Comparison compare(Maze maze) {
        Benchmark[] cases = {
                new Benchmark(Storage.LINKED),
                new Benchmark(Storage.ARRAY)
        };
        for (int round = 0; round < WARMUP + RUNS; round++) {
            for (int i = 0; i < cases.length; i++) {
                cases[(round + i) % cases.length].measure(maze, round - WARMUP);
            }
        }
        Measurement[] rows = new Measurement[cases.length];
        for (int i = 0; i < cases.length; i++) rows[i] = cases[i].summary();
        return new Comparison(RUNS, rows);
    }

    private void measure(Maze maze, int slot) {
        long before = allocated();
        long start = System.nanoTime();
        Search search = Search.create(maze, Algorithm.DFS, storage);
        result = search.run(false);
        long elapsed = System.nanoTime() - start;
        long after = allocated();
        operations = search.operations();
        if (slot >= 0) {
            durations[slot] = elapsed;
            bytes[slot] = before < 0 || after < 0 ? -1 : after - before;
        }
    }

    private long allocated() {
        return COUNTER == null ? -1 : COUNTER.getCurrentThreadAllocatedBytes();
    }

    private Measurement summary() {
        Arrays.sort(durations);
        Arrays.sort(bytes);
        return new Measurement(Algorithm.DFS, storage, result.solved(), operations, result.visited(),
                result.path().length, result.peakSize(), durations[RUNS / 2],
                bytes[RUNS / 2] < 0 ? null : bytes[RUNS / 2]);
    }
}
