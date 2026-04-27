export function createRunId(seed) {
  const hashed = hashSeed(seed).toString(16).padStart(8, "0");
  return `RUN-SEED-${hashed}`;
}

export function isoNow() {
  return new Date().toISOString();
}

export function createDeterministicClock(seed) {
  const baseYear = 2026;
  const seedHash = hashSeed(seed);
  const dayOffset = seedHash % 365;
  const baseTime = Date.UTC(baseYear, 0, 1 + dayOffset, 0, 0, 0, 0);
  let tick = 0;

  return {
    now() {
      const timestamp = new Date(baseTime + (tick * 137));
      tick += 1;
      return timestamp.toISOString();
    }
  };
}

export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export function toPct(value) {
  return `${Math.round(value * 100)}%`;
}

function hashSeed(input) {
  const text = String(input);
  let h = 1779033703 ^ text.length;
  for (let i = 0; i < text.length; i += 1) {
    h = Math.imul(h ^ text.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return (h >>> 0) + 1;
}

export function createSeededRandom(seed) {
  let t = hashSeed(seed);
  return function rng() {
    t += 0x6d2b79f5;
    let r = t;
    r = Math.imul(r ^ (r >>> 15), r | 1);
    r ^= r + Math.imul(r ^ (r >>> 7), r | 61);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}
