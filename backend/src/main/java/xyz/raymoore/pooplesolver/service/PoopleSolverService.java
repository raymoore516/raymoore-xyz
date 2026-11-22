package xyz.raymoore.pooplesolver.service;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.math.BigInteger;
import java.nio.charset.StandardCharsets;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.io.ClassPathResource;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import xyz.raymoore.pooplesolver.dto.query.PoopleSolverResponse;

@Service
public class PoopleSolverService {
    private static final Logger LOGGER = LoggerFactory.getLogger(PoopleSolverService.class);
    private static final String TARGET = "POOP";
    private static final int PAGE_SIZE = 12;
    private Graph graph;

    public PoopleSolverResponse solve(String input, BigInteger offset) {
        String start = input.strip();
        if (!start.matches("[a-zA-Z]{4}")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Enter exactly four letters (A–Z).");
        }
        start = start.toUpperCase(Locale.ROOT);
        if (offset.signum() < 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Offset must not be negative.");
        }
        Graph dictionary = getGraph();
        if (!dictionary.words().contains(start)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, start + " is not in the dictionary.");
        }

        BigInteger total = dictionary.counts().getOrDefault(start, BigInteger.ZERO);
        if (offset.signum() > 0 && offset.compareTo(total) >= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Offset is outside the available solutions.");
        }
        List<List<String>> paths = new ArrayList<>();
        BigInteger next = offset;
        while (paths.size() < PAGE_SIZE && next.compareTo(total) < 0) {
            paths.add(pathAt(dictionary, start, next));
            next = next.add(BigInteger.ONE);
        }
        return PoopleSolverResponse.builder()
                .start(start).minimumSteps(dictionary.distances().get(start))
                .totalPaths(total.toString()).paths(List.copyOf(paths))
                .nextOffset(next.compareTo(total) < 0 ? next.toString() : null).build();
    }

    // Load on first use so a missing dictionary does not disable unrelated site pages.
    // Successful loads remain in memory; redeploy/restart after changing the resource.
    private synchronized Graph getGraph() {
        if (graph != null) return graph;
        Set<String> words = new HashSet<>();
        // UTF-8, whitespace-separated four-letter words; case and duplicates are ignored.
        try (var reader = new BufferedReader(new InputStreamReader(
                new ClassPathResource("poople-solver-words").getInputStream(), StandardCharsets.UTF_8))) {
            String line;
            boolean firstLine = true;
            while ((line = reader.readLine()) != null) {
                if (firstLine && line.startsWith("\uFEFF")) line = line.substring(1);
                firstLine = false;
                for (String word : line.strip().split("\\s+")) {
                    if (word.isEmpty()) continue;
                    if (!word.matches("[a-zA-Z]{4}")) {
                        throw new IOException("Dictionary entries must contain exactly four ASCII letters.");
                    }
                    words.add(word.toUpperCase(Locale.ROOT));
                }
            }
            if (!words.contains(TARGET)) throw new IOException("Dictionary must contain POOP.");
        } catch (IOException exception) {
            LOGGER.warn("Cannot load classpath resource poople-solver-words", exception);
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "The word dictionary is unavailable. Please try again later.");
        }
        graph = buildGraph(words);
        return graph;
    }

    private static Graph buildGraph(Set<String> words) {
        Map<String, Integer> distances = new HashMap<>();
        Map<String, List<String>> nextWords = new HashMap<>();
        Map<String, BigInteger> counts = new HashMap<>();
        var queue = new ArrayDeque<String>();
        distances.put(TARGET, 0);
        counts.put(TARGET, BigInteger.ONE);
        queue.add(TARGET);

        // Breadth-first search from POOP visits words in increasing distance order.
        // Keep EVERY edge toward a shorter distance, preserving equally optimal paths.
        while (!queue.isEmpty()) {
            String word = queue.remove();
            int distance = distances.get(word) + 1;
            char[] letters = word.toCharArray();
            for (int position = 0; position < 4; position++) {
                char original = letters[position];
                for (char letter = 'A'; letter <= 'Z'; letter++) {
                    if (letter == original) continue;
                    letters[position] = letter;
                    String neighbor = new String(letters);
                    if (!words.contains(neighbor)) continue;
                    if (!distances.containsKey(neighbor)) {
                        distances.put(neighbor, distance);
                        nextWords.put(neighbor, new ArrayList<>());
                        counts.put(neighbor, BigInteger.ZERO);
                        queue.add(neighbor);
                    }
                    if (distances.get(neighbor) == distance) {
                        nextWords.get(neighbor).add(word);
                        counts.put(neighbor, counts.get(neighbor).add(counts.get(word)));
                    }
                }
                letters[position] = original;
            }
        }
        nextWords.replaceAll((word, next) -> next.stream().sorted().toList());
        return new Graph(Set.copyOf(words), Map.copyOf(distances), Map.copyOf(nextWords), Map.copyOf(counts));
    }

    // Skip whole branches using their path counts, avoiding exponential enumeration
    // or truncation even when there are many solutions. Each page has bounded size.
    private static List<String> pathAt(Graph graph, String start, BigInteger rank) {
        List<String> path = new ArrayList<>();
        String word = start;
        path.add(word);
        while (!word.equals(TARGET)) {
            for (String next : graph.nextWords().get(word)) {
                BigInteger branchSize = graph.counts().get(next);
                if (rank.compareTo(branchSize) < 0) {
                    word = next;
                    path.add(word);
                    break;
                }
                rank = rank.subtract(branchSize);
            }
        }
        return List.copyOf(path);
    }

    private record Graph(Set<String> words, Map<String, Integer> distances,
                         Map<String, List<String>> nextWords, Map<String, BigInteger> counts) {}
}
