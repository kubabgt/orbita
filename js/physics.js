// Deterministyczna fizyka Orbity: stały krok, więc ten sam strzał zawsze daje ten sam tor.

export const W = 1600, H = 900, DT = 1 / 120, MAX_T = 24;
export const V_MIN = 60, V_MAX = 420, SHIP_R = 7, STAR_R = 26;
const K = 2400; // siła ciągu na jednostkę powierzchni tarczy planety

// Ciało: x, y, r, kind: planet | hole | push | rock, opcjonalnie orbit: { of: indeks | x, y, R, T, ph }
const mu = b => (b.g ?? { planet: 1, hole: 5, push: -0.25, rock: 0 }[b.kind]) * K * b.r * b.r;

/** Pozycje wszystkich ciał w chwili t. */
export function place(level, t, out = []) {
  level.bodies.forEach((b, i) => {
    const o = b.orbit;
    let x = b.x, y = b.y;
    if (o) {
      const c = o.of !== undefined ? out[o.of] : o, a = (o.ph ?? 0) + t / o.T * Math.PI * 2;
      x = c.x + Math.cos(a) * o.R; y = c.y + Math.sin(a) * o.R;
    }
    out[i] = { x, y };
  });
  return out;
}

export class Flight {
  constructor(level, angle, speed) {
    this.level = level; this.t = 0; this.n = 0;
    this.x = level.ship.x; this.y = level.ship.y;
    this.vx = Math.cos(angle * Math.PI / 180) * speed; this.vy = Math.sin(angle * Math.PI / 180) * speed;
    this.mu = level.bodies.map(mu); this.pos = place(level, 0);
    this.stars = (level.stars ?? []).map(() => false);
    this.portal = false; this.end = null; this.hit = -1; this.jumped = null;
    this.accel();
  }
  accel() {
    let ax = 0, ay = 0;
    for (let i = 0; i < this.pos.length; i++) {
      if (!this.mu[i]) continue;
      const dx = this.pos[i].x - this.x, dy = this.pos[i].y - this.y, d2 = dx * dx + dy * dy, f = this.mu[i] / (d2 * Math.sqrt(d2));
      ax += dx * f; ay += dy * f;
    }
    this.ax = ax; this.ay = ay;
  }
  /** Jeden krok metodą skokową (leapfrog), która dobrze zachowuje energię na orbitach. */
  step() {
    if (this.end) return;
    const { level } = this, h = DT / 2;
    this.vx += this.ax * h; this.vy += this.ay * h;
    this.x += this.vx * DT; this.y += this.vy * DT;
    this.t = ++this.n * DT; place(level, this.t, this.pos);
    this.jumped = null;
    if (level.portals) {
      const [p, q] = level.portals, inP = near(this, p, p.r), inQ = near(this, q, q.r);
      if (!inP && !inQ) this.portal = false;
      else if (!this.portal) {
        const [a, b] = inP ? [p, q] : [q, p];
        this.jumped = [this.x, this.y]; this.x += b.x - a.x; this.y += b.y - a.y; this.portal = true;
      }
    }
    this.accel();
    this.vx += this.ax * h; this.vy += this.ay * h;
    for (let i = 0; i < this.pos.length; i++) if (near(this, this.pos[i], level.bodies[i].r + SHIP_R)) { this.end = 'crash'; this.hit = i; return; }
    this.stars.forEach((s, i) => { if (!s && near(this, level.stars[i], STAR_R)) this.stars[i] = true; });
    if (near(this, level.goal, level.goal.r)) this.end = 'goal';
    else if (this.x < -500 || this.x > W + 500 || this.y < -500 || this.y > H + 500) this.end = 'lost';
    else if (this.t >= MAX_T) this.end = 'time';
  }
  finish() { while (!this.end) this.step(); return this; }
}
export const near = (a, b, r) => { const dx = a.x - b.x, dy = a.y - b.y; return dx * dx + dy * dy < r * r; };

/** Punkty toru do narysowania podglądu; null oznacza przerwę (portal). */
export function predict(level, angle, speed, seconds) {
  const f = new Flight({ ...level, stars: [] }, angle, speed), pts = [[f.x, f.y]];
  while (!f.end && f.t < seconds) { f.step(); if (f.jumped) pts.push(null); if (f.n % 4 === 0 || f.jumped) pts.push([f.x, f.y]); }
  return pts;
}
