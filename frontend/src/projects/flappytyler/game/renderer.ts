import { createLakefront } from './lakefront';
import type p5 from 'p5';
import type { GameState } from '../types';

const ink = '#100b29',
  snow = '#fff9e3',
  mint = '#54ffce',
  gold = '#ffcb43';

export function createRenderer(p: p5, portrait: HTMLImageElement, state: GameState) {
  const ctx: CanvasRenderingContext2D = p.drawingContext;
  let width: number, mid: number, time: number;
  function pixelRect(x: number, y: number, w: number, h: number, c: string | CanvasGradient) {
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
  }
  const letters: Record<string, string> = {
    A: '0e11111f111111',
    B: '1e11111e11111e',
    C: '0f10101010100f',
    D: '1e11111111111e',
    E: '1f10101e10101f',
    F: '1f10101e101010',
    G: '0f10101711110f',
    H: '1111111f111111',
    I: '0e04040404040e',
    J: '0702020212120c',
    K: '11121418141211',
    L: '1010101010101f',
    M: '111b1515111111',
    N: '11191513111111',
    O: '0e11111111110e',
    P: '1e11111e101010',
    Q: '0e11111115120d',
    R: '1e11111e141211',
    S: '0f10100e01011e',
    T: '1f040404040404',
    U: '1111111111110e',
    V: '11111111110a04',
    W: '1111111515150a',
    X: '11110a040a1111',
    Y: '11110a04040404',
    Z: '1f01020408101f',
    0: '0e11131519110e',
    1: '040c040404040e',
    2: '1e01010e10101f',
    3: '1e01010e01011e',
    4: '02060a121f0202',
    5: '1f10101e01011e',
    6: '0e10101e11110e',
    7: '1f010204080808',
    8: '0e11110e11110e',
    9: '0e11110f01010e',
    '+': '0004041f040400',
    '/': '01010204081010',
    '-': '0000001f000000',
  };
  function label(
    value: string | number,
    x: number,
    y: number,
    s = 1,
    c: string | string[] = snow,
    edge = 1,
    bold = 0,
  ) {
    const str = String(value);
    const step = s * 6 + bold,
      left = Math.round(x - (step * str.length - s) / 2);
    function layer(d: number, dy: number, color: string | string[]) {
      for (let i = 0; i < str.length; i++) {
        const rows = letters[str[i]];
        if (!rows) continue;
        for (let j = 0; j < 7; j++) {
          const row = parseInt(rows.slice(j * 2, j * 2 + 2), 16);
          for (let k = 0; k < 5; k++)
            if (row & (16 >> k))
              pixelRect(
                left + i * step + k * s - d,
                y + j * s - d + dy,
                s + 2 * d + bold,
                s + 2 * d,
                Array.isArray(color) ? color[j] : color,
              );
        }
      }
    }
    if (edge) {
      layer(edge, bold ? 5 : 1, ink);
      layer(edge, 0, ink);
    }
    if (bold && edge) layer(0, 4, '#a43556');
    layer(0, 0, c);
  }
  function sparkle(x: number, y: number, c = snow, n = 3) {
    pixelRect(x - n, y, 2 * n + 1, 1, c);
    pixelRect(x, y - n, 1, 2 * n + 1, c);
    if (n > 2) pixelRect(x - 1, y - 1, 3, 3, c);
  }
  const { drawLakefront, drawPier } = createLakefront(ctx);
  function rack(x: number, y: number, dir: number) {
    ctx.save();
    ctx.translate(Math.round(x), y);
    ctx.scale(1, dir);
    pixelRect(-21, 0, 42, 300, ink);
    pixelRect(-19, 2, 38, 300, '#42476d');
    pixelRect(-18, 2, 2, 300, '#878bc0');
    pixelRect(16, 2, 2, 300, '#252444');
    pixelRect(-15, 4, 30, 300, '#080b20');
    for (let i = 6; i < 300; i += 13) {
      pixelRect(-14, i, 28, 11, '#242843');
      pixelRect(-14, i, 28, 1, '#69729a');
      pixelRect(-13, i + 2, 26, 7, '#101329');
      for (let k = -11; k < 1; k += 3) pixelRect(k, i + 3, 1, 5, '#383e60');
      pixelRect(4, i + 4, 3, 2, i % 2 ? mint : '#56bdff');
      pixelRect(9, i + 4, 2, 2, Math.sin(i * 2 + time * 4) > 0 ? gold : '#4a566a');
    }
    pixelRect(-19, 2, 38, 2, '#949cd0');
    pixelRect(-14, 2, 28, 1, '#e5e1ff');
    ctx.restore();
  }
  const mug = [
    '...###..###....',
    '..#www##www#...',
    '.##wwwwwwwww#..',
    '#wwwwwwwwwww#..',
    '#wbbwbbwwwbb#..',
    '.#ywwwoywyo###.',
    '.#yywyoyyyo#bw#',
    '.#ywyyoyyyo##w#',
    '.#ywyyooyyo##w#',
    '.#ywyoyyyyo#bw#',
    '.#yyyoyyyoo###.',
    '.#oooooooog#...',
    '.#wwbbbbbbw#...',
    '..#########....',
  ];
  function sprite(rows: string[], x: number, y: number, s: number, target = ctx) {
    const palette: Record<string, string> = {
      '#': ink,
      w: '#fffef4',
      b: '#aee4ff',
      y: gold,
      o: '#f89113',
      g: '#af512b',
    };
    rows.forEach((row, j) =>
      [...row].forEach((p, i) => {
        if (p === '.') return;
        target.fillStyle = palette[p];
        target.fillRect(Math.round(x) + i * s, Math.round(y) + j * s, s, s);
      }),
    );
  }
  function beer(x: number, y: number, s = 1) {
    sprite(mug, x - 7 * s, y - 7 * s, s);
    sparkle(x + 6 * s, y - 8 * s, gold, Math.sin(time * 6) > 0 ? 2 : 1);
  }
  // Rotate the whole wing as one sprite to avoid seams between its pixels.
  const wing = document.createElement('canvas');
  wing.width = 11;
  wing.height = 7;
  sprite(
    [
      '########...',
      '#wwwwwww##.',
      '.#wwwwwwww#',
      '.#bbwwwwww#',
      '..##wwwwww#',
      '...#bbwww#.',
      '....#####..',
    ],
    0,
    0,
    1,
    wing.getContext('2d')!,
  );

  // Both sizes use the same pixel grid. Enlarge the finished frame on the title
  // screen so rotating Tyler doesn't introduce finer, blurred edges.
  const frame = document.createElement('canvas');
  frame.width = frame.height = 88;
  const actor = frame.getContext('2d')!;
  actor.imageSmoothingEnabled = false;
  function tyler(x: number, y: number, s: number, angle: number) {
    actor.clearRect(0, 0, 88, 88);
    actor.save();
    actor.translate(44, 44);
    actor.rotate(angle);
    actor.drawImage(portrait, -34, -28, 68, 56);
    actor.translate(-16, 10);
    actor.rotate(Math.sin(time * 17) * 0.42);
    actor.drawImage(wing, -18, -8, 22, 14);
    actor.restore();
    ctx.drawImage(frame, Math.round(x) - 22 * s, Math.round(y) - 22 * s, 44 * s, 44 * s);
  }
  function controls() {
    const { best, sound, mode } = state;
    const extra = Math.max(0, String(best).length - 3) * 6;
    pixelRect(9, 9, 69 + extra, 23, ink);
    pixelRect(10, 10, 67 + extra, 20, '#292450');
    sprite(
      [
        '..#######..',
        '##wyyyyyy##',
        '#.#wyyyy#.#',
        '.##oyyyo##.',
        '...#ooo#...',
        '....#y#....',
        '...#yyy#...',
        '..#######..',
      ],
      15,
      16,
      1,
    );
    label('BEST', 42, 16, 1, gold, 0);
    label(best, 65 + extra / 2, 16, 1, snow, 0);
    const x = width - 31;
    pixelRect(x, 9, 22, 23, ink);
    pixelRect(x + 1, 10, 20, 20, '#343063');
    pixelRect(x + 5, 18, 4, 5, snow);
    for (let j = 0; j < 4; j++) pixelRect(x + 7 + j, 18 - j, 1, 5 + j * 2, snow);
    if (sound) {
      pixelRect(x + 13, 18, 1, 5, mint);
      pixelRect(x + 16, 17, 1, 7, mint);
      pixelRect(x + 15, 16, 1, 1, mint);
      pixelRect(x + 15, 24, 1, 1, mint);
    } else
      for (let j = 0; j < 5; j++) {
        pixelRect(x + 13 + j, 18 + j, 1, 1, gold);
        pixelRect(x + 13 + j, 22 - j, 1, 1, gold);
      }
    if (mode !== 'title') {
      pixelRect(x - 28, 9, 22, 23, ink);
      pixelRect(x - 27, 10, 20, 20, '#343063');
      if (mode === 'over') {
        pixelRect(x - 22, 15, 10, 10, snow);
      } else {
        pixelRect(x - 22, 15, 3, 10, snow);
        pixelRect(x - 15, 15, 3, 10, snow);
      }
    }
  }
  function button(txt: string) {
    pixelRect(mid - 60, 202, 120, 33, ink);
    pixelRect(mid - 57, 199, 114, 39, ink);
    pixelRect(mid - 57, 204, 114, 27, '#138280');
    pixelRect(mid - 54, 202, 108, 32, '#138280');
    pixelRect(mid - 57, 205, 114, 20, mint);
    pixelRect(mid - 54, 202, 108, 26, mint);
    pixelRect(mid - 53, 203, 106, 2, '#c5ffef');
    for (let i = 0; i < 6; i++) pixelRect(mid - 43 + i * 2, 209 + i, 2, 12 - i * 2, ink);
    label(txt, mid + 8, 208, 2, ink, 0, 1);
    label('TAP / CLICK / SPACE TO FLAP', mid, 251, 1, snow, 2);
  }
  function titleScreen() {
    const offset = Math.round(width * 0.125) - 14;
    rack(offset, 98, -1);
    rack(offset, 204, 1);
    rack(width - offset, 121, -1);
    rack(width - offset, 227, 1);
    const s = width < 354 ? 4 : 5;
    label(
      'FLAPPY',
      mid,
      78 - s * 7,
      s,
      [snow, snow, snow, snow, '#ffe8c2', '#ffdeae', '#ffbf84'],
      3,
      3,
    );
    label(
      'TYLER',
      mid,
      90,
      s,
      ['#fff593', '#ffeb65', gold, gold, '#ffad32', '#ff972b', '#ff8026'],
      3,
      4,
    );
    sparkle(mid - 19 * s - 16, 61, mint, 4);
    sparkle(mid + 19 * s + 16, 72, gold, 3);
    sparkle(mid - 17 * s - 10, 114, gold, 3);
    sparkle(mid + 17 * s + 11, 104, mint, 4);
    const y = 163 + Math.round(Math.sin(time * 3) * 3);
    for (let j = 0; j < 3; j++)
      pixelRect(mid - 80 + (j % 2) * 8, y - 6 + j * 7, 14 + j * 3, 2, '#fff9df');
    tyler(mid - 25, y, 2, -0.1);
    for (let j = 0; j < 3; j++) pixelRect(mid + 10 + j * 8, 165, 3, 3, snow);
    beer(mid + 55, 163 - Math.sin(time * 3) * 2, 2);
    sparkle(mid + 35, 148, gold);
    sparkle(mid + 72, 173, snow, 2);
    button('START');
  }

  return function render() {
    width = p.width;
    mid = Math.floor(width / 2);
    time = state.time;
    const { run, mode, pops } = state;
    const d = run ? run.distance : time * 6;
    drawLakefront(width, d, time, !run);
    if (!run) titleScreen();
    else {
      for (const r of run.racks) {
        rack(r.x, r.y - 42, -1);
        rack(r.x, r.y + 42, 1);
        if (!r.drunk) beer(r.x, r.y);
      }
      tyler(run.x, run.y, 1, run.v * 0.085);
      for (const p of pops) label('+' + p.points, p.x, p.y + p.life - 35, 1, gold);
      if (mode === 'play') label(run.score, mid, 14, 3, snow, 2);
      else {
        pixelRect(0, 0, width, 300, '#080521a8');
        if (mode === 'over') {
          label('GAME OVER', mid, 75, 4, gold, 3, 1);
          label('SCORE', mid - 41, 129, 1, mint);
          label('BEERS', mid + 41, 129, 1, mint);
          label(run.score, mid - 41, 146, 3);
          label(run.beers, mid + 41, 146, 3);
          button('RETRY');
        } else {
          label('PAUSED', mid, 96, 4, gold, 3, 1);
          button('RESUME');
        }
      }
    }

    drawPier(d);
    controls();
  };
}
