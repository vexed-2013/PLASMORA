import { describe, it, expect } from "vitest"
import { readFileSync } from "node:fs"
import { ENZYMES } from "../enzymes"
import { findCuts, digest, fragmentsFromCuts, scanAllEnzymes, singleCutters } from "../restriction"
import { parsePlasmid } from "../genbank"
import { gelPosition, LADDER_1KB } from "../gel"

// Expected answers come from Biopython (see scripts/make_expected.py), not from this code.
const expected = JSON.parse(readFileSync("fixtures/expected.json", "utf8"))
const gb = parsePlasmid(readFileSync("fixtures/NC_005816.gb", "utf8"))
// Biopython counts cut positions from 1; the engine counts from 0.
const toBiopython = (cuts: number[]) => cuts.map((c) => c + 1)
// Biopython lists a cut that wraps past the origin last; the set of cuts is what matters, so sort both.
const sorted = (a: number[]) => [...a].sort((x, y) => x - y)

describe("real plasmid NC_005816 (pPCP1, 9609 bp, circular)", () => {
  it("is read correctly", () => {
    expect(gb.sequence.length).toBe(expected.real.length)
    expect(gb.circular).toBe(true)
  })
  for (const mode of ["circular", "linear"] as const) {
    for (const enzyme of ENZYMES) {
      it(`${enzyme.name} cut positions match Biopython (${mode})`, () => {
        const mine = toBiopython(findCuts(gb.sequence, enzyme, mode === "circular"))
        expect(sorted(mine)).toEqual(sorted(expected.real[mode][enzyme.name]))
      })
    }
  }
  it("fragments always add up to the plasmid length", () => {
    const r = digest(gb.sequence, ["EcoRI", "HindIII", "PstI"], true)
    expect(r.fragments.reduce((s, f) => s + f.length, 0)).toBe(gb.sequence.length)
  })
})

describe("random sequences, including sites that straddle the origin", () => {
  expected.random.forEach((c: any, idx: number) => {
    it(`case ${idx}: every enzyme matches Biopython, circular and linear`, () => {
      for (const mode of ["circular", "linear"] as const) {
        for (const enzyme of ENZYMES) {
          const mine = toBiopython(findCuts(c.seq, enzyme, mode === "circular"))
          expect(sorted(mine), `${enzyme.name} ${mode}`).toEqual(sorted(c[mode][enzyme.name]))
        }
      }
    })
  })
})

describe("fragments", () => {
  it("uncut circle is one piece", () => expect(fragmentsFromCuts(1000, [], true)).toEqual([{ start: 0, end: 1000, length: 1000 }]))
  it("one cut in a circle gives one full-length piece", () => expect(fragmentsFromCuts(1000, [300], true)[0].length).toBe(1000))
  it("two cuts in a circle give two pieces", () =>
    expect(fragmentsFromCuts(1000, [200, 700], true).map((f) => f.length).sort()).toEqual([500, 500]))
  it("a piece that crosses the origin is sized correctly", () =>
    expect(fragmentsFromCuts(1000, [900, 100], true).map((f) => f.length).sort((a, b) => a - b)).toEqual([200, 800]))
  it("linear DNA gives cuts+1 pieces", () => expect(fragmentsFromCuts(1000, [250, 500], false).length).toBe(3))
})

describe("enzyme scan", () => {
  it("finds single cutters of the real plasmid", () => {
    const names = singleCutters(scanAllEnzymes(gb.sequence, true)).map((r) => r.enzyme.name)
    expect(names).toEqual(expect.arrayContaining(["BamHI", "HindIII", "KpnI", "PstI", "SphI", "NcoI", "NruI", "AatII"]))
    expect(names).not.toContain("EcoRI") // cuts 3 times
  })
})

describe("GenBank features", () => {
  it("match Biopython: same count and same start/end/strand", () => {
    const want = expected.real.features
    expect(gb.features.length).toBe(want.length)
    gb.features.forEach((f, i) => {
      // Biopython stores an insertion point like 5933^5934 with start and end swapped; compare them in order.
      const w = [want[i].start, want[i].end].sort((a: number, b: number) => a - b)
      expect([f.type, f.start, f.end, f.strand]).toEqual([want[i].type, w[0], w[1], want[i].strand])
    })
  })
})

describe("gel", () => {
  it("bigger fragments travel less far", () => {
    const pos = LADDER_1KB.map((bp) => gelPosition(bp))
    for (let i = 1; i < pos.length; i++) expect(pos[i]).toBeGreaterThan(pos[i - 1])
  })
  it("stays inside the gel", () => {
    expect(gelPosition(10)).toBe(1)
    expect(gelPosition(1e6)).toBe(0)
  })
})
