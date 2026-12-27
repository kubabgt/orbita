import { STARS } from './stars.js';
// look = ile sekund toru widać przy celowaniu
const p = (x, y, r, extra) => ({ kind: 'planet', x, y, r, ...extra });
const hole = (x, y, r) => ({ kind: 'hole', x, y, r });
const push = (x, y, r) => ({ kind: 'push', x, y, r });
const rock = (x, y, r) => ({ kind: 'rock', x, y, r });
const ship = (x, y) => ({ x, y });
const goal = (x, y, r = 46) => ({ x, y, r });

export const RAW = [
  { id: 'start', title: 'Pierwszy skręt', tip: 'Przeciągnij od sondy, żeby wycelować. Planeta ugnie tor lotu.', look: 3, ship: ship(180, 640), goal: goal(1400, 640), bodies: [p(800, 640, 80)] },
  { id: 'nad', title: 'Za plecami', tip: 'Cel leży dokładnie za planetą. Okrąż ją.', look: 2.6, ship: ship(250, 450), goal: goal(1120, 450), bodies: [p(840, 450, 110)] },
  { id: 'dwie', title: 'Slalom', tip: 'Dwie planety, jeden płynny tor.', look: 2.4, ship: ship(150, 250), goal: goal(1450, 650), bodies: [p(550, 520, 85), p(1050, 330, 85)] },
  { id: 'nawrot', title: 'Nawrotka', tip: 'Cel jest tuż obok, ale dzieli was ściana skał.', look: 2.2, ship: ship(250, 300), goal: goal(250, 620), bodies: [p(1000, 460, 120), rock(120, 460, 50), rock(230, 460, 55), rock(345, 460, 55), rock(455, 460, 50), rock(560, 460, 48)] },
  { id: 'ksiezyc', title: 'Księżyc', tip: 'Zegar rusza w chwili startu, a księżyc razem z nim.', look: 2.2, ship: ship(160, 760), goal: goal(1400, 180), bodies: [p(800, 450, 100), p(0, 0, 42, { g: 1.6, orbit: { of: 0, R: 260, T: 7, ph: 2 } })] },
  { id: 'odpych', title: 'Nieproszony gość', tip: 'Jasne gwiazdy odpychają.', look: 2.2, ship: ship(160, 450), goal: goal(1400, 420), bodies: [push(600, 380, 70), p(1000, 600, 85)] },
  { id: 'brama', title: 'Furtka', tip: 'Portal przenosi sondę i zachowuje jej prędkość.', look: 2.4, ship: ship(180, 200), goal: goal(1400, 740), portals: [{ x: 620, y: 700, r: 44 }, { x: 1080, y: 180, r: 44 }], bodies: [p(420, 450, 80), rock(850, 100, 55), rock(850, 215, 62), rock(850, 335, 60), rock(850, 455, 62), rock(850, 575, 60), rock(850, 695, 62), rock(850, 810, 55), p(1150, 520, 75)] },
  { id: 'dziura', title: 'Czarna dziura', tip: 'Mała tarcza, ogromna siła. Przyda się jako proca.', look: 2, ship: ship(200, 160), goal: goal(260, 740), bodies: [hole(1000, 450, 38), rock(420, 450, 70), rock(250, 450, 70), rock(80, 450, 70)] },
  { id: 'binar', title: 'Podwójna gwiazda', tip: 'Dwie masy tańczą wokół wspólnego środka.', look: 2, ship: ship(130, 450), goal: goal(1470, 450), bodies: [p(0, 0, 62, { g: 1.4, orbit: { x: 800, y: 450, R: 170, T: 6, ph: 1.2 } }), p(0, 0, 62, { g: 1.4, orbit: { x: 800, y: 450, R: 170, T: 6, ph: 4.34 } })] },
  { id: 'pas', title: 'Pas planetoid', tip: 'Skały nie przyciągają, ale nie wybaczają.', look: 1.9, ship: ship(140, 780), goal: goal(1450, 140), bodies: [p(520, 420, 85), p(1130, 520, 85), rock(760, 120, 34), rock(800, 230, 40), rock(830, 350, 34), rock(850, 620, 40), rock(860, 740, 36), rock(850, 850, 40)] },
  { id: 'wahadlo', title: 'Uwaga, ruch', tip: 'Trzy księżyce krążą w różnym tempie.', look: 1.8, ship: ship(140, 450), goal: goal(1460, 300), bodies: [p(780, 450, 90), p(0, 0, 30, { g: 2, orbit: { of: 0, R: 190, T: 4, ph: 0 } }), p(0, 0, 34, { g: 2, orbit: { of: 0, R: 300, T: -7, ph: 2 } }), p(0, 0, 28, { g: 2, orbit: { of: 0, R: 400, T: 11, ph: 4 } })] },
  { id: 'final', title: 'Do domu', tip: 'Wszystko naraz. Powodzenia.', look: 1.8, ship: ship(120, 130), goal: goal(1460, 760, 50), portals: [{ x: 330, y: 760, r: 42 }, { x: 1000, y: 130, r: 42 }], bodies: [hole(520, 420, 32), push(1010, 690, 45), p(1230, 400, 75), p(0, 0, 24, { g: 1, orbit: { of: 2, R: 150, T: 5, ph: 1 } }), rock(780, 690, 60), rock(780, 820, 60)] },
];
export const LEVELS = RAW.map(l => ({ ...l, stars: STARS[l.id]?.stars ?? [], solution: STARS[l.id]?.solution }));
