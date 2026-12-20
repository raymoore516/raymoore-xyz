import p5 from 'p5';
import type { GameState } from '../types';
import { GameAudio } from './audio';
import { Flight } from './flight';
import { createRenderer } from './renderer';

const bestKey = 'flappy-tyler.best';

export function startGame(host: HTMLDivElement, portrait: HTMLImageElement) {
  const audio = new GameAudio();
  const events = new AbortController();
  const { signal } = events;
  const state: GameState = { mode: 'title', time: 0, best: 0, sound: true, pops: [] };
  try {
    state.best = Number(localStorage.getItem(bestKey)) || 0;
  } catch {
    // Storage can be disabled. Keep the session score in memory.
  }

  function pauseIfPlaying() {
    if (state.mode === 'play') state.mode = 'paused';
  }

  const game = new p5((p) => {
    let render: () => void;
    let ticks = 0;
    let ended = 0;

    function resize() {
      const { clientWidth, clientHeight } = host;
      if (!clientWidth || !clientHeight) return;
      // Keep the course width fixed during a run, even on device rotation.
      const width =
        state.mode === 'title'
          ? p.constrain(Math.round((clientWidth / clientHeight) * 300), 300, 600)
          : p.width;
      p.resizeCanvas(width, 300, true);
      p.noSmooth();
      const scale = Math.min(clientWidth / width, clientHeight / 300);
      const canvas: HTMLCanvasElement = p.drawingContext.canvas;
      // Keep the HTML scoring button aligned with the canvas HUD, including letterboxing.
      host.style.setProperty('--hud-size', 22 * scale + 'px');
      host.style.setProperty('--hud-top', (clientHeight - 300 * scale) / 2 + 9 * scale + 'px');
      host.style.setProperty('--hud-right', (clientWidth - width * scale) / 2 + 65 * scale + 'px');
      canvas.style.width = width * scale + 'px';
      canvas.style.height = 300 * scale + 'px';
    }

    function toggleSound() {
      state.sound = !state.sound;
      if (state.sound) {
        audio.unlock();
        audio.tone(550, 890, 0.08);
      } else audio.close();
    }

    function pause() {
      if (state.mode === 'play') state.mode = 'paused';
      else if (state.mode === 'paused') state.mode = 'play';
      ticks = 0;
    }

    function action() {
      if (state.sound) audio.unlock();
      if (state.mode === 'paused') return pause();
      if (state.mode === 'over' && p.millis() - ended < 360) return;
      if (!state.run || state.mode === 'over') {
        state.run = new Flight(p.width);
        state.mode = 'play';
        state.pops = [];
        ticks = 0;
      }
      state.run.flap();
      audio.tone(310, 720, 0.095);
    }

    p.setup = () => {
      p.createCanvas(480, 300);
      p.pixelDensity(2);
      resize();
      render = createRenderer(p, portrait, state);
      const observer = new ResizeObserver(resize);
      observer.observe(host);
      signal.addEventListener('abort', () => observer.disconnect());
      const canvas: HTMLCanvasElement = p.drawingContext.canvas;
      // Touch starts the flap immediately, but audio may need a release gesture.
      const resumeAudio = () => audio.resume();
      canvas.addEventListener('pointerup', resumeAudio, { signal });
      canvas.addEventListener('touchend', resumeAudio, { signal });
      canvas.addEventListener(
        'pointerdown',
        (event) => {
          event.preventDefault();
          host.focus({ preventScroll: true });
          const rect = canvas.getBoundingClientRect();
          const x = ((event.clientX - rect.left) * p.width) / rect.width;
          const y = ((event.clientY - rect.top) * 300) / rect.height;
          if (y < 36 && x > p.width - 37) toggleSound();
          else if (y < 36 && x > p.width - 66 && state.mode !== 'title') {
            if (state.mode === 'over') {
              state.run = undefined;
              state.mode = 'title';
              resize();
            } else pause();
          } else action();
        },
        { signal },
      );
      window.addEventListener(
        'keydown',
        (event) => {
          if (event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
          if (event.target !== document.body && event.target !== host && event.target !== canvas)
            return;
          if (['Space', 'ArrowUp', 'Enter'].includes(event.code)) {
            event.preventDefault();
            action();
          }
          if (event.code === 'KeyM') toggleSound();
          if (['KeyP', 'Escape'].includes(event.code)) pause();
        },
        { signal },
      );
      window.addEventListener('blur', pauseIfPlaying, { signal });
    };

    function reward(points: number) {
      const run = state.run!;
      state.pops.push({ x: run.x - 26, y: run.y - 20, points, life: 35 });
      if (points === 2) {
        audio.tone(880, 880, 0.08);
        audio.tone(1320, 1320, 0.14, 0.07);
      } else audio.tone(660, 660, 0.1);
      if (run.score > state.best) {
        state.best = run.score;
        try {
          localStorage.setItem(bestKey, String(state.best));
        } catch {
          // The in-memory score still works.
        }
      }
    }

    p.draw = () => {
      const dt = Math.min(p.deltaTime, 80) / 1000;
      if (state.mode !== 'paused') state.time += dt;
      if (state.mode === 'play' && state.run) {
        // Simulate at 60 Hz independently of the display refresh rate.
        ticks += dt * 60;
        while (ticks >= 1) {
          ticks--;
          state.pops = state.pops.filter((pop) => --pop.life > 0);
          if (!state.run.tick(p.width, reward)) {
            state.mode = 'over';
            ended = p.millis();
            audio.tone(230, 40, 0.4);
            break;
          }
        }
      }
      render();
    };
  }, host);

  return {
    pauseIfPlaying,
    stop() {
      events.abort();
      game.remove();
      audio.close();
    },
  };
}
