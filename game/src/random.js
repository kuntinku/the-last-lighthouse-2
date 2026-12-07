// A tiny seeded random generator, so the screenshots are the same every run.
// One job: deterministic randomness for waves, gulls, sparks and thunder.
export function mulberry32(seed) {
  let state = seed >>> 0;
  return function nextRandom() {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Pick one element of an array with a seeded random function.
export function pickRandom(random, list) {
  return list[Math.floor(random() * list.length)];
}

// A seeded shuffle, for anything that should vary per run but stay stable
// inside one: gull perches, wave phases, the order of the hints' small print.
export function shuffleSeeded(random, list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// A number in [min, max) from a seeded random function: thunder gaps, gull cries.
export function rangeRandom(random, min, max) {
  return min + random() * (max - min);
}
