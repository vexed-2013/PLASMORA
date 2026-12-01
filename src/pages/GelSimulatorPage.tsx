import { useState, useMemo } from 'react';
import { BarChart3, Sun, Moon, Info, Scissors, Dna } from 'lucide-react';
import { useAnalysis } from '@/context/AnalysisContext';
import { useHashRouter } from '@/hooks/useHashRouter';
import { LADDER_1KB, gelPosition } from '@/lib/gel';

export default function GelSimulatorPage() {
  const { analysis, handleLoadSample } = useAnalysis();
  const { navigate } = useHashRouter();
  const [darkroomMode, setDarkroomMode] = useState(true);
  const [hoveredBand, setHoveredBand] = useState<{ bp: number; lane: string } | null>(null);

  const ladderBands = useMemo(() => {
    return LADDER_1KB.map((bp) => ({
      bp,
      positionPct: gelPosition(bp) * 100,
    }));
  }, []);

  const digestBands = useMemo(() => {
    if (!analysis) return [];
    return analysis.digestResult.fragments.map((frag, idx) => ({
      idx: idx + 1,
      length: frag.length,
      start: frag.start,
      end: frag.end,
      positionPct: gelPosition(frag.length) * 100,
      pctOfPlasmid: ((frag.length / analysis.sequence.length) * 100).toFixed(1),
    }));
  }, [analysis]);

  if (!analysis) {
    return (
      <div className="gel-page animate-enter">
        <div className="page-heading">
          <div>
            <h2 className="overview-heading">Virtual Agarose Gel Simulator</h2>
            <p className="panel-description">
              Simulate electrophoretic DNA migration through an agarose matrix based on fragment log10 molecular mass.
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
                color: 'var(--text)',
                marginBottom: '16px',
              }}
            >
              <BarChart3 size={28} />
            </div>
            <h3 style={{ fontSize: '16px', fontWeight: '700', color: 'var(--text)', margin: '0 0 6px 0' }}>
              No Restriction Digest Loaded
            </h3>
            <p style={{ fontSize: '13px', color: 'var(--muted)', lineHeight: '1.5', margin: '0 0 16px 0' }}>
              Execute a restriction digest on a sequence to generate DNA fragments and simulate their migration on the virtual gel matrix.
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
    <div className="gel-page animate-enter">
      <div className="page-heading">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <h2 className="overview-heading">{analysis.sequenceName} &bull; Virtual Agarose Gel</h2>
            <span className="badge badge-info font-mono" style={{ fontSize: '10.5px' }}>
              LOG10 MIGRATION MODEL
            </span>
          </div>
          <p className="panel-description">
            Agarose gel electrophoresis simulation &bull; Standard 1.0% agarose &bull; 1 kb molecular ladder reference
          </p>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setDarkroomMode((prev) => !prev)}
            title="Toggle between UV Darkroom and Transillumination modes"
          >
            {darkroomMode ? <Sun size={14} /> : <Moon size={14} />}
            <span>{darkroomMode ? 'Light Transillumination' : 'UV Darkroom Mode'}</span>
          </button>

          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => navigate('/workspace/restriction')}
          >
            <Scissors size={14} />
            <span>Modify Enzymes</span>
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '460px 1fr', gap: '24px', alignItems: 'start' }}>
        {/* Virtual Agarose Gel Tank */}
        <section
          className="panel"
          style={{
            backgroundColor: 'var(--panel)',
            borderColor: 'var(--line)',
            color: 'var(--text)',
            transition: 'all 0.2s ease',
          }}
        >
          <div
            className="panel-header"
            style={{
              backgroundColor: 'var(--panel)',
              borderColor: 'var(--line)',
            }}
          >
            <div>
              <h3 className="panel-title" style={{ color: 'var(--text)' }}>
                Agarose Matrix (1.0%)
              </h3>
              <p className="panel-description" style={{ color: 'var(--muted)' }}>
                Cathode (-) at top &bull; Anode (+) at bottom
              </p>
            </div>
            <span
              className="badge font-mono"
              style={{
                backgroundColor: 'var(--sunken)',
                color: 'var(--text)',
                borderColor: 'var(--control-line)',
                fontSize: '10px',
              }}
            >
              {darkroomMode ? 'UV FLUORESCENCE' : 'COOMASSIE BLUE'}
            </span>
          </div>

          <div className="panel-body" style={{ padding: '24px' }}>
            {/* Gel Tank Enclosure */}
            <div
              data-theme="ink"
              style={{
                height: '460px',
                backgroundColor: 'var(--bg)',
                border: '1px solid var(--control-line)',
                borderRadius: '8px',
                padding: '20px 24px',
                display: 'flex',
                gap: '36px',
                position: 'relative',
                boxShadow: 'none',
              }}
            >
              {/* Lane 1: 1kb Ladder */}
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}>
                <div
                  style={{
                    width: '60px',
                    height: '10px',
                    backgroundColor: 'var(--control-line)',
                    borderRadius: '2px',
                    marginBottom: '8px',
                  }}
                  title="Well 1: 1kb DNA Ladder"
                />
                <span
                  style={{
                    fontSize: '10px',
                    fontFamily: 'var(--font-mono)',
                    color: 'var(--muted)',
                    fontWeight: 600,
                  }}
                >
                  1 kb Ladder
                </span>

                {/* Ladder Bands */}
                {ladderBands.map((band) => (
                  <div
                    key={band.bp}
                    style={{
                      position: 'absolute',
                      top: `${28 + band.positionPct * 3.8}px`,
                      width: '75%',
                      height: '2.5px',
                      borderRadius: '1px',
                      backgroundColor: 'var(--text)',
                      boxShadow: 'none',
                      cursor: 'pointer',
                      transition: 'all 0.1s',
                    }}
                    onMouseEnter={() => setHoveredBand({ bp: band.bp, lane: '1kb Ladder' })}
                    onMouseLeave={() => setHoveredBand(null)}
                    title={`Ladder: ${band.bp.toLocaleString()} bp`}
                  />
                ))}
              </div>

              {/* Lane 2: Digest Sample */}
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}>
                <div
                  style={{
                    width: '60px',
                    height: '10px',
                    backgroundColor: 'var(--control-line)',
                    borderRadius: '2px',
                    marginBottom: '8px',
                  }}
                  title="Well 2: Restriction Digest Sample"
                />
                <span
                  style={{
                    fontSize: '10px',
                    fontFamily: 'var(--font-mono)',
                    color: 'var(--text)',
                    fontWeight: 700,
                  }}
                >
                  Digest Lane
                </span>

                {/* Digest Bands */}
                {digestBands.map((band) => (
                  <div
                    key={`${band.start}-${band.end}-${band.idx}`}
                    style={{
                      position: 'absolute',
                      top: `${28 + band.positionPct * 3.8}px`,
                      width: '80%',
                      height: '3.5px',
                      borderRadius: '1px',
                      backgroundColor: 'var(--text)',
                      boxShadow: 'none',
                      cursor: 'pointer',
                      transition: 'all 0.1s',
                    }}
                    onMouseEnter={() => setHoveredBand({ bp: band.length, lane: `Digest Fragment #${band.idx}` })}
                    onMouseLeave={() => setHoveredBand(null)}
                    title={`Fragment #${band.idx}: ${band.length.toLocaleString()} bp (${band.pctOfPlasmid}%)`}
                  />
                ))}
              </div>

              {/* Tick Marks & Scale */}
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  padding: '24px 0 10px 0',
                  fontSize: '9.5px',
                  fontFamily: 'var(--font-mono)',
                  color: 'var(--muted)',
                }}
              >
                <span>10 kb -</span>
                <span>8 kb -</span>
                <span>6 kb -</span>
                <span>4 kb -</span>
                <span>2 kb -</span>
                <span>1 kb -</span>
                <span>500 bp -</span>
              </div>
            </div>

            {/* Hover Indicator */}
            <div
              style={{
                marginTop: '12px',
                padding: '8px 12px',
                borderRadius: '4px',
                backgroundColor: 'var(--sunken)',
                border: '1px solid var(--line)',
                fontSize: '11px',
                fontFamily: 'var(--font-mono)',
                color: 'var(--muted)',
                textAlign: 'center',
              }}
            >
              {hoveredBand ? (
                <span>
                  Band Inspected: <strong style={{ color: 'var(--text)' }}>{hoveredBand.lane}</strong> &bull; Size: <strong>{hoveredBand.bp.toLocaleString()} bp</strong>
                </span>
              ) : (
                <span>Hover over any band to inspect molecular size and fragment designation</span>
              )}
            </div>
          </div>
        </section>

        {/* Fragment Molecular Weight Details Table */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <section className="results-panel">
            <div className="results-panel-header">
              <h3 className="results-panel-title">
                Digest Bands ({digestBands.length}) &bull; Migration Order
              </h3>
              <span className="font-mono" style={{ fontSize: '11px', color: 'var(--muted)' }}>
                Sorted by mass
              </span>
            </div>

            <div className="table-responsive">
              <table className="scientific-table">
                <thead>
                  <tr>
                    <th style={{ width: '40px', textAlign: 'center' }}>Band</th>
                    <th>Interval [Start, End)</th>
                    <th style={{ textAlign: 'right' }}>Size (bp)</th>
                    <th style={{ textAlign: 'right' }}>Gel Migration (%)</th>
                    <th style={{ textAlign: 'right' }}>% Mass</th>
                  </tr>
                </thead>
                <tbody>
                  {digestBands.map((band) => (
                    <tr key={band.idx}>
                      <td style={{ textAlign: 'center', fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
                        {band.idx}
                      </td>
                      <td className="font-mono">
                        [{band.start.toLocaleString()}, {band.end.toLocaleString()})
                      </td>
                      <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--text)' }}>
                        {band.length.toLocaleString()} bp
                      </td>
                      <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', color: 'var(--text)' }}>
                        {band.positionPct.toFixed(1)}%
                      </td>
                      <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', color: 'var(--muted)' }}>
                        {band.pctOfPlasmid}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <div className="coordinate-notice">
            <Info size={15} className="coordinate-icon" />
            <div className="coordinate-text" style={{ fontSize: '11.5px' }}>
              <strong>Logarithmic Gel Physics:</strong> DNA migration distance is inversely proportional to the log10 of fragment size in base pairs (<code>t = (log10(max) - log10(bp)) / (log10(max) - log10(min))</code>).
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}



