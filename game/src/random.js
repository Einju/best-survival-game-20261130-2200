// Seeded pseudo-random number generator and helpers

export function createRNG(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483647;
  return function () {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function randomInt(rng, min, max) {
  return Math.floor(rng() * (max - min + 1)) + min;
}

export function randomFloat(rng, min, max) {
  return rng() * (max - min) + min;
}

export function pickArray(rng, array) {
  if (!array || array.length === 0) return null;
  return array[Math.floor(rng() * array.length)];
}
