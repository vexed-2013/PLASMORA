// Restriction digest engine. Pure TypeScript, no UI, so it can be tested on its own.
//
// Position convention used everywhere in this file:
//   positions are 0-based and a "cut position" p means the top strand is cut
//   between base p-1 and base p. (Biopython reports the same cut as p+1.)
import { ENZYMES, type Enzyme } from "./enzymes"

const IUPAC: Record<string, string> = {
  A: "A", C: "C", G: "G", T: "T", R: "AG", Y: "CT", S: "CG", W: "AT",
  K: "GT", M: "AC", B: "CGT", D: "AGT", H: "ACT", V: "ACG", N: "ACGT",
}
const COMP: Record<string, string> = {
  A: "T", T: "A", C: "G", G: "C", R: "Y", Y: "R", S: "S", W: "W",
  K: "M", M: "K", B: "V", V: "B", D: "H", H: "D", N: "N",
}

/** Uppercase, keep letters only (removes spaces, numbers and line breaks). */
export function cleanSequence(raw: string): string {
  return raw.toUpperCase().replace(/[^A-Z]/g, "")
}

export function reverseComplement(seq: string): string {
  let out = ""
  for (let i = seq.length - 1; i >= 0; i--) out += COMP[seq[i]] ?? "N"
  return out
}

function matchesAt(seq: string, start: number, site: string, circular: boolean): boolean {
  const n = seq.length
  for (let k = 0; k < site.length; k++) {
    let idx = start + k
    if (idx >= n) {
      if (!circular) return false
      idx -= n // wrap around the origin of a circular plasmid
    }
    if (!IUPAC[site[k]].includes(seq[idx])) return false
  }
  return true
}

const mod = (a: number, n: number) => ((a % n) + n) % n

/** Every position where `enzyme` cuts the top strand. Sorted, no duplicates. */
export function findCuts(rawSeq: string, enzyme: Enzyme, circular: boolean): number[] {
  const seq = cleanSequence(rawSeq)
  const n = seq.length
  const L = enzyme.site.length
  if (n === 0 || (!circular && n < L)) return []

  const rcSite = reverseComplement(enzyme.site)
  const isPalindrome = rcSite === enzyme.site
  const lastStart = circular ? n - 1 : n - L
  const cuts = new Set<number>()

  for (let i = 0; i <= lastStart; i++) {
    // Site reads normally along the top strand
    if (matchesAt(seq, i, enzyme.site, circular)) {
      cuts.add(circular ? mod(i + enzyme.topCut, n) : i + enzyme.topCut)
    }
    // Site sits on the bottom strand (skip palindromes: they were already counted above)
    if (!isPalindrome && matchesAt(seq, i, rcSite, circular)) {
      const p = i + L - enzyme.bottomCut
      cuts.add(circular ? mod(p, n) : p)
    }
  }

  let result = [...cuts].sort((a, b) => a - b)
  if (!circular) result = result.filter((p) => p > 0 && p < n) // a cut outside the DNA is not a cut
  return result
}

export interface Fragment {
  start: number   // first base (0-based)
  end: number     // one past the last base; can be smaller than start when the piece wraps the origin
  length: number  // size in bp
}

/** Turn cut positions into fragments. */
export function fragmentsFromCuts(seqLength: number, cuts: number[], circular: boolean): Fragment[] {
  const c = [...new Set(cuts)].sort((a, b) => a - b)
  if (circular) {
    if (c.length === 0) return [{ start: 0, end: seqLength, length: seqLength }] // uncut circle
    return c.map((start, j) => {
      const next = c[(j + 1) % c.length]
      const length = j === c.length - 1 ? seqLength - start + c[0] : next - start
      return { start, end: next, length }
    })
  }
  const bounds = [0, ...c, seqLength]
  const out: Fragment[] = []
  for (let j = 0; j < bounds.length - 1; j++) {
    out.push({ start: bounds[j], end: bounds[j + 1], length: bounds[j + 1] - bounds[j] })
  }
  return out
}

export function getEnzyme(name: string): Enzyme {
  const e = ENZYMES.find((x) => x.name.toLowerCase() === name.toLowerCase())
  if (!e) throw new Error(`Unknown enzyme: ${name}`)
  return e
}

export interface DigestResult {
  cutsByEnzyme: Record<string, number[]>
  cuts: number[]
  fragments: Fragment[] // sorted largest first, like reading a gel from the top
}

/** Cut with one or more enzymes at the same time. */
export function digest(rawSeq: string, enzymeNames: string[], circular: boolean): DigestResult {
  const seq = cleanSequence(rawSeq)
  const cutsByEnzyme: Record<string, number[]> = {}
  const all: number[] = []
  for (const name of enzymeNames) {
    const cuts = findCuts(seq, getEnzyme(name), circular)
    cutsByEnzyme[name] = cuts
    all.push(...cuts)
  }
  const cuts = [...new Set(all)].sort((a, b) => a - b)
  const fragments = fragmentsFromCuts(seq.length, cuts, circular).sort((a, b) => b.length - a.length)
  return { cutsByEnzyme, cuts, fragments }
}

export interface EnzymeReport { enzyme: Enzyme; cuts: number[] }

/** How many times does every enzyme in the library cut this sequence? */
export function scanAllEnzymes(rawSeq: string, circular: boolean): EnzymeReport[] {
  return ENZYMES.map((enzyme) => ({ enzyme, cuts: findCuts(rawSeq, enzyme, circular) }))
}

/** Enzymes that cut exactly once: the usual choice for opening a vector. */
export const singleCutters = (reports: EnzymeReport[]) => reports.filter((r) => r.cuts.length === 1)
/** Enzymes that do not cut at all. */
export const nonCutters = (reports: EnzymeReport[]) => reports.filter((r) => r.cuts.length === 0)
