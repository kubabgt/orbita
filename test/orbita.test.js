import test from 'node:test';
import assert from 'node:assert/strict';
import { Flight, V_MAX, V_MIN } from '../js/physics.js';
import { LEVELS } from '../js/levels.js';

for (const l of LEVELS) test(`"${l.title}": zapisany strzał zdobywa cel i trzy gwiazdki`, () => {
  assert.equal(l.stars.length, 3);
  const [a, v] = l.solution; assert.ok(v >= V_MIN && v <= V_MAX);
  const f = new Flight(l, a, v).finish();
  assert.equal(f.end, 'goal'); assert.deepEqual(f.stars, [true, true, true]);
});
test('orbita kołowa pozostaje kołowa', () => {
  const r = 50, d = 200, v = Math.sqrt(2400 * r * r / d);
  const f = new Flight({ ship: { x: 800, y: 450 - d }, goal: { x: -9999, y: 0, r: 1 }, bodies: [{ kind: 'planet', x: 800, y: 450, r }] }, 0, v);
  for (let i = 0; i < 2400; i++) { f.step(); assert.ok(Math.abs(Math.hypot(f.x - 800, f.y - 450) - d) < 1); }
});
test('portal zachowuje prędkość', () => {
  const f = new Flight({ ship: { x: 100, y: 100 }, goal: { x: 1500, y: 800, r: 5 }, bodies: [], portals: [{ x: 300, y: 100, r: 40 }, { x: 900, y: 600, r: 40 }] }, 0, 200);
  while (!f.jumped) f.step();
  assert.ok(Math.abs(f.y - 600) < 1e-9 && f.x > 855 && f.x < 865); assert.equal(f.vx, 200);
  f.finish(); assert.equal(f.end, 'lost');
});
