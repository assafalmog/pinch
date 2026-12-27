// The tune. A sunny C major song for walking about, and the same band in A minor, faster, for a fight.
// snd is the game's sound box: snd.tone(from, to, seconds, volume, wave, delay, echo, output) and snd.hiss(...).
HE.band = (() => {
  const hz = n => 440 * 2 ** ((n - 69) / 12); // MIDI note -> Hz
  const C = [48, 60, 64, 67], Am = [45, 60, 64, 69], F = [41, 60, 65, 69], G = [43, 59, 62, 67], Dm = [50, 62, 65, 69], Em = [40, 59, 64, 67];
  // one line per bar: chord, then eight eighth-notes of melody (0 = rest)
  const SONG = [
    [C, 76, 0, 79, 0, 76, 74, 72, 0], [Am, 72, 0, 76, 0, 81, 0, 79, 0], [F, 77, 0, 76, 74, 72, 0, 69, 0], [G, 71, 72, 74, 0, 79, 0, 0, 0],
    [C, 76, 0, 79, 0, 76, 74, 72, 0], [Am, 72, 0, 76, 0, 81, 0, 84, 0], [Dm, 81, 0, 77, 0, 74, 76, 77, 0], [G, 79, 0, 74, 0, 71, 0, 0, 0],
    [F, 81, 0, 0, 77, 81, 0, 84, 0], [C, 79, 0, 0, 76, 79, 0, 0, 0], [Dm, 77, 0, 0, 74, 77, 0, 81, 0], [Em, 79, 0, 76, 0, 71, 0, 0, 0],
    [F, 77, 0, 81, 0, 84, 0, 81, 0], [G, 83, 0, 79, 0, 74, 0, 77, 0], [C, 76, 74, 72, 0, 67, 0, 71, 0], [C, 72, 0, 0, 0, 0, 0, 0, 0],
  ];
  const FIGHT = [[Am, 69, 72, 76, 0, 74, 72, 71, 0], [F, 69, 0, 72, 0, 77, 76, 72, 0], [C, 67, 72, 76, 0, 79, 0, 76, 0], [G, 74, 0, 71, 0, 74, 76, 74, 71]];

  return snd => {
    const x = snd.x; if (!x || x.state !== 'running') return;
    if (snd.next < x.currentTime - .5) snd.next = x.currentTime + .1; // after a pause: no rush to catch up
    while (snd.next < x.currentTime + .15) {
      const at = snd.next - x.currentTime, out = snd.mus, fight = snd.fight >= .5, i = snd.beat++, k = i % 8, song = fight ? FIGHT : SONG;
      const bar = song[(i >> 3) % song.length], [bass, ...up] = bar[0], note = bar[k + 1], round = Math.floor((i >> 3) / song.length);
      if (!fight) {
        if (note) { // marimba, and every other round a soft whistle above it
          snd.tone(hz(note), hz(note), .55, .11, 'sine', at, 1, out); snd.tone(hz(note) * 4, hz(note) * 4, .09, .025, 'sine', at, 0, out);
          if (round % 2) snd.tone(hz(note + 12), hz(note + 12), .32, .022, 'triangle', at, 1, out);
        }
        if (k === 0 || k === 4) snd.tone(hz(bass + (k ? 7 : 0)), hz(bass + (k ? 7 : 0)), .5, .15, 'triangle', at, 0, out);
        if (k === 2 || k === 6 || k === 7 && i % 16 > 8) up.forEach((n, j) => snd.tone(hz(n), hz(n), .2, .032, 'triangle', at + j * .014, 0, out)); // ukulele strum
        if (k % 2) snd.hiss(6200, 5600, .035, .03, 1, at, 'highpass', out);
        snd.next += k % 2 ? .2 : .26; // a little swing
      } else {
        if (note) { snd.tone(hz(note), hz(note), .2, .12, 'triangle', at, 0, out); snd.tone(hz(note) * 2, hz(note) * 2, .1, .03, 'sine', at, 0, out); }
        snd.tone(hz(bass), hz(bass), .16, .2, 'triangle', at, 0, out);
        if (k % 4 === 0) snd.tone(125, 48, .16, .4, 'sine', at, 0, out);
        if (k % 4 === 2) snd.hiss(1900, 900, .1, .2, .8, at, 'bandpass', out);
        snd.hiss(6500, 6000, .03, .05, 1, at, 'highpass', out);
        snd.next += .185;
      }
    }
  };
})();
