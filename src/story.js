// The story after the city: a giant shrimp, a human who sneaks up, the school, and the fake teacher.
(() => {
  const { V, H, crab, fx, snd, say, goalText, step01, ease, ground, bump } = G, { Person, clamp, mix, rnd, ROOM, inRoom } = MORE, PI = Math.PI, TAU = PI * 2, T3 = G.THREE;
  const $ = id => document.getElementById(id), snap = () => G.setCy(G.getCy()), pick = a => a[Math.floor(Math.random() * a.length)];
  const cp = () => crab.p, near = (p, r) => Math.hypot(p.x - cp().x, p.z - cp().z) < r;
  const ding = () => { for (let i = 0; i < 9; i++) for (const f of [1568, 2093]) snd.tone(f, f * .99, .16, .16, 'triangle', i * .11, 1); };

  /* ---------- speech bubbles ---------- */
  let talkT = 0, who = null; const tv = V();
  function talk(p, text, t = 2.6) {
    if (who && who !== p && who.act === 'talk') who.act = null;
    who = p; talkT = t; const e = $('talk'); e.textContent = text; e.classList.add('on'); if (p.root && p !== crab && !p.act) p.act = 'talk'; if (p !== crab) p.talkT = Math.min(t, 1.6);
    const f = p === crab ? 700 : p.name?.startsWith('kid') ? 520 : p.name === 'fisher' ? 150 : p.name === 'granny' ? 230 : 330;
    for (let i = 0; i < Math.min(9, text.length / 3); i++) { const k = f * rnd(.85, 1.25); snd.tone(k, k * rnd(.85, 1.2), .07, .1, 'triangle', i * .085); }
  }
  const hush = () => { if (who?.act === 'talk') who.act = null; who = null; talkT = 0; $('talk').classList.remove('on'); };
  function bubbles(dt) {
    if (!who) return; if ((talkT -= dt) <= 0) return hush();
    if (who === crab) tv.set(cp().x, cp().y + 4.6, cp().z); else who.top(tv); tv.project(G.cam);
    $('talk').classList.toggle('class', sch?.phase === 'lesson' && !G.cut);
    const e = $('talk'), w = e.offsetWidth / 2 + 10, x = clamp((tv.x * .5 + .5) * innerWidth, w, innerWidth - w), tip = $('say'), low = !G.cut && tip.classList.contains('on') ? tip.getBoundingClientRect().bottom + 6 : 74, y = clamp((.5 - tv.y * .5) * innerHeight, e.offsetHeight + low, innerHeight * .8); // under the tip, never over it
    e.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`; e.style.visibility = tv.z > 1 ? 'hidden' : '';
  }

  /* ---------- scenes ----------
     at: [[second, what], ...]  each: every frame  cam(t, eye, look) returns how fast the camera follows
     end: sets everything as it must be afterwards, also when the scene was tapped away */
  function scene({ len, at = [], each, cam, end, skip = 1 }) {
    let i = 0; G.show = null; G.skip = 0; say(null); if (crab.hiding) G.doHide(false); crab.zip = null;
    G.cut = {
      t: 0, cam: cam ? (_, eye, look) => cam(G.cut.t, eye, look) : (_, eye, look) => { eye.copy(G.cam.position); return 1; },
      run(dt) {
        const c = G.cut; c.t += dt; crab.inv = 1;
        if (skip && G.skip && c.t > .8) { c.t = len; i = at.length; } G.skip = 0;
        while (i < at.length && at[i][0] <= c.t) at[i++][1]();
        if (G.cut !== c) return; each?.(c.t, dt);
        if (G.cut === c && c.t >= len) { G.cut = null; hush(); end?.(); }
      },
    };
    snap();
  }
  const hold = (p, dy = 0) => { crab.on = false; crab.zip = null; crab.v.set(0, 0, 0); crab.p.copy(p); crab.p.y += dy; };
  const poof = (p, s = 1) => { fx.flash(p, 9 * s, '#ffffff', .25); fx.puff(p, 18, 1.8 * s, '#e8d8ff', 6 * s); fx.bubbles(p, 14, 2 * s, .5 * s); };

  /* ---------- the city: one more fight, and then... ---------- */
  let folk = []; const add = p => (folk.push(p), p), bye = p => { p.dispose(); folk = folk.filter(q => q !== p); };
  const city = G.STAGE.city;
  G.STAGE.city = () => Object.assign(city(), { order: [0, 1, 2, 3, 4, 5], next: 'school', finale: s => (s === G.sites[4] ? giant() : fisher(), true) });
  function giant() {
    const from = G.sites[4], m = new T3.Mesh(G.geo('bomb'), G.paint()); m.castShadow = true; m.scale.setScalar(2.7); m.position.copy(from.p); m.visible = false; G.scene.add(m);
    const site = { ...from, id: 'giant', m, hp: 3, done: false, sq: 1, sv: 0, t: 0, boss: 'shrimp', from: [from.p.x, from.p.z + 14], r: 46, last: 1, big: { hp: 20, k: 4.7 }, name: 'GIANT SHRIMP', where: 'FOLLOW THE ARROWS' };
    let boss, a = Math.atan2(cp().x - from.p.x, cp().z - from.p.z), down = 0;
    const drop = () => { if (boss) return; m.visible = true; G.sites.push(site); boss = G.boss(site); boss.y = 62; boss.vy = -14; snd.charge(); };
    const land = () => { if (down) return; down = 1; G.landed(boss); G.shake = 1.2; poof(V(boss.p.x, boss.gy + 3, boss.p.z), 2); };
    scene({
      len: 6.6, at: [[.9, () => { G.shake = .7; snd.land(1); say('WHAT WAS THAT?', 1.6); }], [1.9, () => { G.shake = .9; snd.land(1); }], [2.4, drop], [4.6, () => { say('THE GIANT SHRIMP!', 2.4); snd.alert(); }]],
      each() { if (boss && boss.y <= 0) land(); },
      cam(t, eye, look) { const y = boss ? Math.max(6, boss.y + 5) : 8; eye.set(from.p.x + Math.sin(a) * 40, 11, from.p.z + 14 + Math.cos(a) * 34); look.set(from.p.x, mix(16, y, clamp(t - 2)), from.p.z + 12); return 5; },
      end() { drop(); boss.y = 0; boss.vy = 0; land(); for (const x of [-20, 20]) G.spawn(site, 'shrimp', from.p.x + x, from.p.z + 8); G.showIn = 0; G.goal = 5; snap(); },
    });
  }
  // a human jumps out, comes very quietly, and throws the crab away
  function fisher() {
    G.play = true; let man, flew = 0; const at = V(-10, 0, -50); at.y = H(at.x, at.z); const v = V();
    const go = () => { if (go.did) return; go.did = 1; G.go('school'); };
    scene({
      len: 14.4, at: [
        [0, () => { crab.place(at.x, at.z, 0); crab.joy = 99; say('YOU DID IT!', 2); snd.win(); man = add(new Person('fisher', 11, 74, -100, -1)); man.root.visible = false; }],
        [2.4, () => { crab.joy = 0; man.p.set(66, H(66, -98), -98); man.look(at).hop(30); snd.boing(.5); man.landed = () => { G.shake = .5; snd.land(.8); fx.puff(man.p, 18, 3, '#f3d9a4', 9); man.landed = null; }; }],
        [4, () => { man.act = 'sneak'; man.go(7, -74, 27, Math.atan2(at.x - 7, at.z + 74)); talk(man, 'SHHH...', 1.8); }],
        [7.2, () => { man.act = 'sneak'; talk(crab, 'HUH?', 1.1); snd.alert(); }],
        [8, () => { man.face = Math.atan2(at.x - man.p.x, at.z - man.p.z); man.act = 'grab'; snd.whoosh(); }],
        [8.9, () => { man.act = 'lift'; snd.snap(); talk(man, 'GOT YOU, LITTLE CRAB!', 1.8); }],
        [11, () => { man.act = 'wind'; snd.charge(); }],
        [11.8, () => { man.act = 'throw'; snd.whoosh(); snd.jump(.6); flew = .01; G.shake = .4; talk(crab, 'WHOOOAAAA!', 2.4); }],
        [13.6, go]],
      each(t, dt) {
        for (const [a, b] of [[4.6, 7]]) if (t > a && t < b && Math.random() < dt * 5) snd.step(.6);
        if (t > 8.75 && !flew) { man.hand(v); if (t < 9.3) v.lerp(at, 1 - step01(8.75, 9.3, t)); hold(v, -1.2); crab.yaw = man.yaw + PI + Math.sin(t * 16) * .3; crab.gasp = .4; }
        if (flew) { flew += dt; hold(man.hand(v).add(V(-70 * flew, 46 * flew - 9 * flew * flew, 66 * flew))); crab.yaw += dt * 14; crab.flip = (flew * 2.2) % 1; if (Math.random() < dt * 40) fx.puff(cp(), 1, 1.2, '#ffffff', 1); }
      },
      cam(t, eye, look) {
        if (t < 2.4) { eye.set(at.x + 3, at.y + 4, at.z + 13); look.set(at.x, at.y + 3, at.z); return 5; }
        if (t < 5.6) { eye.set(-52, 26, 4); look.set(26, 24, -84); return t < 3 ? 4 : 2.5; }
        if (t < 8.6) { eye.set(at.x - 9, at.y + 3.2, at.z + 13); look.set(at.x + 4, at.y + 5 + step01(6, 8, t) * 3, at.z - 8); return 6; }
        if (t < 11.8) { eye.set(at.x - 30, 44, at.z + 20); look.set(5, 40, -70); return 4; }
        eye.set(at.x + 40, 40, at.z - 14); look.copy(cp()); return 6;
      },
      end: go,
    });
  }

  /* ---------- school ---------- */
  let sch = null;
  const board = document.createElement('canvas'); board.width = 1024; board.height = 480; const bx = board.getContext('2d'), btex = new T3.CanvasTexture(board); btex.colorSpace = T3.SRGBColorSpace; btex.anisotropy = 4;
  const chalk = new T3.Mesh(new T3.PlaneGeometry(34, 16), new T3.MeshBasicMaterial({ map: btex, transparent: true, toneMapped: false, fog: false }));
  const COL = ['#ff8a8a', '#ffe08a', '#9be8ff', '#b6f09a'];
  function write(big, small, pics) {
    bx.clearRect(0, 0, 1024, 480); bx.textAlign = 'center'; bx.textBaseline = 'middle'; bx.fillStyle = '#ffffff';
    bx.font = '800 58px Rub,Rubik,sans-serif'; bx.fillText(small ?? '', 512, 74);
    if (pics) { const n = pics.n, per = Math.min(5, n), rows = Math.ceil(n / 5), d = 150; for (let i = 0; i < n; i++) { const r = Math.floor(i / 5), inRow = r < rows - 1 ? per : n - 5 * (rows - 1), x = 512 + (i % 5 - (inRow - 1) / 2) * d, y = rows > 1 ? 200 + r * 165 : 285; pics.draw(x, y); } }
    else { let f = 220; do bx.font = `800 ${f}px Rub,Rubik,sans-serif`; while (bx.measureText(big).width > 940 && (f -= 10)); bx.fillText(big, 512, 290); }
    btex.needsUpdate = true;
  }
  const star = c => (x, y) => { bx.fillStyle = c; bx.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 5 * PI - PI / 2, r = i % 2 ? 28 : 64; bx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } bx.closePath(); bx.fill(); };
  const fish = c => (x, y) => { bx.fillStyle = c; bx.beginPath(); bx.ellipse(x - 8, y, 48, 32, 0, 0, TAU); bx.fill(); bx.beginPath(); bx.moveTo(x + 32, y); bx.lineTo(x + 66, y - 32); bx.lineTo(x + 66, y + 32); bx.fill(); bx.fillStyle = '#20443a'; bx.beginPath(); bx.arc(x - 30, y - 8, 6, 0, TAU); bx.fill(); };
  function lesson() { // four questions, a little harder each time
    const n = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), around = a => { const s = new Set([a]); while (s.size < 3) { const x = a + pick([-3, -2, -1, 1, 2, 3]); if (x > 0) s.add(x); } return [...s].sort(() => Math.random() - .5); };
    const c = n(3, 8), a = n(2, 5), b = n(1, 4), d = n(6, 10), e = n(1, 4), k = n(1, 4), st = pick([2, 3, 5, 10]);
    const big = [n(1, 4), n(5, 8), n(9, 20)].sort(() => Math.random() - .5);
    return [
      { pics: { n: c, draw: pick([star, fish])(pick(COL)) }, say: 'HOW MANY?', a: c, o: around(c) },
      { big: `${a} + ${b} = ?`, say: `${a} + ${b} = ?`, a: a + b, o: around(a + b) },
      pick([{ big: 'BIGGEST!', say: 'THE BIGGEST NUMBER?', a: Math.max(...big), o: big }, { big: `${d} - ${e} = ?`, say: `${d} - ${e} = ?`, a: d - e, o: around(d - e) }]),
      { big: `${st * k}  ${st * (k + 1)}  ${st * (k + 2)}  ?`, say: 'WHAT COMES NEXT?', a: st * (k + 3), o: [st * (k + 3), st * (k + 3) + 1, st * (k + 2) - 1].sort(() => Math.random() - .5) },
    ];
  }
  const PADS = [[-79, -78], [-66, -78], [-53, -78]], PADC = ['#ff7a8a', '#ffc531', '#4fbdf0'];
  function padFace(n) {
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#ffffff'; x.strokeStyle = 'rgba(60,20,60,.55)'; x.lineJoin = 'round'; x.lineWidth = 22; x.font = '800 170px Rub,Rubik,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.strokeText(n, 128, 138); x.fillText(n, 128, 138);
    const t = new T3.CanvasTexture(c); t.colorSpace = T3.SRGBColorSpace; t.anisotropy = 8; return t;
  }
  const onPad = p => crab.on && Math.abs(cp().x - p.x) < 5.8 && Math.abs(cp().z - p.z) < 5.8;
  function ask() {
    const q = sch.q[sch.n], here = sch.pads.findIndex(onPad); // the answer is never where the crab already stands
    if (here >= 0 && q.o[here] === q.a) { const j = (here + pick([1, 2])) % 3; [q.o[here], q.o[j]] = [q.o[j], q.o[here]]; }
    write(q.big, '', q.pics); goalText('go', q.say); talk(sch.teacher, sch.n ? pick(['NEXT ONE!', 'AND THIS?', 'THINK WELL!']) : 'STAND ON THE RIGHT NUMBER!', 3);
    sch.wait = 0; sch.pads.forEach((p, i) => { p.n = q.o[i]; p.ok = p.n === q.a; p.f.material.map?.dispose(); p.f.material.map = padFace(p.n); p.f.material.needsUpdate = true; p.t = 0; p.armed = !onPad(p); p.up = 1; p.gone = 0; });
  }
  function pads(dt) {
    for (const p of sch.pads) {
      p.k = ease(p.k, sch.phase === 'lesson' && !p.gone ? 1 : 0, 9, dt); const on = onPad(p), y = H(p.x, p.z) - .2 - (on ? .35 : 0) + (1 - p.k) * -2; p.m.position.set(p.x, y, p.z); p.f.position.set(p.x, y + 1.32, p.z); p.m.visible = p.f.visible = p.k > .03; p.f.scale.setScalar(p.k + Math.sin(G.time * 4 + p.x) * .03);
      if (sch.phase !== 'lesson' || sch.wait || G.cut) continue; if (!on) { p.armed = true; p.t = 0; continue; } if (!p.armed) continue;
      if ((p.t += dt) < .38) continue; p.t = 0; p.armed = false; const v = V(p.x, H(p.x, p.z) + 2, p.z);
      if (p.ok) {
        sch.wait = 2.1; sch.n++; snd.star(sch.n); snd.win(); crab.joy = 1.3; fx.spark(v, 26, '#ffd23c', 12, .5); fx.bubbles(v, 16, 3, .5); G.addPick('star', p.x, p.z, v.y + 2, V(0, 15, -4)); sch.pads.forEach(o => o !== p && (o.gone = 1));
        talk(sch.teacher, pick(['VERY GOOD!', 'YES! CLEVER CRAB!', 'WONDERFUL!']), 2); sch.kids.forEach(k => k.hop(12)); if (sch.q[sch.n - 1].big?.includes('=')) write(sch.q[sch.n - 1].big.replace('?', p.n), 'YES!');
      } else { snd.boing(.8); crab.on = false; crab.v.set(rnd(-3, 3), 17, 15); p.gone = 1; fx.puff(v, 10, 1, '#ffffff', 4); talk(sch.teacher, 'ALMOST! TRY AGAIN!', 2); G.shake = .15; }
    }
  }

  // the classroom has one door: go through it, not through the walls
  function walk(g, x, z, sp) {
    const a = inRoom(g.p.x, g.p.z, -4), b = inRoom(x, z, -4); g.aim = [x, z];
    if (a !== b) { const off = Math.abs(g.p.x + 66) > 3.5; if (a) { x = -66; z = off ? -60 : -40; } else { x = -66; z = off || g.p.z < -46 ? -40 : -60; } }
    g.go(x, z, sp);
  }
  // she walks after the crab, but loses it when it hides early enough
  function chase(dt) {
    const g = sch.granny, dx = cp().x - g.p.x, dz = cp().z - g.p.z, d = Math.hypot(dx, dz); g.t = (g.t ?? 0) - dt;
    const eye = V(g.p.x, g.p.y + 9, g.p.z), dir = V(cp().x, cp().y + 1.6, cp().z).sub(eye), L = dir.length(), sees = d < 52 && !(crab.hiding && crab.hide > .5) && G.cast(eye, dir.divideScalar(L), L - 2) === null;
    if (g.to) {
      // stuck behind something: jump over it
      g.stuck = Math.hypot(g.p.x - (g.lx ?? 0), g.p.z - (g.lz ?? 0)) < 2.5 * dt ? (g.stuck ?? 0) + dt : 0; g.lx = g.p.x; g.lz = g.p.z;
      if (g.stuck > .7) { g.stuck = 0; g.solid = 0; g.hop(18); setTimeout(() => g.solid = 1, 700); }
    } else g.stuck = 0;
    const mode = (m, t, act = null) => { g.mode = m; g.t = t; g.act = act; if (act) g.to = null; };
    if (g.mode === 'laugh') { g.look(cp()); if (g.t < 0) mode('walk', 0); return; }
    if (G.fight || !G.play) { if (g.mode !== 'rest') mode('rest', 0); if (d < 24) g.go(g.p.x - dx / (d || 1) * 12, g.p.z - dz / (d || 1) * 12, 8); else if (d > 44) walk(g, cp().x - dx / d * 32, cp().z - dz / d * 32, 11); else { g.to = null; g.look(cp()); } return; }
    if (g.mode === 'rest') mode('wait2', 1.6); if (g.mode === 'wait2') { g.look(cp()); if (g.t < 0) mode('walk', 0); return; } // a moment to breathe after a fight
    if (g.mode === 'walk' && g.to && (g.far = (g.far ?? 0) + dt) > 2.5) { g.far = 0; g.to = null; } // look for the crab again and again
    if (sees && g.mode !== 'chase') { mode('chase', 0); snd.alert(); talk(g, pick(['THERE YOU ARE!', 'COME BACK HERE!', 'I SEE YOU!']), 1.8); g.act = null; if (!sch.tip) { sch.tip = 1; say('HIDE BEFORE SHE COMES CLOSE!', 3.4); } }
    if (g.mode === 'chase') {
      if (sees) { walk(g, cp().x, cp().z, 10.8); g.last = V().copy(cp()); }
      else if (g.last) { walk(g, g.last.x, g.last.z, 9); if (Math.hypot(g.last.x - g.p.x, g.last.z - g.p.z) < 7 || crab.hiding) { mode('lost', 3.2, 'look'); talk(g, pick(['WHERE DID IT GO?', 'HMM... NO CRAB HERE.', 'WHO TURNED INTO A STONE?']), 2.4); } }
      if (d < 5.6 && Math.abs(cp().y - g.p.y) < 9 && crab.inv <= 0 && !G.show) {
        const a = Math.atan2(dx, dz) + rnd(-.5, .5); crab.setHide(false); $('hide').classList.remove('on');
        if (crab.hurt(g.p)) { G.onHurt(); crab.v.set(Math.sin(a) * 27, 27, Math.cos(a) * 27); crab.flip = 0; snd.whoosh(); mode('laugh', 3.4, 'laugh'); talk(g, 'HA HA! GOT YOU!', 2.2); }
      }
    } else if (g.mode === 'lost') { if (g.t < 0) mode('walk', 0); }
    else if (g.mode === 'walk' && !g.to) { const a = rnd(0, TAU), r = rnd(6, 16); let x = clamp(cp().x + Math.sin(a) * r, -112, 112), z = clamp(cp().z + Math.cos(a) * r, -40, 100); walk(g, x, z, d > 45 ? 13 : 8.5); }
    if (g.run > .4 && d < 60 && (g.step = (g.step ?? 0) + dt) > .42) { g.step = 0; snd.tone(110, 60, .1, .28 * (1 - d / 60), 'triangle'); if (d < 26) G.shake = Math.max(G.shake, .1); }
  }

  const room = () => { sch.phase = 'lesson'; sch.n = 0; sch.q = lesson(); crab.place(-66, -62, PI); G.setCy(PI); const t = sch.teacher; t.p.set(-46, 5, -88); t.to = null; t.look(V(-66, 0, -66)); ask(); };
  function arrive() { // landed in the yard
    const t = sch.teacher; t.p.set(-26, 5, 40); G.hold = 1; sch.phase = 'met'; let went = 0; const into = () => { if (went) return; went = 1; G.fade('...', () => { G.cut = null; hush(); room(); }); };
    scene({
      len: 9.6, at: [[.2, () => { fx.puff(cp(), 20, 1.6, '#f3d9a4', 7); snd.land(1); G.shake = .5; }], [.8, () => talk(crab, 'OUCH! WHERE AM I?', 2.2)], [2, () => t.go(-5, 72, 20, Math.atan2(5, 8))], [4.6, () => { crab.yaw = Math.atan2(-5, -8); talk(t, 'OH! A NEW PUPIL!', 2); }], [6.9, () => talk(t, 'COME TO CLASS, DEAR!', 2.2)], [9, into]],
      cam(s, eye, look) { if (s < 3) { eye.set(5, 9.5, 96 - s); look.set(-2, 8, 76); } else { eye.set(17, 13, 91); look.set(-3, 15.5, 74); } return s < .3 ? 60 : 2.5; }, end: into,
    });
  }
  function trick() { // the bell rings, and the teacher is not a teacher
    sch.phase = 'trick'; const t = sch.teacher, g0 = V(-66, 5, -87); let g; crab.place(-66, -68, PI);
    const change = () => { if (g) return; poof(V(t.p.x, 14, t.p.z), 2); snd.crack(); snd.morph(1); G.shake = .8; g = sch.granny = add(new Person('granny', 3.7, t.p.x, t.p.z, t.yaw)); t.root.visible = false; t.gone = 1; g.mat.userData.u.uFlash.value = 1; };
    const out = () => sch.kids.forEach((k, i) => { k.sit = 0; if (k.act === 'sit') k.act = null; k.path = [[-66, -52 + i], [-60 + i * 3, -36], [-20 + i * 4, 50 - i * 8], [-9 + i * 6, 107]]; k.solid = 0; });
    scene({
      len: 12.6, at: [[.3, () => { ding(); say('RING! RING!', 2); write('BYE BYE!', 'SCHOOL IS OVER'); }], [1.2, () => { sch.kids.forEach(k => { k.sit = 0; k.act = 'joy'; }); talk(sch.kids[1], 'YAY! HOME TIME!', 2); }], [3, () => { sch.kids.forEach(k => k.act = null); t.go(g0.x, g0.z, 12, 0); }], [3.8, () => talk(t, 'HOME? OH NO, NO, NO...', 2.3)], [6.3, () => { change(); g.p.copy(t.p); g.yaw = 0; g.face = 0; }], [6.8, () => { talk(g, 'I AM NOT A TEACHER! HA HA HA!', 2.8); setTimeout(() => { if (g.act === 'talk') g.act = 'laugh'; }, 900); snd.charge(); sch.kids.forEach(k => k.act = 'scared'); }], [9.7, () => { talk(sch.kids[0], 'IT IS A TRICK! RUN!', 2); out(); }], [10.6, () => { crab.yaw = 0; snd.jump(); }]],
      cam(s, eye, look) { if (s < 3) { eye.set(-66, 17, -84); look.set(-66, 7, -58); } else if (s < 9.6) { const k = step01(6, 7, s); eye.set(-60, 12 - k * 5, -56 - k * 5); look.set(-66, 14.5 + k * 3, -88); } else { eye.set(-66, 25, -78); look.set(-66, 4, -50); } return s < .1 ? 60 : 4; },
      end() { change(); out(); g.act = null; g.p.copy(g0); g.solid = 1; g.mode = 'wait'; g.t = 4; crab.place(-66, -40, 0); G.setCy(0); G.hold = 0; sch.phase = 'chase'; sch.head = 5.5; sch.saw = 0; G.goal = 0; G.showIn = 0; say('RUN! FIND HER FOAM BOMBS!', 3); snap(); },
    });
  }
  function caught() { // at the gate she jumps out, and the crab wakes up on the ground
    sch.phase = 'caught'; let g = sch.granny; const v = V(); let flew = 0; hush(); const spot = V(cp().x * .4, 5, 74);
    const wake = () => { if (wake.did) return; wake.did = 1; crab.joy = 0; crab.flip = 1; G.doHide(false); bye(sch.granny); sch.granny = null; crab.place(0, 46, 0); G.setCy(0); crab.hp = 3; G.heartsUI(); G.boss(G.sites[4]); sch.phase = 'boss'; G.goal = 4; G.showIn = 0; crab.inv = 2; say('SNAP HER WHEN SHE IS DIZZY!', 3.4); snap(); };
    scene({
      len: 14.2, at: [
        [0, () => { crab.place(spot.x, spot.z, 0); g.solid = 0; g.act = null; g.to = null; g.p.set(spot.x, 5, spot.z + 12); g.y = 46; g.vy = -4; g.yaw = PI; g.face = PI; snd.charge(); g.landed = () => { G.shake = .9; snd.land(1); fx.puff(g.p, 24, 2, '#f3d9a4', 9); g.landed = null; }; }],
        [1.9, () => talk(g, 'NOBODY LEAVES MY SCHOOL!', 2.2)], [4, () => { g.act = 'grab'; g.go(spot.x, spot.z + 6.4, 14, PI); snd.whoosh(); }], [4.8, () => { g.act = 'lift'; snd.snap(); talk(crab, 'LET ME GO!', 1.4); }], [6.4, () => { g.act = 'wind'; snd.charge(); }],
        [7.1, () => { g.act = 'throw'; flew = .01; snd.whoosh(); snd.jump(.6); talk(crab, 'AAAAHHH!', 1.4); }], [8, () => { $('nap').classList.add('on'); }],
        [9, () => { flew = 0; crab.place(0, 46, 0); crab.flip = 1; g.act = null; g.p.set(0, 5, 80); g.solid = 0; sch.kids[1].to = null; sch.kids[1].path = null; sch.kids[1].p.set(6, 5, 52); sch.kids[1].look(cp()); sch.kids[2].path = null; sch.kids[2].to = null; sch.kids[2].p.set(-6, 5, 53); sch.kids[2].look(cp()); crab.setHide(true); snap(); }],
        [9.9, () => { $('nap').classList.remove('on'); talk(sch.kids[1], 'WAKE UP, CRAB! WAKE UP!', 2); }], [11.4, () => { crab.setHide(false); talk(sch.kids[2], 'YOU CAN BEAT HER!', 1.8); [1, 2].forEach(i => sch.kids[i].hop(12)); }], [12.9, () => { sch.kids.forEach((k, i) => k.go(-34 + i * 22, 109, 22, PI)); talk(g, 'NOW I AM ANGRY!', 1.6); snd.alert(); G.shake = .5; }]],
      each(t, dt) {
        if (t > 4.6 && t < 7.1) { g.hand(v); if (t < 5) v.lerp(spot, 1 - step01(4.6, 5, t)); hold(v, -.8); crab.yaw = Math.sin(t * 15) * .4; crab.gasp = .4; }
        if (flew) { flew += dt; hold(g.hand(v).add(V(-6 * flew, 30 * flew - 5 * flew * flew, -60 * flew))); crab.yaw += dt * 14; crab.flip = (flew * 2) % 1; }
      },
      cam(t, eye, look) { if (t < 3.9) { eye.set(spot.x - 13, 9, spot.z - 17); look.set(spot.x, 12, spot.z + 10); } else if (t < 9) { eye.set(spot.x - 27, 17, spot.z - 14); look.set(spot.x, 15 + (flew ? 6 : 0), spot.z + 2 - flew * 14); } else if (t < 12.8) { eye.set(9, 8, 33); look.set(0, 8, 52); } else { eye.set(0, 14, 40); look.set(0, 15, 80); } return t < .1 || (t > 9 && t < 9.2) ? 60 : 5; },
      end() { $('nap').classList.remove('on'); wake(); sch.kids.forEach((k, i) => { k.path = null; k.go(-34 + i * 22, 109, 22, PI); }); },
    });
  }
  const school = G.STAGE.school;
  G.STAGE.school = () => Object.assign(school(), {
    arrive(t) { const k = clamp(t), e = 1 - (1 - k) ** 1.4; hold(V(-46 * (1 - e), 5 + 66 * (1 - e * e), 80 + 14 * (1 - e))); crab.yaw = PI; crab.flip = k < .97 ? (G.time * 1.7) % 1 : 1; if (k > 0 && k < .95 && Math.random() < .5) fx.puff(cp(), 1, 1, '#ffffff', 1); },
    four() { say('THE GATE IS OPEN! RUN!', 4); snd.gate(); G.showIn = 1.2; sch.phase = 'run'; },
    finale() { sch.phase = 'won'; sch.kids.forEach((k, i) => { k.to = null; k.path = null; k.act = 'joy'; }); snd.win(); return false; },
    after: () => MORE.openMap(),
  });
  function startSchool() {
    const mk = i => add(new Person('kid' + i, 2.5, [-95.5, -84, -48, -36.5][i], -58.5, PI));
    sch = { phase: G.free ? 'free' : 'start', kids: [0, 1, 2, 3].map(mk), pads: [], granny: null, n: 0 }; const S = G.S.board;
    sch.kids.forEach((k, i) => { k.act = 'sit'; k.sit = 1.7; k.face = PI; });
    sch.teacher = add(new Person('teacher', 3.5, -46, -88, 0)); chalk.position.set(S.x, 5 + 14.5, S.z + .75); chalk.visible = true; G.scene.add(chalk); write('1 2 3', 'GOOD EVENING!');
    sch.door = new T3.Mesh(G.geo('gatedoor'), G.paint()); sch.door.position.set(0, 5, 119); sch.door.castShadow = true; G.scene.add(sch.door);
    sch.swing = [-6, 6].map(x => { const m = new T3.Mesh(G.geo('swing'), G.paint()); const p = G.on(G.S.swings, x, 21.6, 0); m.position.copy(p); m.rotation.y = .35; m.castShadow = true; G.scene.add(m); return m; });
    PADS.forEach(([x, z], i) => { const mat = G.paint(); mat.color.set(PADC[i]); const m = new T3.Mesh(G.geo('pad'), mat), f = new T3.Mesh(new T3.PlaneGeometry(9, 9).rotateX(-PI / 2), new T3.MeshBasicMaterial({ transparent: true, toneMapped: false })); m.receiveShadow = true; m.visible = f.visible = false; G.scene.add(m, f); sch.pads.push({ x, z, m, f, k: 0, t: 0, gone: 1 }); });
    if (G.free) sch.kids.forEach((k, i) => { k.sit = 0; k.act = null; k.p.set([20, -30, 70, -70][i], 5, [40, 30, 20, 60][i]); });
    G.hold = G.free ? 0 : 1;
  }
  function endSchool() {
    if (!sch) return; G.scene.remove(chalk, sch.door, ...sch.swing); for (const p of sch.pads) { G.scene.remove(p.m, p.f); p.f.material.map?.dispose(); p.f.material.dispose(); } sch = null; G.hold = 0; if (G.camDbg === CLASSCAM) G.camDbg = null;
  }
  const CLASSCAM = { p: V(-66, 25, -40), t: V(-66, 9.5, -82), fov: 54 };
  function tickSchool(dt) {
    const s = sch; pads(dt); const cls = s.phase === 'lesson' && !G.cut && G.state === 'play';
    if (cls) { G.setCy(PI); G.camDbg = CLASSCAM; CLASSCAM.fov = innerWidth < innerHeight ? 80 : 54; } else if (G.camDbg === CLASSCAM) { G.camDbg = null; snap(); } s.swing.forEach((m, i) => { m.rotation.x = Math.sin(G.time * 1.6 + i) * .35; }); const open = G.done >= 4 || G.free || s.phase === 'won'; s.door.position.y = ease(s.door.position.y, open && s.phase !== 'boss' && s.phase !== 'caught' ? -16 : 5, 2, dt);
    for (const k of s.kids) if (k.path?.length && !k.to) { const [x, z] = k.path.shift(); k.go(x, z, 19 + Math.random() * 3, PI); }
    if (G.state !== 'play') { if (G.state === 'end') finish(); return; }
    if (s.phase === 'free' || s.phase === 'won') { if (s.phase === 'free') { s.kids.forEach((k, i) => { if (!k.to && Math.random() < dt * .5) k.go(clamp(k.p.x + rnd(-30, 30), -90, 90), clamp(k.p.z + rnd(-30, 30), -30, 96), 13); }); if (near(s.teacher.p, 16) && s.teacher.act !== 'talk') { s.teacher.look(cp()); talk(s.teacher, pick(['HELLO, CRAB!', 'HAVE FUN!', '1 + 1 = 2!']), 2.4); } } return; }
    if (G.hold) { G.showIn = 0; G.t8 = 0; }
    if (s.phase === 'start' && G.play) arrive();
    if (s.phase === 'lesson') { // stay in the room until the bell
      cp().x = clamp(cp().x, ROOM.x0 + 4, ROOM.x1 - 4); cp().z = clamp(cp().z, ROOM.z0 + 6, ROOM.z1 - 3); if (s.wait > 0 && (s.wait -= dt) <= 0) { s.wait = 0; s.n < s.q.length ? ask() : trick(); }
    }
    if (s.phase === 'run') for (const b of G.shrimps.filter(b => b.boss)) { G.scene.remove(b.root); G.shrimps.splice(G.shrimps.indexOf(b), 1); } // she only fights after the gate
    if (G.quest && s.granny && s.phase === 'chase') { if (!s.nap) { s.nap = 1; poof(V(s.granny.p.x, 14, s.granny.p.z)); s.granny.gone = 1; s.granny.root.visible = false; hush(); } return; } // she sleeps while the crab is on a quest
    if (s.nap) { s.nap = 0; s.granny.gone = 0; s.granny.mode = 'wait'; s.head = 3; }
    if ((s.phase === 'chase' || s.phase === 'run') && !G.cut) {
      if ((s.head -= dt) > 0) { s.granny.look(cp()); s.granny.act = s.head > 1.4 ? 'laugh' : null; if (!s.saw && s.head < 2) { s.saw = 1; G.showIn = .3; } }
      else { if (s.granny.mode === 'wait') s.granny.mode = 'walk'; chase(dt); }
      if (s.phase === 'run' && near(G.sites[4].p, 32) && G.play && !G.show && crab.hp > 0) caught();
    }
  }
  function finish() { if (sch.ended) return; sch.ended = 1; sch.kids.forEach((k, i) => { const a = crab.yaw + PI + (i - 1.5) * .75; k.path = null; k.act = null; k.go(cp().x + Math.sin(a) * 9, cp().z + Math.cos(a) * 9, 20, a + PI); }); sch.teacher.root.visible = false; sch.cheer = 1; }

  /* ---------- every frame ---------- */
  G.more = dt => {
    if (sch) tickSchool(dt);
    for (const p of [...folk]) if (!p.gone) { if (sch?.cheer && p.name.startsWith('kid') && !p.to) p.act = 'joy'; p.update(dt); }
    for (const s of G.shrimps) if (s.boss) { const g = s.kind === 'granny'; if (g || s.k > 4) { s.cam = 33; s.eyeY = g ? 17 : 8; s.eyeK = .5; } }
    $('ui').classList.toggle('scene', !!G.cut); $('goal').style.display = G.cut || (G.hold && sch?.phase !== 'lesson') ? 'none' : ''; $('bombs').style.display = G.free || G.hold ? 'none' : '';
    bubbles(dt); MORE.tick?.(dt);
  };
  G.onReset = () => { hush(); $('nap').classList.remove('on'); endSchool(); folk.forEach(p => p.dispose()); folk = []; G.hold = 0; if (G.st?.id === 'school') startSchool(); MORE.reset?.(); };
  Object.assign(MORE, { talk, scene, test: { giant, fisher, trick, caught, get sch() { return sch; }, get folk() { return folk; } } });
})();
