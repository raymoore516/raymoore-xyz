import { useEffect, useRef, useState } from 'react';
import spriteUrl from '../assets/tyler-sprite.png';

export default function GameCanvas() {
  const container = useRef<HTMLDivElement>(null);
  const rules = useRef<HTMLDialogElement>(null);
  const game = useRef<ReturnType<typeof import('../game/sketch').startGame> | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const host = container.current!;
    host.focus({ preventScroll: true });
    let cancelled = false;
    const portrait = new Image();
    portrait.src = spriteUrl;
    Promise.all([import('../game/sketch'), portrait.decode()])
      .then(([{ startGame }]) => {
        if (!cancelled) game.current = startGame(host, portrait);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
      game.current?.stop();
      game.current = null;
    };
  }, []);

  if (failed) return <p role="alert">Flappy Tyler couldn't load. Refresh to try again.</p>;
  return (
    <>
      <div
        ref={container}
        className="game-canvas"
        tabIndex={0}
        role="group"
        aria-label="Tap, click or press Space to flap. Dodge server racks and collect beer. M toggles sound. P pauses."
      >
        <button
          type="button"
          className="score-info"
          aria-label="How scoring works"
          aria-haspopup="dialog"
          onClick={() => {
            game.current?.pauseIfPlaying();
            rules.current?.showModal();
          }}
        >
          <svg viewBox="0 0 16 16" aria-hidden="true" fill="currentColor">
            <path d="M7 2h2v2H7zM5 6h4v6h2v2H5v-2h2V8H5z" />
          </svg>
        </button>
      </div>
      <dialog
        ref={rules}
        className="score-rules"
        aria-labelledby="score-heading"
        onClose={() => container.current?.focus({ preventScroll: true })}
      >
        <h2 id="score-heading">How to score</h2>
        <p>
          <strong>+1</strong> Fly through a server rack.
        </p>
        <p>
          <strong>+2</strong> Collect a beer.
        </p>
        <p>
          Grab the beer and clear the same rack for <b>3 points total.</b>
        </p>
        <form method="dialog">
          <button>Got it</button>
        </form>
      </dialog>
    </>
  );
}
