export const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
export const smooth = (v: number) => v * v * (3 - 2 * v)
export const mix = (a: number, b: number, t: number) => a + (b - a) * t
export const span = (v: number, from: number, to: number) => clamp01((v - from) / (to - from))

/** Sorteio fixo: a cena nasce sempre igual. */
export const seeded = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647
  return seed / 2147483647
}
