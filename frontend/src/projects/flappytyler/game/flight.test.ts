import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Flight } from './flight.ts';

test('flaps reset velocity and free fall ends the run', () => {
  const f = new Flight(480);
  f.tick(480);
  f.flap();
  assert.equal(f.v, -4.55);
  for (let i = 0; i < 60; i++) if (!f.tick(480)) break;
  assert.ok(f.y > 272);
});
for (const [offset, alive, score] of [
  [0, true, 3],
  [27, true, 1],
  [34, false, 0],
  [-34, false, 0],
] as const) {
  test('rack crossing at vertical offset ' + offset, () => {
    const f = new Flight(480);
    f.racks[0].x = f.x + 38;
    let total = 0,
      active = true;
    for (let i = 0; i < 52 && active; i++) {
      f.y = 139 + offset;
      f.v = -0.29;
      active = f.tick(480, (n) => (total += n));
    }
    assert.equal(active, alive);
    assert.equal(f.score, score);
    assert.equal(total, score);
    assert.equal(f.beers, offset === 0 ? 1 : 0);
  });
}

function seededRandom(seed: number) {
  return () => {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
}

test('larger moves become more frequent without long flat stretches', () => {
  const random = seededRandom(42);
  let early = 0,
    late = 0;
  for (let i = 0; i < 200; i++) {
    const f = new Flight(480, random);
    let previous = f.racks[0].y,
      small = 0;
    for (let n = 0; n < 40; n++) {
      const y = f.nextHeight(previous);
      const shift = Math.abs(y - previous);
      assert.ok(y >= 75 && y <= 207);
      assert.ok(shift <= 108);
      if (n === 0) assert.ok(shift <= 60);
      small = shift < 24 ? small + 1 : 0;
      assert.ok(small <= 2);
      if (shift >= 48 && n < 10) early++;
      if (shift >= 48 && n >= 30) late++;
      previous = y;
    }
  }
  assert.ok(late > early * 1.5);
  assert.ok(late < 2000, 'some easier moves remain at full difficulty');
});

test('a flap-only pilot can clear long courses including extreme shifts', () => {
  for (const width of [300, 480, 600]) {
    for (let seed = 0; seed < 20; seed++) {
      const f = new Flight(width, seededRandom(seed));
      let cleared = 0;
      for (let t = 0; t < 9100; t++) {
        // Aim for the next opening once the current rack is behind Tyler.
        const target = f.racks.find((r) => r.x >= f.x - 31);
        assert.ok(target);
        if (f.y >= target.y + 14 && f.v > -1.4) f.flap();
        const alive = f.tick(width, (points) => {
          if (points === 1) cleared++;
        });
        assert.ok(alive, 'collision at tick ' + t + ' for seed ' + seed);
      }
      assert.ok(cleared >= 100);
    }
  }
});
