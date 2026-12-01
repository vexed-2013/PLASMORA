// Reads a plasmid from GenBank text, FASTA text, or a plain pasted sequence.
import { cleanSequence } from "./restriction"

export interface Feature {
  type: string          // CDS, rep_origin, promoter ...
  label: string
  start: number         // 1-based, inclusive (same numbering GenBank uses)
  end: number
  strand: 1 | -1
}

export interface PlasmidData {
  name: string
  sequence: string
  circular: boolean
  features: Feature[]
}

export function parsePlasmid(text: string): PlasmidData {
  const t = text.replace(/\r/g, "")
  if (/^LOCUS/m.test(t)) return parseGenBank(t)
  if (t.trimStart().startsWith(">")) {
    const lines = t.trim().split("\n")
    return { name: lines[0].slice(1).trim() || "FASTA sequence", sequence: cleanSequence(lines.slice(1).join("")), circular: true, features: [] }
  }
  return { name: "Pasted sequence", sequence: cleanSequence(t), circular: true, features: [] }
}

function parseGenBank(t: string): PlasmidData {
  const locus = t.match(/^LOCUS\s+(\S+).*$/m)
  const circular = /\bcircular\b/i.test(locus?.[0] ?? "")
  const originAt = t.search(/^ORIGIN/m)
  const sequence = originAt >= 0 ? cleanSequence(t.slice(originAt + 6).split("//")[0]) : ""

  const features: Feature[] = []
  const featStart = t.search(/^FEATURES/m)
  if (featStart >= 0) {
    const block = t.slice(featStart, originAt >= 0 ? originAt : undefined).split("\n").slice(1)
    let current: { type: string; loc: string; quals: string } | null = null
    const flush = () => {
      if (!current || current.type === "source") return
      const nums = (current.loc.match(/\d+/g) ?? []).map(Number)
      if (nums.length < 1) return // a single-base feature (e.g. a variation) has just one number
      const label = current.quals.match(/\/(?:label|gene|product|note)="([^"]*)"/)?.[1]?.replace(/\s+/g, " ") ?? current.type
      features.push({
        type: current.type,
        label,
        start: Math.min(...nums),
        end: Math.max(...nums),
        strand: current.loc.startsWith("complement") ? -1 : 1,
      })
    }
    for (const line of block) {
      const head = line.match(/^ {5}(\S+)\s+(\S.*)$/)
      if (head) { flush(); current = { type: head[1], loc: head[2], quals: "" } }
      else if (current) {
        if (/^ {21}\//.test(line) || /^ {21}[^/]/.test(line) && current.quals) current.quals += " " + line.trim()
        else if (/^ {21}/.test(line)) current.loc += line.trim() // location continued on next line
      }
    }
    flush()
  }
  return { name: locus?.[1] ?? "GenBank sequence", sequence, circular, features }
}
