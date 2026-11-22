import type { PoopleSolverResponse } from './types';

export async function solvePoople(word: string, offset: string, signal: AbortSignal): Promise<PoopleSolverResponse> {
  const params = new URLSearchParams({ word, offset });
  const response = await fetch(`/api/poople-solver?${params}`, { signal });
  if (!response.ok) {
    const problem: unknown = await response.json().catch(() => null);
    const detail = problem && typeof problem === 'object' && 'detail' in problem
      && typeof problem.detail === 'string' ? problem.detail : `Request failed (${response.status}). Please try again.`;
    throw new Error(detail);
  }
  return response.json() as Promise<PoopleSolverResponse>;
}
