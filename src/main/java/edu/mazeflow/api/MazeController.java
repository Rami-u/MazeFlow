package edu.mazeflow.api;

import edu.mazeflow.model.Maze;
import edu.mazeflow.model.MazeGenerator;
import edu.mazeflow.solver.Benchmark;
import edu.mazeflow.solver.Search;
import java.util.concurrent.ThreadLocalRandom;
import org.springframework.http.HttpStatus;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

@RestController
@RequestMapping("/api")
public class MazeController {
    public record SolveRequest(String[] grid, Search.Algorithm algorithm, Search.Storage storage) {}
    public record CompareRequest(String[] grid) {}
    public record Generated(String[] grid, int seed) {}
    public record ErrorMessage(String error) {}

    @PostMapping("/solve")
    public Search.Result solve(@RequestBody SolveRequest request) {
        Maze maze = new Maze(request.grid());
        return Search.create(maze, request.algorithm(), request.storage()).run(true);
    }

    @PostMapping("/compare")
    public Benchmark.Comparison compare(@RequestBody CompareRequest request) {
        return Benchmark.compare(new Maze(request.grid()));
    }

    @GetMapping("/generate")
    public Generated generate(@RequestParam(defaultValue = "17") int rows,
                              @RequestParam(defaultValue = "31") int cols,
                              @RequestParam(required = false) Integer seed) {
        int chosen = seed == null ? ThreadLocalRandom.current().nextInt() : seed;
        return new Generated(MazeGenerator.generate(rows, cols, chosen), chosen);
    }

    @ExceptionHandler(IllegalArgumentException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public ErrorMessage invalidGrid(IllegalArgumentException error) {
        return new ErrorMessage(error.getMessage());
    }

    @ExceptionHandler({HttpMessageNotReadableException.class, MethodArgumentTypeMismatchException.class})
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public ErrorMessage invalidRequest() {
        return new ErrorMessage("Check the input format, algorithm, storage and numeric dimensions.");
    }
}
