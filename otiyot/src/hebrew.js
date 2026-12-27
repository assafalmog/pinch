// Hebrew learning layer: letter bubbles on the way, a letter lock on every bomb, a letter album, and a voice.
// The game itself (the big bundled script) calls HE.reset / tick / lock / say / end. See README.md.
window.HE = (() => {
  const $ = id => document.getElementById(id);
  const bare = s => s.replace(/[\u0591-\u05c7]/g, '');
  const rnd = n => Math.floor(Math.random() * n);
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // letter: [spoken name, example word, picture]
  const LETTERS = {
    'א': ['אָלֶף', 'אַרְיֵה', '🦁'], 'ב': ['בֵּית', 'בַּיִת', '🏠'], 'ג': ['גִּימֶל', 'גֶּזֶר', '🥕'], 'ד': ['דָּלֶת', 'דָּג', '🐟'],
    'ה': ['הֵא', 'הַר', '⛰️'], 'ו': ['וָו', 'וֶרֶד', '🌹'], 'ז': ['זַיִן', 'זְאֵב', '🐺'], 'ח': ['חֵית', 'חָתוּל', '🐱'],
    'ט': ['טֵית', 'טִיל', '🚀'], 'י': ['יוֹד', 'יָד', '✋'], 'כ': ['כָּף', 'כֶּלֶב', '🐶'], 'ל': ['לָמֶד', 'לֵב', '❤️'],
    'מ': ['מֵם', 'מַיִם', '💧'], 'נ': ['נוּן', 'נָחָשׁ', '🐍'], 'ס': ['סָמֶךְ', 'סַרְטָן', '🦀'], 'ע': ['עַיִן', 'עֵץ', '🌳'],
    'פ': ['פֵּא', 'פִּיל', '🐘'], 'צ': ['צָדִי', 'צָב', '🐢'], 'ק': ['קוֹף', 'קֶשֶׁת', '🌈'], 'ר': ['רֵישׁ', 'רַכֶּבֶת', '🚂'],
    'ש': ['שִׁין', 'שֶׁמֶשׁ', '☀️'], 'ת': ['תָּו', 'תּוּת', '🍓'],
    'ך': ['כָּף סוֹפִית', 'מֶלֶךְ', '🤴'], 'ם': ['מֵם סוֹפִית', 'לֶחֶם', '🍞'], 'ן': ['נוּן סוֹפִית', 'עָנָן', '☁️'],
    'ף': ['פֵּא סוֹפִית', 'קוֹף', '🐒'], 'ץ': ['צָדִי סוֹפִית', 'עֵץ', '🌳'],
  };
  const BASIC = Object.keys(LETTERS).slice(0, 22), ALL = Object.keys(LETTERS);

  const WORDS = [
    'דָּ ג 🐟', 'דֹּ ב 🐻', 'צָ ב 🐢', 'עֵ ץ 🌳', 'לֵ ב ❤️', 'נֵ ר 🕯️', 'יָ ד ✋', 'הַ ר ⛰️',
    'ס וּ ס 🐴', 'כֶּ לֶ ב 🐶', 'פָּ רָ ה 🐮', 'שֶׁ מֶ שׁ ☀️', 'יָ רֵ חַ 🌙', 'פֶּ רַ ח 🌸', 'גֶּ זֶ ר 🥕', 'תּ וּ ת 🍓', 'בַּ יִ ת 🏠',
    'ק וֹ ף 🐒', 'נָ חָ שׁ 🐍', 'דְּ בַ שׁ 🍯', 'לֶ חֶ ם 🍞', 'מַ יִ ם 💧', 'טָ לֶ ה 🐑', 'עָ נָ ן ☁️', 'מֶ לֶ ךְ 🤴', 'כֶּ תֶ ר 👑',
    'סֵ פֶ ר 📖', 'אֹ זֶ ן 👂', 'רֶ גֶ ל 🦶', 'וֶ רֶ ד 🌹', 'פִּ י ל 🐘', 'זְ אֵ ב 🐺', 'טִ י ל 🚀', 'קֶ שֶׁ ת 🌈',
    'סַ רְ טָ ן 🦀', 'חָ ת וּ ל 🐱', 'אַ רְ יֵ ה 🦁', 'כַּ דּ וּ ר ⚽', 'זֶ בְּ רָ ה 🦓', 'בֵּ י צָ ה 🥚', 'ע וּ גָ ה 🎂', 'צִ פּ וֹ ר 🐦',
    'רַ כֶּ בֶ ת 🚂', 'י וֹ נָ ה 🕊️', 'בָּ נָ נָ ה 🍌', 'מַ תָּ נָ ה 🎁', 'שׁ וּ עָ ל 🦊', 'א וֹ ט וֹ 🚗', 'מַ פְ תֵּ חַ 🔑', 'תַּ פּ וּ חַ 🍎',
  ].map(s => { const p = s.split(' '), pic = p.pop(); return { ltr: p, ch: p.map(bare), text: p.join(''), pic }; });

  // letters that sound the same are never offered as a wrong answer to each other
  const SAME = ['אעה', 'בו', 'חכך', 'כקך', 'טת', 'סש', 'מם', 'נן', 'פף', 'צץ'];
  // letters that look alike: offered on purpose once the child already knows the letter
  const LOOK = ['בכפ', 'דרך', 'החת', 'וזן', 'סם', 'גנ', 'טמ', 'עצ', 'שע', 'יו', 'לך'];
  const clash = (a, b) => a === b || SAME.some(g => g.includes(a) && g.includes(b));

  // what the child knows: letter -> [right answers, mistakes]
  const KEY = 'pinch-letters';
  let know = {}, recent = [];
  try { const d = JSON.parse(localStorage.getItem(KEY)) || {}; know = d.know || {}; recent = d.recent || []; } catch { }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ know, recent })); } catch { } };
  const level = c => Math.min(3, (know[c] || [0])[0]);
  const mark = (c, ok) => { (know[c] ??= [0, 0])[ok ? 0 : 1]++; save(); };
  const need = c => 3 - level(c) + Math.min(2, Math.max(0, (know[c] || [0, 0])[1] - level(c)) * .5);

  function wrongs(c, n) {
    const ok = BASIC.filter(x => !clash(x, c)), alike = ok.filter(x => LOOK.some(g => g.includes(x) && g.includes(c)));
    const pool = level(c) >= 2 ? [...shuffle(alike), ...shuffle(ok)] : shuffle(ok.filter(x => !alike.includes(x)));
    return [...new Set(pool)].slice(0, n);
  }
  function pickWord(len, used) {
    const score = w => w.ch.reduce((s, c) => s + need(c), 0) / w.ch.length + Math.random() * .9 - (recent.includes(w.text) ? 2 : 0);
    const w = WORDS.filter(w => w.ch.length === len && !used.includes(w)).map(w => [score(w), w]).sort((a, b) => b[0] - a[0])[0][1];
    return w;
  }
  const met = w => { recent = [...recent.filter(x => x !== w.text), w.text].slice(-14); save(); };

  /* ---------- voice ----------
     Recorded clips that travel inside the page (HE.clips, from src/voice/). The voice of the device is never used:
     many tablets claim to have a Hebrew one and then read the punctuation out loud in English. */
  const buf = {};
  let now = [], busyTill = 0, turn = 0;
  const clean = s => s.replace(/\p{Extended_Pictographic}|\ufe0f/gu, '').trim();
  function decode(key) {
    return buf[key] ??= new Promise((ok, no) => {
      const s = atob(HE.clips[key]), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i);
      G.snd.x.decodeAudioData(a.buffer, ok, no);
    }).catch(() => null);
  }
  // what: a clip, or a list of clips to say one after the other.
  // force: something the child must hear now. Anything else is dropped while the voice is busy.
  async function speak(what, force) {
    const keys = [].concat(what).map(clean).filter(k => HE.clips && HE.clips[k]), snd = window.G && G.snd;
    if (!keys.length || !snd || !snd.x || !snd.on) return;
    const x = snd.x; if (!force && x.currentTime < busyTill) return;
    const id = ++turn; now.forEach(n => { try { n.stop(); } catch { } }); now = []; busyTill = x.currentTime + 1;
    const all = (await Promise.all(keys.map(decode))).filter(Boolean); if (id !== turn) return;
    let at = x.currentTime + .03;
    for (const b of all) {
      const n = x.createBufferSource(), g = x.createGain(); g.gain.value = 1.5; n.buffer = b; n.connect(g).connect(snd.out); n.start(at);
      now.push(n); at += b.duration + .16; // a short breath, so that a letter's name stands out
    }
    busyTill = at;
    snd.mus.gain.cancelScheduledValues(x.currentTime); snd.mus.gain.setTargetAtTime(.14, x.currentTime, .06); snd.mus.gain.setTargetAtTime(.5, at, .25);
  }
  const name = c => LETTERS[c][0];

  /* ---------- letter bubbles in the world ---------- */
  const tex = {};
  function letterTexture(c) {
    if (tex[c]) return tex[c];
    const T = G.THREE, cv = document.createElement('canvas'); cv.width = cv.height = 256;
    const x = cv.getContext('2d'), g = x.createRadialGradient(96, 84, 10, 128, 128, 122);
    g.addColorStop(0, '#ffffff'); g.addColorStop(.7, '#eafaff'); g.addColorStop(1, '#a9e4fb');
    x.beginPath(); x.arc(128, 128, 116, 0, 7); x.fillStyle = g; x.fill();
    x.lineWidth = 13; x.strokeStyle = '#1899d6'; x.stroke();
    x.beginPath(); x.arc(128, 128, 98, 3.5, 4.4); x.lineWidth = 11; x.lineCap = 'round'; x.strokeStyle = '#fff'; x.stroke();
    x.fillStyle = '#0b2f57'; x.font = '800 150px Rub,Rubik,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    const m = x.measureText(c), up = m.actualBoundingBoxAscent, dn = m.actualBoundingBoxDescent;
    x.fillText(c, 128, 128 + (up - dn) / 2);
    const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
    return tex[c] = t;
  }
  const SIZE = 3.6;
  let gates = [], gateSite = null, cur = null, told = 0;

  function bubble(c, ok, x, y, z) {
    const sp = new G.THREE.Sprite(new G.THREE.SpriteMaterial({ map: letterTexture(c), transparent: true, depthWrite: false, toneMapped: false, fog: false }));
    sp.renderOrder = 5; sp.scale.setScalar(.01); sp.position.set(x, y, z); G.scene.add(sp);
    return { sp, c, ok, x, y, z, k: 0, w: Math.random() * 6 };
  }
  const drop = b => { G.scene.remove(b.sp); b.sp.material.dispose(); };
  const clearGates = () => { gates.forEach(g => g.bub.forEach(drop)); gates = []; gateSite = cur = null; };

  // can a bubble stand to the side of the path here, on the same ground, with nothing in between?
  function side(P, dx, dz, lat) {
    const x = P.x + dx * lat, z = P.z + dz * lat, y = G.ground(x, z, P.y, 2.4).y;
    if (Math.abs(y - P.y) > 1.7) return null;
    if (G.picks.some(q => Math.hypot(q.x - x, q.z - z) < 2.8 && Math.abs(q.y - y) < 6)) return null;
    const dir = G.V(Math.sign(lat) * dx, 0, Math.sign(lat) * dz), hit = lat ? G.cast(G.V(P.x, P.y + 2.2, P.z), dir, Math.abs(lat) + 2) : null;
    if (hit !== null) return null;
    const e = G.near(x, z); if (e.d > e.w - 3) return null;
    if (G.crates.some(c => Math.hypot(c.p.x - x, c.p.z - z) < 5)) return null;
    if (G.sites.some(s => !s.done && Math.hypot(s.p.x - x, s.p.z - z) < 7)) return null;
    return [x, y + 3.5, z];
  }
  function spots(way, s) {
    const P = G.along(way, s, G.V()), Q = G.along(way, Math.min(way.len, s + 2), G.V());
    let dx = -(Q.z - P.z), dz = Q.x - P.x; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
    const y = G.ground(P.x, P.z, P.y, 2.4).y; if (Math.abs(y - P.y) > 2) return []; P.y = y;
    let best = [];
    for (const d of [5.6, 4.8]) { const a = [-d, 0, d].map(k => side(P, dx, dz, k)).filter(Boolean); if (a.length > best.length) best = a; }
    return best;
  }
  function spawn(i) {
    clearGates(); gateSite = i;
    const st = G.sites[i], way = G.guide.way, open = st.word.ch.map((c, k) => k).filter(k => !st.got[k]);
    const from = G.guide.s + 15, to = way.len - (st.boss ? 32 : 20), room = to - from;
    if (room < 4 || !open.length) return;
    const n = Math.min(open.length, 1 + Math.floor(room / 11)), step = room / n;
    for (let k = 0; k < n; k++) {
      const mid = from + step * (k + .5); let best = [];
      for (let o = 0; o <= Math.max(0, step / 2 - 4); o = o > 0 ? -o : 1.5 - o) {
        const a = spots(way, mid + o); if (a.length > best.length) best = a; if (best.length === 3) break;
      }
      if (!best.length) continue;
      const slot = open[k], c = st.word.ch[slot], all = shuffle([c, ...wrongs(c, best.length - 1)]);
      gates.push({ slot, c, bub: best.map((p, j) => bubble(all[j], all[j] === c, ...p)) });
    }
  }

  function wordDone(st) {
    speak(['כָּל הַכָּבוֹד!', st.word.text], 1);
    G.say(`כָּל הַכָּבוֹד! ${st.word.text} ${st.word.pic}`, 3, 1);
    const p = G.crab.p; G.addPick('heart', p.x, p.z, p.y + 3, G.V(4, 9, 4)); G.crab.joy = Math.max(G.crab.joy, 1.2);
  }
  function touch(g, b) {
    const st = G.sites[gateSite], fx = G.fx;
    fx.bubbles(b.sp.position, 14, 1.4, .4);
    if (b.ok) {
      g.bub.forEach(o => { if (o !== b) fx.bubbles(o.sp.position, 6, 1, .3); drop(o); });
      gates.splice(gates.indexOf(g), 1); cur = null;
      st.got[g.slot] = 1; mark(g.c, true);
      G.snd.pop(); G.snd.star(g.slot * 2); fx.spark(b.sp.position, 18, '#ffd23c', 9, .45); fx.flash(b.sp.position, 5, '#ffffff', .2);
      drawTray(g.slot);
      if (st.got.every(Boolean)) wordDone(st); else speak(name(g.c), 1);
    } else {
      drop(b); g.bub.splice(g.bub.indexOf(b), 1); mark(g.c, false);
      G.snd.pop(); G.snd.tone(260, 170, .3, .22, 'triangle');
      G.say(`זוֹ ${b.c}. מְחַפְּשִׂים אֶת ${g.c}`, 2.6, 1);
      speak(['זוֹ', name(b.c), 'מְחַפְּשִׂים אֶת', name(g.c)], 1);
    }
  }

  /* ---------- the word at the top of the screen ---------- */
  let trayKey = '';
  function drawTray(pop = -1) {
    const st = G.sites[G.goal], el = $('tray'); if (!st || !st.word) { el.classList.add('off'); return; }
    const key = [G.goal, st.got.join(), cur && cur.slot, G.snd.on ? 1 : 0].join('|'); if (key === trayKey && pop < 0) return; trayKey = key;
    el.classList.remove('off');
    el.innerHTML = `<span class="pic">${st.word.pic}</span>` + st.word.ltr.map((l, i) => {
      const now = cur && cur.slot === i, c = st.word.ch[i];
      // a letter the child knows well is only spoken, so it has to be recognised by its name
      return `<i class="${st.got[i] ? 'got' : now ? 'now' : ''}${i === pop ? ' pop' : ''}">${st.got[i] ? l : now ? (HE.clips && G.snd.on && level(c) >= 3 ? '🔊' : c) : ''}</i>`;
    }).join('');
  }
  const ask = () => { if (cur) speak(['חַפְּשׂוּ אֶת הָאוֹת', name(cur.c)], 1); else { const s = G.sites[G.goal]; if (s && s.got.every(Boolean)) speak(s.word.text, 1); } };

  function reset() {
    clearGates(); trayKey = ''; told = 0;
    const lens = G.city ? [3, 3, 4, 4, 4] : [2, 3, 3, 3, 4], used = [];
    G.st.order.forEach((s, k) => { const st = G.sites[s]; used.push(st.word = pickWord(lens[k], used)); st.got = st.word.ch.map(() => 0); });
  }

  function tick(dt) {
    const on = G.state === 'play' && !G.cut;
    $('tray').classList.toggle('dim', !!G.fight);
    if (!on || !G.play) return;
    const st = G.sites[G.goal]; if (!st || st.done) { if (gates.length) clearGates(); return; }
    if (G.goal !== gateSite) { cur = null; if (G.guide.way && G.guide.goal === G.goal && G.crab.on && !G.show) spawn(G.goal); else if (gates.length) clearGates(); }
    const p = G.crab.p; let best = null, bd = 60;
    for (const g of [...gates]) {
      let near = 1e9;
      for (const b of g.bub) {
        b.k = Math.min(1, b.k + dt * 3);
        const d = Math.hypot(p.x - b.x, p.z - b.z); near = Math.min(near, d);
        b.sp.visible = d < 95;
        const s = SIZE * b.k * (1 + .04 * Math.sin(G.time * 3 + b.w)); b.sp.scale.set(s, s, 1);
        b.sp.position.y = b.y + .25 * Math.sin(G.time * 2 + b.w);
        if (d < 2.4 && Math.abs(p.y + 2.2 - b.y) < 4 && b.k === 1) { touch(g, b); break; }
      }
      if (near < bd && gates.includes(g)) { bd = near; best = g; }
    }
    if (best !== cur) {
      cur = best;
      if (cur && !G.fight) { setTimeout(() => G.play && ask(), 1400); if (!told) { told = 1; if (G.tip !== .5) G.say('אִסְפוּ אֶת הָאוֹתִיּוֹת שֶׁל הַמִּלָּה!', 3.5, 1); } }
    }
    drawTray();
  }

  /* ---------- the letter lock on the bomb ---------- */
  function lock(st, open) {
    const missing = st.word.ch.map((c, k) => k).filter(k => !st.got[k]);
    const read = !missing.length && Math.random() < (G.city ? .6 : .4);
    G.play = false; G.quiz = 1; G.say(null);
    $('tray').classList.add('off'); // it would give the answer away
    const el = $('quiz'), born = performance.now();
    let blanks = missing.length ? missing : [rnd(st.word.ch.length)], w = st.word, ready = true;
    const finish = () => {
      ready = false; met(st.word); met(w); speak(['כָּל הַכָּבוֹד!', w.text], 1); G.snd.win(); el.querySelector('h3').textContent = 'כָּל הַכָּבוֹד!'; el.classList.add('won');
      setTimeout(() => { el.classList.add('off'); el.classList.remove('won'); G.quiz = 0; G.play = true; trayKey = ''; open(); }, 1700);
    };
    const show = (title, body, tiles, right, onRight, hint) => {
      el.innerHTML = `<div class="card"><h3>${title}</h3>${body}<div class="tiles">${tiles.map(t => `<button data-v="${t}">${t}</button>`).join('')}</div></div>`;
      el.querySelectorAll('.tiles button').forEach(b => b.addEventListener('click', () => {
        if (!ready || b.classList.contains('bad') || performance.now() - born < 600) return;
        if (b.dataset.v === right) { b.classList.add('good'); G.snd.star(3); onRight(); }
        else { b.classList.add('bad'); G.snd.tone(260, 170, .3, .22, 'triangle'); hint(b.dataset.v); }
      }));
    };
    if (read) {
      w = pickWord(G.city ? 3 : 2 + rnd(2), [st.word]);
      const pics = [w, ...shuffle(WORDS.filter(o => o.pic !== w.pic && o.ch[0] !== w.ch[0])).slice(0, 2)].map(o => o.pic);
      show('אֵיזוֹ תְּמוּנָה מַתְאִימָה לַמִּלָּה?', `<div class="word read">${w.ltr.map(l => `<i>${l}</i>`).join('')}</div>`, shuffle(pics), w.pic,
        () => { w.ch.forEach(c => mark(c, true)); finish(); }, () => speak('נַסּוּ לִקְרֹא שׁוּב', 1));
      speak('אֵיזוֹ תְּמוּנָה מַתְאִימָה לַמִּלָּה?', 1);
    } else {
      const next = () => {
        const k = blanks[0], c = w.ch[k];
        show(blanks.length > 1 || missing.length ? 'הַשְׁלִימוּ אֶת הַמִּלָּה' : 'אֵיזוֹ אוֹת חֲסֵרָה?',
          `<div class="pic">${w.pic}</div><div class="word">${w.ltr.map((l, i) => blanks.includes(i) ? `<i class="gap${i === k ? ' now' : ''}"></i>` : `<i>${l}</i>`).join('')}</div>`,
          shuffle([c, ...wrongs(c, 3)]), c,
          () => {
            mark(c, true); st.got[k] = 1; blanks = blanks.slice(1); ready = false;
            const s = el.querySelectorAll('.word i')[k]; s.textContent = w.ltr[k]; s.className = 'fill';
            if (!blanks.length) finish(); else { speak(name(c), 1); setTimeout(() => { ready = true; next(); }, 900); }
          },
          v => { mark(c, false); speak(['זוֹ', name(v), 'הַמִּלָּה הִיא', w.text], 1); });
      };
      next(); speak(['אֵיזוֹ אוֹת חֲסֵרָה בַּמִּלָּה', w.text], 1);
    }
    el.classList.remove('off');
  }

  /* ---------- the album ---------- */
  function album(open = true) {
    const el = $('album'); el.classList.toggle('off', !open); if (!open) return;
    const sum = ALL.filter(c => level(c) >= 3).length;
    $('abgrid').innerHTML = ALL.map(c => `<button data-c="${c}" class="l${level(c)}"><b>${c}</b><span>${'★'.repeat(level(c))}<s>${'★'.repeat(3 - level(c))}</s></span></button>`).join('');
    $('absum').textContent = `${sum} מִתּוֹךְ ${ALL.length}`;
    card(ALL.find(c => level(c) > 0 && level(c) < 3) || 'א', false);
  }
  function card(c, loud = true) {
    const [n, w, pic] = LETTERS[c];
    $('abcard').innerHTML = `<b>${c}</b><div><em>${n}</em><span>${pic} ${w}</span></div>`; $('abcard').dataset.c = c;
    document.querySelectorAll('#abgrid button').forEach(b => b.classList.toggle('sel', b.dataset.c === c));
    if (loud) speak([n, w], 1);
  }

  /* ---------- the end of a stage ---------- */
  function end() {
    clearGates();
    $('words').innerHTML = G.st.order.map(i => G.sites[i].word).map(w => `<button data-t="${w.text}">${w.pic}<b>${w.text}</b></button>`).join('');
  }

  // wired once the game has built the page
  addEventListener('load', () => {
    $('abc').addEventListener('click', () => { G.snd.start(); album(); });
    $('abx').addEventListener('click', () => album(false));
    $('abgrid').addEventListener('click', e => { const b = e.target.closest('button'); if (b) card(b.dataset.c); });
    $('abcard').addEventListener('click', e => card(e.currentTarget.dataset.c));
    $('words').addEventListener('click', e => { const b = e.target.closest('button'); if (b) speak(b.dataset.t, 1); });
    $('tray').addEventListener('click', ask);
    for (const b of ['go', 'go2']) $(b).addEventListener('click', () => speak('בּוֹאוּ נִלְמַד אוֹתִיּוֹת!', 1));
  });

  return { reset, tick, lock, end, album, say: t => speak(t), WORDS, LETTERS, level, get gates() { return gates; }, get cur() { return cur; } };
})();
