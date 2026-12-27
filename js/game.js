import { DT, Flight, H, V_MAX, V_MIN, W, place, predict } from './physics.js';
import { LEVELS } from './levels.js';

const $ = id => document.getElementById(id), cv = $('c'), g = cv.getContext('2d');
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('orbita.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('orbita.' + k, JSON.stringify(v)); } catch { /* tryb prywatny */ } } };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const best = store.get('best', {});
const COL = [['#ff7a59', '#d9503f'], ['#6fd3b4', '#3a9c8b'], ['#ffd27a', '#e0a040'], ['#c795f0', '#8d5fc0']];

let li = 0, level, angle, speed, flight = null, trail = [], ghosts = [], bits = [], tries = 0, aim = null, state = 'aim', acc = 0, last = 0, path = null, sound = store.get('sound', true), audio;

/* ---------- dźwięk ---------- */
function beep(freqs, len = 0.12, type = 'sine', vol = 0.12) {
  if (!sound) return;
  audio ??= new AudioContext();
  freqs.forEach((f, i) => {
    const o = audio.createOscillator(), a = audio.createGain(), t = audio.currentTime + i * len * 0.7;
    o.type = type; o.frequency.value = f; a.gain.setValueAtTime(vol, t); a.gain.exponentialRampToValueAtTime(0.001, t + len * 2);
    o.connect(a).connect(audio.destination); o.start(t); o.stop(t + len * 2);
  });
}

/* ---------- przebieg gry ---------- */
function open(i) {
  li = i; level = LEVELS[i]; ghosts = []; tries = 0; store.set('last', i);
  angle = Math.round(Math.atan2(level.goal.y - level.ship.y, level.goal.x - level.ship.x) * 180 / Math.PI + 360) % 360; speed = 240;
  $('title').textContent = `${i + 1}. ${level.title}`; $('tip').textContent = level.tip; ready();
}
function ready(text) { state = 'aim'; flight = null; trail = []; setAim(angle, speed); $('fire').textContent = 'Start'; $('msg').textContent = text ?? 'Przeciągnij po planszy, żeby wycelować'; }
function setAim(a, v) {
  angle = ((Math.round(a) % 360) + 360) % 360; speed = Math.min(V_MAX, Math.max(V_MIN, Math.round(v / 5) * 5 || V_MIN));
  if (document.activeElement !== $('ang')) $('ang').value = angle;
  if (document.activeElement !== $('spd')) $('spd').value = speed;
  path = predict(level, angle, speed, level.look);
}
function fire() {
  if (state === 'won') return open((li + 1) % LEVELS.length);
  if (state === 'fly') { ghosts.push(trail); return ready('Lot przerwany'); }
  flight = new Flight(level, angle, speed); trail = [[flight.x, flight.y]]; state = 'fly'; tries++; acc = 0;
  $('fire').textContent = 'Przerwij'; $('msg').textContent = ''; beep([180, 260], 0.08, 'triangle');
}
const starText = n => '★'.repeat(n) + '☆'.repeat(3 - n);
function ended() {
  const n = flight.stars.filter(Boolean).length;
  if (flight.end === 'goal') {
    state = 'won'; best[level.id] = Math.max(best[level.id] ?? 0, n); store.set('best', best);
    burst(flight.x, flight.y, '#ffd27a'); beep([523, 659, 784, 1047]);
    $('msg').textContent = `Cel osiągnięty ${starText(n)} Próby: ${tries}`; $('fire').textContent = li + 1 < LEVELS.length ? 'Następny' : 'Od początku';
    return;
  }
  ghosts.push(trail); if (ghosts.length > 3) ghosts.shift();
  if (flight.end === 'crash') { burst(flight.x, flight.y, '#ff7a59'); beep([120, 70], 0.16, 'sawtooth', 0.07); }
  ready({ crash: 'Zderzenie. Popraw kąt albo prędkość.', lost: 'Sonda uciekła w kosmos.', time: 'Skończyło się zasilanie sondy.' }[flight.end]);
}
function burst(x, y, c) { if (!calm) for (let i = 0; i < 36; i++) { const a = Math.random() * 7, v = 40 + Math.random() * 220; bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, c }); } }

/* ---------- rysowanie ---------- */
let S = 1, turned = false;
function fit() {
  const d = Math.min(devicePixelRatio || 1, 2), w = cv.clientWidth, h = cv.clientHeight;
  cv.width = w * d; cv.height = h * d; turned = h > w * 1.1; // na telefonie w pionie obracamy świat
  S = Math.min(w / (turned ? H : W), h / (turned ? W : H));
  g.setTransform(d, 0, 0, d, w / 2 * d, h / 2 * d);
  if (turned) g.rotate(Math.PI / 2);
  g.scale(S, S); g.translate(-W / 2, -H / 2);
}
new ResizeObserver(fit).observe(cv);
const world = e => { const r = cv.getBoundingClientRect(); let x = (e.clientX - r.left - r.width / 2) / S, y = (e.clientY - r.top - r.height / 2) / S; if (turned) [x, y] = [y, -x]; return [x + W / 2, y + H / 2]; };
const disc = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const ring = (x, y, r, c, w = 2) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); };
const rnd = n => { const v = Math.sin(n * 127.1) * 43758.5; return v - Math.floor(v); };
const dust = Array.from({ length: 190 }, (_, i) => [rnd(i + 1) * 2600 - 500, rnd(i + 500) * 1900 - 500, 0.7 + rnd(i + 999) ** 3 * 2.4]);

function body(b, p, i, t) {
  const { x, y } = p, r = b.r;
  if (b.kind === 'planet') {
    const [c, d] = COL[i % 4];
    for (let k = 1; k < 4; k++) ring(x, y, r + k * r * 0.45, `rgba(255,240,220,${0.13 - k * 0.03})`);
    disc(x, y, r, c); g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.clip();
    g.fillStyle = d; g.beginPath(); g.ellipse(x - r * 0.2, y - r * 0.35, r * 1.3, r * 0.13, -0.3, 0, 7); g.ellipse(x + r * 0.1, y + r * 0.1, r * 1.3, r * 0.1, -0.3, 0, 7); g.fill();
    g.fillStyle = 'rgba(42,24,54,.45)'; g.beginPath(); g.arc(x, y, r * 1.02, 0, Math.PI * 2); g.moveTo(x + r * 0.72, y - r * 0.35); g.arc(x - r * 0.4, y - r * 0.35, r * 1.12, 0, Math.PI * 2); g.fill('evenodd'); g.restore();
  } else if (b.kind === 'hole') {
    for (let k = 5; k > 0; k--) { g.strokeStyle = `rgba(255,210,122,${0.75 - k * 0.13})`; g.lineWidth = 5; g.beginPath(); const a = t * 2 / k + k; g.arc(x, y, r + k * 11, a, a + 4.2); g.stroke(); }
    disc(x, y, r, '#0c0512');
  } else if (b.kind === 'push') {
    g.fillStyle = '#fff0dc'; g.beginPath();
    for (let k = 0; k < 32; k++) { const a = k / 32 * Math.PI * 2 + t * 0.3, q = r + (k % 2 ? 26 : 6); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); disc(x, y, r * 0.8, '#ffd27a');
  } else {
    g.fillStyle = '#7b5f86'; g.beginPath(); for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2 + i, q = r * (0.9 + 0.14 * Math.sin(k * 5 + i)); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill();
    disc(x - r * 0.25, y - r * 0.2, r * 0.2, '#62496d'); disc(x + r * 0.3, y + r * 0.25, r * 0.13, '#62496d');
  }
}
function star(x, y, r, c) { g.fillStyle = c; g.beginPath(); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5 - Math.PI / 2, q = k % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); }
function line(pts, c, w) { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = 'round'; g.beginPath(); let pen = false; for (const p of pts) { if (!p) { pen = false; continue; } pen ? g.lineTo(...p) : g.moveTo(...p); pen = true; } g.stroke(); }

function draw(now) {
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#2a1836'; g.fillRect(0, 0, cv.width, cv.height); g.restore();
  for (const [x, y, r] of dust) disc(x, y, r, 'rgba(255,240,220,.4)');
  const t = flight?.t ?? 0, pos = place(level, t);
  level.bodies.forEach((b, i) => { if (b.orbit) { const c = b.orbit.of !== undefined ? pos[b.orbit.of] : b.orbit; g.setLineDash([4, 10]); ring(c.x, c.y, b.orbit.R, 'rgba(255,240,220,.3)'); g.setLineDash([]); } });
  ghosts.forEach((q, i) => line(q, `rgba(255,240,220,${0.12 + 0.07 * i})`, 2));
  const pulse = calm ? 0 : Math.sin(now / 350) * 4;
  disc(level.goal.x, level.goal.y, level.goal.r, 'rgba(111,211,180,.18)'); ring(level.goal.x, level.goal.y, level.goal.r + pulse, '#6fd3b4', 5); ring(level.goal.x, level.goal.y, level.goal.r * 0.5, '#6fd3b4', 3);
  level.portals?.forEach((p, i) => { for (let k = 0; k < 3; k++) { g.strokeStyle = i ? '#c795f0' : '#8fc7ff'; g.lineWidth = 5; const a = (calm ? 0 : now / 500) * (i ? -1 : 1) + k * 2.1; g.beginPath(); g.arc(p.x, p.y, p.r - k * 11, a, a + 4.4); g.stroke(); } });
  level.bodies.forEach((b, i) => body(b, pos[i], i, calm ? 0 : now / 1000));
  level.stars.forEach((s, i) => { if (!flight?.stars[i]) star(s.x, s.y, 17, '#ffd27a'); });
  if (state === 'aim') {
    path.forEach((p, i) => { if (p && i % 4 === 0) disc(p[0], p[1], Math.max(1.8, 5 - i / path.length * 3), '#fff0dc'); });
    if (aim) { const a = angle * Math.PI / 180; line([[level.ship.x, level.ship.y], [level.ship.x + Math.cos(a) * speed * 0.6, level.ship.y + Math.sin(a) * speed * 0.6]], '#ff7a59', 5); }
  }
  if (trail.length > 1) line(trail, '#ff7a59', 4);
  const s = flight ?? level.ship, a = flight ? Math.atan2(flight.vy, flight.vx) : angle * Math.PI / 180;
  g.save(); g.translate(s.x, s.y); g.rotate(a); g.fillStyle = '#fff0dc'; g.beginPath(); g.moveTo(19, 0); g.lineTo(-11, 11); g.lineTo(-5, 0); g.lineTo(-11, -11); g.fill(); g.restore();
  for (const b of bits) { g.globalAlpha = Math.max(0, b.life); disc(b.x, b.y, 4, b.c); } g.globalAlpha = 1;
}
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (state === 'fly') {
    acc += dt * 1.25;
    while (acc >= DT && !flight.end) {
      const had = flight.stars.filter(Boolean).length; flight.step(); acc -= DT;
      if (flight.jumped) { trail.push(flight.jumped, null); beep([700, 350], 0.06); }
      if (flight.n % 3 === 0 || flight.jumped) trail.push([flight.x, flight.y]);
      if (flight.stars.filter(Boolean).length > had) beep([880, 1175], 0.07);
    }
    if (flight.end) ended();
  }
  bits = bits.filter(b => { b.x += b.vx * dt; b.y += b.vy * dt; return (b.life -= dt * 1.3) > 0; });
  draw(now);
}

/* ---------- sterowanie ---------- */
const drag = e => { const [x, y] = world(e), dx = x - level.ship.x, dy = y - level.ship.y; setAim(Math.atan2(dy, dx) * 180 / Math.PI, Math.hypot(dx, dy) / 0.9); };
cv.addEventListener('pointerdown', e => { if (state !== 'aim') return; aim = e.pointerId; cv.setPointerCapture(aim); drag(e); $('msg').textContent = 'Im dalej od sondy, tym szybciej'; });
cv.addEventListener('pointermove', e => { if (aim === e.pointerId && state === 'aim') drag(e); });
for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => (aim = null));
$('fire').onclick = fire;
$('ang').oninput = e => { if (state === 'aim' && e.target.value) setAim(+e.target.value, speed); };
$('spd').oninput = e => { if (state === 'aim' && e.target.value) setAim(angle, +e.target.value); };
for (const i of ['ang', 'spd']) $(i).onblur = () => { $('ang').value = angle; $('spd').value = speed; };
addEventListener('keydown', e => {
  if ($('menu').open || /INPUT|BUTTON/.test(e.target.tagName)) return;
  const k = e.key, m = e.shiftKey ? 5 : 1;
  if (k === ' ' || k === 'Enter') { e.preventDefault(); fire(); }
  else if (state === 'aim' && k.startsWith('Arrow')) { e.preventDefault(); setAim(angle + (k === 'ArrowRight' ? m : k === 'ArrowLeft' ? -m : 0), speed + (k === 'ArrowUp' ? 5 * m : k === 'ArrowDown' ? -5 * m : 0)); }
});
function menu() {
  $('grid').innerHTML = LEVELS.map((l, i) => `<button data-i="${i}" aria-current="${i === li}">${i + 1}. ${l.title}<span>${l.id in best ? starText(best[l.id]) : 'nowy'}</span></button>`).join('');
  $('menu').showModal();
}
$('levelsBtn').onclick = menu;
$('grid').onclick = e => { const b = e.target.closest('button'); if (b) { open(+b.dataset.i); $('menu').close(); } };
$('sound').onclick = () => { sound = !sound; store.set('sound', sound); $('sound').setAttribute('aria-pressed', sound); };
$('sound').setAttribute('aria-pressed', sound);
open(LEVELS[store.get('last', 0)] ? store.get('last', 0) : 0); fit(); requestAnimationFrame(frame);
