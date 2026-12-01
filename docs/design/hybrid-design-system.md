# Plasmid Analysis Redesign — Hybrid Design System & Implementation Plan
**Date:** 2026-11-25  
**Design Direction:** HYBRID (Nordic Synchrotron Primary + Atelier Bio-Typographique Secondary)  
**Signature Element:** Interactive Vector Plasmid Map  

---

## 1. Visual Identity & Foundations

### 1.1 Color Tokens
The color matrix unifies Scandinavian porcelain clarity with Swiss editorial technical cues:

```css
:root {
  /* Surfaces & Canvas (Nordic Quartz) */
  --surface-canvas: #F8FAF9;       /* Clinical porcelain workspace background */
  --surface-card: #FFFFFF;         /* Elevated card base */
  --surface-subtle: #F1F5F3;       /* Tinted secondary panels & table headers */
  --surface-inset: #ECF2EE;        /* Code blocks, textareas, terminal insets */
  --surface-hover: #E8EFEA;        /* Interactive hover states */

  /* Hairlines & Borders (Surgical Steel) */
  --border-subtle: #E2E8E4;        /* Primary panel boundaries (1px) */
  --border-strong: #CBD5D0;        /* Active / focused borders */
  --border-dark: #1E2925;          /* Atelier high-contrast structural rules */

  /* Typography & Ink (Carbon & Slate) */
  --text-primary: #0F172A;         /* High-contrast ink */
  --text-secondary: #334155;       /* Body labels & descriptions */
  --text-muted: #64748B;           /* Coordinate notes, dimensions */
  --text-dim: #94A3B8;             /* Placeholder & inactive indicators */

  /* Primary Accent (Alpine Deep Cobalt) */
  --cobalt-600: #1D4ED8;
  --cobalt-700: #1E40AF;
  --cobalt-50: #EFF6FF;
  --cobalt-border: #BFDBFE;

  /* Scientific Accents (Atelier Vermilion & Nordic Lichen) */
  --cleavage-vermilion: #D83018;   /* 0-based cut needles & cleavage indicators */
  --cleavage-vermilion-bg: #FEF2F2;
  --lichen-emerald: #059669;       /* Single cutters (unique cloning sites) */
  --lichen-emerald-bg: #ECFDF5;
  --lichen-emerald-border: #A7F3D0;
  --amber-origin: #D97706;         /* Origin-crossing fragments */
  --amber-origin-bg: #FFFBEB;
}
```

### 1.2 Typography
- **Primary UI & Headings:** `Plus Jakarta Sans`, `-apple-system`, `BlinkMacSystemFont`, `sans-serif`.
  - Tightened tracking on display titles (`-0.025em`).
  - Strict optical alignment with tabular data columns.
- **Scientific, Sequence & Numeric Data:** `Fira Code`, `IBM Plex Mono`, `ui-monospace`, `monospace`.
  - Tabular numerals (`font-variant-numeric: tabular-nums`).
  - Clear distinction between `0`, `O`, `1`, `l`, and IUPAC degenerate characters.

### 1.3 Signature Visual Element: The Interactive Plasmid Map
The plasmid map is the application's hero data graphic:
- **Vector Circular Map (SVG):**
  - Origin tick (0 bp / sequence length) at 12 o'clock ($-\frac{\pi}{2}$).
  - Double concentric backbone track with directional circulation indicator.
  - Linear vs. Circular mode: If linear, unwinds into a calibrated horizontal track with telomeric blunt/sticky ends.
  - Active cleavage needles: Cut sites from selected enzymes project radially outward with high-contrast vermilion pins and enzyme name tags.
  - Feature arcs: CDS, rep_origin, promoter, and other GenBank annotations rendered as curved ribbons with distinct scientific colors.
  - Center hub: Sequence name, size in bp, topology, GC%, and active cuts count.
  - Interactive cross-linking: Hovering a cut pin highlights the corresponding cut in the digest table and fragment list.

---

## 2. Staged Implementation Plan

### Stage 1: Design Tokens, Typography & Base Styles
- Update `src/index.css` with CSS variables for Nordic Synchrotron surfaces, surgical-steel hairlines, cobalt accents, and typography.
- Refactor `src/App.css` to align all existing buttons, badges, tables, panels, and forms to the new design system tokens.
- Add `prefers-reduced-motion` overrides for all animated elements.

### Stage 2: Signature Plasmid Map Component
- Create `src/components/PlasmidMap.tsx` as an interactive SVG component.
- Computes radial angles from 0-based sequence positions ($\theta = \frac{p}{\text{length}} \times 2\pi - \frac{\pi}{2}$).
- Renders origin marker, backbone, feature ribbons, cut site needles with enzyme labels, and hover tooltips.
- Supports both a compact embedded mode (for the Restriction Analysis workspace) and a full-featured inspection mode (for the Plasmid Map page).

### Stage 3: Landing Page Redesign
- Redesign `src/pages/LandingPage.tsx`:
  - Hero with typographic clarity, subtle technical grid underlay, and live interactive plasmid map demonstration.
  - Value propositions: Biopython 1.88-verified 0-based digest engine, origin-wrapping cleavage, virtual agarose gel simulation.
  - Direct "Launch Scientific Workspace" CTA and "Load Sample pPCP1 (9,609 bp)" shortcut.

### Stage 4: Workspace Shell & Collapsible Sidebar
- Refine `src/components/Sidebar.tsx`:
  - Nordic porcelain panel with collapsed/expanded states, active cobalt indicator bar, tooltips, and keyboard shortcuts.
- Refine `src/components/AppHeader.tsx`:
  - Sequence identity pill with live length, topology badge, and GC content.
  - Quick actions (Load Sample, Clear) with crisp icon buttons.
- Update `src/layouts/WorkspaceLayout.tsx` for seamless content routing and alert notifications.

### Stage 5: Restriction Analysis Workspace Polish
- Overhaul `src/pages/RestrictionPage.tsx`:
  - Clean two-column layout (Config panel 440px / Results area flex).
  - Embed the interactive Plasmid Map directly into the results dashboard alongside the KPI cards and digest tables.
  - Polish the 35-enzyme selection matrix with quick filters (All, Singles, Clear) and search.
  - Refine Fragment Table and Library Scan Table with clean tabular figures, origin badges, and cut offsets.

### Stage 6: Intentional Workspace Pages
- Polish `src/pages/OverviewPage.tsx`: Executive dashboard showing loaded plasmid metrics, GenBank features, and quick jump cards.
- Polish `src/pages/PlasmidMapPage.tsx`: Full-screen deep plasmid viewer with interactive layer toggles (Features, Cuts, Ruler).
- Polish `src/pages/GelSimulatorPage.tsx`: Intentional virtual agarose gel simulator with 1kb ladder and simulated digest lanes based on `gel.ts` mathematics.
- Polish `src/pages/SequenceViewerPage.tsx`: 0-based sequence inspector with 10-base blocks and recognition site highlights.

### Stage 7: Build Verification & Engine Integrity Check
- Run `npm test` (`vitest run`): Verify all 141 engine tests pass with 0 regressions.
- Run `npm run build` (`tsc -b && vite build`): Ensure 0 TypeScript or build errors.
- Confirm full desktop and mobile responsiveness and accessibility.
