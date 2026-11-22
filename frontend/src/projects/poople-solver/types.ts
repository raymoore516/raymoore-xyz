export interface PoopleSolverResponse {
  start: string;
  minimumSteps: number | null;
  totalPaths: string;
  paths: string[][];
  nextOffset: string | null;
}
