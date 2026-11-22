package xyz.raymoore.pooplesolver.controller;

import java.math.BigInteger;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;
import xyz.raymoore.pooplesolver.dto.query.PoopleSolverResponse;
import xyz.raymoore.pooplesolver.service.PoopleSolverService;

@RestController
public class PoopleSolverController {
    private final PoopleSolverService solver;

    public PoopleSolverController(PoopleSolverService solver) {
        this.solver = solver;
    }

    @GetMapping("/api/poople-solver")
    public PoopleSolverResponse solve(
            @RequestParam(defaultValue = "") String word,
            @RequestParam(defaultValue = "0") String offset) {
        if (!offset.matches("[0-9]{1,1000}")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Offset must be a nonnegative integer.");
        }
        return solver.solve(word, new BigInteger(offset));
    }

    @ExceptionHandler(ResponseStatusException.class)
    public ProblemDetail handleSolverError(ResponseStatusException exception) {
        return ProblemDetail.forStatusAndDetail(exception.getStatusCode(), exception.getReason());
    }
}
