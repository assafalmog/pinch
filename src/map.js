// The map: every place the child has reached, as a mission or for free play.
(() => {
  const $ = id => document.getElementById(id), KEY = 'pinch-more', PLACES = ['beach', 'sea', 'city', 'school'];
  let save = { seen: ['beach', 'sea'], have: [0], won: 0 };
  try { save = { ...save, ...JSON.parse(localStorage.getItem(KEY)) }; if (localStorage.getItem('pinch') === 'city') saw('city'); } catch { }
  function store() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { } }
  function saw(p) { if (!save.seen.includes(p)) { save.seen = PLACES.slice(0, Math.max(...[...save.seen, p].map(x => PLACES.indexOf(x))) + 1); store(); } }
  let free = false, was = false;

  // creatures: the ones this level starts with, plus those already met, plus all of them after winning
  G.all = have => save.won ? [0, 1, 2, 3] : G.free ? [...new Set([...have, ...save.have])].sort() : [...have];
  const beach = G.STAGE.beach;
  G.STAGE.beach = () => { const p = beach(); if (G.sea) { p.start = [12, -68]; p.flyT = .01; } return p; };
  for (const id of ['beach', 'city', 'school']) { const f = G.STAGE[id]; G.STAGE[id] = () => { const p = f(); if (G.free) p.flyT = .01; return p; }; }

  function open() {
    was = G.state; G.pause = true; $('map').classList.remove('off'); $('end').classList.add('off'); $('title').classList.add('off'); draw();
    $('mapX').style.display = was === 'end' || was === 'wait' ? 'none' : '';
  }
  function close() { G.pause = false; $('map').classList.add('off'); if (was === 'title') $('title').classList.remove('off'); }
  function draw() {
    $('mission').classList.toggle('on', !free); $('free').classList.toggle('on', free);
    for (const p of PLACES) { const e = $('m-' + p), ok = save.seen.includes(p); e.classList.toggle('lock', !ok); e.disabled = !ok; e.style.display = p === 'sea' && !free ? 'none' : ''; }
    $('mapT').textContent = free ? 'NO BOMBS. EXPLORE AND DO THE QUESTS!' : save.won ? 'YOU HAVE ALL THE CREATURES NOW!' : 'STOP THE FOAM BOMBS!';
  }
  function go(p) {
    if (!save.seen.includes(p)) return; G.pause = false; $('map').classList.add('off'); G.snd.start(); G.free = free; G.sea = p === 'sea'; G.play = false; G.cut = null; G.state = 'wait'; G.go(p === 'sea' ? 'beach' : p);
  }
  $('mission').onclick = () => { free = false; draw(); }; $('free').onclick = () => { free = true; draw(); };
  $('mapX').onclick = close; $('mapB').onclick = () => { if (!G.cut && G.state === 'play') open(); }; $('go3').onclick = open;
  for (const p of PLACES) $('m-' + p).onclick = () => go(p);
  if (save.seen.includes('city') || save.won) $('go3').classList.remove('off');

  let had = 0;
  MORE.tick = () => {
    if (G.have.length > had) { had = G.have.length; const all = [...new Set([...save.have, ...G.have])].sort(); if (all.length > save.have.length && !save.won) { save.have = all; store(); } }
    if (G.free && G.state === 'play') { G.showIn = 0; G.t8 = 0; if (!G.quest) G.goalText('go', 'FREE PLAY'); }
    $('mapB').classList.toggle('off', !!G.cut);
    if (G.state === 'end' && !MORE.ended) { MORE.ended = 1; if (G.st.next === 'city') saw('city'); if (G.st.id === 'school') { save.won = 1; store(); } }
  };
  MORE.reset = () => { had = 0; MORE.ended = 0; saw(G.st.id); };
  MORE.openMap = () => { G.state = 'end'; open(); };
})();
