// Light, sky and what moves in the distance: a storm at sea, a helicopter over the city, a school at night.
(() => {
  const { V, H, crab, fx, snd, ground, ease, step01, uni } = G, { rnd, clamp } = MORE, T3 = G.THREE, PI = Math.PI, TAU = PI * 2, C = c => new T3.Color(c);

  /* ---------- light ---------- */
  // sun: where the light comes from; glow: the disc in the sky; cloud, sea: tints; far: the painted houses on the horizon; lamp: the soft light the crab carries
  const LIGHT = {
    beach: { air: { t: '#35457f', m: '#d28478', l: '#ffc08a', f: 470, sun: '#ffb884', si: 3.5, sky: '#b9b2ec', gr: '#b0705c', hi: 1.75 }, dir: [-8, 6.6, -3.2], glow: [1.1, .62, .34], cloud: '#a87c96', sea: '#8f9cc0', far: '#8a6f94', lamp: ['#ffd2a0', 26] },
    city: { air: { t: '#1c2658', m: '#7d5796', l: '#f3a078', f: 430, sun: '#ffa874', si: 2.8, sky: '#a3a5ee', gr: '#80597a', hi: 1.75 }, dir: [-9, 6.4, 4.5], glow: [1.1, .5, .32], cloud: '#7d6292', sea: '#8f9cc0', far: '#7a5f92', lamp: ['#ffd9b0', 60] },
    school: { air: { t: '#0f1d45', m: '#294e7a', l: '#6a99b6', f: 340, sun: '#a9c8ff', si: 2.2, sky: '#7c9ae6', gr: '#36456e', hi: 1.4 }, dir: [6, 8.4, -6], glow: [.85, .95, 1.15], cloud: '#31486f', sea: '#8f9cc0', far: '#33486f', lamp: ['#ffdfb4', 70] },
  };
  for (const id in LIGHT) { // fewer stars to pick up: every second one of the long rows
    const f = G.STAGE[id]; G.STAGE[id] = () => { const p = f(), s = p.stars; let n = 0; p.air = { ...p.air, ...LIGHT[id].air }; p.stars = add => s.call(p, (...a) => n++ % 2 ? {} : add(...a)); return p; };
  }
  G.SEA.t.set('#46bfc4'); G.SEA.m.set('#17789c'); G.SEA.l.set('#0a4568');
  const lamp = new T3.PointLight('#ffd9b0', 0, 34, 1.5); G.scene.add(lamp);
  const lampMat = G.paint();
  let L = LIGHT.beach, flash = 0, dim = 1; MORE.power = 1; // power: 1 = every light works

  /* ---------- soft pictures made of light ---------- */
  const tex = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T3.CanvasTexture(c); t.colorSpace = T3.SRGBColorSpace; return t; };
  const DOT = tex(128, 128, (x, w) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.55)'); g.addColorStop(.6, 'rgba(255,255,255,.14)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, w); });
  const CLOUD = tex(512, 256, (x, w, h) => { let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 170; i++) { const u = r(), px = 60 + u * 392, py = 176 - Math.sin(u * PI) * 100 * r() - 8, q = 22 + r() * 40, l = 150 + (1 - py / h) * 90 | 0, g = x.createRadialGradient(px, py, 0, px, py, q); g.addColorStop(0, `rgba(${l},${l},${l + 12},.34)`); g.addColorStop(1, `rgba(${l},${l},${l + 12},0)`); x.fillStyle = g; x.fillRect(0, 0, w, h); } });
  const plane = new T3.PlaneGeometry(1, 1), flat = new T3.PlaneGeometry(1, 1).rotateX(-PI / 2);
  const glow = (color, k = 1, o = {}) => new T3.Mesh(o.flat ? flat : plane, new T3.MeshBasicMaterial({ map: o.map ?? DOT, color, transparent: true, opacity: k, depthWrite: false, fog: false, blending: o.solid ? T3.NormalBlending : T3.AdditiveBlending, side: T3.DoubleSide, toneMapped: !!o.solid, ...(o.flat ? { polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 } : {}) }));
  const face = m => m.quaternion.copy(G.cam.quaternion);
  // a beam of light: thin at its start, wide at its end, brightest where it begins
  const BEAM = new T3.CylinderGeometry(1, .06, 1, 26, 1, true).translate(0, .5, 0).rotateX(PI / 2);
  const beam = (color, k) => { const m = new T3.Mesh(BEAM, new T3.ShaderMaterial({ transparent: true, depthWrite: false, side: T3.DoubleSide, blending: T3.AdditiveBlending, uniforms: { c: { value: C(color) }, k: { value: k } }, vertexShader: 'varying vec3 n,e; varying float t; void main(){ t=position.z; vec4 p=modelViewMatrix*vec4(position,1.); n=normalMatrix*normal; e=-p.xyz; gl_Position=projectionMatrix*p; }', fragmentShader: 'varying vec3 n,e; varying float t; uniform vec3 c; uniform float k; void main(){ float f=abs(dot(normalize(n),normalize(e))); gl_FragColor=vec4(c,k*f*f*pow(1.-t,1.3)); }' })); m.frustumCulled = false; m.renderOrder = 7; return m; };
  const aim = (m, from, to, r) => { m.position.copy(from); m.lookAt(to); m.scale.set(r, r, from.distanceTo(to)); };
  const mesh = (name, o = {}) => { const m = new T3.Mesh(G.geo(name), G.paint()); m.scale.setScalar(o.s ?? 1); m.castShadow = !!o.shadow; if (o.at) m.position.set(...o.at); m.rotation.y = o.ry ?? 0; return m; };

  /* ---------- what each place has in the distance ---------- */
  let bg = null; const a = V(), b = V();
  const PLACE = {
    beach(add) {
      const clouds = [[-420, 92, 430, 190], [-210, 118, 520, 240], [40, 104, 460, 200], [260, 124, 540, 250], [440, 96, 420, 190]].map(([x, y, w, h], i) => { const m = add(glow(i % 2 ? '#8571a0' : '#9a7fa8', .92, { map: CLOUD, solid: 1 })); m.position.set(x, y, -500 - (i % 2) * 14); m.scale.set(w, h, 1); m.renderOrder = -3; m.userData.x = x; return m; });
      const bolt = add(glow('#cdd6ff', 0)); bolt.renderOrder = -2; bolt.scale.set(330, 210, 1);
      const whale = add(mesh('whale', { s: 1.25 })); whale.visible = false;
      const top = V(MORE.LIGHTHOUSE[0], 56.4, MORE.LIGHTHOUSE[1]), rays = [0, PI].map(() => add(beam('#ffe6b0', .5))), fire = add(glow('#ffe2a0', .9)); fire.position.copy(top); fire.scale.setScalar(26);
      let next = 3, t = 9, thunder = 0, leap = 7, w = -1, x0 = 0, dir = 1;
      MORE.leap = () => { leap = Math.min(leap, .4); };
      return dt => {
        const T = G.time; clouds.forEach((m, i) => m.position.x = m.userData.x + Math.sin(T * .02 + i) * 22);
        if ((next -= dt) < 0) { next = rnd(7, 15); t = 0; bolt.position.set(rnd(-330, 330), rnd(70, 130), -494); thunder = rnd(1.4, 2.4); }
        t += dt; const k = Math.max(step01(0, .16, t) * step01(.8, .16, t) * .6, step01(.4, .6, t) * step01(1.9, .6, t)); bolt.material.opacity = k * .95; flash = k * .3; // the clouds light up from inside, twice, softly
        if (thunder > 0 && (thunder -= dt) <= 0) { snd.tone(66, 34, 2.4, .13, 'sine'); snd.hiss(170, 55, 2.6, .12, .6, 0, 'lowpass'); }
        const on = MORE.lit?.(); fire.visible = !!on; face(fire); rays.forEach((r, i) => { r.visible = !!on && uni.uUnder.value < .5; if (!on) return; const w2 = T * .42 + i * PI; aim(r, top, b.set(top.x + Math.sin(w2) * 210, 46, top.z + Math.cos(w2) * 210), 17); });
        if (w < 0) { if ((leap -= dt) < 0) { leap = rnd(20, 34); w = 0; dir = Math.random() < .5 ? -1 : 1; x0 = clamp(crab.p.x + rnd(-60, 60), -90, 110); splash(x0, -178, 1); if (Math.random() < .5) snd.whale(); } whale.visible = false; }
        else { w += dt / 3.6; const u = w * 2 - 1; whale.visible = true; whale.position.set(x0 + dir * w * 74, -26 + (1 - u * u) * 50, -178); whale.rotation.set(u * .95, dir * PI / 2, dir * Math.sin(w * 3) * .35, 'YXZ'); if (w > .12 && w < .5 && Math.random() < dt * 30) fx.add({ p: a.copy(whale.position).setY(whale.position.y - 12), v: b.set(rnd(-4, 4), -4, rnd(-3, 3)), up: -14, s: rnd(2, 4), g: 2, l: 1.1, a: .7, c: '#e6f2ff' }); if (w >= 1) { w = -1; splash(x0 + dir * 74, -178, 1.5); } }
      };
    },
    city(add) {
      // the night train on its bridge above the far road
      const n = 11, way = new T3.InstancedMesh(G.geo('viaduct'), G.paint(), n), m4 = new T3.Matrix4(); for (let i = 0; i < n; i++) way.setMatrixAt(i, m4.makeTranslation(203, 58, (i - 5) * 60)); way.frustumCulled = false; add(way);
      const cars = [0, 1, 2, 3].map(() => add(mesh('train'))); let tz = -420, wait = 0;
      // somebody very big walks behind the houses
      const big = add(new T3.Mesh(G.geo('shrimp'), new T3.MeshBasicMaterial({ color: '#2a2150', fog: false, transparent: true, opacity: .9 }))); big.scale.setScalar(74); big.renderOrder = -3; const eyes = [1, -1].map(() => { const e = add(glow('#ff6a4a', .9)); e.scale.setScalar(20); return e; }); let bx = -330, bw = 6;
      const heli = add(mesh('heli', { s: .85 })), rotor = add(mesh('rotor', { s: .85 })), ray = add(beam('#fff0c4', .34)), pool = add(glow('#ffefc0', .5, { flat: 1 }));
      const h = MORE.heli = { p: V(0, 74, 0), spot: V(0, 0, 0), want: null, r: 9, w: 0, blink: 0 };
      for (const [name, x, y, z, ry] of MORE.NEON) { const s = add(mesh(name, { at: [x, y, z], ry, s: 1.25 })), l = add(glow(name === 'neonCAFE' ? '#3fd8d0' : '#ff5a90', .34)); l.position.set(x + Math.sin(ry) * 3, y, z + Math.cos(ry) * 3); l.rotation.y = ry; l.scale.set(58, 34, 1); s.userData.l = l; }
      return dt => {
        const T = G.time; if (wait > 0) wait -= dt; else if ((tz += dt * 58) > 470) { tz = -420; wait = rnd(7, 14); } cars.forEach((c, i) => { c.position.set(203, 60, tz - i * 54); c.visible = wait <= 0; });
        if (bw > 0) { bw -= dt; big.visible = false; } else { big.visible = true; bx += dt * 13; if (bx > 330) { bx = -330; bw = rnd(8, 16); } } big.position.set(-345, 56 + Math.abs(Math.sin(T * 1.1)) * 5, bx); big.rotation.set(Math.sin(T * 1.1) * .03, .5, 0, 'YXZ');
        eyes.forEach((e, i) => { e.visible = big.visible; e.position.set(-310, big.position.y + 46, bx + 78 + i * 22); e.material.opacity = T % 5.3 < .16 ? 0 : .85; });
        // the helicopter follows its own light
        h.w += dt * .16; const s = h.want ?? a.set(Math.sin(h.w) * 82, 0, Math.sin(h.w * 1.7 + 1) * 62); h.spot.x = ease(h.spot.x, s.x, h.want ? 9 : 2, dt); h.spot.z = ease(h.spot.z, s.z, h.want ? 9 : 2, dt); h.spot.y = H(h.spot.x, h.spot.z);
        const px = h.p.x, pz = h.p.z; h.p.x = ease(h.p.x, h.spot.x * .8 + Math.sin(T * .5) * 14, .9, dt); h.p.z = ease(h.p.z, h.spot.z * .8 - 26, .9, dt); h.p.y = 74 + Math.sin(T * .8) * 2.5;
        heli.position.copy(h.p); const vx = (h.p.x - px) / Math.max(dt, .001), vz = (h.p.z - pz) / Math.max(dt, .001); if (Math.hypot(vx, vz) > 1) h.yaw = G.turnTo(h.yaw ?? 0, Math.atan2(vx, vz), 1.6, dt); heli.rotation.set(Math.min(.25, Math.hypot(vx, vz) * .014), h.yaw ?? 0, 0, 'YXZ'); rotor.position.set(h.p.x, h.p.y + 6.6, h.p.z); rotor.rotation.y = T * 24;
        a.copy(h.p).setY(h.p.y - 6); b.copy(h.spot); aim(ray, a, b, h.r); pool.position.set(h.spot.x, h.spot.y + .5, h.spot.z); pool.scale.set(h.r * 3.4, 1, h.r * 3.4); const c = h.red ? '#ff7a5a' : '#fff0c4'; ray.material.uniforms.c.value.set(c); pool.material.color.set(c); ray.material.uniforms.k.value = h.want ? .55 : .3; pool.material.opacity = h.want ? .95 : .5;
      };
    },
    school(add) {
      // stars
      const n = 420, sp = new Float32Array(n * 3); let s = 11; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < n; i++) { const w = r() * TAU, y = .1 + r() * .9, q = Math.sqrt(1 - y * y * .98); sp.set([Math.sin(w) * q * 560, y * 560, Math.cos(w) * q * 560], i * 3); }
      const sg = new T3.BufferGeometry(); sg.setAttribute('position', new T3.BufferAttribute(sp, 3)); const sky = add(new T3.Points(sg, new T3.PointsMaterial({ map: DOT, color: '#dfe9ff', size: 5, transparent: true, opacity: .85, depthWrite: false, fog: false, blending: T3.AdditiveBlending, toneMapped: false }))); sky.renderOrder = -4.5; sky.frustumCulled = false;
      const moon = add(glow('#cfe0ff', .55)); moon.scale.setScalar(210); moon.renderOrder = -4.4;
      // pools of light under the lamps
      const pools = MORE.LAMPS.map(([x, z, ry]) => { const px = x + Math.sin(ry) * 10, pz = z + Math.cos(ry) * 10, m = add(glow('#ff9a48', .5, { flat: 1 })), q = add(glow('#ffd894', .8)); m.position.set(px, H(px, pz) + .35, pz); m.scale.set(44, 1, 44); q.position.set(px, H(x, z) + 45, pz); q.scale.setScalar(13); return [m, q]; });
      // somebody walks through the dark school with a torch, and somebody else has a very long shadow
      const FZ = -109.4, torch = [0, 1].map(i => { const m = add(glow('#ffe9a8', .85)); m.position.set(0, 14 + i * 17, FZ); m.scale.set(30, 24, 1); return m; });
      const SH = tex(256, 512, x => { x.fillStyle = '#fff'; x.beginPath(); x.ellipse(118, 92, 40, 46, .15, 0, TAU); x.fill(); x.beginPath(); x.arc(98, 40, 24, 0, TAU); x.fill(); x.beginPath(); x.moveTo(70, 512); x.quadraticCurveTo(48, 250, 84, 150); x.quadraticCurveTo(130, 110, 164, 170); x.quadraticCurveTo(196, 260, 186, 512); x.fill(); x.lineWidth = 24; x.lineCap = 'round'; x.strokeStyle = '#fff'; x.beginPath(); x.moveTo(150, 190); x.quadraticCurveTo(204, 230, 222, 300); x.stroke(); x.lineWidth = 11; x.beginPath(); x.moveTo(204, 300); x.quadraticCurveTo(222, 268, 238, 300); x.lineTo(236, 512); x.stroke(); });
      const back = add(glow('#ffcf80', .7)), who = add(glow('#0b1228', .86, { map: SH, solid: 1 })); back.position.set(0, 20, FZ + .3); who.position.set(0, 18, FZ + .7); who.scale.set(17, 34, 1); let sx = -60, sw = 4;
      // bats
      const wg = new T3.BufferGeometry(); wg.setAttribute('position', new T3.BufferAttribute(new Float32Array([0, 0, .55, 0, 0, -.5, 1.1, .12, -.35, 0, 0, .55, 1.1, .12, -.35, 1.25, .2, .5, 1.25, .2, .5, 1.1, .12, -.35, 2.3, 0, -.15]), 3)); const N = 12, bats = add(new T3.InstancedMesh(wg, new T3.MeshBasicMaterial({ color: '#10142c', side: T3.DoubleSide, fog: false }), N * 2)); bats.frustumCulled = false; const o = new T3.Object3D(), B = Array.from({ length: N }, (_, i) => ({ r: rnd(24, 74), w: rnd(0, TAU), s: rnd(.3, .6) * (i % 2 ? 1 : -1), y: rnd(17, 38), x: rnd(-40, 40), z: rnd(-40, 50), k: rnd(.9, 1.7) }));
      // low fog
      const fog = Array.from({ length: 9 }, (_, i) => { const m = add(glow('#a9c3e8', .2, { flat: 1, solid: 1 })); m.scale.set(rnd(70, 110), 1, rnd(46, 70)); m.userData = { x: rnd(-110, 110), z: rnd(-90, 100), v: rnd(1.5, 3.5) }; m.renderOrder = 3; return m; });
      // strings of small lights, once the power quest is done
      const P = MORE.LAMPS, line = []; for (const [i, j] of [[0, 1], [0, 3], [3, 6], [6, 2], [1, 5], [3, 4]]) for (let k = 1; k < 13; k++) { const u = k / 13; line.push([P[i][0] + (P[j][0] - P[i][0]) * u, 48 - Math.sin(u * PI) * 13, P[i][1] + (P[j][1] - P[i][1]) * u]); }
      const lights = add(new T3.InstancedMesh(new T3.SphereGeometry(.75, 8, 6), new T3.MeshBasicMaterial({ color: '#ffd68a', fog: false, toneMapped: false }), line.length)); line.forEach((q, i) => lights.setMatrixAt(i, new T3.Matrix4().makeTranslation(q[0], q[1], q[2]))); lights.frustumCulled = false;
      return dt => {
        const T = G.time, k = MORE.power; sky.position.copy(G.cam.position); moon.position.copy(G.cam.position).addScaledVector(G.SUN, 540); face(moon); lights.visible = k > .5 && !!MORE.party?.();
        for (const [m, q] of pools) { m.material.opacity = .46 * k; q.material.opacity = .85 * k; face(q); }
        torch.forEach((m, i) => { const w = T * (.21 + i * .07) + i * 2; m.position.x = 6 + Math.sin(w) * 44; m.material.opacity = (.8 + .2 * Math.sin(T * 1.7 + i)) * clamp(Math.sin(w * .9 + i) * 3 + 1.4); });
        if (sw > 0) { sw -= dt; back.visible = who.visible = false; } else { const stop = sx > 2 && sx < 6; sx += dt * (stop ? 1.2 : 7.5); const e = step01(-56, -40, sx) * step01(68, 52, sx); back.visible = who.visible = true; back.position.x = sx + 2; back.position.z = who.position.z = Math.abs(sx - 6) < 20 ? -104.2 : -109; back.position.z -= .3; back.scale.set(60, 52, 1); back.material.opacity = .62 * e; who.position.x = sx; who.position.y = 18 + Math.abs(Math.sin(T * 2.6)) * .7; who.material.opacity = .88 * e; if (sx > 70) { sx = -60; sw = rnd(9, 18); } }
        B.forEach((q, i) => { q.w += q.s * dt; const x = q.x + Math.sin(q.w) * q.r, z = q.z + Math.cos(q.w) * q.r, y = 5 + q.y + Math.sin(T * 1.3 + i) * 4, f = Math.sin(T * 15 + i * 2) * .9; for (const e of [0, 1]) { o.position.set(x, y, z); o.rotation.set(0, q.w + (q.s > 0 ? PI / 2 : -PI / 2), e ? PI - f : f, 'YXZ'); o.scale.setScalar(q.k); o.updateMatrix(); bats.setMatrixAt(i * 2 + e, o.matrix); } }); bats.instanceMatrix.needsUpdate = true;
        for (const m of fog) { const u = m.userData; u.x += u.v * dt; if (u.x > 130) u.x = -130; m.position.set(u.x, 6.9 + Math.sin(T * .3 + u.z) * .4, u.z); m.material.opacity = .22 * step01(-130, -90, u.x) * step01(130, 90, u.x); }
      };
    },
  };
  function splash(x, z, k) { for (let i = 0; i < 26; i++) { const w = rnd(0, TAU); fx.add({ p: a.set(x + Math.sin(w) * 9, 1, z + Math.cos(w) * 5), v: b.set(Math.sin(w) * 9 * k, rnd(12, 32) * k, Math.cos(w) * 6), up: -20, s: rnd(4, 9), g: 3, l: rnd(1, 1.9), a: .8, c: i % 2 ? '#f2f8ff' : '#d5c8ea', drag: .5 }); } }

  function dress() { // after a level is built
    const id = G.st.id; L = LIGHT[id]; G.SUN.set(...L.dir).normalize(); uni.uSun.value.copy(G.SUN); uni.uSunC.value.setRGB(...L.glow); uni.uCloud.value.set(L.cloud); uni.uSeaC.value.set(L.sea); lamp.color.set(L.lamp[0]);
    G.air.city.material.color.set(L.far); if (G.air.far) G.air.far.material.color.set(L.far); MORE.power = 1;
    for (const q of G.life.bal) { q.m.geometry = G.geo('skylamp'); q.m.material = lampMat; } // lanterns to swing from, not party balloons
    if (bg?.life === G.life) return;
    if (bg) { G.scene.remove(bg.g); bg.g.traverse(m => { if (m.isInstancedMesh) m.dispose(); if (m.material) m.material.dispose(); }); }
    const g = new T3.Group(); G.scene.add(g); MORE.heli = null; bg = { g, life: G.life, f: PLACE[id](m => (g.add(m), m)) };
  }
  MORE.mood = dt => {
    if (!bg) return; flash = 0; bg.f(Math.min(dt, .1)); const wet = uni.uUnder.value > .5; bg.g.visible = !wet;
    dim = ease(dim, MORE.power, 4, dt); G.hemi.intensity = (wet ? 2.4 : G.hi ?? 1.6) * (.55 + .45 * dim) + (wet ? flash * .4 : flash);
    lamp.position.set(crab.p.x, crab.p.y + 7, crab.p.z); lamp.intensity = L.lamp[1] * (wet ? .5 : 1) * (1 + (1 - dim) * .5);
  };
  Object.assign(MORE, { dress, glow, beam, aimBeam: aim, face, mesh });
})();
