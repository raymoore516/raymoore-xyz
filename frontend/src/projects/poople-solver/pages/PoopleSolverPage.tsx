import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { solvePoople } from '../api';
import type { PoopleSolverResponse } from '../types';
import '../styles.css';

export default function PoopleSolverPage() {
  const [word, setWord] = useState('');
  const [result, setResult] = useState<PoopleSolverResponse | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const request = useRef<AbortController | null>(null);

  useEffect(() => () => request.current?.abort(), []);

  async function solve(start: string, offset = '0') {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setError('');
    setLoading(true);
    if (offset === '0') setResult(null);
    try {
      const response = await solvePoople(start, offset, controller.signal);
      if (!controller.signal.aborted) {
        setResult(previous => offset === '0' || !previous ? response : {
          ...response, paths: [...previous.paths, ...response.paths],
        });
      }
    } catch (failure) {
      if (!controller.signal.aborted) {
        setError(failure instanceof Error ? failure.message : 'Could not find a solution. Please try again.');
      }
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void solve(word.trim());
  }

  return (
    <main className="poople-solver">
      <header className="poople-intro">
        <p className="poople-eyebrow">Four letters. One destination.</p>
        <h1>Poople Solver <span aria-hidden="true">💩</span></h1>
        <p>Find the shortest way to <strong>POOP</strong>, changing one letter at a time.
          Every word along the way must be in the dictionary.</p>
      </header>

      <form onSubmit={submit} className="poople-form">
        <label htmlFor="poople-word">Starting word</label>
        <div className="poople-input-row">
          <input id="poople-word" value={word} onChange={event => {
            request.current?.abort();
            setLoading(false);
            setResult(null);
            setError('');
            setWord(event.target.value);
          }} placeholder="LEAN" required pattern="[a-zA-Z]{4}"
          minLength={4} maxLength={4} autoComplete="off" autoCapitalize="characters"
          spellCheck={false} aria-describedby="poople-hint" />
          <button type="submit" disabled={loading}>{loading ? 'Finding paths…' : 'Find shortest paths'}</button>
        </div>
        <p id="poople-hint">Enter any four-letter word. Uppercase and lowercase both work.</p>
      </form>

      {error && <p className="poople-error" role="alert">{error}</p>}
      <div role="status" aria-live="polite">
        {loading && <p>Checking the dictionary and finding shortest paths…</p>}
        {result && result.minimumSteps === null && (
          <p className="poople-empty"><strong>{result.start}</strong> is a valid word, but no path to POOP exists in this dictionary.</p>
        )}
        {result && result.minimumSteps !== null && (
          <p className="poople-summary">
            <strong>{result.minimumSteps === 0 ? 'Already at POOP!' : `${result.minimumSteps} letter ${result.minimumSteps === 1 ? 'change' : 'changes'}`}</strong>
            {' · '}{result.totalPaths} shortest {result.totalPaths === '1' ? 'path' : 'paths'}
            {' · '}{result.minimumSteps + 1} rows per path, including the starting word.
          </p>
        )}
      </div>

      {result && result.paths.length > 0 && (
        <section aria-label="Shortest solutions" aria-busy={loading}>
          <p className="poople-legend">The highlighted, underlined letter changes from the previous row.</p>
          <div className="poople-paths">
            {result.paths.map((path, index) => (
              <figure className="poople-path" key={path.join('-')}>
                <figcaption>Path {index + 1}</figcaption>
                <ol aria-label={`Path ${index + 1}: ${path.join(' to ')}`}>
                  {path.map((step, row) => (
                    <li key={step} aria-label={`${step}${row === 0 ? ', starting word' : row === path.length - 1 ? ', destination' : ''}`}>
                      {step.split('').map((letter, column) => (
                        <span key={column} aria-hidden="true" className={[
                          'poople-tile', step === 'POOP' ? 'poople-target' : '',
                          row > 0 && letter !== path[row - 1][column] ? 'poople-changed' : '',
                        ].join(' ')}>{letter}</span>
                      ))}
                    </li>
                  ))}
                </ol>
              </figure>
            ))}
          </div>
          {result.nextOffset !== null && (
            <div className="poople-more">
              <p>Showing {result.paths.length} of {result.totalPaths} equally short paths.</p>
              <button type="button" disabled={loading} onClick={() => void solve(result.start, result.nextOffset!)}>
                {loading ? 'Loading…' : 'Show more paths'}
              </button>
            </div>
          )}
        </section>
      )}
      <footer>Inspired by <a href="https://poople.io/" target="_blank" rel="noreferrer">Poople</a>.
        {' '}Shortest paths depend on the words in this solver’s dictionary.</footer>
    </main>
  );
}
