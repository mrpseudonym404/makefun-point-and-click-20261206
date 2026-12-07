// random.js — tiny seeded RNG (mulberry32). Same seed, same scene.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Deterministic rain streaks: fixed positions from a seed, no wall clock.
export function rainStreaks(seed, count, w, h) {
  const rnd = mulberry32(seed);
  const out = [];
  for (let i = 0; i < count; i++) {
    out.push({
      x: rnd() * w,
      y: rnd() * h,
      len: 14 + rnd() * 22,
      speed: 260 + rnd() * 220,
      alpha: 0.25 + rnd() * 0.4,
    });
  }
  return out;
}
