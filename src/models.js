// Models made in code: people, and everything in the school. Each one is written into the game's own
// model table (G.MODELS), so the game treats it like any other model: painting, shadows, collisions, bones.
window.MORE = {};
(() => {
  const T = G.THREE, PI = Math.PI;
  const root = c => { const k = new T.Color(c); return [k.r, k.g, k.b].map(v => Math.sqrt(v) * 255); };

  class Build {
    constructor() { this.pos = []; this.nor = []; this.col = []; this.aux = []; this.idx = []; this.bone = 0; this.at0 = [0, 0, 0]; }
    // o: x y z, rx ry rz, s (number or [x,y,z]), gloss, glow, to (second colour at the top)
    add(geo, color, o = {}) {
      const g = geo.index ? geo : geo.toNonIndexed(), P = g.attributes.position, N = g.attributes.normal, base = this.pos.length / 3;
      const s = o.s ?? 1, S = Array.isArray(s) ? s : [s, s, s], b = this.at0;
      const m = new T.Matrix4().compose(new T.Vector3((o.x ?? 0) + b[0], (o.y ?? 0) + b[1], (o.z ?? 0) + b[2]),
        new T.Quaternion().setFromEuler(new T.Euler(o.rx ?? 0, o.ry ?? 0, o.rz ?? 0, 'YXZ')), new T.Vector3(...S));
      const nm = new T.Matrix3().getNormalMatrix(m), v = new T.Vector3(), a = root(color), c2 = o.to ? root(o.to) : null;
      g.computeBoundingBox(); const lo = g.boundingBox.min.y, hi = g.boundingBox.max.y - lo || 1;
      for (let i = 0; i < P.count; i++) {
        const t = (P.getY(i) - lo) / hi;
        v.fromBufferAttribute(P, i).applyMatrix4(m); this.pos.push(v.x, v.y, v.z);
        v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); this.nor.push(v.x * 127, v.y * 127, v.z * 127, 0);
        const shade = .8 + .2 * Math.min(1, v.y * .6 + .75);
        for (let k = 0; k < 3; k++) this.col.push(c2 ? a[k] + (c2[k] - a[k]) * t : a[k]);
        this.col.push(this.bone); this.aux.push(255 * shade, 255 * (o.glow ?? 0), 0, 255 * (o.gloss ?? .12));
      }
      if (g.index) for (let i = 0; i < g.index.count; i++) this.idx.push(base + g.index.getX(i));
      else for (let i = 0; i < P.count; i++) this.idx.push(base + i);
      return this;
    }
    box(w, h, d, c, o = {}) { return this.add(rounded(w, h, d, o.r ?? Math.min(w, h, d) * .18), c, o); }
    ball(r, c, o = {}) { return this.add(new T.SphereGeometry(r, o.n ?? 16, (o.n ?? 16) * .7 | 0), c, o); }
    tube(r1, r2, h, c, o = {}) { return this.add(new T.CylinderGeometry(r1, r2, h, o.n ?? 14, 1), c, o); }
    pill(r, h, c, o = {}) { return this.add(new T.CapsuleGeometry(r, h, 4, o.n ?? 10), c, o); }
    ring(r, w, c, o = {}) { return this.add(new T.TorusGeometry(r, w, o.m ?? 7, o.n ?? 20, o.arc ?? PI * 2), c, o); }
    lathe(pts, c, o = {}) { return this.add(new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), o.n ?? 20), c, o); }
    // a rod between two points
    rod(a, b, r, c, o = {}) {
      const A = new T.Vector3(...a), d = new T.Vector3(...b).sub(A), L = d.length(), e = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()), 'YXZ');
      A.addScaledVector(d, L / 2); return this.add(new T.CapsuleGeometry(r, L, 3, o.n ?? 8), c, { ...o, x: A.x, y: A.y, z: A.z, rx: e.x, ry: e.y, rz: e.z });
    }
    text(str, h, w, c, o = {}) {
      let x = -(str.length - 1) * h * .4; const y = o.y ?? 0, z = o.z ?? 0;
      for (const ch of str) { for (const line of FONT[ch] ?? []) for (let i = 1; i < line.length; i++) this.rod([(o.x ?? 0) + x + (line[i - 1][0] - .5) * h * .56, y + line[i - 1][1] * h, z], [(o.x ?? 0) + x + (line[i][0] - .5) * h * .56, y + line[i][1] * h, z], w, c, { gloss: .3, n: 6, glow: o.glow ?? 0 }); x += h * .8; }
      return this;
    }
    // ground shade: parts near the floor get a little darker
    save(name, bones) {
      const n = this.pos.length / 3; if (n > 65535) throw new Error(name + ' is too big');
      const pos = new Float32Array(this.pos), min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9];
      for (let i = 0; i < pos.length; i++) { min[i % 3] = Math.min(min[i % 3], pos[i]); max[i % 3] = Math.max(max[i % 3], pos[i]); }
      if (!bones) for (let i = 0; i < n; i++) this.aux[i * 4] *= .66 + .34 * Math.min(1, (pos[i * 3 + 1] - min[1]) / Math.min(5, (max[1] - min[1]) * .5 + .01));
      G.MODELS[name] = {
        h: { nV: n, nI: this.idx.length, min, size: max.map((v, i) => v - min[i]), bones: bones ?? null }, nV: n, nI: this.idx.length, pos,
        nor: Int8Array.from(this.nor), col: Uint8Array.from(this.col), aux: Uint8Array.from(this.aux), idx: new Uint16Array(this.idx),
      };
    }
  }
  const cache = {};
  function rounded(w, h, d, r) {
    const key = [w, h, d, r].join(); if (cache[key]) return cache[key];
    const g = new T.BoxGeometry(w, h, d, 3, 3, 3), P = g.attributes.position, N = g.attributes.normal, v = new T.Vector3(), q = new T.Vector3(), H = [w / 2, h / 2, d / 2];
    for (let i = 0; i < P.count; i++) { // move the inner grid lines to the edge, then round the rim
      const e = [P.getX(i), P.getY(i), P.getZ(i)].map((c, k) => { const s = Math.sign(c), a = Math.abs(c) / H[k]; return a > .99 ? c : a > .2 ? s * (H[k] - r) : c; });
      v.set(...e); q.set(...e.map((c, k) => Math.max(-H[k] + r, Math.min(H[k] - r, c)))); const o = v.clone().sub(q);
      if (o.lengthSq() > 1e-9) { o.normalize(); N.setXYZ(i, o.x, o.y, o.z); v.copy(q).addScaledVector(o, r); P.setXYZ(i, v.x, v.y, v.z); }
    }
    return cache[key] = g;
  }
  const arc = (cx, cy, rx, ry, a, b, n = 8) => Array.from({ length: n + 1 }, (_, i) => { const t = a + (b - a) * i / n; return [cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]; });
  const FONT = {
    S: [[...arc(.5, .75, .42, .25, .4, PI * 1.5), ...arc(.5, .25, .42, .25, PI / 2, -PI + .4)]], C: [arc(.55, .5, .48, .5, .8, PI * 2 - .8, 12)],
    H: [[[.05, 0], [.05, 1]], [[.95, 0], [.95, 1]], [[.05, .5], [.95, .5]]], O: [arc(.5, .5, .48, .5, 0, PI * 2, 16)], L: [[[.1, 1], [.1, 0], [.9, 0]]],
    A: [[[0, 0], [.5, 1], [1, 0]], [[.2, .4], [.8, .4]]], B: [[[.1, 0], [.1, 1], ...arc(.45, .76, .4, .24, PI / 2, -PI / 2, 6), [.1, .52], ...arc(.45, .26, .48, .26, PI / 2, -PI / 2, 6), [.1, 0]]],
    E: [[[.9, 1], [.1, 1], [.1, 0], [.9, 0]], [[.1, .5], [.75, .5]]], F: [[[.9, 1], [.1, 1], [.1, 0]], [[.1, .5], [.75, .5]]], T: [[[0, 1], [1, 1]], [[.5, 1], [.5, 0]]], I: [[[.5, 0], [.5, 1]]],
    1: [[[.25, .75], [.55, 1], [.55, 0]]], 2: [[...arc(.5, .7, .4, .3, PI * .9, -.5), [.08, 0], [.95, 0]]], 3: [[...arc(.45, .75, .4, .25, PI * .8, -PI / 2), ...arc(.45, .25, .45, .25, PI / 2, -PI * .8)]],
    4: [[[.75, 0], [.75, 1], [.05, .3], [1, .3]]], 5: [[[.9, 1], [.2, 1], [.15, .55], ...arc(.48, .3, .42, .3, PI / 2, -PI * .8)]], 6: [[[.7, 1], ...arc(.5, .3, .42, .3, PI * .85, -PI * 1.15, 14)]],
  };

  /* ---------- people ----------
     One body plan for everybody. Bones are named, limbs hang down, faces look to +z. Heights in model units. */
  const PEOPLE = {};
  function person(name, o) {
    const b = new Build(), bones = [], id = {}, kid = o.kid, leg = o.leg ?? 1.9, torso = o.torso ?? 1.55, hr = o.head ?? .66, w = o.wide ?? .72;
    const bone = (n, parent, p) => { id[n] = bones.length; bones.push({ n, parent: parent ? id[parent] : -1, p, q: [0, 0, 0, 1], s: [1, 1, 1] }); };
    const on = n => { b.bone = id[n]; return b; };
    bone('hips', null, [0, leg, 0]); bone('chest', 'hips', [0, .1, 0]); bone('head', 'chest', [0, torso + hr * .72, .06]);
    bone('jaw', 'head', [0, -hr * .42, hr * .78]);
    for (const [s, n] of [[1, 'L'], [-1, 'R']]) {
      bone('arm' + n, 'chest', [s * (w * .96), torso * .86, 0]); bone('fore' + n, 'arm' + n, [0, -.72, 0]); bone('hand' + n, 'fore' + n, [0, -.68, 0]);
      bone('leg' + n, 'hips', [s * w * .45, -.05, 0]); bone('shin' + n, 'leg' + n, [0, -(leg - .2) / 2, 0]); bone('foot' + n, 'shin' + n, [0, -(leg - .2) / 2, 0]);
      bone('brow' + n, 'head', [s * hr * .37, hr * .42, hr * .86]); bone('eye' + n, 'head', [s * hr * .37, hr * .12, hr * .8]);
    }
    // trunk
    on('hips').ball(w * .78, o.bottom, { s: [1, .72, .8] });
    if (o.skirt) b.lathe([[w * .7, -leg * .3], [w * 1.16, -leg * .63], [w * 1.24, -leg * .62], [w * 1.05, -leg * .3], [w * .86, .05], [w * .62, .3]], o.bottom2 ?? o.bottom, { s: [1, 1, .9], n: 24, to: o.bottom });
    if (o.apron) b.lathe([[w * 1.24, -leg * .5], [w * 1.13, -leg * .3], [w * .93, .05], [w * .7, .3]], o.apron, { s: [.72, 1, .5], z: w * .42, n: 20 });
    on('chest').lathe([[w * .1, 0], [w * .72, .02], [w * .88, torso * .3], [w * .95, torso * .62], [w * .74, torso * .9], [w * .3, torso * 1.02], [0, torso * 1.03]], o.top, { s: [1, 1, .74], n: 22 });
    b.tube(hr * .34, hr * .4, .4, o.skin, { y: torso * 1.05 });
    if (o.stripes) for (const y of [.2, .42, .64, .84]) b.ring(w * (y < .3 ? .86 : y < .7 ? .95 : .84), .045, o.stripes, { y: torso * y, rx: PI / 2, s: [1, .74, 1] });
    if (o.buttons) for (const y of [.25, .48, .7]) b.ball(.07, o.buttons, { y: torso * y, z: w * (y < .3 ? .66 : .72), n: 8, gloss: .6 });
    if (o.collar) for (const s of [1, -1]) b.box(.34, .1, .3, o.collar, { x: s * .2, y: torso * .98, z: w * .42, ry: s * .5, rx: .7 });
    if (o.pearls) for (let i = 0; i < 11; i++) { const a = (i / 10 - .5) * 2.6; b.ball(.075, '#fff6ea', { x: Math.sin(a) * w * .56, y: torso * (.98 - Math.cos(a) * .15), z: Math.cos(a) * w * .52 + .08, n: 8, gloss: .9 }); }
    if (o.vest) for (const s of [1, -1]) { b.box(w * .6, torso * .82, .16, o.vest, { x: s * w * .5, y: torso * .48, z: w * .6, ry: s * .42 }); b.box(.34, .26, .08, o.vest2, { x: s * w * .5, y: torso * .32, z: w * .74, ry: s * .42 }); }
    if (o.bag) b.box(w * 1.35, torso * .82, .5, o.bag, { y: torso * .5, z: -w * .82 }).box(w * .95, torso * .34, .2, o.bag2, { y: torso * .34, z: -w * .82 - .3 });
    // head
    on('head').ball(hr, o.skin, { s: [1, 1.04, .95], n: 24, gloss: .16 });
    b.ball(hr * (o.nose ?? .19), o.nose2 ?? o.skin, { y: -hr * .12, z: hr * .95, n: 12, gloss: .2 });
    for (const s of [1, -1]) { b.ball(hr * .2, o.skin, { x: s * hr * .98, y: 0, s: [.5, 1, .8], n: 10 }); b.ball(hr * .2, o.cheek ?? '#ff9d92', { x: s * hr * .56, y: -hr * .22, z: hr * .7, s: [1, .7, .4], n: 10 }); }
    const H = o.hair;
    if (o.style === 'bun') { b.ball(hr * 1.09, H, { y: hr * .2, z: -hr * .2, s: [1.02, .95, .95], n: 22 }).ball(hr * .48, H, { y: hr * 1.3, z: -hr * .22, n: 16 }).ring(hr * .34, .06, o.tie ?? '#e8558f', { y: hr * .98, z: -hr * .22, rx: PI / 2 }); for (const s of [1, -1]) b.ball(hr * .36, H, { x: s * hr * .72, y: hr * .62, z: hr * .34, n: 12 }); }
    if (o.style === 'short') { b.ball(hr * 1.07, H, { y: hr * .22, z: -hr * .18, s: [1, .92, .95], n: 20 }); for (const [x, r] of [[-.4, .3], [0, .34], [.42, .28]]) b.ball(hr * r, H, { x: hr * x, y: hr * .88, z: hr * .42, n: 10 }); }
    if (o.style === 'tails') { b.ball(hr * 1.07, H, { y: hr * .2, z: -hr * .18, s: [1, .95, .95], n: 20 }); for (const s of [1, -1]) b.ball(hr * .36, H, { x: s * hr * 1.2, y: hr * .28, z: -hr * .2, s: [.8, 1.25, .8], n: 12 }).ball(hr * .15, o.tie ?? '#ffd23c', { x: s * hr * 1.0, y: hr * .5, z: -hr * .14, n: 8 }).ball(hr * .34, H, { x: s * hr * .4, y: hr * .8, z: hr * .4, n: 10 }); }
    if (o.style === 'curly') for (let i = 0; i < 26; i++) { const a = i * 2.4, y = .95 - i / 26 * 1.15, r = Math.sqrt(1 - Math.min(1, y * y)); if (Math.cos(a) * r > .5 && y < .62) continue; b.ball(hr * .38, H, { x: Math.sin(a) * r * hr * .95, y: y * hr * .98 + hr * .08, z: Math.cos(a) * r * hr * .9 - hr * .1, n: 9 }); }
    if (o.hat) b.lathe([[hr * 1.75, hr * .3], [hr * 1.1, hr * .52], [hr * .98, hr * 1.1], [hr * .6, hr * 1.24], [0, hr * 1.26]], o.hat, { n: 26 }).lathe([[hr * 1.75, hr * .3], [hr * 1, hr * .46]], o.hat, { n: 26 }).ring(hr * 1.05, .07, o.band, { y: hr * .62, rx: PI / 2 });
    if (o.beard) for (const [x, y, r] of [[-.32, -.33, .27], [.32, -.33, .27], [0, -.3, .22]]) b.ball(hr * r, o.beard, { x: hr * x, y: hr * y, z: hr * .84, s: [1.2, .7, .7], n: 10 });
    if (o.glasses) { for (const s of [1, -1]) b.ring(hr * .3, .045, o.glasses, { x: s * hr * .37, y: hr * .1, z: hr * .98, gloss: .7 }).rod([s * hr * .66, hr * .12, hr * .92], [s * hr * .98, hr * .14, 0], .035, o.glasses); b.rod([-.05, hr * .14, hr * 1.02], [.05, hr * .14, hr * 1.02], .035, o.glasses); }
    for (const [s, n] of [[1, 'L'], [-1, 'R']]) {
      on('eye' + n).ball(hr * .235, '#ffffff', { s: [.9, 1.1, .6], n: 14, gloss: .8 }).ball(hr * .13, o.eye ?? '#4b2f22', { z: hr * .115, s: [1, 1.1, .5], n: 12, gloss: 1, glow: o.evil ? .8 : 0 }).ball(hr * .045, '#ffffff', { x: hr * .05, y: hr * .06, z: hr * .185, n: 6, glow: .5 });
      on('brow' + n).pill(hr * .07, hr * .3, o.brow ?? H, { rz: PI / 2 });
      const long = o.sleeve !== 0;
      on('arm' + n).pill(.21, .6, long ? o.top : o.skin, { y: -.34 }); if (!long) b.pill(.25, .16, o.top, { y: -.1 });
      on('fore' + n).pill(.18, .5, long ? o.top : o.skin, { y: -.32 }); if (long) b.ring(.19, .06, o.cuff ?? '#ffffff', { y: -.6, rx: PI / 2 });
      on('hand' + n).ball(.24, o.skin, { y: -.12, s: [1, 1.05, .8], n: 12 }); for (let i = 0; i < 4; i++) b.pill(.066, .2, o.skin, { x: (i - 1.5) * .115, y: -.38, z: .03, rx: -.2, n: 7 }); b.pill(.075, .17, o.skin, { x: -s * .22, y: -.2, z: .1, rz: -s * .8, n: 7 });
      const L = (leg - .2) / 2, sock = o.sock ?? o.skin, trousers = !o.skirt && !o.shorts;
      on('leg' + n).pill(trousers || o.shorts ? .27 : .19, L * .8, trousers || o.shorts ? o.bottom : sock, { y: -L * .48 });
      on('shin' + n).pill(trousers ? .23 : .17, L * .78, trousers ? o.bottom : sock, { y: -L * .48 });
      on('foot' + n).ball(.3, o.shoe, { z: .16, y: -.02, s: [.86, .62, 1.45], n: 14, gloss: .5 }).box(.46, .1, .84, o.sole ?? '#fff6e6', { y: -.18, z: .15 });
    }
    on('jaw').ring(hr * .27, .035, '#7a1f2b', { y: hr * .12, arc: PI, rz: PI, n: 12 }).ball(hr * .3, '#7a1420', { s: [1, .52, .3], z: -hr * .02, n: 14 }).ball(hr * .2, '#ff7d8a', { y: -hr * .08, z: hr * .03, s: [1, .45, .3], n: 10 });
    if (o.evil) for (const x of [-.6, -.2, .2, .6]) b.box(hr * .12, hr * .13, hr * .05, '#fffbe8', { x: x * hr * .24, y: hr * .11, z: hr * .07 });
    if (o.cane) on('handR').rod([0, -.2, .1], [0, -.2, 2.3], .085, '#8a4d24', { gloss: .5 }).rod([0, -.2, .1], [0, -.2, -.7], .085, '#8a4d24', { gloss: .5 }).add(new T.TorusGeometry(.3, .085, 8, 14, PI), '#8a4d24', { y: .1, z: -.72, ry: PI / 2, rz: PI / 2 }).ball(.2, '#ffd23c', { y: -.2, z: 2.35, gloss: .8, n: 12 });
    if (o.pointer) on('handR').rod([0, -.25, 0], [0, -.35, 1.7], .05, '#c98a4a').ball(.09, '#ff5a5a', { y: -.35, z: 1.75, n: 8 });
    b.save(name, bones); PEOPLE[name] = { leg, torso, hr, o };
  }
  const GRANNY = { style: 'bun', skin: '#f3c3a0', wide: .84, torso: 1.6, head: .74, nose: .24, skirt: 1, glasses: '#6b4a86', pearls: 1, sock: '#e9d3c4', leg: 1.75 };
  person('teacher', { ...GRANNY, hair: '#e9e6f2', brow: '#cfcadd', top: '#ff8fb8', bottom: '#6d8fe0', bottom2: '#86a6f0', shoe: '#9a4a5e', buttons: '#ffffff', collar: '#ffffff', eye: '#4a78c8', pointer: 1 });
  person('granny', { ...GRANNY, hair: '#cfc6e6', brow: '#5a4a78', top: '#7a3fc0', bottom: '#3d2a66', bottom2: '#573a8c', apron: '#ffc531', shoe: '#c22f4a', buttons: '#ffd23c', eye: '#ff3b2e', tie: '#ff4a5e', evil: 1, cane: 1 });
  person('fisher', { style: 'short', hair: '#8a5a34', skin: '#f0b98f', top: '#f4f0e6', stripes: '#3f7fd6', bottom: '#4d6a9a', shoe: '#e8b23c', vest: '#7fa65a', vest2: '#64884a', hat: '#ecd9a4', band: '#d0583f', beard: '#8a5a34', eye: '#3f6a4a', wide: .82, leg: 2.15, torso: 1.7 });
  person('guard', { style: 'short', hair: '#3a3440', skin: '#c98f68', top: '#2f4270', bottom: '#232f52', shoe: '#1d1d28', buttons: '#ffd23c', hat: '#26345c', band: '#d9a93a', beard: '#3a3440', eye: '#3a2a20', wide: .84, leg: 2.05, torso: 1.65, cuff: '#d9a93a' });
  const KID = { kid: 1, leg: 1.3, torso: 1.12, head: .74, wide: .56, nose: .14, sleeve: 0 };
  person('kid0', { ...KID, style: 'curly', hair: '#3a2a24', skin: '#9a6242', cheek: '#b8644a', top: '#ffc531', bottom: '#3f7fd6', shorts: 1, shoe: '#ff5a5a', bag: '#ff7a4a', bag2: '#ffb08a' });
  person('kid1', { ...KID, style: 'tails', hair: '#e8a13c', skin: '#fbd0b0', top: '#ff6aa0', bottom: '#8a5ad0', skirt: 1, shoe: '#ffffff', tie: '#36c98f', bag: '#36c98f', bag2: '#8ae6c0' });
  person('kid2', { ...KID, style: 'short', hair: '#6a3a22', skin: '#f3c09a', top: '#36b0e8', stripes: '#ffffff', bottom: '#e0633a', shorts: 1, shoe: '#4d5a7a', bag: '#8a5ad0', bag2: '#b896ee' });
  person('kid3', { ...KID, style: 'tails', hair: '#2a2230', skin: '#d79a6e', top: '#8adf6a', bottom: '#ff8a3c', skirt: 1, shoe: '#e04a6a', tie: '#ff5fae', bag: '#3f7fd6', bag2: '#8ab4f0' });

  /* ---------- the school ---------- */
  const M = (name, f) => { const b = new Build(); f(b); b.save(name); };
  const WOOD = '#d99a56', WOOD2 = '#b8763c', STEEL = '#8fa2bd';
  M('schoolhouse', b => {
    b.box(150, 50, 22, '#f7dfb4', { y: 25, r: 1, to: '#fff1d2' }).box(153, 5, 24.5, '#c8573f', { y: 2.5 }).box(154, 3.5, 26, '#ffffff', { y: 50 }).box(152, 2, 23.4, '#e79a62', { y: 27 });
    b.box(46, 66, 28, '#ffe9c4', { y: 33, z: 1, r: 1 }).add(new T.CylinderGeometry(0, 36, 20, 4, 1), '#d3543c', { y: 76, z: 1, ry: PI / 4, s: [1, 1, .72] });
    for (let f = 0; f < 2; f++) for (let i = 0; i < 6; i++) { const x = (i < 3 ? -66 + i * 17 : 32 + (i - 3) * 17), y = 14.5 + f * 23; b.box(11.5, 14.5, 1.5, '#ffffff', { x, y, z: 11 }).box(9.4, 12.2, 1, '#1f3358', { x, y, z: 11.7, gloss: .9, glow: .1, to: '#33507e' }).box(.9, 12.2, 1.2, '#ffffff', { x, y, z: 12 }).box(9.4, .9, 1.2, '#ffffff', { x, y, z: 12 }).box(13, 1.4, 3, '#ffffff', { x, y: y - 7.8, z: 12 }); }
    b.box(20, 24, 2, '#ffffff', { y: 12, z: 15 }); for (const s of [1, -1]) b.box(8.2, 21, 1.6, '#3f8fd0', { x: s * 4.3, y: 10.6, z: 16 }).box(5.6, 7, 1, '#bfeafa', { x: s * 4.3, y: 15, z: 16.6, gloss: .8 }).ball(.7, '#ffd23c', { x: s * 1.2, y: 9.5, z: 17.2, gloss: .8 });
    b.box(28, 1.4, 11, '#e8d3b0', { y: .7, z: 19 }).box(24, 1.4, 8, '#f3e2c4', { y: 2, z: 18 });
    b.text('SCHOOL', 9, 1.05, '#ffffff', { y: 30, z: 16.2 }); b.box(43, 14, 1, '#3f8fd0', { y: 34.5, z: 15 });
    b.tube(6.6, 6.6, 1.6, '#ffffff', { y: 54, z: 15.4, rx: PI / 2, n: 26 }).ring(6.6, .7, '#d3543c', { y: 54, z: 16.2, n: 28 }).rod([0, 54, 16.7], [0, 58, 16.7], .45, '#3a2f4a').rod([0, 54, 16.7], [2.8, 52.8, 16.7], .45, '#3a2f4a');
  });
  M('wall', b => { b.box(24, 11, 1.6, '#fff0cf', { y: 5.5, r: .4 }).box(24, 3.4, 2, '#5cb6e4', { y: 1.7, r: .3 }).box(24.6, 1.1, 2.6, WOOD, { y: 11.2 }); });
  M('wallart', b => { b.box(24, 11, 1.6, '#fff0cf', { y: 5.5, r: .4 }).box(24, 3.4, 2, '#5cb6e4', { y: 1.7, r: .3 }).box(24.6, 1.1, 2.6, WOOD, { y: 11.2 }); ['#ff7fae', '#ffd23c', '#8adf6a'].forEach((c, i) => { b.box(5.4, 5, .3, '#ffffff', { x: (i - 1) * 7.4, y: 6.8, z: .95, rz: (i - 1) * .06 }).ball(1.4, c, { x: (i - 1) * 7.4, y: 6.8, z: 1.1, s: [1, 1, .12] }); }); });
  M('board', b => { b.box(38, 19, 1, WOOD2, { y: 14.5 }).box(35.6, 16.6, 1.2, '#2f6a52', { y: 14.5, gloss: .05 }).box(34, .8, 2.2, WOOD, { y: 5.4, z: .9 }); for (const s of [1, -1]) b.box(1.6, 24, 1.6, WOOD, { x: s * 18.4, y: 12 }); b.pill(.25, 1.4, '#ffffff', { x: -7, y: 6.1, z: 1.2, rz: PI / 2 }).pill(.25, 1.2, '#ffd23c', { x: 2, y: 6.1, z: 1.4, rz: PI / 2 }).box(3, 1, 1.4, '#7aa0d8', { x: 11, y: 6.2, z: 1.1 }); });
  M('desk', b => { b.box(11, 1, 7, WOOD, { y: 7, gloss: .3 }).box(10, 1.6, 5.8, '#4fa8dc', { y: 5.9 }); for (const x of [-4.6, 4.6]) for (const z of [-2.6, 2.6]) b.tube(.42, .36, 6, STEEL, { x, y: 3, z, gloss: .6, n: 8 }); b.box(3.8, .4, 2.8, '#ff6a7a', { x: -2.4, y: 7.7, z: .4, ry: .2 }).box(3.4, .3, 2.5, '#ffffff', { x: -2.4, y: 7.95, z: .4, ry: .2 }).pill(.22, 2.6, '#ffc531', { x: 2.6, y: 7.7, z: .6, rz: PI / 2, ry: .6 }); });
  M('stool', b => { b.box(5, .9, 5, '#ff8a4a', { y: 4.2, gloss: .3 }).box(5, 4.6, .8, '#ff8a4a', { y: 7, z: -2.3, gloss: .3 }); for (const x of [-1.9, 1.9]) for (const z of [-1.9, 1.9]) b.tube(.32, .3, 4, STEEL, { x, y: 2, z, n: 8 }); });
  M('bigdesk', b => { b.box(20, 1.2, 9, WOOD, { y: 8.2, gloss: .3 }).box(18, 7.4, 1, WOOD2, { y: 4, z: 3.4 }); for (const s of [1, -1]) b.box(5, 7.6, 7.4, WOOD2, { x: s * 6.8, y: 3.8 }); b.ball(1.5, '#f0383a', { x: 6.6, y: 10.2, gloss: .8 }).rod([6.6, 11.4, 0], [6.9, 12.4, 0], .14, WOOD2).ball(.6, '#6cc04a', { x: 7.4, y: 12, s: [1, .4, .6], n: 8 }); b.tube(1.6, 2, .8, WOOD2, { x: -6.4, y: 9.2 }).ball(2.5, '#3f9fe0', { x: -6.4, y: 12.4, gloss: .7 }).ball(1.5, '#6cc04a', { x: -5.7, y: 13.4, z: 1.2, n: 10 }).ball(1.3, '#6cc04a', { x: -7.6, y: 11.6, z: 1.5, n: 10 }).ring(2.9, .22, '#ffd23c', { x: -6.4, y: 12.4, rz: .4, arc: PI * 1.2 }); ['#e0508a', '#4fa8dc', '#ffc531'].forEach((c, i) => b.box(5 - i * .4, .9, 3.4, c, { x: .3, y: 9.3 + i * .9, ry: i * .25 })); });
  M('pencils', b => { const IRON = '#39465e'; b.box(24.4, 3, 2.4, '#8d8794', { y: 1.5, r: .3 }); for (let i = 0; i < 7; i++) { const x = (i - 3) * 3.4; b.tube(.42, .42, 13, IRON, { x, y: 9, n: 7, gloss: .6 }).ball(.75, IRON, { x, y: 15.8, s: [.8, 1.6, .8], n: 8, gloss: .6 }); } for (const y of [4.6, 13]) b.box(24.4, .8, .8, IRON, { y, gloss: .6 }); });
  M('gatepost', b => { b.box(8.6, 3, 8.6, '#77717f', { y: 1.5 }); for (let i = 0; i < 6; i++) b.box(7.2 - (i % 2) * .5, 3.7, 7.2 - (i % 2) * .5, i % 2 ? '#8d8794' : '#9a93a0', { y: 4.7 + i * 3.7, r: .4 }); b.box(9, 1.6, 9, '#77717f', { y: 26 }).tube(1.9, 1.3, 4, '#ffcf7a', { y: 28.8, glow: 1, n: 8 }).tube(.4, 2.5, 1.8, '#39465e', { y: 31.6, n: 8, gloss: .6 }); });
  M('gatedoor', b => { const IRON = '#39465e'; for (let i = 0; i < 8; i++) { const x = (i - 3.5) * 2.5, h = 19 - Math.abs(i - 3.5) * .9; b.tube(.5, .5, h, IRON, { x, y: h / 2, gloss: .6, n: 8 }).ball(.85, IRON, { x, y: h + .5, s: [.8, 1.5, .8], gloss: .6, n: 8 }); } for (const y of [3, 13.5]) b.box(20, 1, 1.2, IRON, { y, gloss: .6 }); b.box(4.4, 5, 2.4, '#c79a3a', { y: 8.6, gloss: .7 }).ring(1.5, .45, '#8a93a8', { y: 11.4, gloss: .7 }); });
  M('swings', b => { for (const s of [1, -1]) { b.rod([s * 15, 0, -6], [s * 13, 22, 0], .8, '#a8483f', { gloss: .5 }).rod([s * 15, 0, 6], [s * 13, 22, 0], .8, '#a8483f', { gloss: .5 }); } b.rod([-14, 22, 0], [14, 22, 0], .9, '#b58f3c', { gloss: .5 }); });
  M('swing', b => { for (const s of [1, -1]) b.rod([s * 2.4, 0, 0], [s * 2.4, -15.6, 0], .16, '#dfe6f2', { n: 6 }); b.box(6, .8, 2.8, '#27a7ef', { y: -16 }); });
  M('dome', b => { const P = (a, h) => [Math.sin(a) * 11 * Math.cos(h), Math.sin(h) * 11, Math.cos(a) * 11 * Math.cos(h)], C = ['#3c6f96', '#b58f3c', '#8a4f7c', '#3f8a74']; for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2, n = (i + 1) / 8 * PI * 2; [[0, .55], [.55, 1.05], [1.05, 1.57]].forEach(([p, q], k) => { b.rod(P(a, p), P(a, q), .5, C[(i + k) % 4], { gloss: .5 }); if (k) b.rod(P(a, p), P(n, p), .45, C[(i + 2) % 4], { gloss: .5 }); }); } });
  M('hoop', b => { b.tube(.9, 1.1, 24, STEEL, { y: 12, gloss: .5 }).tube(3.4, 4, 2, '#3f8fd0', { y: 1 }).rod([0, 22, 0], [0, 23, 4], .7, STEEL).box(15, 10, .8, '#ffffff', { y: 25, z: 4.4 }).box(6, 4.4, .3, '#ff5a3c', { y: 23.6, z: 4.8 }).box(5, 3.4, .4, '#ffffff', { y: 23.6, z: 4.85 }).ring(2.9, .35, '#ff5a3c', { y: 21.6, z: 8, rx: PI / 2, gloss: .5 }); for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; b.rod([Math.sin(a) * 2.8, 21.4, 8 + Math.cos(a) * 2.8], [Math.sin(a + .5) * 1.8, 17.4, 8 + Math.cos(a + .5) * 1.8], .1, '#ffffff', { n: 5 }); } });
  M('bball', b => { b.ball(3.4, '#f08a3c', { y: 3.4, gloss: .25, n: 22 }); for (const r of [[0, 0], [0, PI / 2], [PI / 2, 0]]) b.ring(3.42, .1, '#5a2f1c', { y: 3.4, rx: r[0], ry: r[1], n: 26, m: 5 }); });
  M('books', b => { [['#8a3f66', 30, 20], ['#35638f', 27, 19], ['#b58f3c', 25, 17], ['#3f7f6a', 20, 15]].forEach(([c, w, d], i) => { const y = i * 5 + 2.5, r = [0, .16, -.14, .3][i]; b.box(w, 5, d, c, { y, ry: r, r: .5, gloss: .3 }).box(w - 1.6, 3.6, d - .8, '#fff8e6', { x: Math.cos(r) * 1, y, z: 1, ry: r, r: .1 }); }); });
  M('bookstep', b => { b.box(14, 4.6, 11, '#ff7a4a', { y: 2.3, r: .5, gloss: .3 }).box(13, 3.2, 10.4, '#fff8e6', { x: .8, y: 2.3, z: .8, r: .1 }); });
  M('pencil', b => { b.tube(2.4, 2.4, 40, '#ffc531', { y: 2.3, rz: PI / 2, n: 6, gloss: .4 }).tube(.7, 2.4, 6, '#f7d9a8', { x: -23, y: 2.3, rz: PI / 2, n: 6 }).tube(0, .7, 2, '#3a2f4a', { x: -27, y: 2.3, rz: PI / 2, n: 6 }).tube(2.5, 2.5, 3, '#c8d2e2', { x: 21, y: 2.3, rz: PI / 2, gloss: .8 }).tube(2.4, 2.4, 4, '#ff8aa8', { x: 24, y: 2.3, rz: PI / 2 }); });
  M('backpack', b => { b.box(17, 21, 10, '#a8443f', { y: 10.5, r: 3.4 }).box(13, 10, 5, '#bb6256', { y: 6.4, z: 6, r: 2 }).box(13.4, 1, 5.4, '#ffd23c', { y: 11, z: 6, r: .3 }).add(new T.TorusGeometry(3.2, .8, 8, 16, PI), '#c23a48', { y: 20.4 }).ball(1.3, '#ffd23c', { y: 9.5, z: 8.8, gloss: .8 }); for (const s of [1, -1]) b.box(2.4, 15, 1.4, '#c23a48', { x: s * 5, y: 11, z: -5.4 }); });
  M('milk', b => { b.box(7, 11, 7, '#ffffff', { y: 5.5, r: .4 }).box(7.2, 4, 7.2, '#4fa8dc', { y: 5, r: .4 }).add(new T.CylinderGeometry(.6, 4.9, 4, 4, 1), '#4fa8dc', { y: 13, ry: PI / 4, s: [1, 1, .9] }).box(6.6, 1.8, .8, '#ffffff', { y: 15.4 }).rod([2, 11.5, 0], [3.4, 20, 0], .4, '#ff5a5a'); });
  M('lunchbox', b => { b.box(16, 5, 11, '#36c98f', { y: 2.5, r: 1.4 }).box(14.4, .8, 9.4, '#d8fff0', { y: 5 }).box(6, 2.4, 6, '#f3cf94', { x: -3.6, y: 6.2, ry: .2 }).box(6.3, .5, 6.3, '#7fd05a', { x: -3.6, y: 6.2, ry: .2 }).ball(2, '#f0383a', { x: 4, y: 6.6, z: -1.6, gloss: .8 }); for (let i = 0; i < 4; i++) b.pill(.6, 3.4, '#ff9a3c', { x: 3 + i * 1.2, y: 5.8, z: 2.6, rx: PI / 2 }); });
  M('picnic', b => { b.box(26, 1.4, 11, '#9a6a3c', { y: 9, gloss: .3 }); for (const s of [1, -1]) { b.box(26, 1.2, 4.4, '#84583a', { y: 5, z: s * 10.5, gloss: .3 }); for (const x of [-9, 9]) b.rod([x, .4, s * 11], [x, 8.6, s * 3], .7, STEEL).rod([x, 4.4, s * 10.5], [x, 4.4, 0], .5, STEEL); } });
  M('tramp', b => { b.tube(9, 9, .8, '#3a4a78', { y: 3.6, n: 30 }).ring(9.4, 1.1, '#7d4a86', { y: 3.6, rx: PI / 2, n: 32 }); for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; b.tube(.5, .5, 3.6, STEEL, { x: Math.sin(a) * 9, y: 1.8, z: Math.cos(a) * 9, n: 8 }); } });
  M('hop', b => { let k = 0; for (const [x, z, n, c] of [[0, 9, '1', '#8e5a7a'], [0, 2, '2', '#a88c4a'], [-3.4, -5, '3', '#5f8f68'], [3.4, -5, '4', '#4a7f9e'], [0, -12, '5', '#7a68a8'], [0, -19, '6', '#a56f50']]) { b.box(6.4, .12, 6.4, '#c9cbe0', { x, y: .12, z, r: .05 }).box(5.6, .14, 5.6, c, { x, y: .15, z, r: .05 }); const t = new Build(); t.text(n, 3.6, .24, '#c9cbe0', { y: -1.8 }); const q = b.pos.length / 3; for (let i = 0; i < t.pos.length; i += 3) b.pos.push(x + t.pos[i], .24 + t.pos[i + 2] * .3, z - t.pos[i + 1]); for (let i = 0; i < t.nor.length; i += 4) b.nor.push(t.nor[i], t.nor[i + 2], -t.nor[i + 1], 0); b.col.push(...t.col); b.aux.push(...t.aux); b.idx.push(...t.idx.map(v => v + q)); k++; } });
  M('line', b => b.box(1, .1, 24, '#ffffff', { y: .1, r: .03 }));
  M('pad', b => { b.box(11, 1, 11, '#ffffff', { y: .5, r: .45, gloss: .4 }).box(9.6, .5, 9.6, '#ffffff', { y: .95, r: .2 }); });
  M('blockA', b => { for (const [x, y, r] of [[-5, 4.6, .2], [5.4, 4.6, -.25], [.4, 13.8, .1]]) { b.box(8.6, 8.6, 8.6, '#8a6038', { x, y, ry: r, r: .4 }); for (const k of [-3.6, 3.6]) b.box(9.2, 1.3, 9.2, '#6b4726', { x, y: y + k, ry: r, r: .2 }); } });
  Object.assign(MORE, { Build, PEOPLE });
})();
