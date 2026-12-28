// Models for the backgrounds, the quests and the prizes, written into the game's model table like those in models.js.
(() => {
  const { Build } = MORE, T = G.THREE, PI = Math.PI, TAU = PI * 2;
  const M = (name, f) => { const b = new Build(); f(b); b.save(name); };
  const half = r => new T.SphereGeometry(r, 20, 8, 0, TAU, 0, PI / 2), IRON = '#39465e', OAK = '#6f5038', OAK2 = '#54392a', GOLD = '#f2b93a';
  // a tapering fin: a flat rounded shape
  const fin = (b, c, o) => b.add(new T.SphereGeometry(1, 12, 8), c, o);

  /* ---------- the sky lantern replaces the balloon; its ring hangs where the game expects it ---------- */
  M('skylamp', b => {
    b.lathe([[1.5, -1.6], [2.1, 0], [2.3, 1.8], [2.0, 3.6], [1.1, 4.9], [0, 5.2]], '#ff8a3a', { n: 14, glow: .8, to: '#ffd08a' }).ring(1.5, .14, OAK2, { y: -1.6, rx: PI / 2, n: 16 });
    b.ball(.55, '#fff0b0', { y: -1.3, glow: 1, n: 8 }).rod([0, -1.8, 0], [0, -4.4, 0], .07, OAK2, { n: 5 }).ring(.86, .2, GOLD, { y: -5.3, n: 18, gloss: .8, glow: .25 });
  });

  /* ---------- the beach ---------- */
  M('lighthouse', b => {
    for (const [x, z, r, y] of [[-8, 5, 7, -4], [7, 7, 6.4, -4], [9, -6, 7, -4.5], [-6, -8, 7.4, -4], [0, 11, 5.4, -4.6], [-12, -3, 5, -5], [13, 2, 5, -5]]) b.ball(r, '#5d5a66', { x, y, z, s: [1.1, .8, 1], n: 9, gloss: .2 });
    b.tube(12, 14, 8, '#6d6974', { y: -1, n: 18 }).tube(10.4, 11, 2.4, '#8d8794', { y: 4, n: 22 });
    const R = y => 7.6 - (y - 5) * .062; [['#d9cfbd', 5, 16], ['#a5483c', 16, 26], ['#d9cfbd', 26, 36], ['#a5483c', 36, 45], ['#d9cfbd', 45, 52]].forEach(([c, a, d]) => b.tube(R(d), R(a), d - a, c, { y: (a + d) / 2, n: 22 }));
    b.tube(6.6, 5, 1.6, IRON, { y: 52.6, n: 22 }).ring(6.5, .22, IRON, { y: 56.2, rx: PI / 2, n: 24 }); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; b.rod([Math.sin(a) * 6.5, 53, Math.cos(a) * 6.5], [Math.sin(a) * 6.5, 56.2, Math.cos(a) * 6.5], .16, IRON, { n: 5 }); }
    b.tube(3.3, 3.3, 6.4, '#cfe6ee', { y: 56.4, n: 14, gloss: 1, glow: .12 }); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; b.rod([Math.sin(a) * 3.4, 53, Math.cos(a) * 3.4], [Math.sin(a) * 3.4, 59.6, Math.cos(a) * 3.4], .2, IRON, { n: 5 }); }
    b.lathe([[4.6, 59.4], [3.6, 61.4], [1.6, 63], [0, 63.6]], '#a5483c', { n: 18, gloss: .4 }).ball(.8, GOLD, { y: 64.2, n: 10, gloss: .8 });
    b.box(4.6, 7.4, 1.4, OAK, { y: 8.4, z: 7.1, r: .3 }).box(5.8, .9, 2.2, '#8d8794', { y: 12.6, z: 7 }).ball(.35, GOLD, { x: 1.4, y: 8.2, z: 8, n: 8 });
    for (const [y, a] of [[21, .5], [31, -.6], [41, .3]]) b.box(2, 3.2, 1, '#2a3550', { x: Math.sin(a) * R(y), y, z: Math.cos(a) * R(y), ry: a, r: .4, gloss: .9 });
  });
  M('lampost', b => { b.rod([0, -1.5, 0], [0, 6.4, 0], .5, OAK).rod([0, 6.2, 0], [2.2, 6.6, 0], .3, OAK2).ball(1.4, '#5d5a66', { y: -.1, s: [1.5, .6, 1.4], n: 9 }).rod([2.2, 6.6, 0], [2.2, 5.9, 0], .1, IRON, { n: 5 }).tube(.4, 1.1, .7, IRON, { x: 2.2, y: 5.6, n: 8, gloss: .6 }).tube(.95, .95, 1.9, '#e9d9b0', { x: 2.2, y: 4.3, n: 8, gloss: 1, glow: .1 }).tube(1.1, 1.1, .4, IRON, { x: 2.2, y: 3.2, n: 8, gloss: .6 }); });
  M('wreck', b => {
    const w = z => 9.5 * Math.sqrt(Math.max(.05, 1 - (z / 27) ** 2)), P = (z, a) => [Math.sin(a) * w(z), 9 - Math.cos(a) * w(z) * .95, z];
    for (let z = -24; z <= 24; z += 6) for (const s of [1, -1]) { const top = s > 0 && z > 2 && z < 16 ? .75 : 1.75; for (let a = 0; a < top; a += .35) b.rod(P(z, a * s), P(z, Math.min(top, a + .35) * s), .55, OAK2, { n: 6 }); }
    for (let k = -5; k <= 5; k++) for (let z = -24; z < 24; z += 6) { const a = k * .33, hole = k > 1 && z > -2 && z < 14, gone = (k * 7 + z * 3 + 99) % 11 === 0; if (hole || gone) continue; const A = P(z, a), B = P(z + 6, a), dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy, 6); b.box(2.9, .5, L + .5, (k + z) % 4 ? OAK : '#7d5c40', { x: (A[0] + B[0]) / 2, y: (A[1] + B[1]) / 2, z: z + 3, rz: a, ry: Math.atan2(dx, 6), r: .12 }); }
    b.rod([0, 0, -25], [0, 0, 25], .9, OAK2).rod([0, 2, -27], [0, 15, -29], .8, OAK2).rod([0, 14, -28], [0, 19, -42], .6, OAK);
    b.rod([0, 1, -6], [3, 35, -8], .95, OAK).rod([-8, 24, -7], [13, 27, -7], .5, OAK2).box(14, 9, .3, '#b9b09c', { x: 2.4, y: 20.6, z: -6.8, rz: .14, r: .1 }).tube(2.4, 1.9, 2.4, OAK2, { x: 2.6, y: 32, z: -7.8, n: 10 });
    for (const [x, y, z] of [[-4, 14.5, 20], [2, 14.2, 21]]) b.box(5, .6, 9, OAK, { x, y, z, r: .1 });
  });
  M('chestB', b => { b.box(7, 3.8, 4.8, '#7a4a28', { y: 1.9, r: .3 }); for (const x of [-2.8, 0, 2.8]) b.box(.7, 4, 5.1, GOLD, { x, y: 1.95, r: .12, gloss: .8 }); b.box(6.2, .4, 4, '#ffcf4a', { y: 3.75, glow: .7 }).box(1.5, 1.6, .5, GOLD, { y: 3, z: 2.6, gloss: .8 }); });
  M('chestT', b => { b.add(new T.CylinderGeometry(2.4, 2.4, 7, 14, 1, false, 0, PI), '#7a4a28', { rz: PI / 2, rx: 0, z: 2.4, s: [.8, 1, 1] }); for (const x of [-2.8, 0, 2.8]) b.add(new T.CylinderGeometry(2.5, 2.5, .7, 14, 1, false, 0, PI), GOLD, { x, rz: PI / 2, z: 2.4, s: [.82, 1, 1], gloss: .8 }); });
  M('clamB', b => { b.add(half(3.6), '#6d5c86', { rx: PI, s: [1.15, .5, .9], y: 1.7, gloss: .3 }).tube(3.5, 3.5, .2, '#e8c8dc', { y: 1.7, s: [1.12, 1, .86], n: 20, gloss: .7 }); });
  M('clamT', b => { b.add(half(3.6), '#7d6a9a', { s: [1.15, .55, .9], z: 3, gloss: .3 }); for (const x of [-2.4, -.8, .8, 2.4]) b.rod([x * .45, 1.7, 1.6], [x * 1.1, .4, 5.4], .38, '#94809f', { n: 6 }); });
  M('bang', b => { b.pill(.62, 2.1, '#ffd23c', { y: 2.6, glow: .9, gloss: .6 }).ball(.72, '#ffd23c', { y: 0, glow: .9, gloss: .6, n: 12 }); });
  M('key', b => { b.ring(1, .3, GOLD, { y: 2.6, gloss: .9, glow: .35, n: 18 }).rod([0, 1.6, 0], [0, -1.6, 0], .26, GOLD, { gloss: .9, glow: .35 }).box(1.1, .45, .4, GOLD, { x: .6, y: -1.4, gloss: .9, glow: .35 }).box(.8, .4, .4, GOLD, { x: .5, y: -.6, gloss: .9, glow: .35 }); });
  M('shark', b => {
    b.ball(1, '#46566e', { s: [2, 2.1, 7], n: 20, gloss: .35 }).ball(1, '#c9d2da', { s: [1.75, 1.6, 6.2], y: -.6, z: .3, n: 18 }).ball(1, '#46566e', { s: [1.4, 1.2, 2.6], z: 5.6, y: .2, n: 14, gloss: .35 });
    fin(b, '#3b495e', { s: [.22, 2.3, 1.3], y: 2.5, z: -.2, rx: -.55 }); for (const s of [1, -1]) { fin(b, '#3b495e', { s: [3, .2, 1.1], x: s * 2.7, y: -.8, z: 1.6, ry: s * .5, rz: -s * .3 }); b.ball(.34, '#10141c', { x: s * 1.24, y: .7, z: 5.6, gloss: 1, n: 8 }).ball(.1, '#ffffff', { x: s * 1.5, y: .84, z: 5.8, n: 6, glow: .8 }); for (let i = 0; i < 3; i++) b.box(.1, 1.3, .16, '#2c3747', { x: s * 1.86, y: .1, z: 2.9 - i * .6, rx: .2 }); }
    b.add(new T.TorusGeometry(.95, .13, 6, 12, PI), '#7a2a34', { y: -.5, z: 7.1, rx: -1.1 }); for (let i = 0; i < 6; i++) b.ball(.16, '#ffffff', { x: (i - 2.5) * .28, y: -.32 + Math.abs(i - 2.5) * -.06, z: 7.55 - Math.abs(i - 2.5) * .1, n: 5 });
  });
  M('sharktail', b => { b.ball(1, '#46566e', { s: [1, 1.1, 2.8], z: -1.6, n: 12, gloss: .35 }); fin(b, '#3b495e', { s: [.2, 2.6, .9], y: 1.7, z: -4.5, rx: -.6 }); fin(b, '#3b495e', { s: [.2, 1.7, .7], y: -1.2, z: -4.1, rx: .65 }); });
  M('whale', b => {
    b.ball(1, '#2f4a66', { s: [9, 8, 24], n: 24, gloss: .4 }).ball(1, '#cfdbe0', { s: [8, 6, 20], y: -2.6, z: 3, n: 20 }).ball(1, '#2f4a66', { s: [3.4, 3, 13], z: -24, y: 1, n: 14, gloss: .4 });
    for (const s of [1, -1]) { fin(b, '#28405a', { s: [8, .9, 3.4], x: s * 11, y: -4, z: 6, ry: s * .5, rz: -s * .5 }); fin(b, '#28405a', { s: [7, .8, 3], x: s * 5.4, y: 1.8, z: -36, ry: s * .6 }); b.ball(.8, '#0f1620', { x: s * 8, y: -.4, z: 11, n: 8, gloss: 1 }); for (let i = 0; i < 4; i++) b.rod([s * (2 + i * 1.7), -7.9 + i * .7, 14 - i], [s * (2.2 + i * 1.8), -7.6 + i * .8, -4], .18, '#9fb0ba', { n: 5 }); }
  });

  /* ---------- the city ---------- */
  M('heli', b => { b.ball(1, '#2c3a5a', { s: [6, 5.4, 9], n: 20, gloss: .6 }).ball(1, '#7fc4dc', { s: [5, 4.3, 5], z: 5, y: .4, n: 16, gloss: 1, glow: .3 }).rod([0, 1.4, -6], [0, 3, -23], 1.2, '#2c3a5a').box(.8, 7, 4, '#c2453a', { y: 5, z: -23, rx: -.35 }).tube(.6, .6, 3, IRON, { y: 6 }).box(12.4, 1.2, 1.4, GOLD, { y: -1, z: -1, r: .3 }); for (const s of [1, -1]) { b.rod([s * 4.4, -7.4, -7], [s * 4.4, -7.4, 8], .5, IRON).rod([s * 4.4, -7.4, 4], [s * 3, -3, 3], .35, IRON).rod([s * 4.4, -7.4, -4], [s * 3, -3, -3], .35, IRON); } b.tube(1.6, 2.4, 2.4, IRON, { y: -5.8, z: 5 }).ball(1.9, '#fff6d0', { y: -7, z: 5, s: [1, .4, 1], glow: 1, n: 12 }); });
  M('rotor', b => { b.box(44, .3, 1.8, '#1d2436').box(1.8, .3, 44, '#1d2436').ball(1, IRON, { n: 8 }); });
  M('viaduct', b => { b.box(16, 4, 60, '#6f7086', { y: 0 }).box(1.4, 5, 60, '#83849a', { x: 7.4, y: 3.4 }).box(1.4, 5, 60, '#83849a', { x: -7.4, y: 3.4 }).box(9, 60, 9, '#61627a', { y: -30, r: 1 }).box(15, 5, 12, '#6f7086', { y: -4 }); });
  M('train', b => { b.box(12, 14, 52, '#b8433a', { y: 9, r: 2, gloss: .6 }).box(12.4, 2, 52.2, '#f0e2c4', { y: 4.6, r: .4 }).box(11, 1.6, 50, '#3a4256', { y: 16.4 }); for (let i = 0; i < 6; i++) for (const s of [1, -1]) b.box(.6, 5, 6, '#ffd98a', { x: s * 6, y: 11, z: (i - 2.5) * 8.2, glow: 1, r: .2 }); });
  const stall = (name, h, c, c2, sell) => M(name, b => {
    for (const x of [-5.2, 5.2]) for (const z of [-4.4, 4.4]) b.tube(.45, .5, h - 1, OAK2, { x, y: (h - 1) / 2, z, n: 7 });
    b.box(12.4, 1, 11.2, OAK, { y: h - .5, r: .2 }).box(11, 1, 4.4, OAK, { y: 4, z: 3, r: .2 }).box(11, 3.6, .5, c, { y: 2, z: 5, r: .15 });
    for (let i = 0; i < 6; i++) b.box(2.06, .3, 3.2, i % 2 ? c2 : c, { x: (i - 2.5) * 2.06, y: h - 1.5, z: 6.7, rx: .5, r: .08 });
    for (let i = 0; i < 6; i++) b.ball(.36, '#ffd98a', { x: (i - 2.5) * 2.1, y: h - 2.8, z: 7.9, glow: 1, n: 7 }); sell(b);
  });
  stall('stallA', 10.5, '#8e2f3a', '#e6d6b8', b => { for (let i = 0; i < 9; i++) b.ball(.8, i % 3 ? '#d9572f' : '#e0a030', { x: (i % 5 - 2) * 1.8, y: 5.1, z: 2 + (i / 5 | 0) * 1.7, n: 8, gloss: .5 }); });
  stall('stallB', 15.5, '#1f5a66', '#e6d6b8', b => { for (let i = 0; i < 4; i++) b.lathe([[.9, 0], [1.1, 1], [.6, 2], [.7, 2.6]], ['#c98a3a', '#4f7f8f', '#a84a3a', '#6d7f4a'][i], { x: (i - 1.5) * 2.3, y: 4.4, z: 3, n: 10, gloss: .6 }); });
  stall('stallC', 20.5, '#3a2f66', '#d9a93a', b => { for (const x of [-3, 0, 3]) b.box(2.2, 3, .3, '#ffcf7a', { x, y: 6.4, z: 3, glow: .5 }); });
  M('boxes', b => { b.box(8.4, 5.4, 8.4, '#8a6038', { y: 2.7, r: .3 }); for (const y of [.7, 4.7]) b.box(8.8, 1, 8.8, OAK2, { y, r: .15 }); });
  M('siren', b => { b.tube(1.6, 2, 1, '#6f7086', { y: .5, n: 12 }).tube(.55, .55, 5, IRON, { y: 3, n: 8 }).box(2.6, 2.2, 1.6, '#4b556e', { y: 5, r: .3 }).tube(1.2, 1.2, .5, IRON, { y: 6.4, n: 12 }).ball(1.15, '#ff4a3a', { y: 7, s: [1, 1.15, 1], glow: .5, gloss: .9, n: 12 }); });
  M('neonHOTEL', b => { b.box(27, 9.6, 1, '#1f2238', { y: 0 }).text('HOTEL', 5.6, .34, '#ff5a86', { y: -2.8, z: 1, glow: 1 }); });
  M('neonCAFE', b => { b.box(23, 9.6, 1, '#1f2238', { y: 0 }).text('CAFE', 5.6, .34, '#5ce8e0', { y: -2.8, z: 1, glow: 1 }); });

  /* ---------- the school ---------- */
  M('locker', b => { b.box(7, 13, 5, '#4a6a78', { y: 6.5, r: .3, gloss: .4 }).box(5.8, 11.4, .5, '#5d8290', { y: 6.6, z: 2.6, r: .15, gloss: .4 }); for (let i = 0; i < 4; i++) b.box(3.4, .3, .2, '#2f4650', { y: 10 + i * .7, z: 2.95 }); b.box(1.4, 1.5, .8, GOLD, { x: 1.9, y: 6, z: 3, gloss: .8 }); });
  M('generator', b => { b.box(5.4, 4.6, 5.4, '#4b556e', { y: 2.3, r: .5, gloss: .4 }).box(5.8, .7, 5.8, GOLD, { y: .5, r: .2 }).tube(.7, 1, 3, IRON, { y: 5.8, n: 10 }).ball(1.9, '#dfeaf2', { y: 8.6, gloss: 1, glow: .12, n: 14 }).ring(1.2, .14, GOLD, { y: 7.2, rx: PI / 2 }); });
  M('pad4', b => { b.tube(3.6, 4, 1, '#3a4256', { y: .5, n: 20, gloss: .4 }).tube(3, 3, .4, '#ffffff', { y: 1.1, n: 20, gloss: .6, glow: .3 }); });

  /* ---------- prizes: small things the crab wears, made around the top of its shell ---------- */
  M('prLantern', b => { b.rod([0, 0, 0], [0, 1.1, -.1], .07, OAK2).rod([0, 1.1, -.1], [0, 1.2, -.6], .06, OAK2).tube(.1, .3, .2, IRON, { y: 1.02, z: -.6, n: 8 }).tube(.26, .26, .5, '#ffd36a', { y: .68, z: -.6, n: 8, glow: 1 }).tube(.3, .3, .12, IRON, { y: .38, z: -.6, n: 8 }); });
  M('prPirate', b => { b.lathe([[.78, 0], [.74, .1], [.5, .16], [.44, .56], [.25, .7], [0, .72]], '#544a86', { n: 20 }).ring(.5, .07, '#c2453a', { y: .2, rx: PI / 2 }); for (const s of [1, -1]) b.add(new T.SphereGeometry(1, 16, 10), '#443b70', { s: [1.02, .44, .12], y: .3, z: s * .5, rx: s * .25 }).add(new T.TorusGeometry(.95, .05, 6, 20, PI), GOLD, { y: .32, z: s * .55, s: [1.04, .44, 1], gloss: .8, glow: .15 }); b.ball(.19, '#f4efe2', { y: .42, z: .66, s: [1, 1, .4], n: 10 }).ball(.05, '#262334', { x: .07, y: .44, z: .73, n: 6 }).ball(.05, '#262334', { x: -.07, y: .44, z: .73, n: 6 }).box(.18, .1, .06, '#f4efe2', { y: .26, z: .68 }); });
  M('prCrown', b => { b.tube(.52, .46, .3, GOLD, { y: .15, n: 20, gloss: .9, glow: .25 }); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; b.rod([Math.sin(a) * .5, .2, Math.cos(a) * .5], [Math.sin(a) * .58, .62, Math.cos(a) * .58], .1, GOLD, { gloss: .9, glow: .25, n: 6 }).ball(.11, i % 2 ? '#e0344c' : '#3fb4e6', { x: Math.sin(a) * .59, y: .72, z: Math.cos(a) * .59, gloss: 1, glow: .35, n: 8 }); } });
  M('prGoggles', b => { b.add(half(.62), '#6b4326', { s: [1, .8, 1], gloss: .3 }).ring(.6, .07, '#3f2716', { y: .05, rx: PI / 2 }); for (const s of [1, -1]) b.tube(.27, .27, .2, GOLD, { x: s * .29, y: .3, z: .5, rx: PI / 2 - .35, n: 14, gloss: .8 }).tube(.21, .21, .24, '#6fe0ea', { x: s * .29, y: .31, z: .52, rx: PI / 2 - .35, n: 14, gloss: 1, glow: .5 }); });
  M('prCap', b => { b.lathe([[.5, 0], [.52, .22], [.74, .42], [.66, .56], [0, .62]], '#26345c', { n: 20 }).ring(.52, .07, GOLD, { y: .14, rx: PI / 2, gloss: .8 }).box(.8, .07, .44, '#14192c', { y: .04, z: .62, rx: .2, r: .03, gloss: .9 }).ball(.13, GOLD, { y: .38, z: .7, s: [1, 1.1, .5], gloss: .9, glow: .4, n: 8 }); });
  M('prNeon', b => { [[.95, -.02], [.72, .16], [.42, .3]].forEach(([r, y], i) => b.ring(r, .055, ['#4ff0ff', '#b07aff', '#ff6ac8'][i], { y, rx: PI / 2, s: [1.15, .8, 1], glow: 1, n: 24 })); b.ball(.16, '#ffffff', { y: .42, glow: 1, n: 8 }); });
})();
