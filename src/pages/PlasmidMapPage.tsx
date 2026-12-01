import { useState, useMemo } from 'react';
import { Circle, Scissors, Dna, Layers, Info } from 'lucide-react';
import { useAnalysis } from '@/context/AnalysisContext';
import { useHashRouter } from '@/hooks/useHashRouter';
import { ENZYMES } from '@/lib/enzymes';
import PlasmidMap, { type PlasmidCut } from '@/components/PlasmidMap';

export default function PlasmidMapPage() {
  const { analysis, handleLoadSample } = useAnalysis();
  const { navigate } = useHashRouter();
  const [activeCutPosition, setActiveCutPosition] = useState<number | null>(null);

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

  if (!analysis) {
    return (
      <div className="plasmid-map-page animate-enter">
        <div className="page-heading">
          <div>
            <h2 className="overview-heading">Plasmid Vector Map</h2>
            <p className="panel-description">
              Interactive high-precision vector visualization of plasmid circular topology and restriction cleavage sites.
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
              <Circle size={28} />
            </div>
            <h3 style={{ fontSize: '16px', fontWeight: '700', color: 'var(--text)', margin: '0 0 6px 0' }}>
              No Plasmid Analysis Loaded
            </h3>
            <p style={{ fontSize: '13px', color: 'var(--muted)', lineHeight: '1.5', margin: '0 0 16px 0' }}>
              Load a plasmid or enter a sequence to view its signature circular vector map with radial cleavage needles and GenBank annotations.
            </p>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleLoadSample}
            >
              <Dna size={14} />
              <span>Load Sample (pPCP1, 9,609 bp)</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="plasmid-map-page animate-enter">
      <div className="page-heading">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <h2 className="overview-heading">{analysis.sequenceName} &bull; Vector Map</h2>
            <span className="badge badge-info font-mono" style={{ fontSize: '11px' }}>
              {analysis.circular ? 'CIRCULAR PLASMID' : 'LINEAR DNA'}
            </span>
          </div>
          <p className="panel-description">
            0-based coordinate tracking &bull; Radial cleavage needle pins &bull; Multi-track GenBank feature ribbons
          </p>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => navigate('/workspace/restriction')}
          >
            <Scissors size={14} />
            <span>Configure Digest Enzymes</span>
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 0.7fr', gap: '24px', alignItems: 'start' }}>
        {/* Main Map Viewer */}
        <section className="panel">
          <div className="panel-header">
            <div>
              <h3 className="panel-title">Vector Topography</h3>
              <p className="panel-description">
                Origin (0 bp) at 12 o&apos;clock &bull; Click any needle to highlight coordinates
              </p>
            </div>
            <div className="font-mono" style={{ fontSize: '11px', color: 'var(--muted)' }}>
              {analysis.sequence.length.toLocaleString()} bp
            </div>
          </div>

          <div className="panel-body" style={{ padding: '24px' }}>
            <PlasmidMap
              name={analysis.sequenceName}
              length={analysis.sequence.length}
              circular={analysis.circular}
              cuts={plasmidCuts}
              features={analysis.features}
              selectedEnzymeNames={analysis.selectedEnzymeNames}
              activeCutPosition={activeCutPosition}
              onSelectCut={(pos) => setActiveCutPosition(pos)}
              size={580}
            />
          </div>
        </section>

        {/* Side Inspector Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Active Cleavage Sites List */}
          <section className="panel">
            <div className="panel-header">
              <h3 className="panel-title">Active Cleavage Pins ({plasmidCuts.length})</h3>
              <span className="font-mono" style={{ fontSize: '11px', color: 'var(--muted)' }}>
                0-based index
              </span>
            </div>
            <div className="panel-body" style={{ maxHeight: '280px', overflowY: 'auto', padding: '12px' }}>
              {plasmidCuts.length === 0 ? (
                <p style={{ color: 'var(--muted)', fontSize: '12px', margin: 0 }}>
                  No cuts generated by selected enzymes.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {plasmidCuts.map((c) => {
                    const isSelected = activeCutPosition === c.position;
                    return (
                      <div
                        key={`${c.enzymeName}-${c.position}`}
                        onClick={() => setActiveCutPosition(c.position)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '6px 10px',
                          borderRadius: '4px',
                          border: '1px solid var(--line)',
                          backgroundColor: isSelected ? 'var(--sunken)' : 'var(--panel)',
                          outline: isSelected ? '2px solid var(--text)' : 'none',
                          outlineOffset: '-2px',
                          cursor: 'pointer',
                          fontSize: '12px',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span
                            style={{
                              width: '8px',
                              height: '8px',
                              borderRadius: '50%',
                              backgroundColor: c.isSingleCutter ? 'var(--text)' : 'transparent',
                              border: c.isSingleCutter ? 'none' : '1.5px solid var(--text)',
                            }}
                          />
                          <strong style={{ color: 'var(--text)' }}>{c.enzymeName}</strong>
                          {c.recognitionSite && (
                            <span className="font-mono" style={{ color: 'var(--muted)', fontSize: '11px' }}>
                              ({c.recognitionSite})
                            </span>
                          )}
                        </div>
                        <span className="font-mono" style={{ fontWeight: 700, color: 'var(--text)' }}>
                          @{c.position.toLocaleString()}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>

          {/* GenBank Annotated Features */}
          <section className="panel">
            <div className="panel-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Layers size={15} color="var(--text)" />
                <h3 className="panel-title">GenBank Feature Ribbons ({analysis.features.length})</h3>
              </div>
            </div>
            <div className="panel-body" style={{ maxHeight: '280px', overflowY: 'auto', padding: '12px' }}>
              {analysis.features.length === 0 ? (
                <div style={{ fontSize: '12px', color: 'var(--muted)', lineHeight: '1.5' }}>
                  No structured GenBank FEATURES table detected in this sequence. Load a <code>.gb</code> flat-file or pPCP1 sample to view annotated CDS and promoter ribbons.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {analysis.features
                    .filter((f) => f.type !== 'source')
                    .slice(0, 16)
                    .map((f, idx) => (
                      <div
                        key={`${f.label}-${f.start}-${idx}`}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '6px 10px',
                          borderRadius: '4px',
                          backgroundColor: 'var(--panel)',
                          border: '1px solid var(--line)',
                          fontSize: '11.5px',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span
                            className="badge badge-info"
                            style={{ fontSize: '9.5px', padding: '1px 5px' }}
                          >
                            {f.type}
                          </span>
                          <strong className="truncate" style={{ maxWidth: '140px', color: 'var(--text)' }} title={f.label}>
                            {f.label}
                          </strong>
                        </div>
                        <span className="font-mono" style={{ color: 'var(--muted)', fontSize: '10.5px' }}>
                          [{f.start} &rarr; {f.end}]
                        </span>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </section>

          {/* Technical Note */}
          <div className="coordinate-notice">
            <Info size={15} className="coordinate-icon" />
            <div className="coordinate-text" style={{ fontSize: '11.5px' }}>
              Features map using 1-based GenBank annotations; cut site needle pins map using 0-based coordinate cleavage indices.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


