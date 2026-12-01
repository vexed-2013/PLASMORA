# Plasmid Analysis Redesign — Design Log & Visual Exploration
**Date:** 2026-11-24  
**Project:** Plasmid Analysis & Restriction Engine (`plasmid-tool`)  
**Methodology:** Following `.agents/skills/charles-unreasonable-craft/SKILL.md` (Awwwards Site of the Day / Apple Design Award craft standards; `interface-craft` unavailable).  
**Harness Prototype:** [`docs/design/redesign-exploration-2026-11-24/prototype.html`](./prototype.html)

---

## 1. Project Inspection & Technical Baseline

### 1.1 Existing Engine & Architecture
- **Frozen Modules (`src/lib/`):**
  - `enzymes.ts`: 35 endonucleases with cleavage offsets (`topCut`, `bottomCut`) and IUPAC degenerate recognition motifs.
  - `restriction.ts`: Pure TypeScript restriction engine implementing 0-based coordinate indexing ($p$ cuts between $p-1$ and $p$), circular origin-wrapping cleavage matching, fragment length generation, and single/non-cutter sorting.
  - `genbank.ts`: Parser for LOCUS, ORIGIN, and FEATURES tables (CDS, rep_origin, promoter, strand, coordinates).
  - `gel.ts`: Agarose gel electrophoresis migration physics ($t = \frac{\log_{10}(\text{maxBp}) - \log_{10}(\text{sizeBp})}{\log_{10}(\text{maxBp}) - \log_{10}(\text{minBp})}$) and 1kb ladder reference.
- **Verification Status:** 141 tests in `src/lib/__tests__/engine.test.ts` pass cleanly (100% Biopython 1.88 ground truth).
- **Application Build:** TypeScript 6.0 + Vite 8.3 + React 19 builds with zero errors.

### 1.2 The Problem with Generic AI & SaaS Dashboard Slop
Conventional AI outputs gravitate toward a predictable set of clichés:
1. *The Dark Glassmorphism Cliché:* A deep blue/purple radial gradient background, generic cards with `backdrop-blur-md bg-white/5` and 1px white border lines, and neon pill badges.
2. *The Generic SaaS Dashboard Cliché:* A copy-pasted shadcn-ui sidebar layout with Inter font, gray-900 background, generic gray table cells, and no domain-specific scientific identity.
3. *The Enterprise Form Cliché:* Cluttered unstyled grey rectangular boxes, wall-of-text tables, and zero visual hierarchy.

Scientific software demands **authoritative, domain-calibrated precision**:
- Zero-based coordinate clarity.
- Legible tabular numerals where numbers don't jump on recalculation.
- Purposeful differentiation between circular and linear topologies.
- Natural physical representation of molecular biology tools (fluorescent UV gel transillumination, circular plasmid vector maps, and dual-strand sequence inspection).

---

## 2. Breadth-First Exploration Across Design Axes

| Axis | Conventional Choice (AI Slop Red Flag) | Creative Risk Option A | Creative Risk Option B | Creative Risk Option C |
|---|---|---|---|---|
| **Concept & Metaphor** | Generic SaaS dashboard with icons | Swiss Architectural Monograph & Peer-Reviewed Lab Paper | Darkroom Fluorescent Spectrometer & Cryo-EM Console | Nordic Synchrotron & Architectural Clinical Quartz |
| **Color Matrix** | Tailwind Gray-900 + Purple/Cyan Gradients | Archival Vellum (`#FAF9F5`), Deep Carbon (`#1A1A18`), Vermilion Cut Accents (`#D83018`) | Obsidian Void (`#090B0F`), Fluorophore Emerald (`#10B981`), UV Cyan (`#22D3EE`) | Porcelain Quartz (`#F8FAF9`), Surgical Steel (`#E2E8E4`), Alpine Deep Cobalt (`#1D4ED8`) |
| **Typography** | Inter 400/500/600 default tracking | IBM Plex Sans (Headings) + IBM Plex Mono (Tabular coordinates & enzymes) | JetBrains Mono (Complete monospace data density across all labels and metrics) | Plus Jakarta Sans (Headings/prose) + Fira Code (Coordinate indices & numbers) |
| **Layout & Grid** | Responsive card grid with 16px padding | Rigid 8pt modular column grid with physical engraved hairline borders | Modular rack-mount analytical panels with dark status bars | Airy asymmetric split view with floating docked inspector panes |
| **Data Graphics** | Generic HTML table with alternating rows | Engraved line-drawn vector plasmid circle with radial coordinate callouts | Bioluminescent UV agarose gel with realistic optical band dispersion | Clean technical blueprint dual-concentric plasmid rings with feature ribbons |
| **Signature Motion** | Fade-up on scroll for everything | Staggered mechanical slide-in with crisp ease-out (Disney principle: Staging) | Laser line sweep across sequence on digest calculation (Secondary Action) | Smooth radial expansion of plasmid cuts from 0-degree origin (Follow-through) |

---

## 3. The Three Genuinely Distinct Visual Directions

### Direction 1: "Atelier Bio-Typographique"
**Metaphor:** The authority and timeless discipline of a Swiss scientific monograph (Birkhäuser, Hoffmann-La Roche Basel monographs, Josef Müller-Brockmann).
- **Visual System:**
  - Ground: `#FAF9F5` (Archival unbleached vellum)
  - Ink: `#1A1A18` (Dense carbon black)
  - Primary Accent: `#D83018` (International Vermilion / Cleavage Red)
  - Secondary: `#4D4B46` (Neutral olive-charcoal for annotations)
  - Borders: Rigid 1px hairline rules `#E2DFD2` with zero blur or drop shadow.
- **Typography:**
  - Display: IBM Plex Sans (SemiBold 600 / Bold 700) with tightened tracking (-0.03em).
  - Data & Numbers: IBM Plex Mono with tabular lining figures.
- **Strengths:**
  - Exceptional academic credibility and authority.
  - Zero eye strain under high-ambient lab lighting.
  - High information density without visual noise.
- **Weaknesses:**
  - Exclusively a light-mode editorial experience.
  - Agarose gel fluorescence looks somewhat inverted on a warm vellum background.

---

### Direction 2: "Deep Spectrometry"
**Metaphor:** The darkroom analytical console of an Illumina sequencer, Thermo Fisher Titan Krios cryo-electron microscope, or laser fluorescence detector.
- **Visual System:**
  - Void Matrix: `#090B0F` (Deep obsidian black)
  - Console Tiles: `#11141E` / `#151924` (Elevated dark slate tiles)
  - Fluorophore Accents: `#10B981` (Phosphor Emerald for single-cutters), `#22D3EE` (UV Cyto-Cyan for DNA backbone), `#FBBF24` (Amber for origin-crossing fragments)
  - Borders: `rgba(255, 255, 255, 0.08)` hairline dividers.
- **Typography:**
  - Pure Technical Monospace: JetBrains Mono throughout, creating an authentic terminal/instrumentation experience.
- **Strengths:**
  - Stunning, lifelike agarose gel electrophoresis simulation with realistic UV transilluminator glow.
  - Zero screen glare during long sequence inspection sessions.
  - Visually arresting, high-contrast signature look.
- **Weaknesses:**
  - High dark-mode contrast can feel intense for extended prose reading.
  - Requires strict discipline to prevent neon over-saturation.

---

### Direction 3: "Nordic Synchrotron" (Recommended)
**Metaphor:** Contemporary Scandinavian research architecture (MAX IV Laboratory in Lund, Karolinska Institutet Biomedicum)—airy negative space, porcelain surfaces, and alpine cobalt precision.
- **Visual System:**
  - Foundation: `#F8FAF9` (Porcelain / clinical quartz)
  - Elevated Cards: `#FFFFFF` with `#E2E8E4` surgical-steel borders and micro-shadows (`0 1px 3px rgba(0,0,0,0.02)`).
  - Sub-surfaces: `#EDF3EF` (Pale lichen/sage tint for chips and tables).
  - Primary Brand Accent: `#1D4ED8` (Alpine Deep Cobalt).
  - Secondary Accents: `#059669` (Emerald for verified single cutters), `#E11D48` (Rose for overhang indicators).
- **Typography:**
  - Primary UI & Prose: Plus Jakarta Sans (Clean geometric humanist grotesque).
  - Numeric & Scientific Data: Fira Code with tabular figures and clear distinction between $0$, $O$, $1$, and $l$.
- **Strengths:**
  - Supreme daily ergonomics and cognitive balance—reduces fatigue over hours of cloning design.
  - Renders both circular plasmid maps and tabular fragment digests with pristine crispness.
  - Effortlessly scales from dense desktop workspace to touch-friendly mobile layouts.
  - Beautifully supports both a light clinical theme and an optional dark analytical mode.
- **Weaknesses:**
  - Needs careful typographic personality to avoid drifting into generic enterprise healthcare software.

---

## 4. Side-by-Side Comparison Matrix

| Evaluation Criteria | Direction 1: Atelier Bio-Typographique | Direction 2: Deep Spectrometry | Direction 3: Nordic Synchrotron (Recommended) |
|---|---|---|---|
| **Awwwards Design Score Potential** | 8.8 / 10 (Stunning editorial craft) | 8.9 / 10 (High visual drama) | **9.2 / 10** (Effortless modern masterclass) |
| **Apple Design Award Usability** | 8.2 / 10 (Strong, but strict) | 8.5 / 10 (Great console feel) | **9.5 / 10** (Unmatched ergonomic balance) |
| **Domain Specificity** | Archival, peer-reviewed monograph | Physical lab instrumentation | Modern biotech research suite |
| **Gel Electrophoresis Realism** | Diagrammatic | Photorealistic UV fluorophore | Clean technical vector |
| **Plasmid Map Legibility** | High-contrast engraved | Luminescent dark-field | Multi-track concentric blueprint |
| **Mobile & Responsive Adaptation** | Good | Moderate (dense monospace) | **Exceptional** |
| **Reduced-Motion Alignment** | 100% natural static fallback | 100% natural static fallback | 100% natural static fallback |

---

## 5. Recommendation & Next Steps

**Recommendation:** **Direction 3 ("Nordic Synchrotron")**, augmented with the **UV Darkroom Gel Viewer** from Direction 2 as a specialized modal/toggle for the Gel Simulator.

This hybrid approach gives us:
1. The serene, fatigue-free clinical quartz workspace of Nordic Synchrotron for daily cloning design, sequence analysis, and plasmid navigation.
2. The photorealistic fluorescent UV transilluminator view for the Gel Simulator where darkfield visualization is scientifically accurate.
3. Strict 0-based coordinate guarantees and 100% preservation of all existing `src/lib/` restriction engine capabilities.

**Next Action:** Awaiting user selection of their preferred visual direction before proceeding to Stage 2 implementation.
