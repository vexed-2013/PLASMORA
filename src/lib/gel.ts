// Simple agarose gel model: how far a DNA band travels depends on log10 of its size.
// This is an approximation (real gels also depend on % agarose, voltage and time),
// good enough for a teaching picture. Undigested supercoiled plasmid is NOT modelled.

/** A typical 1 kb DNA ladder (sizes in bp). */
export const LADDER_1KB = [10000, 8000, 6000, 5000, 4000, 3000, 2000, 1500, 1000, 500]

export interface GelRange { minBp: number; maxBp: number }
export const DEFAULT_RANGE: GelRange = { minBp: 100, maxBp: 12000 }

/**
 * Where a band sits in the lane: 0 = wells (top), 1 = bottom of the gel.
 * Bigger fragments stay nearer the top.
 */
export function gelPosition(sizeBp: number, range: GelRange = DEFAULT_RANGE): number {
  const { minBp, maxBp } = range
  const t = (Math.log10(maxBp) - Math.log10(Math.max(sizeBp, 1))) / (Math.log10(maxBp) - Math.log10(minBp))
  return Math.min(1, Math.max(0, t))
}
