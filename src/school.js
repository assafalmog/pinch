// The school level: ground, layout, routes for the arrows, and how people move.
(() => {
  const { V, H, put, noise, step01, ground, bump, ease, turnTo } = G, PI = Math.PI, TAU = PI * 2;
  const mix = (a, b, k) => a + (b - a) * k, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), rnd = (a, b) => a + Math.random() * (b - a);

  /* ---------- people move ---------- */
  const JOINTS = ['chest', 'head', 'armL', 'foreL', 'handL', 'armR', 'foreR', 'handR', 'legL', 'shinL', 'footL', 'legR', 'shinR', 'footR'];
  const rest = () => ({ r: Object.fromEntries(JOINTS.map(j => [j, [0, 0, 0]])), y: 0, ph: 0, mouth: .25, brow: 0, blink: 0, tilt: 0 });
  // e: dt, T, run 0-1, plus one act: sneak sit talk joy laugh grab lift throw look scared, and W/S (wind-up and strike) in a fight
  function anim(q, _, e) {
    const t = {}, set = (j, x = 0, y = 0, z = 0) => t[j] = [x, y, z], T = e.T, run = e.run ?? 0, act = e.act, cane = e.cane;
    q.ph += e.dt * (act === 'sneak' ? 5.2 : 4 + 8.5 * run);
    const s = Math.sin(q.ph), c = Math.cos(q.ph), br = Math.sin(T * 2.1) * .03;
    let y = Math.abs(c) * .1 * run, mouth = .25, brow = e.angry ? 1 : 0, tilt = run * .12;
    set('chest', br + run * .1, -s * .14 * run); set('head', -br - run * .08, 0, Math.sin(T * 1.3) * .04);
    for (const [n, k] of [['L', 1], ['R', -1]]) {
      set('leg' + n, -s * k * .85 * run); set('shin' + n, Math.max(0, c * k) * 1.25 * run + .06); set('foot' + n, -.06 + Math.max(0, s * k) * .2 * run);
      set('arm' + n, s * k * .8 * run, 0, k * .16); set('fore' + n, -.25 - .7 * run); set('hand' + n);
    }
    if (cane) { set('armR', -.35 + s * .2 * run, 0, -.25); set('foreR', -.3); set('handR', 1.35 + .3 * run); }
    if (act === 'talk') { mouth = .35 + .65 * Math.abs(Math.sin(T * 9)); set('head', Math.sin(T * 4) * .08, Math.sin(T * 1.7) * .12, Math.sin(T * 2.3) * .06); set('armL', -.7 + Math.sin(T * 3) * .25, 0, .35); set('foreL', -1.1 + Math.sin(T * 3.4) * .3); }
    if (act === 'joy') { mouth = .9; y = Math.abs(Math.sin(T * 7)) * .45; for (const [n, k] of [['L', 1], ['R', -1]]) { set('arm' + n, 0, 0, k * (2.6 + Math.sin(T * 14 + k) * .25)); set('fore' + n, -.2); set('leg' + n, -.12, 0, k * .16); } }
    if (act === 'laugh') { mouth = .7 + .3 * Math.sin(T * 16); set('chest', -.22 + Math.sin(T * 16) * .05); set('head', -.3); set('armL', -.5, 0, .7); set('foreL', -1.7); y = Math.abs(Math.sin(T * 8)) * .08; }
    if (act === 'sit') { y = -.05; for (const n of 'LR') { set('leg' + n, -1.5); set('shin' + n, 1.45); set('foot' + n, 0); set('arm' + n, -.75, 0, n === 'L' ? .1 : -.1); set('fore' + n, -.75); } set('head', .08 + br, Math.sin(T * .7 + q.ph) * .3); }
    if (act === 'sneak') { // a very big, very quiet tiptoe
      y = .12 + Math.abs(s) * .1; tilt = .16; set('chest', .28, s * .1); set('head', -.35, 0, s * .06); mouth = .12;
      for (const [n, k] of [['L', 1], ['R', -1]]) { const up = Math.max(0, s * k); set('leg' + n, -up * 1.35 + .12); set('shin' + n, up * 1.7 + .1); set('foot' + n, .75 - up * .5); set('arm' + n, -1.25 + Math.sin(q.ph * 2) * .06, 0, k * .1); set('fore' + n, -1.0); set('hand' + n, 1.1); }
    }
    if (act === 'grab') { y = -.42; tilt = .1; set('chest', 1.15); set('head', -.6); mouth = .5; for (const [n, k] of [['L', 1], ['R', -1]]) { set('arm' + n, -1.2, 0, -k * .15); set('fore' + n, -.12); set('leg' + n, -.75); set('shin' + n, 1.35); set('foot' + n, -.6); } }
    if (act === 'lift') { mouth = .8; set('chest', -.12); set('head', .1); for (const [n, k] of [['L', 1], ['R', -1]]) { set('arm' + n, -1.75 + Math.sin(T * 9) * .05, 0, -k * .2); set('fore' + n, -.35); } }
    if (act === 'wind') { mouth = 1; tilt = -.12; set('chest', -.4); set('head', .2); for (const [n, k] of [['L', 1], ['R', -1]]) { set('arm' + n, -3.05, 0, -k * .15); set('fore' + n, -.7); } set('legL', -.6); set('shinL', .5); }
    if (act === 'throw') { mouth = 1; tilt = .2; set('chest', .55); set('head', -.4); for (const [n, k] of [['L', 1], ['R', -1]]) { set('arm' + n, -1.5, 0, k * .1); set('fore' + n, 0); } set('legR', .5); set('shinR', .5); }
    if (act === 'look') { set('head', -.05, Math.sin(T * 2.2) * .95); set('chest', 0, Math.sin(T * 2.2) * .3); set('armL', -2.1, 0, .5); set('foreL', -1.5); mouth = .1; }
    if (act === 'scared') { mouth = .8; brow = -1; for (const [n, k] of [['L', 1], ['R', -1]]) { set('arm' + n, -2.2, 0, -k * .1); set('fore' + n, -1.6 + Math.sin(T * 22) * .08); set('leg' + n, Math.sin(T * 22 + k) * .06); } }
    const W = e.W ?? 0, S = e.S ?? 0, to = (j, a, k) => { const f = t[j]; t[j] = f.map((v, i) => mix(v, a[i], k)); };
    if (W || S) {
      mouth = 1; brow = 1;
      if (e.kind === 'sting') { to('armR', [.9, 0, -.5], W); to('foreR', [-1.9, 0, 0], W); to('handR', [.9, 0, 0], W); to('chest', [-.1, -.6, 0], W); to('armR', [-1.05, 0, 0], S); to('foreR', [-.05, 0, 0], S); to('handR', [1.15, 0, 0], S); to('chest', [.55, .45, 0], S); to('head', [-.4, -.3, 0], S); }
      else { to('armR', [-3.0, 0, -.1], W); to('armL', [-2.8, 0, .2], W); to('foreR', [-.5, 0, 0], W); to('foreL', [-.7, 0, 0], W); to('handR', [-.4, 0, 0], W); to('chest', [-.38, 0, 0], W); to('armR', [-.75, 0, 0], S); to('armL', [-.9, 0, 0], S); to('foreR', [-.1, 0, 0], S); to('handR', [.75, 0, 0], S); to('chest', [.85, 0, 0], S); to('head', [-.6, 0, 0], S); y -= S * .3; }
    }
    if (e.stun) { mouth = .7; brow = -1; tilt = Math.sin(T * 6) * .06; set('head', Math.sin(T * 7) * .15, 0, Math.sin(T * 8) * .35); set('chest', .2, 0, Math.sin(T * 6) * .12); set('armL', -.2, 0, .9 + Math.sin(T * 8) * .15); set('armR', -.2, 0, -.9 + Math.sin(T * 8) * .15); set('foreL', -.3); }
    if (e.air) { set('legL', -.6); set('legR', .3); set('shinL', .8); set('shinR', .8); set('armL', -.4, 0, 1.5); set('armR', -.4, 0, -1.5); }
    if (e.talk) mouth = .3 + .7 * Math.abs(Math.sin(T * 9));
    if (e.head) t.head = [t.head[0] + e.head[0], t.head[1] + e.head[1], t.head[2]];
    const k = 1 - Math.exp(-((W || S) ? 26 : 13) * e.dt);
    for (const j of JOINTS) for (let i = 0; i < 3; i++) q.r[j][i] += (t[j][i] - q.r[j][i]) * k;
    q.y += (y - q.y) * Math.min(1, k * 1.6); q.mouth += (mouth - q.mouth) * Math.min(1, k * 2); q.brow += (brow - q.brow) * k; q.tilt += (tilt - q.tilt) * k; q.blink = e.blink ?? (T % 3.7 < .13 ? 1 : 0);
  }
  function pose(B, q) {
    B.hips.position.y = (B.hips.userData.y ??= B.hips.position.y) + q.y; B.hips.rotation.x = q.tilt;
    for (const j of JOINTS) B[j].rotation.set(...q.r[j]);
    B.jaw.scale.set(1 - q.mouth * .15, .3 + q.mouth * .9, 1);
    for (const [n, k] of [['L', 1], ['R', -1]]) { B['brow' + n].rotation.z = k * (.02 + q.brow * .5); B['eye' + n].scale.y = 1 - .9 * Math.max(0, q.blink); }
  }
  class Person {
    constructor(name, k, x, z, yaw = 0) {
      this.name = name; this.k = k; this.mat = G.paint({ skin: 1, scale: .45, ...(name === 'granny' ? { opacity: 1, depth: 1 } : {}) }); const r = G.rigT(name, this.mat, 7); this.root = r.root; this.B = r.B; r.mesh.frustumCulled = false; G.scene.add(this.root); this.root.scale.setScalar(k);
      this.p = V(x, H(x, z), z); this.q = rest(); this.yaw = yaw; this.act = null; this.to = null; this.sp = 10; this.run = 0; this.y = 0; this.vy = 0; this.w = Math.random() * 9; this.cane = name === 'granny'; this.angry = this.cane; this.sit = 0; this.talkT = 0;
    }
    // walk to a point; face says where to look on arrival
    go(x, z, sp = 10, face) { this.to = [x, z]; this.sp = sp; this.face = face; return this; }
    look(p) { this.face = Math.atan2(p.x - this.p.x, p.z - this.p.z); return this; }
    hop(v = 14) { this.vy = v * Math.sqrt(this.k / 3); return this; }
    hand(out) { this.root.updateMatrixWorld(true); const a = this.B.handL.getWorldPosition(V()), b = this.B.handR.getWorldPosition(V()); return out.copy(a).add(b).multiplyScalar(.5); }
    top(out) { return out.set(this.p.x, this.p.y + this.y + this.k * (this.B.hips.position.y + MORE.PEOPLE[this.name].torso + MORE.PEOPLE[this.name].hr * 2.6), this.p.z); }
    update(dt) {
      let run = 0;
      if (this.to) {
        const dx = this.to[0] - this.p.x, dz = this.to[1] - this.p.z, d = Math.hypot(dx, dz), st = Math.min(d, this.sp * dt);
        if (d < .6) { this.to = null; } else { this.p.x += dx / d * st; this.p.z += dz / d * st; this.yaw = turnTo(this.yaw, Math.atan2(dx, dz), 9, dt); run = clamp(this.sp / (this.k * 4.4), .25, 1); }
      } else if (this.face !== undefined) this.yaw = turnTo(this.yaw, this.face, 7, dt);
      this.run = ease(this.run, this.force ?? run, 9, dt);
      if (this.solid && !this.sit) { const b = V().copy(this.p); bump(b, this.k * .9, this.k * 1.1, this.bx ??= {}, 2); this.p.x = b.x; this.p.z = b.z; }
      const gy = H(this.p.x, this.p.z); this.p.y = ease(this.p.y, gy, 14, dt);
      if (this.vy || this.y > 0) { this.vy -= 45 * Math.sqrt(this.k / 3) * dt; this.y += this.vy * dt; if (this.y <= 0) { this.y = this.vy = 0; this.landed?.(); } }
      anim(this.q, null, { dt, T: G.time + this.w, run: this.run, act: this.act, talk: (this.talkT -= dt) > 0, cane: this.cane, angry: this.angry, air: this.y > .4 && !this.act }); pose(this.B, this.q);
      this.root.position.set(this.p.x, this.p.y + this.y + this.sit, this.p.z); this.root.rotation.set(0, this.yaw, 0);
      this.root.visible = this.k > 8 || Math.hypot(this.p.x - G.crab.p.x, this.p.z - G.crab.p.z) < 150;
      if (this.mat.transparent) { // see-through while she stands between the camera and the crab
        const c = G.cam.position, a = G.crab.p, ux = a.x - c.x, uz = a.z - c.z, L = Math.hypot(ux, uz) || 1, px = this.p.x - c.x, pz = this.p.z - c.z, along = (px * ux + pz * uz) / L, off = Math.abs(px * uz - pz * ux) / L;
        const f = this.mat.userData.u.uFade; f.value = ease(f.value, !G.cut && along > -5 && along < L - 1 && off < 6.5 ? .2 : 1, 12, dt); this.root.getObjectByProperty('isSkinnedMesh', true).castShadow = f.value > .6;
      }
      const u = this.mat.userData.u.uFlash; u.value = ease(u.value, 0, 7, dt);
    }
    dispose() { G.scene.remove(this.root); this.mat.dispose(); }
  }
  // the same body as a boss, driven by the game's own fighter
  const fight = (q, r, e) => anim(q, r, { ...e, cane: 1, angry: 1, head: [clamp(-(e.look?.y ?? 0), -.2, .5), clamp(e.look?.x ?? 0, -.6, .6)] });
  G.KINDS.granny = { rig: 'granny', form: -2, rest, pose, anim: fight, k: 3.7, hp: 22, sp: 8.5, hold: 10, reach: 15, R: 21, sr: 4, moves: ['smash', 'sting', 'sting'], c: '#c79af5', big: {} };

  /* ---------- the ground ---------- */
  const ROOM = { x0: -102, x1: -30, z0: -98, z1: -50 };
  const inRoom = (x, z, m = 0) => x > ROOM.x0 + m && x < ROOM.x1 - m && z > ROOM.z0 + m && z < ROOM.z1 - m;
  const sand = (x, z) => step01(29, 26.5, Math.hypot(x + 90, (z - 40) * 1.1)), court = (x, z) => step01(31, 30, Math.max(Math.abs(x - 86), Math.abs(z - 32)));
  const grass = (x, z) => Math.max(step01(100, 103, Math.abs(x)), step01(-68, -76, z) * step01(26, 30, x), step01(96, 99, z) * step01(24, 27, Math.abs(x)), step01(14, 12, Math.hypot(x + 44, z - 82) - 12)) * (1 - court(x, z)) * (1 - sand(x, z)) * (inRoom(x, z, -2) ? 0 : 1);
  const track = (x, z) => { const d = Math.abs(Math.hypot((x - 2) / 1.15, z - 26) - 43); return step01(5.6, 5, d) * (1 - court(x, z)) * (1 - sand(x, z)); };
  const SITES = [[-10, -40], [58, -64], [84, 28], [-86, 32], [0, 90]];
  const EX = {}; MORE.LAMPS = [[-24, 104, PI], [24, 104, PI], [44, -30, 0], [-34, 22, .4], [-108, -16, .9], [112, 62, -2.2], [-14, -62, .2]];
  G.LAND.school = {
    title: 'SCHOOL', shore: () => -1e9,
    edge: (x, z) => ((Math.abs(x) / 127) ** 8 + (Math.abs(z - 4) / 111) ** 8) ** (1 / 8),
    h: (x, z) => 5 + grass(x, z) * (.3 + Math.max(0, noise(x * .05, z * .05)) * 1.6 * step01(128, 112, Math.abs(x))) + sand(x, z) * (-.5 + noise(x * .12, z * .12) * .5) + step01(20, 60, z - 122) * 0,
    tint(x, z, y, c, C) {
      const g = grass(x, z), s = sand(x, z), k = court(x, z), t = track(x, z), room = inRoom(x, z, -1);
      c.copy(C('#b9bdd2')).lerp(C('#96685f'), t).lerp(C('#3f6f98'), k).lerp(C('#a87350'), k * step01(13, 12, Math.hypot(x - 86, z - 32))).lerp(C('#5f9a58'), g).lerp(C('#f8d79c'), s);
      if (room) c.copy(C(Math.floor(z / 4) % 2 ? '#d9a468' : '#e2b27a'));
      return [room || g > .01 || s > .01 || k > .01 || t > .01 ? 0 : .55, g];
    },
    build() {
      const S = G.S, s = (n, x, z, o = {}) => (S[o.id ?? n] = put(n, x, z, { solid: 1, ry: 0, ...o }));
      s('schoolhouse', 6, -122, { ao: 30 });
      // the classroom has no roof, so that the camera can look in
      for (const [x, z, r, n] of [[-90, -98, 0, 'wall'], [-66, -98, 0, 'wall'], [-42, -98, 0, 'wall'], [-90, -50, PI, 'wallart'], [-42, -50, PI, 'wallart'], [-102, -86, PI / 2, 'wallart'], [-102, -62, PI / 2, 'wallart'], [-30, -86, -PI / 2, 'wallart'], [-30, -62, -PI / 2, 'wallart']]) put(n, x, z, { ry: r, solid: 1, Y: 5 });
      s('board', -66, -95.4, { Y: 5 }); s('bigdesk', -91, -89, { ao: 12 }); EX.board = S.board;
      for (const x of [-95.5, -84, -48, -36.5]) { put('desk', x, -65, { ry: 0, solid: 1, ao: 8 }); put('stool', x, -58.5, { ry: PI, solid: 1, ao: 5 }); }
      // the yard
      s('picnic', -30, -24, { ry: .25, ao: 16 }); s('picnic', 18, -20, { id: 'p2', ry: -.3, ao: 16 }); s('milk', 10, -48, { ry: .5, s: 1.1, ao: 8 }); s('lunchbox', -28, -23, { Y: H(-28, -23) + 9.6, ry: .5, s: .7 });
      s('books', 92, -74, { ry: -.2, ao: 20 }); s('bookstep', 72, -80, { ry: .35, ao: 10 }); s('pencil', 40, -86, { ry: .5, ao: 14 }); s('blockA', 34, -44, { ry: -.4, ao: 13 });
      s('hoop', 114, 32, { ry: -PI / 2, ao: 7 }); s('hoop', 58, 32, { id: 'h2', ry: PI / 2, ao: 7 }); s('bball', 78, 50, { bounce: 1, ao: 5 }); s('bball', 100, 14, { id: 'b2', bounce: 1, ao: 5 });
      s('slide', -106, 58, { ry: 2.5, s: .85, ao: 12 }); s('bucket', -98, 22, { s: .6, ry: 1, ao: 7 }); s('spade', -76, 52, { s: .6, ry: 2.2, y: .5 }); s('beachball', -70, 26, { s: .6, bounce: 1, ao: 6 });
      s('swings', -44, 82, { ry: .35, ao: 14 }); s('dome', 52, 82, { ry: .2, ao: 13 }); s('tramp', 30, 14, { bounce: 1, ao: 10 }); s('tramp', -52, 6, { id: 't2', bounce: 1, ao: 10 }); s('backpack', -48, 44, { ry: .7, ao: 13 });
      put('hop', 2, 32, { ry: 0, Y: 5, big: 1 });
      for (const [x, z, r] of MORE.LAMPS) put('lamp', x, z, { ry: r, s: .45, solid: 1, ao: 5 });
      for (const x of [70, 102]) put('line', x, 32, { ry: 0, Y: 5, big: 1, s: 1 }); for (const z of [3, 61]) put('line', 86, z, { ry: PI / 2, Y: 5, big: 1, s: 2.3 });
      for (const [x, z, r] of [[-20, -62, 0], [30, 58, 2.4], [108, -30, -PI / 2], [-112, -14, PI / 2]]) put('bench', x, z, { ry: r, s: .42, solid: 1, ao: 9 });
      for (const [x, z] of [[36, 46], [24, -60], [44, 6]]) put('bin', x, z, { s: .42, solid: 1, ao: 5 });
      for (const [x, z] of [[-24, -98], [38, -100]]) put('planter', x, z, { s: .5, ry: 0, solid: 1, ao: 9 });
      for (const [x, z, k] of [[-117, -28, .4], [-116, 88, .44], [116, -56, .42], [114, 78, .4], [-74, 106, .36], [82, 106, .38], [104, -100, .4], [-118, 8, .34]]) put('tree', x, z, { s: k, solid: 1, ao: 10 });
      // a fence of giant pencils
      for (let x = 32; x < 134; x += 24.4) for (const q of [1, -1]) put('pencils', q * x, 119, { ry: PI, Y: 5, big: 1 });
      for (let z = -104; z < 120; z += 24.4) for (const q of [1, -1]) put('pencils', q * 131, z, { ry: -q * PI / 2, Y: 5, big: 1 });
      for (const x of [-119, -95, 95, 119]) put('pencils', x, -110, { ry: 0, Y: 5, big: 1 });
      for (const q of [1, -1]) put('gatepost', q * 15.5, 119, { ry: 0, Y: 5, big: 1, solid: 1 });
      // outside: the street and the town
      for (const [n, x, r] of [['houseA', -150, 0], ['houseC', -100, 1], ['houseD', -48, 0], ['houseB', 60, 0], ['houseA', 108, 0], ['houseD', 154, 0]]) put(n, x, 186, { ry: PI, s: .5, big: 1 });
      for (const [n, x, z, r] of [['houseC', -184, -60, 1], ['houseA', -184, 0, 1], ['houseD', -184, 60, 1], ['houseB', 184, -70, -1], ['houseD', 184, -10, -1], ['houseC', 184, 50, -1]]) put(n, x, z, { ry: r * PI / 2, s: .5, big: 1 });
      put('bus', 46, 148, { ry: 0, s: .46, big: 1 }); put('car', -52, 150, { ry: PI, s: .5, big: 1 });
      S.high = [['backpack', 20.5, 6.5], ['books', 20, 7.5]].map(([n, top, r]) => ({ t: S[n], x: S[n].x, z: S[n].z, top: H(S[n].x, S[n].z) + top, r }));
      const C = ['#b06a94', '#d8d6e6', '#c9ae5a', '#8f7fc4'];
      for (let i = 0; i < 1500; i++) { const x = rnd(-128, 128), z = rnd(-106, 116); if (grass(x, z) > .6 && this.edge(x, z) < 1.02) put('tuft', x, z, { s: rnd(.35, .8), tint: Math.random() < .2 ? C[i % 4] : null }); }
    },
    // the arrows: for every goal, which way to go from each place on the ground
    nav() {
      const N = 121, ST = 2.5, O = -150, DIR = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]], n = N * N, free = new Uint8Array(n), p = V(), out = {};
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = O + i * ST, z = O + j * ST; if (this.edge(x, z) > .985) continue; p.set(x, H(x, z), z); bump(p, 1.9, 1.95, out, 1.15); free[j * N + i] = out.hit ? 0 : 1; }
      const buf = new Uint8Array(n + n * 2 + n * SITES.length); buf.fill(1, 0, n); const dv = new DataView(buf.buffer);
      for (let i = 0; i < n; i++) dv.setInt16(n + i * 2, H(O + i % N * ST, O + (i / N | 0) * ST) * 50, true);
      SITES.forEach(([gx, gz], g) => {
        const cost = new Float32Array(n).fill(1e9), at = n * 3 + g * n, s = Math.round((gz - O) / ST) * N + Math.round((gx - O) / ST); buf.fill(255, at, at + n);
        const wall = i => { let w = 0; for (const [dx, dz] of DIR) if (!free[i + dz * N + dx]) w = 1.2; return w; };
        cost[s] = 0; buf[at + s] = 254; let list = [s];
        while (list.length) { const next = new Set(); for (const c of list) DIR.forEach(([dx, dz], d) => { const m = c - dz * N - dx; if (m < 0 || m >= n || !free[m] || (dx && dz && (!free[c - dx] || !free[c - dz * N]))) return; const k = cost[c] + Math.hypot(dx, dz) + wall(m); if (k < cost[m] - 1e-4) { cost[m] = k; buf[at + m] = d; next.add(m); } }); list = [...next]; }
      });
      return buf;
    },
  };

  G.STAGE.school = () => ({
    id: 'school', start: [0, 80], order: [0, 1, 2, 3, 4], have: [0, 1, 2, 3],
    air: { t: '#3f93e8', m: '#a9dcf7', l: '#ffeccb', f: 520, sun: '#fff0cc', si: 3.5, sky: '#e2e4ff', gr: '#dcb49a', hi: 2.2 },
    won: 'YOU SAVED THE SCHOOL!', next: 'beach', button: 'WHERE TO NOW?',
    sites: [
      { id: 'lunch', p: V(-10, H(-10, -40), -40), foes: [[-8, 6], [9, 5]], cp: [-50, -36], stars: [[-6, 6], [6, -6], [0, 9]] },
      { id: 'books', p: V(58, H(58, -64), -64), foes: [[-9, 6, 'lobster'], [9, 7]], cp: [22, -72], stars: [[-7, -3], [7, 0], [0, 8]] },
      { id: 'court', p: V(84, H(84, 28), 28), foes: [[-10, 6, 'scorpion'], [11, -5, 'scorpion']], cp: [48, -10], stars: [[-7, 7], [8, 6], [0, -8]] },
      { id: 'sand', p: V(-86, H(-86, 32), 32), foes: [[9, 6], [-8, -7, 'scorpion'], [4, 12, 'lobster']], cp: [-34, 26], stars: [[-7, 6], [7, -6], [0, 9]] },
      { id: 'gate', p: V(0, H(0, 90), 90), foes: [], cp: [0, 50], stars: [], boss: 'granny', from: [0, 78], r: 40, last: 1, name: 'GRANDMA', where: 'RUN TO THE GATE!' },
    ],
    bal: [[-14, 6, 13], [16, 40, 15], [44, 34, 16], [66, 8, 18], [-66, 62, 14], [-26, 70, 18], [70, -40, 14], [84, -56, 24], [-90, 6, 14], [26, 84, 16]],
    hearts: [[-60, -30], [36, -16], [104, 54], [-108, 30], [-24, 46], [24, 72]],
    crates: [[-114, -34], [-110, -40], [46, -100], [114, -84], [30, 100], [-34, 100], [66, 66], [-8, 14]],
    stars(s) {
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; s(2 + Math.sin(a) * 49, 26 + Math.cos(a) * 43); }
      for (const z of [41, 34, 27, 20, 13]) s(2, z);
      for (const x of [-95.5, -84, -48, -36.5]) s(x, -65, H(x, -65) + 9.6);
      for (const [x, z] of [[-34, -25], [14, -19], [22, -21]]) s(x, z, ground(x, z, 60, 0).y + 1.9);
      for (const [x, z] of [[30, 14], [-52, 6]]) for (let i = 0; i < 3; i++) s(x, z, 22 + i * 5);
      for (const x of [109, 63]) s(x, 32, 27); s(52, 82, H(52, 82) + 13.4); s(72, -80, H(72, -80) + 6.6);
      for (let i = 0; i < 5; i++) s(40 + (i - 2) * 8 * Math.cos(.5), -86 - (i - 2) * 8 * Math.sin(.5), H(40, -86) + 7);
    },
    fly: [[70, 44, 112, 0, 16, -60], [44, 30, 66, -10, 10, -60], [-6, 20, 18, -50, 6, -70], [-60, 20, -8, -66, 8, -90]],
    flyT: 10,
  });
  Object.assign(MORE, { Person, anim, pose, ROOM, inRoom, clamp, mix, rnd, SITES });
})();
