// Quests: two in every level, one at a time, only if you want to. The bombs wait meanwhile, and the same arrows show the way.
(() => {
  const { V, H, crab, fx, snd, say, ground, cast, ease, step01, bump, turnTo } = G, { rnd, clamp, Person, glow, mesh, face } = MORE, T3 = G.THREE, PI = Math.PI, TAU = PI * 2, $ = id => document.getElementById(id), KEY = 'pinch-quests';
  let save = { done: {}, wear: null }; try { save = { ...save, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { }
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { } }, cp = () => crab.p, far = p => Math.hypot(p.x - cp().x, p.z - cp().z), pick = a => a[Math.floor(Math.random() * a.length)];

  /* ---------- new things standing in the levels ---------- */
  const LH = MORE.LIGHTHOUSE = [-97, -58], WRECK = [-26, -90, 1.35], MARKET = [[-74.5, 24, 'boxes', 1], [-85, 24, 'stallA', 0], [-85, 10, 'stallB', 0], [-85, -4, 'stallC', 0]];
  MORE.NEON = [['neonHOTEL', 84, 66, -130.4, 0], ['neonCAFE', -64, 62, 142.4, PI]];
  const more = (id, f) => { const L = G.LAND[id], b = L.build; L.build = function () { b.call(this); f((n, x, z, o = {}) => (G.S[o.id ?? n] = G.put(n, x, z, { solid: 1, ry: 0, ...o }))); }; };
  more('beach', put => { put('lighthouse', ...LH, { Y: 0, ry: .5, ao: 20 }); put('wreck', WRECK[0], WRECK[1], { ry: WRECK[2], ao: 24, y: -1.5 }); });
  more('city', put => { for (const [x, z, n, s] of MARKET) put(n, x, z, { ry: PI / 2, ao: 9 }); put('boxes', -66.4, 24, { id: 'box2', s: .52, ry: .3, ao: 5 }); });

  /* ---------- the way there: worked out when a quest needs it ---------- */
  const N = 121, ST = 2.5, O = -150, D8 = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
  let map = null; const cell = v => clamp(Math.round((v - O) / ST), 1, N - 2);
  function field() {
    if (map?.life === G.life) return map; const n = N * N, free = new Uint8Array(n), y = new Float32Array(n), p = V(), out = {}, L = G.LAND[G.st.id];
    for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) { const x = O + i * ST, z = O + j * ST, q = j * N + i; y[q] = H(x, z); if (L.edge(x, z) > .95) continue; p.set(x, y[q], z); bump(p, 1.9, 1.95, out, 1.15); free[q] = out.hit ? 0 : 1; }
    return map = { life: G.life, free, y, cost: new Float32Array(n), to: new Int32Array(n) };
  }
  // the nearest place with room around it
  function spot(x, z, room = 2) { const { free } = field(), a = cell(x), b = cell(z); for (let r = 0; r < 14; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue; let ok = 1; for (let v = -room; v <= room && ok; v++) for (let u = -room; u <= room; u++) if (!free[(b + j + v) * N + a + i + u]) { ok = 0; break; } if (ok) { const X = O + (a + i) * ST, Z = O + (b + j) * ST; return V(X, H(X, Z), Z); } } return V(x, H(x, z), z); }
  function flow(p) {
    const { free, y, cost, to } = field(), s = spot(p.x, p.z, 0), at = cell(s.z) * N + cell(s.x); cost.fill(1e9); to.fill(-1); cost[at] = 0; let list = [at];
    while (list.length) { const nx = new Set(); for (const c of list) for (const [dx, dz] of D8) { const m = c + dz * N + dx; if (!free[m] || (dx && dz && (!free[c + dx] || !free[c + dz * N])) || y[c] - y[m] > 3.2) continue; let k = cost[c] + Math.hypot(dx, dz); for (const [u, v] of D8) if (!free[m + v * N + u]) { k += 1.2; break; } if (k < cost[m] - 1e-4) { cost[m] = k; to[m] = c; nx.add(m); } } list = [...nx]; }
  }
  function route(p) {
    const { y, cost, to } = field(), ci = cell(p.x), cj = cell(p.z); let b = -1, bd = 1e9; for (let j = cj - 4; j <= cj + 4; j++) for (let i = ci - 4; i <= ci + 4; i++) { const q = j * N + i; if (!(cost[q] < 1e9)) continue; const d = Math.hypot(O + i * ST - p.x, O + j * ST - p.z) + Math.max(0, y[q] - p.y - 1.5) * 6; if (d < bd) { bd = d; b = q; } } if (b < 0) return null;
    let P = [V(p.x, p.y, p.z)]; for (let k = 0; k < 500 && b >= 0; k++) { P.push(V(O + b % N * ST, y[b], O + (b / N | 0) * ST)); b = to[b]; }
    for (let r = 0; r < 3; r++) P = P.map((q, i) => i && i < P.length - 1 ? q.clone().multiplyScalar(2).add(P[i - 1]).add(P[i + 1]).multiplyScalar(.25) : q); const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z) + 1e-4); return { P, L, len: L[L.length - 1] };
  }
  const guide = new G.guide.constructor(G.scene);
  guide.follow = function (p, on) { const w = this.way; let bd = 1e9, bs = this.s; if (w) for (let i = 0; i < w.P.length; i++) { if (w.L[i] < this.s - 10 || w.L[i] > this.s + 45) continue; const d = Math.hypot(w.P[i].x - p.x, w.P[i].z - p.z); if (d < bd) { bd = d; bs = w.L[i]; } } this.s = bs; if (!w || (on && bd > 6)) { this.way = route(p); this.s = 0; } this.left = this.way ? this.way.len - this.s : 1e9; };
  const edge = document.createElement('div'); edge.className = 'mk edge quest'; edge.innerHTML = '<i></i><b>!</b>'; $('marks').append(edge); const mv = V();
  function pointer() { // an arrow at the edge of the screen while the goal is out of sight
    if (!Q?.goal || G.fight || G.show || G.cut || far(Q.goal) < 15) { edge.style.opacity = 0; return; } const see = (p, up) => { mv.set(p.x, p.y + up, p.z).project(G.cam); const k = mv.z > 1 ? -1 : 1; return [mv.x * k, mv.y * k, k < 0 || Math.abs(mv.x) > .9 || Math.abs(mv.y) > .75, k < 0]; };
    let [x, y, off, back] = see(Q.goal, 7); if (guide.way) { const q = see(G.along(guide.way, Math.min(guide.way.len, guide.s + 17), V()), 1); if (q[2]) [x, y, off, back] = q; else off = false; } if (!off) { edge.style.opacity = 0; return; }
    if (back || y < -.3) { x = x < 0 ? -1 : 1; y = 0; } const k = Math.max(Math.abs(x) / .88, Math.abs(y) / .5, 1e-3); x /= k; y = clamp(y / k, x > 0 ? .36 : -.05, .4); edge.firstChild.style.transform = `rotate(${Math.atan2(x * innerWidth, y * innerHeight)}rad)`; edge.style.opacity = 1; edge.style.transform = `translate(${(x * .5 + .5) * innerWidth}px,${(.5 - y * .5) * innerHeight}px) scale(${1.4 + .1 * Math.sin(G.time * 6)})`;
  }

  /* ---------- how a quest runs ----------
     setup(q) builds its things; steps: { text, begin(q), tick(q, dt) }  tick returns true when the step is finished */
  let Q = null;
  const put = (name, p, o = {}) => { const m = mesh(name, { shadow: 1, ...o }); m.position.set(p.x, p.y + (o.up ?? 0), p.z); G.scene.add(m); Q.things.push(m); return m; };
  const shine = (p, up, c, s) => { const m = glow(c, .9); m.position.set(p.x, p.y + up, p.z); m.scale.setScalar(s); G.scene.add(m); Q.things.push(m); Q.shine.push(m); return m; };
  const goal = (p, foot = p) => { Q.goal = p; Q.id = (Q.id ?? 0) + 1; flow(foot); };
  const safe = p => { Q.safe = p.clone(); }, text = (t, bar) => { G.goalText(bar === undefined ? 'snap' : 'timed', t); if (bar !== undefined) $('goal').style.setProperty('--hp', clamp(bar) * 100 + '%'); };
  const got = (p, up = 2) => { const v = V(p.x, p.y + up, p.z); fx.flash(v, 7, '#fff0c0', .25); fx.spark(v, 22, '#ffd23c', 10, .45); snd.star(Q.n + (Q.count ?? 0)); snd.heart(); crab.joy = Math.max(crab.joy, .5); G.shake = Math.max(G.shake, .12); };
  const touch = (p, r = 5, h = 6) => crab.hp > 0 && !crab.hiding && far(p) < r && Math.abs(cp().y - p.y) < h;
  const eye = V(), dir = V(), sees = (x, y, z) => { eye.set(x, y, z); dir.set(cp().x, cp().y + 1.6, cp().z).sub(eye); const L = dir.length(); return cast(eye, dir.divideScalar(L), L - 2) === null; };
  const hidden = () => crab.hiding && crab.hide > .5, lookAt = (at, dx, dy, dz) => { G.show = { t: 0, p: V(at.x + dx, at.y + dy, at.z + dz), at: at.clone(), end: 0 }; };
  function caught(t) { if (Q.busy) return; Q.busy = 1; const q = Q; G.freeze = true; snd.alert(); say(t, 1.6); G.shake = .3; q.wait = .8; q.then = () => G.fade('TRY AGAIN!', () => { G.freeze = false; if (Q !== q) return; G.doHide(false); crab.zip = null; crab.place(q.safe.x, q.safe.z, crab.yaw, q.safe.y + 1); const w = route(cp()); if (w) { const a = G.along(w, Math.min(14, w.len), V()); crab.yaw = Math.atan2(a.x - cp().x, a.z - cp().z); } G.setCy(crab.yaw); q.busy = 0; q.s.again?.(q); }); }
  function begin(d) {
    if (Q) stop(); Q = { d, n: -1, things: [], shine: [], folk: [], t: 0 }; G.quest = d.id; G.goal = -1; G.show = null; safe(cp()); $('qask').classList.add('off'); say(d.name, 3); snd.win(); d.setup?.(Q); next();
  }
  function next() { Q.n++; Q.t = 0; Q.count = 0; Q.s = Q.d.steps[Q.n]; if (!Q.s) return prize(); Q.s.begin?.(Q); }
  function stop() { if (!Q) return; const q = Q; Q = null; G.quest = null; for (const m of q.things) { G.scene.remove(m); m.material.dispose(); } for (const p of q.folk) p.dispose(); q.d.stop?.(q); G.freeze = false; MORE.power = 1; if (MORE.heli) { MORE.heli.want = null; MORE.heli.red = 0; } G.showIn = G.free ? 0 : 1.5; G.best = 1e9; G.lostT = 0; $('goal').dataset.t = ''; edge.style.opacity = 0; guide.update(0, crab, G.cam, -1); }
  function prize() { // the prize floats down onto the crab
    const d = Q.d, first = !save.done[d.id]; save.done[d.id] = 1; Q.goal = null; Q.prize = 0; Q.s = null; Q.gift = put(d.prize, cp(), { s: 2.2, up: 7 }); say(first ? `YOU WON THE ${d.gift}!` : 'YOU DID IT AGAIN!', 3.6); snd.win(); crab.joy = 2.6; G.shake = .3; text('WELL DONE!');
    for (let i = 0; i < 3; i++) fx.flash(V(cp().x, cp().y + 5, cp().z), 12 - i * 3, i ? '#ffffff' : '#ffe2a0', .4); store();
  }
  function tick(dt) {
    if (!Q) return; if (G.cut || G.state !== 'play') return stop(); Q.t += dt; Q.shine.forEach(face); for (const p of Q.folk) p.update(dt);
    if (Q.prize !== undefined) { Q.prize += dt; const k = step01(1.2, 2.5, Q.prize), g = Q.gift; g.position.set(cp().x, cp().y + 7.5 - k * 5, cp().z); g.scale.setScalar(2.2 - k * 1.2); g.rotation.y = G.time * 4 * (1 - k); if (Math.random() < dt * 34) fx.spark(V(cp().x + rnd(-3, 3), cp().y + rnd(3, 9), cp().z + rnd(-3, 3)), 1, '#ffd23c', 3, .4); if (Q.prize > 2.6) { save.wear = Q.d.id; store(); fx.puff(V(cp().x, cp().y + 2.4, cp().z), 8, .8, '#fff0c0', 3); snd.pop(); stop(); } return; }
    if (Q.wait > 0) { if ((Q.wait -= dt) <= 0) { const f = Q.then; Q.then = null; f?.(); } return; } if (Q.busy) return;
    if (crab.hp > 0 && G.play && Q.s.tick(Q, dt) && Q) next();
  }

  /* ---------- the beach ---------- */
  const B1 = {
    id: 'light', level: 'beach', name: 'THE DARK LIGHTHOUSE', line: 'A STORM IS COMING. LIGHT THE LAMPS!', prize: 'prLantern', gift: 'LANTERN', giver: [-30, 24],
    setup(q) { q.dark = 1; q.lamps = [[-44, 20], [-60, -20], [-106, 8], [-72, -40]].map(([x, z]) => { const p = spot(x, z); return { p, m: put('lampost', p, { ry: rnd(0, TAU) }), g: null }; }); },
    steps: [{
      begin(q) { q.left = 1; q.lamps.forEach(l => { if (l.g) l.g.visible = false; l.on = 0; }); q.count = 0; goal(q.lamps[0].p); text('LIGHT THE LAMPS 0/4', 1); },
      tick(q, dt) {
        if (q.count) q.left -= dt / 60; text(`LIGHT THE LAMPS ${q.count}/4`, q.left); if (q.left <= 0) { say('THE WIND BLEW THEM OUT! AGAIN!', 3); snd.hiss(700, 200, 1, .3); this.begin(q); return; }
        for (const l of q.lamps) if (l.on) { face(l.g); l.g.scale.setScalar(9 + Math.sin(G.time * 9 + l.p.x) * .8); if (Math.random() < dt * 7) fx.add({ p: V(l.p.x, l.p.y + 5, l.p.z), v: V(rnd(-1, 1), 3, rnd(-1, 1)), kind: 2, c: '#ffc25a', s: .4, l: .7, up: 1 }); }
        const l = q.lamps[q.count]; if (!touch(l.p, 5.2)) return; l.on = 1; q.count++; got(l.p, 4.4); l.g ??= shine(l.p, 4.4, '#ffc870', 9); l.g.visible = true; if (q.count < 4) goal(q.lamps[q.count].p); else return true;
      },
    }, {
      begin(q) { q.p = V(LH[0], 0, LH[1]); goal(q.p); say('NOW THE BIG ONE!', 2.4); }, tick(q) { text('RUN TO THE LIGHTHOUSE'); return far(q.p) < 21; },
    }, {
      begin(q) { q.dark = 0; q.goal = null; lookAt(V(LH[0], 50, LH[1]), 62, -14, 74); snd.charge(); G.shake = .4; fx.flash(V(LH[0], 57, LH[1]), 60, '#ffe8b0', .9); say('THE SHIPS CAN SEE AGAIN!', 3.4); MORE.leap?.(); }, tick(q) { text('THE LIGHT IS ON!'); return q.t > 4; },
    }],
  };
  MORE.lit = () => Q?.d === B1 ? !Q.dark : !!save.done.light;

  const B2 = {
    id: 'wreck', level: 'beach', name: 'THE SUNKEN TREASURE', line: 'FIND 3 KEYS. WATCH OUT FOR THE SHARK!', prize: 'prPirate', gift: 'PIRATE HAT', giver: [6, -26],
    setup(q) {
      q.clams = [[38, -56], [14, -100], [-62, -74]].map(([x, z], i) => { const p = spot(x, z); return { p, i, b: put('clamB', p, { s: 1.15, ry: i * 2 }), t: put('clamT', p, { s: 1.15, ry: i * 2, up: 1.9 }), k: put('key', p, { s: .95, up: 3 }) }; });
      q.chest = spot(WRECK[0] + 12, WRECK[1] + 17, 1); q.cb = put('chestB', q.chest, { ry: .4 }); q.ct = put('chestT', q.chest, { ry: .4 }); q.ct.position.y += 3.8; q.ct.position.x -= Math.sin(.4) * 2.4; q.ct.position.z -= Math.cos(.4) * 2.4;
      q.shark = put('shark', V(-20, -6, -70), { s: 1.25 }); q.tail = put('sharktail', V(-20, -6, -70), { s: 1.25 }); q.sp = V(-20, -6, -70); q.sw = 0; q.yaw = 0; q.mode = 'swim'; q.mt = 0;
    },
    shark(q, dt) {
      const p = q.sp, d = Math.hypot(p.x - cp().x, p.z - cp().z), wet = cp().y < -3; let tx, tz, sp = 11; q.mt -= dt;
      if (q.mode === 'swim') { q.sw += dt * .2; tx = -10 + Math.sin(q.sw) * 52; tz = -80 + Math.cos(q.sw * 2) * 17; if (d < 24 && wet && !hidden() && q.mt < 0 && crab.inv <= 0 && sees(p.x, p.y, p.z)) { q.mode = 'see'; q.mt = 1; snd.alert(); say('HIDE! A SHARK!', 1.8); } }
      else if (q.mode === 'see') { tx = cp().x; tz = cp().z; sp = 2.5; if (q.mt < 0) { q.mode = 'rush'; q.mt = 2.4; snd.whoosh(); } }
      else if (q.mode === 'rush') { tx = cp().x; tz = cp().z; sp = 19; if (hidden() && d < 9) { q.mode = 'swim'; q.mt = 5; snd.block(); fx.bubbles(V(p.x, p.y, p.z), 12, 2, .5); say('IT THINKS YOU ARE A STONE!', 2.4); } else if (d < 4.4 && Math.abs(p.y - cp().y) < 6) { if (crab.hurt(p)) G.onHurt(); q.mode = 'swim'; q.mt = 5; } else if (q.mt < 0 || !wet) { q.mode = 'swim'; q.mt = 3; } }
      const l = Math.hypot(tx - p.x, tz - p.z) || 1; q.yaw = turnTo(q.yaw, Math.atan2(tx - p.x, tz - p.z), q.mode === 'swim' ? 1.5 : 4, dt); if (l > 2) { p.x += Math.sin(q.yaw) * sp * dt; p.z += Math.cos(q.yaw) * sp * dt; }
      const y = Math.max(H(p.x, p.z) + 3.4, H(p.x + Math.sin(q.yaw) * 8, p.z + Math.cos(q.yaw) * 8) + 3.4); p.y = ease(p.y, Math.min(-3.2, q.mode === 'swim' ? Math.max(y, -7) : Math.max(y, cp().y + 2)), 2, dt);
      const w = Math.sin(G.time * (4 + sp * .4)), s = q.shark; s.position.copy(p); s.rotation.set(0, q.yaw + w * .06, 0); q.tail.position.set(p.x - Math.sin(s.rotation.y) * 7.6, p.y, p.z - Math.cos(s.rotation.y) * 7.6); q.tail.rotation.set(0, q.yaw - w * .5, 0); s.material.userData.u.uFlash.value = q.mode === 'see' ? .25 + .25 * Math.sin(G.time * 18) : 0;
    },
    steps: [{
      begin(q) { goal(q.clams[0].p); q.count = 0; }, again() { },
      tick(q, dt) {
        text(`FIND THE KEYS ${q.count}/3`); q.d.shark(q, dt); const c = q.clams[q.count];
        for (const m of q.clams) { const w = (G.time + m.i * 1.3) % 4.2, o = m.got ? 1 : step01(0, .5, w) * step01(2.8, 2.4, w); m.t.rotation.x = -o * 1.05; m.o = o; if (m.k.visible) { m.k.position.y = m.p.y + 2.2 + o * 1.4; m.k.rotation.y = G.time * 2; } }
        if (!touch(c.p, 5, 7)) return; if (c.o < .55) { if (!(q.tip > q.t)) { q.tip = q.t + 4; say('WAIT UNTIL IT OPENS!', 2); } return; } c.got = 1; c.k.visible = false; q.count++; got(c.p, 3); fx.bubbles(V(c.p.x, c.p.y + 3, c.p.z), 14, 1.5, .4); if (q.count < 3) goal(q.clams[q.count].p); else return true;
      },
    }, {
      begin(q) { goal(q.chest); say('OPEN THE TREASURE!', 2.4); q.g = shine(q.chest, 4, '#ffcf5a', 9); }, tick(q, dt) { text('GO TO THE SHIPWRECK'); q.d.shark(q, dt); return touch(q.chest, 6.4, 7); },
    }, {
      begin(q) { q.goal = null; snd.gate(); }, tick(q, dt) { text('TREASURE!'); q.ct.rotation.x = -step01(0, .8, q.t) * 1.7; q.g.scale.setScalar(9 + step01(0, 1, q.t) * 18); if (Math.random() < dt * 60) fx.add({ p: V(q.chest.x + rnd(-2, 2), q.chest.y + 4, q.chest.z + rnd(-1.5, 1.5)), v: V(rnd(-5, 5), rnd(8, 17), rnd(-5, 5)), up: -13, s: rnd(.5, 1), l: 1.4, kind: 2, c: '#ffcf4a', drag: .5 }); return q.t > 2; },
    }],
  };

  /* ---------- the city ---------- */
  const C1 = {
    id: 'gull', level: 'city', name: 'THE THIEF GULL', line: 'IT STOLE A CROWN! CHASE IT OVER THE ROOFS!', prize: 'prCrown', gift: 'CROWN', giver: [-58, -8],
    setup(q) {
      q.foot = spot(-60, 24, 1); q.at = [spot(-66, -34), ...MARKET.map(([x, z]) => V(x, ground(x, z, 60, 0).y, z))]; q.mat = G.paint({ skin: 1 }); q.mat.color.set('#dfe4f2'); const g = q.g = G.rigT('gull', q.mat, 5); g.mesh.frustumCulled = false; g.root.scale.setScalar(2.5); G.scene.add(g.root); q.crown = put('prCrown', q.at[0], { s: 1.9 }); q.gp = q.at[0].clone(); q.k = 0; q.fly = 0; q.yaw = 0;
    },
    stop(q) { G.scene.remove(q.g.root); q.mat.dispose(); },
    steps: [{
      begin(q) { goal(q.at[0]); say('STOP, THIEF!', 2.2); snd.gull(q.at[0]); },
      tick(q, dt) {
        const p = q.gp, B = q.g.B, T = G.time; text(q.k ? `CATCH THE GULL ${q.k}/4` : 'CHASE THE GULL');
        if (q.fly > 0) { q.fly = Math.max(0, q.fly - dt / 1.5); const u = 1 - q.fly, a = q.at[q.k - 1], b = q.at[q.k]; p.lerpVectors(a, b, u * u * (3 - 2 * u)); p.y += Math.sin(u * PI) * 9; q.yaw = turnTo(q.yaw, Math.atan2(b.x - a.x, b.z - a.z), 8, dt); if (q.fly === 0) goal(q.at[q.k], q.foot); }
        else { q.yaw = turnTo(q.yaw, Math.atan2(cp().x - p.x, cp().z - p.z), 5, dt); if (touch(p, q.k === 4 ? 5.4 : 6.6, 4) && crab.on) { if (q.k === 4) { snd.gull(p); fx.puff(V(p.x, p.y + 2, p.z), 16, 1.4, '#ffffff', 6); say('GOT IT!', 1.6); return true; } q.k++; q.fly = 1; snd.gull(p); snd.whoosh(); fx.puff(V(p.x, p.y + 1, p.z), 8, .8, '#ffffff', 4); say(pick(['TOO SLOW!', 'HA HA!', 'UP HERE!']), 1.3); if (q.k === 1) say('JUMP TWICE TO GET UP!', 3); } }
        const f = q.fly > 0, w = Math.sin(T * 17), hop = f ? 0 : Math.abs(Math.sin(T * 5)) * .5; q.g.root.position.set(p.x, p.y + 2.2 + hop, p.z); q.g.root.rotation.set(f ? -.2 : .1, q.yaw, 0, 'YXZ'); for (const [n, s] of [['L', 1], ['R', -1]]) { B['w' + n].rotation.set(0, f ? 0 : s * 1.1, f ? -s * w * .8 : s * .35 + Math.sin(T * 5) * .08 * s); B['t' + n].rotation.set(0, f ? 0 : s * .5, f ? s * w * .4 : 0); }
        q.crown.position.set(p.x + Math.sin(q.yaw) * 5.2, p.y + 2.2 + hop, p.z + Math.cos(q.yaw) * 5.2); q.crown.rotation.y = q.yaw;
      },
    }],
  };
  const C2 = {
    id: 'spot', level: 'city', name: 'THE SEARCHLIGHT', line: 'TURN OFF 4 SIRENS. HIDE FROM THE LIGHT!', prize: 'prGoggles', gift: 'PILOT GOGGLES', giver: [22, 60],
    setup(q) { q.boxes = [[70, 58], [-6, 32], [-32, -24], [0, -44]].map(([x, z]) => { const p = spot(x, z); return { p, m: put('siren', p, { s: 1.25 }), g: shine(p, 8.8, '#ff5a40', 9) }; }); q.w = 0; q.want = V(); q.seen = 0; },
    steps: [{
      begin(q) { goal(q.boxes[0].p); MORE.heli.want = q.want.copy(q.boxes[0].p); },
      again(q) { q.w += 2.6; q.seen = 0; },
      tick(q, dt) {
        const h = MORE.heli, b = q.boxes[q.count]; text(`TURN OFF THE SIRENS ${q.count}/4`); q.w += dt; // the light sweeps over the siren and back again
        const A = q.count * 2.1 + .6, s = Math.sin(q.w * 1.05) * 25, c = Math.sin(q.w * .62) * 9; q.want.set(b.p.x + Math.sin(A) * s + Math.cos(A) * c, 0, b.p.z + Math.cos(A) * s - Math.sin(A) * c); h.want = q.want; const r = h.r, d = Math.hypot(h.spot.x - cp().x, h.spot.z - cp().z), inside = d < r + .6;
        if (d < r + 13 && !q.told) { q.told = 1; say('HIDE WHEN THE LIGHT COMES!', 3.2); }
        q.seen = inside && !hidden() && sees(h.p.x, h.p.y - 7, h.p.z) ? q.seen + dt : Math.max(0, q.seen - dt * 2); h.red = q.seen > .12; if (q.seen > .5) { q.seen = 0; return void caught('THEY SAW YOU!'); }
        for (const x of q.boxes) { const k = x.off ? 0 : .5 + .5 * Math.sin(G.time * 7 + x.p.x); x.g.material.opacity = k; if (!x.off && x === b && G.time % 1.6 < dt) snd.tone(620, 940, .7, .05 * clamp(1.4 - far(x.p) / 60), 'sine'); }
        if (!touch(b.p, 5)) return; b.off = 1; b.m.material.color.set('#7d86a0'); q.count++; safe(b.p); got(b.p, 6); snd.tone(500, 90, .8, .25, 'triangle'); if (q.count < 4) goal(q.boxes[q.count].p); else return true;
      },
    }, { begin(q) { q.goal = null; MORE.heli.want = null; MORE.heli.red = 0; say('ALL QUIET! THEY FLY AWAY!', 2.6); }, tick(q) { text('YOU GOT AWAY!'); return q.t > 1.6; } }],
  };

  /* ---------- the school ---------- */
  const FAN = new T3.CircleGeometry(1, 22, -PI / 2 - .46, .92).rotateX(-PI / 2);
  const fan = () => { const m = new T3.Mesh(FAN, new T3.ShaderMaterial({ transparent: true, depthWrite: false, side: T3.DoubleSide, blending: T3.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8, uniforms: { c: { value: new T3.Color('#ffe08a') }, k: { value: .6 } }, vertexShader: 'varying vec2 p; void main(){ p=position.xz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 p; uniform vec3 c; uniform float k; void main(){ float r=length(p), a=abs(atan(p.x,p.y))/.46; gl_FragColor=vec4(c,k*(1.-r*.75)*smoothstep(1.,.7,a)*smoothstep(1.,.9,r)); }' })); G.scene.add(m); Q.things.push(m); return m; };
  const S1 = {
    id: 'keys', level: 'school', name: 'THE NIGHT GUARD', line: 'TAKE HIS KEYS. DO NOT GET SEEN!', prize: 'prCap', gift: 'GUARD CAP', giver: [-20, 62],
    setup(q) {
      const g = q.g = new Person('guard', 4.3, 4, 40, 0); q.folk.push(g); g.solid = 1; q.way = [[-14, 50], [30, 52], [34, -6], [-14, -4]].map(([x, z]) => spot(x, z)); g.p.copy(q.way[0]); q.i = 0; q.rest = 1; q.seen = 0; q.lock = [[84, 70], [-104, 24], [-20, -92]].map(([x, z]) => { const p = spot(x, z, 1); return { p, m: put('locker', p, { ry: Math.atan2(-p.x, 20 - p.z) }) }; }); q.fan = fan(); q.ray = MORE.beam('#ffe6a0', .4); G.scene.add(q.ray); q.things.push(q.ray); q.key = put('key', g.p, { s: .9 }); q.hand = V(); q.to = V();
    },
    guard(q, dt) { // he walks his round and stops to look; the light on the ground shows what he sees
      const g = q.g, R = 27; if (g.to) { if ((q.far = (q.far ?? 0) + dt) > 9) { q.far = 0; g.to = null; } g.act = null; } else if ((q.rest -= dt) > 0) { g.act = null; g.face = (q.yaw0 ??= g.yaw) + Math.sin(q.rest * 2.2) * .7; } else { q.yaw0 = undefined; q.rest = 2.8; q.far = 0; q.i = (q.i + 1) % q.way.length; const w = q.way[q.i]; g.face = undefined; g.go(w.x, w.z, q.n ? 7.5 : 6); }
      const dx = cp().x - g.p.x, dz = cp().z - g.p.z, d = Math.hypot(dx, dz), off = Math.abs(Math.atan2(Math.sin(Math.atan2(dx, dz) - g.yaw), Math.cos(Math.atan2(dx, dz) - g.yaw))), see = d < R && off < .46 && !hidden() && sees(g.p.x, g.p.y + 11, g.p.z);
      q.seen = see ? q.seen + dt * (d < 12 ? 1.6 : 1) : Math.max(0, q.seen - dt); q.fan.position.set(g.p.x, g.p.y + .7, g.p.z); q.fan.rotation.y = g.yaw; q.fan.scale.set(R, 1, R); q.fan.material.uniforms.c.value.set(q.seen > .1 ? '#ff6a4a' : '#ffe08a'); g.hand(q.hand); q.to.set(g.p.x + Math.sin(g.yaw) * 22, g.p.y + 1, g.p.z + Math.cos(g.yaw) * 22); MORE.aimBeam(q.ray, q.hand, q.to, 8);
      if (q.seen > .55) { q.seen = 0; g.to = null; q.rest = 3; g.look(cp()); q.yaw0 = Math.atan2(dx, dz); MORE.talk(g, pick(['HEY! STOP!', 'WHO IS THERE?', 'I SEE YOU!']), 1.8); caught('HE SAW YOU!'); return 0; } return d;
    },
    steps: [{
      begin(q) { q.t0 = 0; goal(q.g.p); say('SNEAK UP BEHIND HIM!', 3); },
      tick(q, dt) { text('TAKE THE KEYS'); const d = q.d.guard(q, dt), g = q.g; if (!d) return; if ((q.t0 += dt) > .7) { q.t0 = 0; goal(g.p); } q.key.position.set(g.p.x - Math.sin(g.yaw) * 3.2, g.p.y + 9 + Math.sin(G.time * 5) * .3, g.p.z - Math.cos(g.yaw) * 3.2); q.key.rotation.y = G.time * 2; if (d < 24 && !q.told) { q.told = 1; say('HIDE IN HIS LIGHT, RUN BEHIND HIM!', 3.4); } if (d < 7.4 && !crab.hiding && q.seen < .3) { q.key.visible = false; got(g.p, 6); safe(cp()); MORE.talk(g, 'MY KEYS! WHO TOOK THEM?', 2.4); g.to = null; q.rest = 2.8; q.yaw0 = g.yaw; return true; } },
    }, {
      begin(q) { goal(q.lock[0].p); q.gl = shine(q.lock[0].p, 15, '#ffd68a', 12); },
      tick(q, dt) { text(`OPEN THE LOCKERS ${q.count}/3`); if (q.t > 2.8 && !q.asked) { q.asked = 1; say('WHAT IS IN THE LOCKERS?', 2.6); } if (!q.d.guard(q, dt)) return; const l = q.lock[q.count]; l.m.rotation.z = Math.sin(G.time * 22) * .02; if (!touch(l.p, 7.5, 7)) return; l.m.rotation.z = 0; safe(cp()); q.count++; got(l.p, 9); snd.gate(); if (q.count === 3) return true; for (let i = 0; i < 9; i++) fx.puff(V(l.p.x + rnd(-3, 3), l.p.y + rnd(3, 12), l.p.z + rnd(-3, 3)), 1, 1, '#cfd6ee', 2); say(['ONLY OLD SOCKS!', 'ONLY A SANDWICH!'][q.count - 1], 2.2); const n = q.lock[q.count].p; goal(n); q.gl.position.set(n.x, n.y + 15, n.z); },
    }],
  };
  const PC = ['#d8574a', '#e0a63a', '#3fb0c9', '#8a6ad8'], PT = [392, 494, 587, 784];
  const S2 = {
    id: 'power', level: 'school', name: 'LIGHTS OUT', line: 'THE POWER IS OFF. TURN IT ON AGAIN!', prize: 'prNeon', gift: 'NEON SHELL', giver: [30, 66],
    setup(q) {
      MORE.power = 0; snd.tone(300, 40, 1.4, .3, 'sawtooth'); q.gen = [[72, 72], [74, -28], [-78, -20]].map(([x, z]) => { const p = spot(x, z); return { p, m: put('generator', p, { s: 1.15 }) }; }); q.mid = spot(-14, 24, 3);
      q.pads = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z], i) => { const p = V(q.mid.x + x * 5.4, q.mid.y, q.mid.z + z * 5.4); p.y = H(p.x, p.z); const m = put('pad4', p, { up: -.4 }); m.material.color.set(PC[i]); m.visible = false; const g = shine(p, 2, PC[i], 12); g.visible = false; return { p, m, g, k: 0 }; });
    },
    stop() { MORE.power = 1; },
    steps: [{
      begin(q) { goal(q.gen[0].p); say('CLICK! ALL THE LIGHTS ARE OUT!', 3); },
      tick(q, dt) { text(`START THE GENERATORS ${q.count}/3`); for (const x of q.gen) if (x.g) { x.g.scale.setScalar(11 + Math.sin(G.time * 12 + x.p.x) * 1.5); if (Math.random() < dt * 8) fx.spark(V(x.p.x, x.p.y + 10, x.p.z), 2, '#9fe8ff', 5, .35); } const g = q.gen[q.count]; if (!touch(g.p, 6)) return; g.g = shine(g.p, 9.9, '#8fe4ff', 11); q.count++; MORE.power = q.count * .16; got(g.p, 9); snd.charge(); if (q.count < 3) goal(q.gen[q.count].p); else return true; },
    }, {
      begin(q) { goal(q.mid); q.pads.forEach(p => { p.m.visible = p.g.visible = true; }); q.seq = [0, 1, 2, 3].sort(() => Math.random() - .5); q.seq.push(pick([0, 1, 2].map(i => q.seq[i]))); q.len = 3; q.show = -1; q.st = 'walk'; },
      tick(q, dt) {
        const on = q.pads.findIndex(p => crab.on && Math.hypot(cp().x - p.p.x, cp().z - p.p.z) < 3.9); q.pads.forEach((p, i) => { p.k = Math.max(0, p.k - dt * 2.2); const k = p.k; p.g.material.opacity = .12 + k; p.g.scale.setScalar(9 + k * 12); p.m.position.y = p.p.y - .4 - (on === i ? .35 : 0); p.m.material.userData.u.uFlash.value = k * .6; });
        const ring = i => { q.pads[i].k = 1; snd.tone(PT[i], PT[i], .5, .3, 'triangle', 0, 1); }, play = () => { q.st = 'watch'; q.show = 0; q.c = .9; };
        if (q.st === 'walk') { text('STAND BETWEEN THE LAMPS'); if (far(q.mid) < 9) { say('WATCH THE LIGHTS!', 2.4); q.goal = null; play(); } }
        else if (q.st === 'watch') { text('WATCH...'); if ((q.c -= dt) <= 0) { if (q.show < q.len) { ring(q.seq[q.show++]); q.c = .85; } else { q.st = 'turn'; q.i = 0; q.last = on; say('YOUR TURN!', 1.8); } } }
        else if (q.st === 'turn') {
          text(`YOUR TURN ${q.i}/${q.len}`); if (far(q.mid) > 26) { q.st = 'walk'; goal(q.mid); return; } if (on === q.last) return; q.last = on; if (on < 0) return;
          if (on === q.seq[q.i]) { ring(on); if (++q.i === q.len) { if (q.len === 5) return true; got(q.mid); say(pick(['GREAT! ONE MORE!', 'YES! AGAIN!']), 1.8); q.len++; q.st = 'pause'; q.c = 1.5; } } else { snd.boing(.7); say('ALMOST! WATCH AGAIN!', 2); G.shake = .2; q.st = 'pause'; q.c = 1.5; }
        } else if ((q.c -= dt) <= 0) play();
      },
    }, { begin(q) { q.goal = null; MORE.power = 1; snd.win(); q.bright = 1; G.shake = .4; fx.flash(V(cp().x, cp().y + 9, cp().z), 40, '#fff0c0', .7); lookAt(V(0, 22, -60), 6, 24, 112); say('THE LIGHTS ARE BACK!', 3); }, tick(q) { text('LIGHTS ON!'); q.pads.forEach((p, i) => { p.g.material.opacity = .6 + .4 * Math.sin(G.time * 6 + i); }); return q.t > 4; } }],
  };
  MORE.party = () => Q?.d === S2 ? !!Q.bright : !!save.done.power;
  const ALL = [B1, B2, C1, C2, S1, S2], here = () => ALL.filter(d => d.level === G.st.id);

  /* ---------- what the crab wears ---------- */
  const WEAR = [['body', 0, .86, -.3, 1.25], ['head', 0, .56, .85, 1.05], ['body', 0, .72, -.15, 1.15], ['body', 0, .8, -.55, 1.1]]; let hat = null, hatKey = '';
  function dressCrab() {
    const d = ALL.find(x => x.id === save.wear), key = (d?.id ?? '') + crab.form; if (key === hatKey) return; hatKey = key; if (hat) { hat.removeFromParent(); hat.material.dispose(); hat = null; } if (!d) return;
    const [bone, x, y, z, s] = WEAR[crab.form], B = crab.form ? crab.alt[crab.form].B : crab.B; if (!B[bone]) return; hat = new T3.Mesh(G.geo(d.prize), G.paint()); hat.castShadow = true; hat.position.set(x, y, z); hat.scale.setScalar(s); B[bone].add(hat);
  }

  /* ---------- choosing a quest ---------- */
  const can = () => G.state === 'play' && G.play && !G.cut && !G.hold && crab.hp > 0 && (G.free || (G.done < 4 && [undefined, 'chase'].includes(MORE.test.sch?.phase)));
  const bang = [0, 1].map(() => { const m = mesh('bang', { s: 1.25 }), r = glow('#ffd23c', .7, { flat: 1 }); r.scale.set(17, 1, 17); G.scene.add(m, r); return { m, r, p: V() }; }); let near = null, markLife = null;
  function marks(dt) {
    const l = here(), ok = can() && !Q; if (markLife !== G.life) { markLife = G.life; l.forEach((d, i) => bang[i].p.copy(spot(...d.giver))); } near = null;
    bang.forEach((b, i) => { const d = l[i], on = ok && !!d && !save.done[d.id]; b.m.visible = b.r.visible = on && far(b.p) < 150; if (!on) return; b.m.position.set(b.p.x, b.p.y + 3.4 + Math.sin(G.time * 2.6) * .5, b.p.z); b.m.rotation.y = G.time * 1.6; b.r.position.set(b.p.x, b.p.y + .4, b.p.z); if (far(b.p) < 8 && !G.fight) near = d; });
    $('qask').classList.toggle('off', !near || G.show); if (near && $('qask').dataset.id !== near.id) { $('qask').dataset.id = near.id; $('qname').textContent = near.name; } $('questB').classList.toggle('off', !ok && !Q); $('questB').classList.toggle('on', !!Q);
  }
  function panel() {
    const box = $('qlist'); box.textContent = ''; for (const d of here()) { const e = document.createElement('button'), on = Q?.d === d, won = save.done[d.id]; e.innerHTML = `<i class="pr ${d.prize}"></i><span><b></b><em></em></span><u></u>`; e.querySelector('b').textContent = d.name; e.querySelector('em').textContent = d.line; e.querySelector('u').textContent = on ? 'STOP' : won ? 'AGAIN' : 'START'; e.className = on ? 'on' : won ? 'won' : ''; e.onclick = () => { close(); if (on) { stop(); say('QUEST STOPPED', 1.6); } else if (can() || Q) begin(d); }; box.append(e); }
    const w = $('qwear'); w.textContent = ''; for (const d of ALL) { const e = document.createElement('button'); e.className = 'pr ' + d.prize + (save.done[d.id] ? '' : ' no') + (save.wear === d.id ? ' on' : ''); e.setAttribute('aria-label', d.gift); e.disabled = !save.done[d.id]; e.onclick = () => { save.wear = save.wear === d.id ? null : d.id; store(); panel(); }; w.append(e); }
    $('quests').classList.remove('off');
  }
  const open = () => { if (G.state !== 'play' || G.cut || (!can() && !Q)) return; G.pause = true; panel(); }, close = () => { G.pause = false; $('quests').classList.add('off'); };
  $('questB').onclick = open; $('qX').onclick = close; $('qask').onclick = () => { if (near && can() && !Q) begin(near); };
  addEventListener('keydown', e => { if (e.repeat) return; if (e.code === 'KeyQ') $('quests').classList.contains('off') ? open() : close(); else if (e.code === 'KeyE' && near && can() && !Q) begin(near); });

  /* ---------- every frame ---------- */
  const f = G.more, r = G.onReset;
  G.more = dt => { f(dt); MORE.mood(dt); if (G.state === 'play') tick(dt); else if (Q) stop(); marks(dt); dressCrab(); guide.update(dt, crab, G.cam, Q?.goal ? Q.id : -1, Q?.goal, G.play && !G.fight && !G.cut); pointer(); };
  G.onReset = () => { stop(); r(); MORE.dress(); };
  Object.assign(MORE, { quests: { ALL, begin: id => begin(ALL.find(d => d.id === id)), stop, spot, route, save, store, get Q() { return Q; }, guide, can, WEAR, redress() { hatKey = ''; } } });

  // the beach was already built before this file was read: build it once more, with the new things in it
  G.dirty = 1; G.load('beach'); G.dirty = 0; crab.place(2, 84, .2); G.reset(); crab.yaw = .2; for (let i = 0; i < 30; i++) G.step(1 / 30); G.setCy(G.getCy()); G.step(1 / 60);
})();
