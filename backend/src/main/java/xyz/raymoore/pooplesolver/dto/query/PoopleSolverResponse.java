package xyz.raymoore.pooplesolver.dto.query;

import java.util.List;

public record PoopleSolverResponse(
        String start, Integer minimumSteps, String totalPaths,
        List<List<String>> paths, String nextOffset) {

    public static Builder builder() {
        return new Builder();
    }

    public static final class Builder {
        private String start;
        private Integer minimumSteps;
        private String totalPaths;
        private List<List<String>> paths;
        private String nextOffset;

        public Builder start(String value) { start = value; return this; }
        public Builder minimumSteps(Integer value) { minimumSteps = value; return this; }
        public Builder totalPaths(String value) { totalPaths = value; return this; }
        public Builder paths(List<List<String>> value) { paths = value; return this; }
        public Builder nextOffset(String value) { nextOffset = value; return this; }

        public PoopleSolverResponse build() {
            return new PoopleSolverResponse(start, minimumSteps, totalPaths, paths, nextOffset);
        }
    }
}
