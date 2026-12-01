import { useState, useMemo } from 'react';
import {
  Upload,
  Search,
  Scissors,
  Circle,
  Minus,
  Check,
  CheckSquare,
  Square,
  Info,
  Filter,
  Dna,
  Trash2,
  FileText,
} from 'lucide-react';

import { ENZYMES, type Enzyme } from '@/lib/enzymes';
import { useAnalysis } from '@/context/AnalysisContext';
import PlasmidMap, { type PlasmidCut } from '@/components/PlasmidMap';

export default function RestrictionPage() {
  const {
    rawSequence,
    setRawSequence,
    sequenceName,
    setSequenceName,
    isCircular,
    setIsCircular,
    selectedEnzymes,
    enzymeSearch,
    setEnzymeSearch,
    scanFilter,
    setScanFilter,
    scanSearch,
    setScanSearch,
    analysis,
    fileInputRef,
    liveSequenceInfo,
    filteredEnzymes,
    filteredScanReports,
    handleFileUpload,
    handleLoadSample,
    handleClear,
    toggleEnzyme,
    handleSelectAllEnzymes,
    handleClearEnzymes,
    handleSelectSingleCutters,
    handleAnalyse,
  } = useAnalysis();

  const [activeCutPosition, setActiveCutPosition] = useState<number | null>(null);

  // Map analysis cut results to PlasmidCut objects for the signature vector map
  const plasmidCuts = useMemo<PlasmidCut[]>(() => {
    if (!analysis) return [];
    const cuts: PlasmidCut[] = [];

    analysis.selectedEnzymeNames.forEach((name) => {
      const positions = analysis.digestResult.cutsByEnzyme[name] || [];
      const enzyme = ENZYMES.find((e) => e.name === name);
      const isSingle = positions.length === 1;

      positions.forEach((pos) => {
        cuts.push({
          position: pos,
          enzymeName: name,
          isSingleCutter: isSingle,
          recognitionSite: enzyme?.site,
        });
      });
    });

    return cuts.sort((a, b) => a.position - b.position);
  }, [analysis]);

  return (
    <div className="restriction-page animate-enter">
      {/* Top Heading */}
      <div className="page-heading">
        <div>
          <h2 className="overview-heading">Restriction Analysis Workspace</h2>
          <p className="panel-description">
            Dual-strand restriction endonuclease cleavage simulation &bull; 0-based coordinates &bull; Biopython 1.88 ground truth
          </p>
        </div>
        <div className="header-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleLoadSample}
            title="Load sample 9,609 bp pPCP1 plasmid"
          >
            <Dna size={14} />
            <span>Load Sample (pPCP1)</span>
          </button>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={handleClear}
            title="Clear all sequence inputs and analysis"
          >
            <Trash2 size={14} />
            <span>Clear</span>
          </button>
        </div>
      </div>

      <main className="workspace-grid">
        {/* LEFT COLUMN: Input, Configuration & Enzyme Selection */}
        <div className="config-column">
          {/* Panel 1: DNA Sequence Input */}
          <section className="panel">
            <div className="panel-header">
              <div>
                <h3 className="panel-title">1. DNA Sequence Input</h3>
                <p className="panel-description">Paste raw, FASTA, or GenBank sequence, or upload a file</p>
              </div>
              <div>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  accept=".gb,.gbk,.fa,.fasta,.txt"
                  className="hidden-file-input"
                  id="file-upload-input"
                />
                <label htmlFor="file-upload-input" className="btn btn-secondary btn-sm cursor-pointer">
                  <Upload size={13} />
                  <span>Upload File</span>
                </label>
              </div>
            </div>

            <div className="panel-body">
              <div className="form-group">
                <div className="flex-between">
                  <label htmlFor="sequence-name-input" className="form-label">
                    Sequence Identifier / Name
                  </label>
                  <span className="text-muted" style={{ fontSize: '11px', fontFamily: 'var(--font-mono)' }}>
                    {liveSequenceInfo.isStructured ? 'Auto-extracted' : 'Editable'}
                  </span>
                </div>
                <input
                  id="sequence-name-input"
                  type="text"
                  className="text-input"
                  placeholder="e.g. pUC19, pPCP1, pET-28a..."
                  value={sequenceName}
                  onChange={(e) => setSequenceName(e.target.value)}
                />
              </div>

              <div className="form-group">
                <div className="flex-between">
                  <label htmlFor="dna-sequence-textarea" className="form-label">
                    Sequence Data
                  </label>
                  <span className="text-muted" style={{ fontSize: '11px', fontFamily: 'var(--font-mono)' }}>
                    A, C, G, T, N (numbers &amp; spaces stripped)
                  </span>
                </div>
                <textarea
                  id="dna-sequence-textarea"
                  className="sequence-textarea"
                  rows={6}
                  placeholder="Paste DNA sequence here (GAATTC..., >FASTA header, or LOCUS GenBank flat-file)..."
                  value={rawSequence}
                  onChange={(e) => setRawSequence(e.target.value)}
                  spellCheck={false}
                />
              </div>

              {/* Live Sequence Status Bar */}
              <div className="sequence-status-bar">
                <div className="status-item">
                  <span className="status-label">Length:</span>
                  <span className="status-value font-mono">
                    {liveSequenceInfo.length.toLocaleString()} bp
                  </span>
                </div>
                <div className="status-item">
                  <span className="status-label">GC Content:</span>
                  <span className="status-value font-mono">{liveSequenceInfo.gcPercent}%</span>
                </div>
                <div className="status-item">
                  <span className="status-label">Status:</span>
                  {liveSequenceInfo.length === 0 ? (
                    <span className="badge badge-neutral">Awaiting Input</span>
                  ) : liveSequenceInfo.isValid ? (
                    <span className="badge badge-success">Valid DNA</span>
                  ) : (
                    <span className="badge badge-error">
                      Invalid: {liveSequenceInfo.invalidChars.join(', ')}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* Panel 2: Topology */}
          <section className="panel">
            <div className="panel-header">
              <div>
                <h3 className="panel-title">2. DNA Topology</h3>
                <p className="panel-description">Circular plasmids wrap cleavage across the origin (0 bp)</p>
              </div>
            </div>

            <div className="panel-body">
              <div className="topology-selector" role="radiogroup" aria-label="DNA Topology">
                <button
                  type="button"
                  className={`topology-option ${isCircular ? 'active' : ''}`}
                  onClick={() => setIsCircular(true)}
                  role="radio"
                  aria-checked={isCircular}
                >
                  <div className="topology-icon">
                    <Circle size={18} color={isCircular ? 'var(--text)' : 'var(--muted)'} />
                  </div>
                  <div className="topology-details">
                    <div className="topology-name">Circular</div>
                    <div className="topology-desc">Plasmids, episomes (cleavage wraps origin)</div>
                  </div>
                  {isCircular && <Check size={16} className="topology-check" />}
                </button>

                <button
                  type="button"
                  className={`topology-option ${!isCircular ? 'active' : ''}`}
                  onClick={() => setIsCircular(false)}
                  role="radio"
                  aria-checked={!isCircular}
                >
                  <div className="topology-icon">
                    <Minus size={18} color={!isCircular ? 'var(--text)' : 'var(--muted)'} />
                  </div>
                  <div className="topology-details">
                    <div className="topology-name">Linear</div>
                    <div className="topology-desc">PCR amplicons, linearized vectors</div>
                  </div>
                  {!isCircular && <Check size={16} className="topology-check" />}
                </button>
              </div>
            </div>
          </section>

          {/* Panel 3: Restriction Enzyme Library */}
          <section className="panel">
            <div className="panel-header">
              <div>
                <h3 className="panel-title">3. Restriction Enzyme Library</h3>
                <p className="panel-description">
                  {selectedEnzymes.size} of {ENZYMES.length} enzymes selected for digest
                </p>
              </div>
              <div className="enzyme-quick-actions">
                <button
                  type="button"
                  className="btn btn-secondary btn-xs"
                  onClick={handleSelectAllEnzymes}
                >
                  Select All
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-xs"
                  onClick={handleClearEnzymes}
                >
                  Clear
                </button>
                {analysis && analysis.singleCutters.length > 0 && (
                  <button
                    type="button"
                    className="btn btn-teal btn-xs"
                    onClick={handleSelectSingleCutters}
                    title="Select all single cutters identified in library scan"
                  >
                    Select Singles ({analysis.singleCutters.length})
                  </button>
                )}
              </div>
            </div>

            <div className="panel-body">
              <div className="search-box">
                <Search size={14} className="search-icon" />
                <input
                  type="text"
                  className="search-input"
                  placeholder="Filter enzymes by name (e.g. EcoRI) or motif (e.g. GAATTC)..."
                  value={enzymeSearch}
                  onChange={(e) => setEnzymeSearch(e.target.value)}
                />
                {enzymeSearch && (
                  <button
                    type="button"
                    className="search-clear"
                    onClick={() => setEnzymeSearch('')}
                    title="Clear filter"
                  >
                    &times;
                  </button>
                )}
              </div>

              <div className="enzyme-list-container" role="group" aria-label="Restriction enzymes">
                {filteredEnzymes.length === 0 ? (
                  <div className="empty-filter-state">
                    No enzymes matching &quot;{enzymeSearch}&quot;
                  </div>
                ) : (
                  filteredEnzymes.map((enzyme: Enzyme) => {
                    const isSelected = selectedEnzymes.has(enzyme.name);
                    const report = analysis?.scanReports.find((r) => r.enzyme.name === enzyme.name);
                    const cutsCount = report ? report.cuts.length : null;

                    return (
                      <div
                        key={enzyme.name}
                        className={`enzyme-row ${isSelected ? 'selected' : ''}`}
                        onClick={() => toggleEnzyme(enzyme.name)}
                        role="checkbox"
                        aria-checked={isSelected}
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === ' ' || e.key === 'Enter') {
                            e.preventDefault();
                            toggleEnzyme(enzyme.name);
                          }
                        }}
                      >
                        <div className="enzyme-checkbox">
                          {isSelected ? (
                            <CheckSquare size={16} />
                          ) : (
                            <Square size={16} color="var(--muted)" />
                          )}
                        </div>
                        <div className="enzyme-info">
                          <span className="enzyme-name">{enzyme.name}</span>
                          <span className="enzyme-site font-mono">{enzyme.site}</span>
                        </div>
                        <div className="enzyme-cut-spec">
                          <span className="cut-offset font-mono" title="Top / bottom strand cut offset">
                            {enzyme.topCut}/{enzyme.bottomCut}
                          </span>
                          {cutsCount !== null && (
                            <span
                              className={`badge badge-sm ${
                                cutsCount === 0
                                  ? 'badge-neutral'
                                  : cutsCount === 1
                                  ? 'badge-success'
                                  : 'badge-info'
                              }`}
                            >
                              {cutsCount === 1 ? '1 cut' : `${cutsCount} cuts`}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </section>

          {/* Action Button */}
          <div className="action-container">
            <button
              type="button"
              className="btn btn-primary btn-lg w-full"
              onClick={handleAnalyse}
            >
              <Scissors size={18} />
              <span>Analyse DNA &amp; Simulate Cleavage</span>
            </button>
            <p className="action-help-text">
              Dual-strand scan &bull; Single-cutter detection &bull; Multi-enzyme fragment generation
            </p>
          </div>
        </div>

        {/* RIGHT COLUMN: Scientific Analysis Results */}
        <div className="results-column">
          {!analysis ? (
            <div className="panel" style={{ padding: '64px 24px', textAlign: 'center' }}>
              <div style={{ maxWidth: '440px', margin: '0 auto', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div
                  style={{
                    width: '56px',
                    height: '56px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--sunken)',
                    border: '1px solid var(--line)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--text)',
                    marginBottom: '16px',
                  }}
                >
                  <Scissors size={26} />
                </div>
                <h3 style={{ fontSize: '16px', fontWeight: '700', color: 'var(--text)', margin: '0 0 6px 0' }}>
                  Ready for Restriction Analysis
                </h3>
                <p style={{ fontSize: '13px', color: 'var(--muted)', lineHeight: '1.5', margin: '0 0 16px 0' }}>
                  Provide a DNA sequence or click below to simulate restriction cleavage on the verified
                  Yersinia pestis pPCP1 plasmid fixture.
                </p>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={handleLoadSample}
                >
                  <FileText size={14} />
                  <span>Load Sample Plasmid (pPCP1)</span>
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* 1. Summary KPI Cards */}
              <div className="kpi-grid">
                <div className="kpi-card">
                  <div className="kpi-label">Plasmid / Sequence</div>
                  <div className="kpi-value truncate" title={analysis.sequenceName} style={{ fontSize: '16px' }}>
                    {analysis.sequenceName}
                  </div>
                  <div className="kpi-sub font-mono">
                    {analysis.sequence.length.toLocaleString()} bp &bull; {analysis.circular ? 'Circular' : 'Linear'}
                  </div>
                </div>

                <div className="kpi-card">
                  <div className="kpi-label">Digest Cleavages</div>
                  <div className="kpi-value font-mono" style={{ color: 'var(--text)' }}>
                    {analysis.digestResult.cuts.length}
                  </div>
                  <div className="kpi-sub">
                    From {analysis.selectedEnzymeNames.length} selected enzyme(s)
                  </div>
                </div>

                <div className="kpi-card">
                  <div className="kpi-label">Fragments Yield</div>
                  <div className="kpi-value font-mono">
                    {analysis.digestResult.fragments.length}
                  </div>
                  <div className="kpi-sub">
                    {analysis.digestResult.cuts.length === 0 ? 'Uncut sequence' : 'Sorted largest first'}
                  </div>
                </div>

                <div className="kpi-card">
                  <div className="kpi-label">Single Cutters</div>
                  <div className="kpi-value font-mono" style={{ color: 'var(--text)' }}>
                    {analysis.singleCutters.length}
                  </div>
                  <div className="kpi-sub">Unique cloning sites in library</div>
                </div>

                <div className="kpi-card">
                  <div className="kpi-label">Non-Cutters</div>
                  <div className="kpi-value font-mono" style={{ color: 'var(--muted)' }}>
                    {analysis.nonCutters.length}
                  </div>
                  <div className="kpi-sub">Enzymes with zero cut sites</div>
                </div>
              </div>

              {/* 2. Signature Visual Element: Interactive Plasmid Map */}
              <section className="results-panel">
                <div className="results-panel-header">
                  <div>
                    <h3 className="results-panel-title">Signature Plasmid Vector Map</h3>
                    <p className="results-panel-desc">
                      Interactive multi-track vector graphic &bull; Origin at 12 o&apos;clock &bull; Radial cleavage needles with 0-based coordinates
                    </p>
                  </div>
                  <div className="font-mono" style={{ fontSize: '11px', color: 'var(--muted)' }}>
                    {analysis.circular ? 'Circular Mode' : 'Linear Mode'}
                  </div>
                </div>

                <div className="results-panel-body" style={{ padding: '20px 16px' }}>
                  <PlasmidMap
                    name={analysis.sequenceName}
                    length={analysis.sequence.length}
                    circular={analysis.circular}
                    cuts={plasmidCuts}
                    features={analysis.features}
                    selectedEnzymeNames={analysis.selectedEnzymeNames}
                    activeCutPosition={activeCutPosition}
                    onSelectCut={(pos) => setActiveCutPosition(pos)}
                    size={520}
                  />
                </div>
              </section>

              {/* 3. 0-Based Coordinate System Notice */}
              <div className="coordinate-notice">
                <Info size={16} className="coordinate-icon" />
                <div className="coordinate-text">
                  <strong>0-Based Coordinate Convention:</strong> All cut positions and fragment boundaries
                  reported below follow 0-based indexing. A cut position <code>p</code> means cleavage occurs
                  between base <code>p - 1</code> and base <code>p</code>. Fragment intervals{' '}
                  <code>[start, end)</code> are half-open with exclusive end coordinates.
                </div>
              </div>

              {/* 4. Single-Cutters & Non-Cutters Highlights */}
              <div className="highlight-cards-grid">
                {/* Single Cutters */}
                <div className="highlight-card">
                  <div className="highlight-card-header">
                    <div className="flex-center" style={{ gap: '8px' }}>
                      <span className="badge badge-success font-mono">
                        {analysis.singleCutters.length}
                      </span>
                      <h4 className="highlight-title">Single-Cutter Enzymes (Unique Cloning Sites)</h4>
                    </div>
                  </div>
                  <div className="highlight-card-body">
                    {analysis.singleCutters.length === 0 ? (
                      <p style={{ color: 'var(--muted)', fontSize: '12px', margin: 0 }}>
                        No single-cutter enzymes found in the 35-enzyme library.
                      </p>
                    ) : (
                      <div className="badge-tag-cloud">
                        {analysis.singleCutters.map((r) => {
                          const isSelected = selectedEnzymes.has(r.enzyme.name);
                          return (
                            <button
                              type="button"
                              key={r.enzyme.name}
                              className={`cutter-tag ${isSelected ? 'tag-selected' : ''}`}
                              onClick={() => toggleEnzyme(r.enzyme.name)}
                              title={`Cut position: ${r.cuts[0]} (0-based). Click to toggle digest selection.`}
                            >
                              <span style={{ fontWeight: 700 }}>{r.enzyme.name}</span>
                              <span className="tag-coord font-mono">@{r.cuts[0]}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>

                {/* Non-Cutters */}
                <div className="highlight-card">
                  <div className="highlight-card-header">
                    <div className="flex-center" style={{ gap: '8px' }}>
                      <span className="badge badge-neutral font-mono">
                        {analysis.nonCutters.length}
                      </span>
                      <h4 className="highlight-title">Non-Cutter Enzymes (Zero Cut Sites)</h4>
                    </div>
                  </div>
                  <div className="highlight-card-body">
                    {analysis.nonCutters.length === 0 ? (
                      <p style={{ color: 'var(--muted)', fontSize: '12px', margin: 0 }}>
                        All 35 enzymes cut this sequence at least once.
                      </p>
                    ) : (
                      <div className="badge-tag-cloud">
                        {analysis.nonCutters.map((r) => (
                          <span key={r.enzyme.name} className="non-cutter-tag font-mono">
                            {r.enzyme.name}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* 5. Selected Enzyme Cut Positions Breakdown */}
              <section className="results-panel">
                <div className="results-panel-header">
                  <h3 className="results-panel-title">
                    Cut Positions by Selected Enzyme (0-Based Coordinates)
                  </h3>
                  <span className="font-mono" style={{ fontSize: '11px', color: 'var(--muted)' }}>
                    {analysis.selectedEnzymeNames.length} selected
                  </span>
                </div>

                <div className="results-panel-body">
                  {analysis.selectedEnzymeNames.length === 0 ? (
                    <p style={{ color: 'var(--muted)', fontSize: '12.5px', margin: 0 }}>
                      No enzymes are currently selected for digest. Select one or more enzymes in the library panel to view cut sites.
                    </p>
                  ) : (
                    <div className="selected-enzymes-cut-list">
                      {analysis.selectedEnzymeNames.map((name) => {
                        const enzyme = ENZYMES.find((e) => e.name === name);
                        const cuts = analysis.digestResult.cutsByEnzyme[name] || [];
                        return (
                          <div key={name} className="selected-enzyme-cut-item">
                            <div className="enzyme-cut-header">
                              <span style={{ fontWeight: 700, color: 'var(--text)' }}>{name}</span>
                              {enzyme && (
                                <span className="font-mono" style={{ fontSize: '11px', color: 'var(--muted)' }}>
                                  ({enzyme.site})
                                </span>
                              )}
                              <span
                                className={`badge badge-sm ${
                                  cuts.length === 0
                                    ? 'badge-neutral'
                                    : cuts.length === 1
                                    ? 'badge-success'
                                    : 'badge-info'
                                }`}
                              >
                                {cuts.length === 1 ? '1 site' : `${cuts.length} sites`}
                              </span>
                            </div>
                            <div className="coords-row font-mono">
                              {cuts.length === 0 ? (
                                <span style={{ color: 'var(--muted)', fontSize: '11px', fontStyle: 'italic' }}>
                                  Does not cut sequence
                                </span>
                              ) : (
                                cuts.map((c) => (
                                  <span
                                    key={c}
                                    className="coord-chip"
                                    onClick={() => setActiveCutPosition(c)}
                                    style={{ cursor: 'pointer' }}
                                    title="Click to highlight on vector map"
                                  >
                                    @{c}
                                  </span>
                                ))
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </section>

              {/* 6. Digest Fragment Table */}
              <section className="results-panel">
                <div className="results-panel-header">
                  <div>
                    <h3 className="results-panel-title">
                      Digest Fragments ({analysis.digestResult.fragments.length})
                    </h3>
                    <p className="results-panel-desc">
                      Sorted largest first, simulating physical gel migration order
                    </p>
                  </div>
                  <div className="font-mono" style={{ fontSize: '11px', color: 'var(--muted)' }}>
                    Total: {analysis.sequence.length.toLocaleString()} bp
                  </div>
                </div>

                <div className="table-responsive">
                  <table className="scientific-table">
                    <thead>
                      <tr>
                        <th style={{ width: '48px', textAlign: 'center' }}>#</th>
                        <th>Interval [Start, End)</th>
                        <th style={{ textAlign: 'right' }}>Length (bp)</th>
                        <th style={{ textAlign: 'right' }}>% of Plasmid</th>
                      </tr>
                    </thead>
                    <tbody>
                      {analysis.digestResult.fragments.map((frag, idx) => {
                        const pct = ((frag.length / analysis.sequence.length) * 100).toFixed(1);
                        const wrapsOrigin = analysis.circular && frag.start > frag.end;

                        return (
                          <tr key={`${frag.start}-${frag.end}-${idx}`}>
                            <td style={{ textAlign: 'center', fontFamily: 'var(--font-mono)', color: 'var(--muted)' }}>
                              {idx + 1}
                            </td>
                            <td className="font-mono" style={{ color: 'var(--text)' }}>
                              [{frag.start.toLocaleString()}, {frag.end.toLocaleString()})
                              {wrapsOrigin && (
                                <span className="origin-tag" title="Fragment spans plasmid origin (start > end)">
                                  origin wrap
                                </span>
                              )}
                            </td>
                            <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--text)' }}>
                              {frag.length.toLocaleString()} bp
                            </td>
                            <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', color: 'var(--text)' }}>
                              {pct}%
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot>
                      <tr>
                        <td colSpan={2} style={{ fontWeight: 700, color: 'var(--text)' }}>
                          Total ({analysis.digestResult.fragments.length} fragments)
                        </td>
                        <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontWeight: 800, color: 'var(--text)' }}>
                          {analysis.digestResult.fragments.reduce((sum, f) => sum + f.length, 0).toLocaleString()} bp
                        </td>
                        <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontWeight: 800, color: 'var(--text)' }}>
                          100.0%
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </section>

              {/* 7. Complete Enzyme Library Scan Table */}
              <section className="results-panel">
                <div className="results-panel-header">
                  <div>
                    <h3 className="results-panel-title">
                      Complete 35-Enzyme Library Scan
                    </h3>
                    <p className="results-panel-desc">
                      Full endonuclease frequency and 0-based cut site positions across sequence
                    </p>
                  </div>
                </div>

                <div className="scan-controls-bar">
                  <div className="scan-filter-tabs">
                    <button
                      type="button"
                      className={`tab-btn ${scanFilter === 'all' ? 'active' : ''}`}
                      onClick={() => setScanFilter('all')}
                    >
                      All ({analysis.scanReports.length})
                    </button>
                    <button
                      type="button"
                      className={`tab-btn ${scanFilter === 'single' ? 'active' : ''}`}
                      onClick={() => setScanFilter('single')}
                    >
                      Single-Cutters ({analysis.singleCutters.length})
                    </button>
                    <button
                      type="button"
                      className={`tab-btn ${scanFilter === 'multi' ? 'active' : ''}`}
                      onClick={() => setScanFilter('multi')}
                    >
                      Multiple ({analysis.scanReports.filter((r) => r.cuts.length > 1).length})
                    </button>
                    <button
                      type="button"
                      className={`tab-btn ${scanFilter === 'non' ? 'active' : ''}`}
                      onClick={() => setScanFilter('non')}
                    >
                      Non-Cutters ({analysis.nonCutters.length})
                    </button>
                  </div>

                  <div className="scan-search-box">
                    <Filter size={13} color="var(--muted)" />
                    <input
                      type="text"
                      className="scan-search-input"
                      placeholder="Filter scan table..."
                      value={scanSearch}
                      onChange={(e) => setScanSearch(e.target.value)}
                    />
                    {scanSearch && (
                      <button
                        type="button"
                        className="search-clear"
                        onClick={() => setScanSearch('')}
                      >
                        &times;
                      </button>
                    )}
                  </div>
                </div>

                <div className="table-responsive">
                  <table className="scientific-table">
                    <thead>
                      <tr>
                        <th>Enzyme</th>
                        <th>Recognition Site (5&apos; &rarr; 3&apos;)</th>
                        <th>Cut Offset</th>
                        <th style={{ textAlign: 'center' }}>Cuts</th>
                        <th>Cut Positions (0-based)</th>
                        <th style={{ textAlign: 'center', width: '110px' }}>Digest Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredScanReports.length === 0 ? (
                        <tr>
                          <td colSpan={6} style={{ textAlign: 'center', padding: '24px', color: 'var(--muted)' }}>
                            No enzymes matching filter &quot;{scanSearch}&quot;
                          </td>
                        </tr>
                      ) : (
                        filteredScanReports.map((report) => {
                          const isSelected = selectedEnzymes.has(report.enzyme.name);
                          const cutsCount = report.cuts.length;

                          return (
                            <tr key={report.enzyme.name} style={{ backgroundColor: isSelected ? 'var(--sunken)' : undefined, outline: isSelected ? '2px solid var(--text)' : 'none', outlineOffset: '-2px' }}>
                              <td style={{ fontWeight: isSelected ? 800 : 700, color: 'var(--text)' }}>{report.enzyme.name}</td>
                              <td className="font-mono">{report.enzyme.site}</td>
                              <td className="font-mono" style={{ fontSize: '11px', color: 'var(--muted)' }}>
                                {report.enzyme.topCut} / {report.enzyme.bottomCut}
                              </td>
                              <td style={{ textAlign: 'center' }}>
                                <span
                                  className={`badge badge-sm ${
                                    cutsCount === 0
                                      ? 'badge-neutral'
                                      : cutsCount === 1
                                      ? 'badge-success'
                                      : 'badge-info'
                                  }`}
                                >
                                  {cutsCount}
                                </span>
                              </td>
                              <td className="font-mono" style={{ fontSize: '11px', maxWidth: '280px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {cutsCount === 0 ? (
                                  <span style={{ color: 'var(--muted)', fontStyle: 'italic' }}>None</span>
                                ) : (
                                  report.cuts.join(', ')
                                )}
                              </td>
                              <td style={{ textAlign: 'center' }}>
                                <button
                                  type="button"
                                  className={`btn btn-xs ${isSelected ? 'btn-primary' : 'btn-outline'}`}
                                  onClick={() => toggleEnzyme(report.enzyme.name)}
                                >
                                  {isSelected ? 'Selected' : '+ Digest'}
                                </button>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}
        </div>
      </main>
    </div>
  );
}



