// Paint the distant shore once. The 640-pixel strip spans the widest playfield.
const span = 640;
const waterline = 213;

function brush(ctx: CanvasRenderingContext2D) {
  return (x: number, y: number, w: number, h: number, color: string | CanvasGradient) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
  };
}

function makeShore() {
  const strip = document.createElement('canvas');
  strip.width = span;
  strip.height = waterline;
  const rect = brush(strip.getContext('2d')!);
  const stone = '#fff4d6',
    shadow = '#94afbc',
    shade = '#c4d5d3';

  // Low brick and limestone blocks on the isthmus.
  for (let i = 0; i < 32; i++) {
    const x = i * 20;
    const y = 179 + ((i * 17 + i * i) % 18);
    rect(x, y, 20, 35, ['#c68d77', '#eac193', '#93afbe', '#da9d7a', '#acc4c1'][i % 5]);
    rect(x + 14, y, 6, 35, '#526a8c55');
    rect(x + 3, y - 3, 7, 3, '#88a4ac');
    rect(x, y, 20, 2, '#ffe2b0');
    for (let row = y + 4; row < 206; row += 5)
      for (let col = x + 2; col < x + 19; col += 5) rect(col, row, 3, 2, '#547f96');
  }

  // Wisconsin State Capitol: gold figure, lantern, ribbed dome and colonnade.
  const cx = span / 2;
  const band = (half: number, y: number, h: number, c: string) =>
    rect(cx - half, y, half * 2, h, c);
  band(1, 124, 7, '#d78c32');
  rect(cx - 2, 126, 4, 2, '#ffbb30');
  band(3, 131, 3, stone);
  band(3, 134, 5, shadow);
  rect(cx - 2, 134, 2, 5, stone);
  band(5, 139, 2, stone);
  for (let y = 0; y < 22; y++) {
    const r = Math.round(21 * Math.sqrt(1 - ((21 - y) / 22) ** 2));
    band(r, 141 + y, 1, shadow);
    rect(cx - r, 141 + y, r + 6, 1, stone);
    for (const rib of [-0.8, -0.45, 0.15, 0.55, 0.85]) rect(cx + r * rib, 141 + y, 2, 1, shade);
  }
  band(23, 163, 3, stone);
  band(21, 166, 15, '#7092a7');
  for (let x = -20; x <= 20; x += 4) rect(cx + x - 1, 167, 2, 13, stone);
  band(24, 180, 3, stone);
  band(47, 186, 19, shade);
  band(49, 185, 3, stone);
  for (let x = -44; x <= 44; x += 5) rect(cx + x, 190, 2, 10, shadow);
  band(23, 187, 19, '#7899ab');
  for (let x = -20; x <= 20; x += 5) rect(cx + x - 1, 188, 3, 16, stone);
  for (let j = 0; j < 9; j++) band(3 + j * 3, 178 + j, 1, j < 3 ? stone : shade);
  band(27, 187, 2, stone);

  for (let x = 0; x < span; x += 8) {
    const y = 197 + ((x * 7) % 11);
    rect(x, y, 8, 15, '#317c77');
    rect(x + 1, y - 3, 6, 7, '#64a667');
    rect(x + 1, y - 3, 4, 3, '#a0c65b');
  }
  rect(0, 210, span, 3, '#386e80');
  return strip;
}

export function createLakefront(ctx: CanvasRenderingContext2D) {
  const shore = makeShore();
  const rect = brush(ctx);
  const sky = ctx.createLinearGradient(0, 0, 0, waterline);
  sky.addColorStop(0, '#459cde');
  sky.addColorStop(0.72, '#9ae1ee');
  sky.addColorStop(1, '#fff1bc');
  const water = ctx.createLinearGradient(0, waterline, 0, 282);
  water.addColorStop(0, '#74d5d1');
  water.addColorStop(1, '#257da8');

  function sailboat(x: number, y: number) {
    rect(x - 11, y + 3, 23, 1, '#297fa0');
    rect(x - 10, y, 20, 2, '#bf5947');
    rect(x - 12, y - 1, 24, 1, '#fff5d7');
    rect(x, y - 24, 1, 23, '#587997');
    for (let j = 0; j < 10; j++) {
      rect(x - j - 1, y - 22 + j * 2, j + 1, 2, '#fffce5');
      rect(x + 2, y - 20 + j * 2, j, 2, j === 6 ? '#ff9264' : '#d6eef2');
    }
    rect(x + 1, y - 24, 5, 2, '#ff6856');
  }

  function drawLakefront(width: number, d: number, time: number, title: boolean) {
    rect(0, 0, width, waterline, sky);
    // Drifting banks of cumulus, with a warm sun over the lake.
    const sunX = Math.round(width * 0.24);
    for (let y = -19; y <= 19; y++) {
      const r = Math.round(Math.sqrt(400 - y * y));
      rect(sunX - r, 83 + y, 2 * r, 1, '#ffed9c');
    }
    for (let i = 0; i < 8; i++) {
      const x = ((i * 97 + span * 2 - ((d * 0.025 + time * 2) % 800)) % 800) - 100;
      const y = 32 + ((i * 53) % 115);
      rect(x, y, 78, 5, '#d4f4f6');
      rect(x + 7, y - 5, 60, 6, '#fffbe9');
      rect(x + 16, y - 11, 35, 7, '#fffbe9');
      rect(x + 24, y - 16, 20, 6, '#fffbe9');
      rect(x + 72, y + 8, 21, 2, '#e6ffff');
    }
    const center = Math.round(width * 0.81 - ((title ? 0 : d * 0.085) % span));
    rect(0, waterline, width, 69, water);
    for (let x = center - span; x < width + span / 2; x += span) {
      ctx.drawImage(shore, x - span / 2, 0);
      for (let j = 0; j < 13; j++) {
        const r = 17 - j;
        rect(x - r + Math.sin(time * 2 + j) * 4, 215 + j * 2, r * 2, 1, '#fff6ce88');
      }
    }
    for (let i = 0; i < 125; i++) {
      const y = 215 + ((i * 29) % 66);
      const speed = 0.09 + (y - 215) * 0.004;
      const x = ((i * 103 + span - ((d * speed) % span)) % span) - 20;
      rect(x, y, 3 + (i % 16), 1, Math.sin(time * 2 + i) > 0.8 ? '#fffbdc' : '#b8f6e477');
    }
    for (let x = width * 0.24 - ((d * 0.24 + time * 3) % 327); x < width + 15; x += 327)
      sailboat(Math.round(x), 232 + Math.round(Math.sin(time * 2)));
  }

  function drawPier(d: number) {
    rect(0, 282, 600, 18, '#533c48');
    for (let x = -Math.round(d % 32); x < 600; x += 32) {
      rect(x, 284, 30, 9, '#c57b4e');
      rect(x, 284, 30, 2, '#ffda86');
      rect(x + 3, 288, 2, 2, '#805040');
      rect(x + 10, 290, 16, 1, '#995341');
      rect(x, 294, 30, 5, '#865041');
    }
  }
  return { drawLakefront, drawPier };
}
