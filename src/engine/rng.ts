export interface RandomResult {
  readonly value: number;
  readonly nextSeed: number;
}

export interface RandomIndexResult {
  readonly index: number;
  readonly nextSeed: number;
}

export function nextRandom(seed: number): RandomResult {
  if (!Number.isSafeInteger(seed)) {
    throw new RangeError("The random seed must be a safe integer.");
  }

  const nextSeed = ((seed >>> 0) + 0x6d2b79f5) >>> 0;
  let mixed = nextSeed;
  mixed = Math.imul(mixed ^ (mixed >>> 15), mixed | 1);
  mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
  const value = ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;

  return { value, nextSeed };
}

export function randomIndex(seed: number, length: number): RandomIndexResult {
  if (!Number.isSafeInteger(length) || length < 1) {
    throw new RangeError("A random index requires a positive integer length.");
  }

  const random = nextRandom(seed);
  return {
    index: Math.floor(random.value * length),
    nextSeed: random.nextSeed,
  };
}