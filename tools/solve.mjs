// Szuka dla każdego poziomu ciekawego toru do celu i rozkłada na nim trzy gwiazdki.
// Dzięki temu komplet gwiazdek zawsze da się zdobyć jednym strzałem. 
// Użycie: node tools/solve.mjs [id poziomu ...]   (bez argumentów liczy wszystkie)
import { writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { Worker, isMainThread, parentPort } from 'node:worker_threads';
import { STARS } from '../js/stars.js';
import { RAW } from '../js/levels.js';
import { Flight, V_MIN, V_MAX, W, H, near } from '../js/physics.js';

function solve(level) {
  const wins = new Map();
  for (let a = 0; a < 360; a += 1) for (let v = V_MIN; v <= V_MAX; v += 5) if (new Flight(level, a, v).finish().end === 'goal') wins.set(a + ':' + v, [a, v]);
  let best = null;
  for (const [a, v] of wins.values()) {
    let robust = 0;
    for (const [da, dv] of [[1, 0], [-1, 0], [0, 5], [0, -5], [1, 5], [-1, -5], [1, -5], [-1, 5]]) robust += wins.has((a + da + 360) % 360 + ':' + (v + dv));
    if (robust < 2) continue;
    const f = new Flight(level, a, v), path = []; let turn = 0, inside = true, dir = Math.atan2(f.vy, f.vx);
    while (!f.end) {
      f.step(); path.push([f.x, f.y]);
      const d = Math.atan2(f.vy, f.vx); turn += Math.abs(Math.atan2(Math.sin(d - dir), Math.cos(d - dir))); dir = d;
      if (f.x < 30 || f.y < 30 || f.x > W - 30 || f.y > H - 30) inside = false;
    }
    if (!inside || f.t > 14) continue;
    const stars = [0.3, 0.56, 0.82].map(k => path[Math.floor(path.length * k)].map(Math.round)).map(([x, y]) => ({ x, y }));
    const clear = stars.every((s, i) => level.bodies.every(b => b.orbit || !near(s, b, b.r + 34)) && !near(s, level.goal, level.goal.r + 40) && !near(s, level.ship, 90)
      && (level.portals ?? []).every(p => !near(s, p, p.r + 34)) && stars.every((o, j) => i === j || !near(s, o, 90)));
    if (!clear) continue;
    const score = Math.min(turn, 6) + robust * 0.35 - Math.max(0, f.t - 9) * 0.4;
    if (!best || score > best.score) best = { score, robust, turn, t: f.t, stars, solution: [a, v] };
  }
  const log = [level.id.padEnd(9), 'trafień', String(wins.size).padStart(4), best ? `wybrano ${best.solution} odporność ${best.robust} skręt ${best.turn.toFixed(1)} czas ${best.t.toFixed(1)}` : 'BRAK'].join(' ');
  return { id: level.id, log, found: best && { stars: best.stars, solution: best.solution } };
}

if (isMainThread) {
  const ids = process.argv.slice(2), queue = RAW.filter(l => !ids.length || ids.includes(l.id)).map(l => l.id), found = { ...STARS };
  const pool = Math.min(queue.length, 6, Math.max(1, availableParallelism() >> 1));
  await Promise.all(Array.from({ length: pool }, () => new Promise((done, fail) => {
    const w = new Worker(new URL(import.meta.url));
    const next = () => queue.length ? w.postMessage(queue.shift()) : (w.terminate(), done());
    w.on('message', r => { console.log(r.log); if (r.found) found[r.id] = r.found; else delete found[r.id]; next(); });
    w.on('error', fail); next();
  })));
  const out = Object.fromEntries(RAW.filter(l => found[l.id]).map(l => [l.id, found[l.id]]));
  writeFileSync(new URL('../js/stars.js', import.meta.url), `// Plik generowany przez tools/solve.mjs\nexport const STARS = ${JSON.stringify(out, null, 1)};\n`);
} else parentPort.on('message', id => parentPort.postMessage(solve(RAW.find(l => l.id === id))));
