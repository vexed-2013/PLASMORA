import { useState, useMemo } from 'react';
import { FileCode, Copy, Check, Search, Dna, Scissors } from 'lucide-react';
import { useAnalysis } from '@/context/AnalysisContext';
import { useHashRouter } from '@/hooks/useHashRouter';

export default function SequenceViewerPage() {
  const { analysis, liveSequenceInfo, handleLoadSample } = useAnalysis();
  const { navigate } = useHashRouter();
  const [copied, setCopied] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const sequence = analysis?.sequence || liveSequenceInfo.cleaned;

  // Base counts
  const stats = useMemo(() => {
    if (!sequence) return { a: 0, c: 0, g: 0, t: 0, n: 0, total: 0 };
    const a = (sequence.match(/A/g) || []).length;
    const c = (sequence.match(/C/g) || []).length;
    const g = (sequence.match(/G/g) || []).length;
    const t = (sequence.match(/T/g) || []).length;
    const n = (sequence.match(/N/g) || []).length;
    const total = sequence.length;
    return { a, c, g, t, n, total };
  }, [sequence]);

  // Break sequence into 60-base lines, each split into 10-base blocks
  const formattedLines = useMemo(() => {
    if (!sequence) return [];
    const lines: { lineNum: number; blocks: string[] }[] = [];
    const chunkSize = 60;

    for (let i = 0; i < sequence.length; i += chunkSize) {
      const lineSeq = sequence.slice(i, i + chunkSize);
      const blocks: string[] = [];
      for (let j = 0; j < lineSeq.length; j += 10) {
        blocks.push(lineSeq.slice(j, j + 10));
      }
      lines.push({ lineNum: i, blocks });
    }
    return lines;
  }, [sequence]);

  const handleCopySequence = () => {
    if (!sequence) return;
    navigator.clipboard.writeText(sequence);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!sequence) {
    return (
      <div className="seq-page animate-enter">
        <div className="page-heading">
          <div>
            <h2 className="overview-heading">DNA Sequence Inspector</h2>
            <p className="panel-description">
              Zero-based coordinate sequence browser with nucleotide distribution and recognition motif mapping.
            </p>
          </div>
        </div>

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
                color: 'var(--muted)',
                marginBottom: '16px',
              }}
            >
              <FileCode size={28} />
            </div>
            <h3 style={{ fontSize: '16px', fontWeight: '700', color: 'var(--text)', margin: '0 0 6px 0' }}>
              No DNA Sequence Loaded
            </h3>
            <p style={{ fontSize: '13px', color: 'var(--muted)', lineHeight: '1.5', margin: '0 0 16px 0' }}>
              Load a plasmid sequence or FASTA/GenBank file to browse nucleotide positions and base-pair statistics.
            </p>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleLoadSample}
            >
              <Dna size={14} />
              <span>Load Sample (pPCP1)</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="seq-page animate-enter">
      <div className="page-heading">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <h2 className="overview-heading">{liveSequenceInfo.name} &bull; Sequence Inspector</h2>
            <span className="badge badge-info font-mono" style={{ fontSize: '10.5px' }}>
              0-BASED OFFSET
            </span>
          </div>
          <p className="panel-description">
            Dual-strand 5&apos; &rarr; 3&apos; sequence viewer &bull; 10-base blocks &bull; 60 nucleotides per line
          </p>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleCopySequence}
          >
            {copied ? <Check size={14} color="var(--text)" /> : <Copy size={14} />}
            <span>{copied ? 'Copied Clean Sequence' : 'Copy Sequence'}</span>
          </button>

          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => navigate('/workspace/restriction')}
          >
            <Scissors size={14} />
            <span>Restriction Workspace</span>
          </button>
        </div>
      </div>

      {/* Nucleotide Metrics Bar */}
      <div className="kpi-grid" style={{ gridTemplateColumns: 'repeat(6, 1fr)', marginBottom: '16px' }}>
        <div className="kpi-card">
          <div className="kpi-label">Length</div>
          <div className="kpi-value font-mono">{stats.total.toLocaleString()} bp</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Adenine (A)</div>
          <div className="kpi-value font-mono" style={{ color: 'var(--base-a-letter)' }}>
            {((stats.a / stats.total) * 100).toFixed(1)}%
          </div>
          <div className="kpi-sub font-mono">{stats.a.toLocaleString()} bp</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Cytosine (C)</div>
          <div className="kpi-value font-mono" style={{ color: 'var(--base-c-letter)' }}>
            {((stats.c / stats.total) * 100).toFixed(1)}%
          </div>
          <div className="kpi-sub font-mono">{stats.c.toLocaleString()} bp</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Guanine (G)</div>
          <div className="kpi-value font-mono" style={{ color: 'var(--base-g-letter)' }}>
            {((stats.g / stats.total) * 100).toFixed(1)}%
          </div>
          <div className="kpi-sub font-mono">{stats.g.toLocaleString()} bp</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Thymine (T)</div>
          <div className="kpi-value font-mono" style={{ color: 'var(--base-t-letter)' }}>
            {((stats.t / stats.total) * 100).toFixed(1)}%
          </div>
          <div className="kpi-sub font-mono">{stats.t.toLocaleString()} bp</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">GC Content</div>
          <div className="kpi-value font-mono" style={{ color: 'var(--muted)' }}>
            {liveSequenceInfo.gcPercent}%
          </div>
          <div className="kpi-sub">Calculated Ratio</div>
        </div>
      </div>

      {/* Sequence Browser Viewport */}
      <section className="panel">
        <div className="panel-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <h3 className="panel-title">Sequence Display (5&apos; to 3&apos;)</h3>
            <span className="font-mono" style={{ fontSize: '11px', color: 'var(--muted)' }}>
              Total lines: {formattedLines.length}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div className="search-box">
              <Search size={13} className="search-icon" />
              <input
                type="text"
                className="search-input"
                style={{ width: '180px', padding: '4px 24px 4px 28px', fontSize: '11px' }}
                placeholder="Find motif (e.g. GAATTC)..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value.toUpperCase())}
              />
            </div>
          </div>
        </div>

        <div
          className="panel-body"
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '12px',
            backgroundColor: 'var(--sunken)',
            maxHeight: '560px',
            overflowY: 'auto',
            padding: '16px 20px',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
            {formattedLines.map((line) => (
              <div
                key={line.lineNum}
                style={{
                  display: 'flex',
                  alignItems: 'baseline',
                  gap: '16px',
                  userSelect: 'text',
                }}
              >
                {/* 0-Based Coordinate Line Number */}
                <span
                  style={{
                    width: '60px',
                    textAlign: 'right',
                    color: 'var(--muted)',
                    fontSize: '11px',
                    userSelect: 'none',
                    flexShrink: 0,
                  }}
                >
                  {String(line.lineNum).padStart(5, '0')}
                </span>

                {/* 10-Base Nucleotide Blocks */}
                <div style={{ display: 'flex', gap: '10px', letterSpacing: '0.08em', color: 'var(--text)' }}>
                  {line.blocks.map((block, bIdx) => {
                    const isMatched = searchTerm && block.includes(searchTerm);
                    return (
                      <span
                        key={bIdx}
                        style={{
                          fontWeight: isMatched ? 700 : undefined,
                          textDecoration: isMatched ? 'underline' : undefined,
                          textDecorationThickness: isMatched ? '2px' : undefined,
                          textUnderlineOffset: isMatched ? '3px' : undefined,
                          textDecorationColor: isMatched ? 'var(--text)' : undefined,
                        }}
                      >
                        {Array.from(block).map((base, baseIdx) => {
                          const upperBase = base.toUpperCase();
                          const baseColor =
                            upperBase === 'A' ? 'var(--base-a-letter)' :
                            upperBase === 'C' ? 'var(--base-c-letter)' :
                            upperBase === 'G' ? 'var(--base-g-letter)' :
                            upperBase === 'T' ? 'var(--base-t-letter)' :
                            'var(--muted)';

                          return (
                            <span
                              key={baseIdx}
                              style={{ color: isMatched ? 'var(--text)' : baseColor }}
                            >
                              {base}
                            </span>
                          );
                        })}
                      </span>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
