import { hash32 } from './hash';

/* Bloom filter de 32 bits com 3 hashes e HyperLogLog de 64 registradores. */
export const BITS = 32;
export const HASHES = 3;

export const bloomIndexes = (word: string) =>
  Array.from({ length: HASHES }, (_, i) => hash32(`${word}#${i}`) % BITS);

export const addVisitors = (registers: number[], from: number) => {
  const next = [...registers];
  for (let i = from; i < from + 1000; i += 1) {
    const h = hash32(`visitor-${i}`);
    const register = h >>> 26;
    const rest = h & 0x3ffffff;
    const rank = rest ? Math.clz32(rest) - 5 : 27;
    next[register] = Math.max(next[register], rank);
  }
  return next;
};

export const estimate = (registers: number[]) => {
  const harmonic = registers.reduce((sum, r) => sum + 2 ** -r, 0);
  const empty = registers.filter((r) => !r).length;
  const raw = (0.709 * 64 * 64) / harmonic;
  return Math.round(raw <= 160 && empty ? 64 * Math.log(64 / empty) : raw);
};
