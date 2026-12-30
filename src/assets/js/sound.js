// Quiet sounds for the hour and the season, made in the browser with Web Audio: no recordings, no files, nothing to license.
// Off until the visitor presses the speaker button; browsers do not allow sound before that anyway.
// By day birds, bees and wind; koel in the Indian summer; at dusk and night crickets and an owl; rain when it rains on the page;
// falling water on the home page. Fireflies are silent, as they are outside.
const rnd = (a, b) => a + Math.random() * (b - a), pick = (l) => l[(Math.random() * l.length) | 0], clamp = (v) => Math.min(1, Math.max(0, v));

/** Builds the whole orchestra on an audio context. mix() gives the wanted loudness of each part. */
export function orchestra(ac, out) {
  const hush = ac.createGain(); hush.gain.value = 1; hush.connect(out);
  const len = ac.sampleRate * 6, noise = (brown) => { const b = ac.createBuffer(1, len, ac.sampleRate), d = b.getChannelData(0); let v = 0; for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; d[i] = brown ? (v = (v + 0.02 * w) / 1.02) * 3.5 : w; } const f = ac.sampleRate * 0.5; for (let i = 0; i < f; i++) d[i] = d[i] * (i / f) + d[len - f + i] * (1 - i / f); return [b, (len - f) / ac.sampleRate]; };
  const white = noise(false), brown = noise(true);
  const bed = ([buffer, end], ...filters) => { const s = ac.createBufferSource(), v = ac.createGain(); s.buffer = buffer; s.loop = true; s.loopEnd = end; v.gain.value = 0; let n = s; for (const [type, f, q] of filters) { const b = ac.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; n.connect(b); n = b; } n.connect(v); v.connect(hush); s.start(0, Math.random() * 4); return v; };
  const wave = (param, hz, depth) => { const o = ac.createOscillator(), a = ac.createGain(); o.frequency.value = hz; a.gain.value = depth; o.connect(a); a.connect(param); o.start(); };
  // steady parts
  const parts = { wind: bed(brown, ["highpass", 110, 0.4], ["lowpass", 520, 0.4]), leaves: bed(white, ["bandpass", 2600, 0.5]), rain: bed(white, ["highpass", 900, 0.3], ["lowpass", 7200, 0.3]), drops: bed(brown, ["bandpass", 420, 0.8]), water: bed(white, ["bandpass", 900, 0.4]) };
  for (const [n, a, b] of [["wind", 0.07, 0.023], ["leaves", 0.11, 0.037]]) { const g = ac.createGain(); g.gain.value = 1; parts[n].disconnect(); parts[n].connect(g); g.connect(hush); wave(g.gain, a, 0.35); wave(g.gain, b, 0.25); }
  // a little echo, so the calls sound outdoors
  const far = ac.createDelay(1), back = ac.createGain(), dull = ac.createBiquadFilter(); far.delayTime.value = 0.19; back.gain.value = 0.24; dull.type = "lowpass"; dull.frequency.value = 2600; far.connect(dull); dull.connect(back); back.connect(far); back.connect(hush);
  const spot = (pan, loud) => { const g = ac.createGain(), p = ac.createStereoPanner ? ac.createStereoPanner() : null; g.gain.value = loud; if (p) { p.pan.value = pan; g.connect(p); p.connect(hush); p.connect(far); } else { g.connect(hush); g.connect(far); } return g; };
  /** One note gliding through the given pitches. */
  const note = (to, at, time, pitches, loud, o = {}) => { const s = ac.createOscillator(), v = ac.createGain(); s.type = o.type || "sine"; s.frequency.setValueAtTime(pitches[0], at); pitches.slice(1).forEach((f, i) => s.frequency.exponentialRampToValueAtTime(f, at + (time * (i + 1)) / (pitches.length - 1))); if (o.trill) { const l = ac.createOscillator(), a = ac.createGain(); l.frequency.value = o.trill; a.gain.value = pitches[0] * (o.depth || 0.06); l.connect(a); a.connect(s.frequency); l.start(at); l.stop(at + time); } const soft = Math.min(o.soft || 0.018, time * 0.4); v.gain.setValueAtTime(0, at); v.gain.linearRampToValueAtTime(loud, at + soft); v.gain.setValueAtTime(loud, at + time * 0.55); v.gain.linearRampToValueAtTime(0, at + time); s.connect(v); v.connect(to); s.start(at); s.stop(at + time + 0.02); };
  const calls = {
    // sparrow: a few short chips
    sparrow(t, k) { const to = spot(rnd(-0.8, 0.8), k * rnd(0.05, 0.1)), f = rnd(3300, 4300); for (let i = 0, n = 2 + ((Math.random() * 5) | 0); i < n; i++) note(to, t + i * rnd(0.16, 0.24), 0.07, [f, f * 1.28, f * 0.86], 1, { soft: 0.008 }); },
    // bulbul: a rolling phrase of three to five whistles
    bulbul(t, k) { const to = spot(rnd(-0.7, 0.7), k * rnd(0.05, 0.09)); let at = t; for (const p of pick([[1900, 2350, 2050, 2700], [2250, 1850, 2500], [2050, 2450, 2150, 2600, 2000]])) { note(to, at, 0.13, [p * 0.94, p * 1.06, p], 1); at += rnd(0.15, 0.19); } },
    // magpie robin: one clear rising whistle, then a falling one
    robin(t, k) { const to = spot(rnd(-0.6, 0.6), k * 0.06), f = rnd(2500, 2900); note(to, t, 0.34, [f * 0.82, f], 1, { soft: 0.05 }); note(to, t + 0.42, 0.26, [f * 1.08, f * 0.8], 0.8, { soft: 0.04, trill: 18, depth: 0.03 }); },
    // koel: "ku-oo", higher each time
    koel(t, k) { const to = spot(rnd(-0.5, 0.5), k * 0.055); for (let i = 0, n = 4 + ((Math.random() * 3) | 0); i < n; i++) { const f = 760 * 1.055 ** i, at = t + i * 0.98; note(to, at, 0.16, [f, f * 1.08], 0.6 + i * 0.07, { soft: 0.03 }); note(to, at + 0.2, 0.46, [f * 1.3, f * 1.62, f * 1.4], 0.6 + i * 0.07, { soft: 0.05 }); } },
    // bee: a low hum passing from one side to the other
    bee(t, k) { const s = ac.createOscillator(), s2 = ac.createOscillator(), f = ac.createBiquadFilter(), v = ac.createGain(), p = ac.createStereoPanner ? ac.createStereoPanner() : ac.createGain(), time = rnd(3, 5), d = pick([-1, 1]), hz = rnd(175, 215); s.type = s2.type = "sawtooth"; s.frequency.setValueAtTime(hz, t); s.frequency.linearRampToValueAtTime(hz * 1.09, t + time * 0.4); s.frequency.linearRampToValueAtTime(hz * 0.9, t + time); s2.frequency.value = hz * 2.02; f.type = "bandpass"; f.frequency.value = 460; f.Q.value = 0.8; v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(k * 0.05, t + time * 0.45); v.gain.linearRampToValueAtTime(0, t + time); if (p.pan) { p.pan.setValueAtTime(-0.9 * d, t); p.pan.linearRampToValueAtTime(0.9 * d, t + time); } s.connect(f); s2.connect(f); f.connect(v); v.connect(p); p.connect(hush); for (const o of [s, s2]) { o.start(t); o.stop(t + time + 0.05); } },
    // owl: two or three soft hoots
    owl(t, k) { const to = spot(rnd(-0.6, 0.6), k * 0.1), f = rnd(330, 390); [[0, 0.26, 0.7], [0.5, 0.16, 0.55], [0.76, 0.62, 1]].forEach(([at, time, loud]) => { note(to, t + at, time, [f * 0.95, f, f * 0.9], loud, { soft: 0.06 }); note(to, t + at, time, [f * 1.9, f * 2, f * 1.8], loud * 0.12, { soft: 0.06 }); }); },
    // cricket: pulses in threes
    cricket(t, k, voice = 0) { const to = spot([-0.55, 0.5, 0.05][voice], k * [0.045, 0.036, 0.027][voice]), f = [4250, 4720, 3900][voice]; for (let i = 0; i < 3; i++) note(to, t + i * 0.052, 0.034, [f, f * 0.985], 1, { soft: 0.007 }); },
  };
  return { parts, calls, hush };
}
/** What should be heard now, each from 0 to 1. */
export function levels(D, home) {
  const s = D.season, wet = Math.max(s.rain, s.snow), dawn = Math.exp(-(((D.t - D.sunrise - 0.6) / 1.5) ** 2)), day = D.light ? 1 : 0;
  return { wind: 0.05 + wet * 0.035 + (D.light ? 0.02 : 0), leaves: s.cold ? 0.002 : 0.005 + s.rain * 0.004, rain: s.rain * 0.05, drops: s.rain * 0.05, water: home ? s.fall * 0.02 : 0, birds: day * (s.cold ? 0.35 : 1) * (0.45 + dawn * 0.55) * (1 - wet * 0.75), bees: day && !s.cold && wet < 0.3 && D.t > D.sunrise + 1.5 && D.t < D.sunset - 1 ? 1 : 0, crickets: s.cold ? 0 : clamp(day ? 0 : 1) * (1 - s.rain * 0.4), owl: D.phase === "night" || D.phase === "evening" ? 1 - wet * 0.7 : 0, koel: s.key === "hot" && day ? 0.5 + dawn * 0.5 : 0 };
}
/** Starts the sound. Returns stop(). */
export function listen(isHome) {
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; const ac = new AC(), out = ac.createGain(), limit = ac.createDynamicsCompressor(); out.gain.value = 0; out.connect(limit); limit.connect(ac.destination); const { parts, calls } = orchestra(ac, out); out.gain.linearRampToValueAtTime(1.4, ac.currentTime + 1.6); ac.resume();
  const next = { birds: 0.8, bee: 6, owl: 3, koel: 5, c0: 0.4, c1: 0.7, c2: 1.1 }, rest = {}; let clock = 0;
  const beat = () => { const now = ac.currentTime, dt = now - clock; clock = now; if (dt <= 0 || dt > 2) return; const L = levels(window.Day, isHome()); for (const n in parts) parts[n].gain.setTargetAtTime(L[n], now, 1.2); const due = (n, k, again, play) => { if ((next[n] -= dt) > 0) return; next[n] = again(); if (k > 0.05) play(now + 0.06, k); };
    due("birds", L.birds, () => rnd(1.1, 4.2) / Math.max(0.3, L.birds), (t, k) => calls[pick(["sparrow", "sparrow", "bulbul", "robin"])](t, k)); due("bee", L.bees, () => rnd(11, 24), calls.bee); due("owl", L.owl, () => rnd(13, 27), calls.owl); due("koel", L.koel, () => rnd(16, 32), calls.koel);
    [0, 1, 2].forEach((v) => due("c" + v, L.crickets, () => { rest[v] = (rest[v] || 0) + 1; return rest[v] % (9 + v * 4) ? 0.42 + v * 0.13 : rnd(1.2, 4); }, (t, k) => calls.cricket(t, k, v))); };
  const id = setInterval(beat, 90), hide = () => (document.hidden ? ac.suspend() : ac.resume()); document.addEventListener("visibilitychange", hide);
  return () => { clearInterval(id); document.removeEventListener("visibilitychange", hide); out.gain.cancelScheduledValues(ac.currentTime); out.gain.setValueAtTime(out.gain.value, ac.currentTime); out.gain.linearRampToValueAtTime(0, ac.currentTime + 0.5); setTimeout(() => ac.close(), 700); };
}
