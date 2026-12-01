import {
  Scissors,
  Circle,
  BarChart3,
  FileCode,
  Dna,
  ArrowRight,
} from 'lucide-react';
import { useHashRouter } from '@/hooks/useHashRouter';
import { useAnalysis } from '@/context/AnalysisContext';
import PlasmidMap, { type PlasmidCut } from '@/components/PlasmidMap';
import { useMemo } from 'react';
import { ENZYMES } from '@/lib/enzymes';

const TOOL_CARDS = [
  {
    path: '/workspace/restriction',
    icon: Scissors,
    label: 'Restriction Digest Workspace',
    desc: 'Simulate endonuclease cleavage, origin-wrapping fragments, and dual-strand library scans.',
    badge: 'Core Feature',
  },
  {
    path: '/workspace/map',
    icon: Circle,
    label: 'Signature Plasmid Vector Map',
    desc: 'Interactive circular SVG vector topography with radial cleavage needles and GenBank ribbons.',
    badge: 'Signature Visual',
  },
  {
    path: '/workspace/gel',
    icon: BarChart3,
    label: 'Agarose Gel Electrophoresis',
    desc: 'Simulate virtual band migration physics with calibrated 1 kb DNA ladder reference.',
    badge: 'Log10 Physics',
  },
  {
    path: '/workspace/sequence',
    icon: FileCode,
    label: 'DNA Sequence Inspector',
    desc: 'Browse raw nucleotides in 10-base blocks with GC-content and recognition motif highlights.',
    badge: '0-Based View',
  },
];

export default function OverviewPage() {
  const { navigate } = useHashRouter();
  const { liveSequenceInfo, analysis, handleLoadSample } = useAnalysis();

  const isLoaded = liveSequenceInfo.length > 0;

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
    <div className="overview-page animate-enter">
      {/* Overview Heading */}
      <div className="page-heading">
        <div>
          <h2 className="overview-heading">Scientific Workspace Overview</h2>
          <p className="panel-description">
            Biomolecular analysis dashboard &bull; Biopython 1.88 ground truth &bull; 0-based coordinate system
          </p>
        </div>
        {!isLoaded && (
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={handleLoadSample}
          >
            <Dna size={14} />
            <span>Load Sample Plasmid (pPCP1)</span>
          </button>
        )}
      </div>

      {/* Current Sequence Status Panel */}
      <section className="panel" style={{ marginBottom: '24px' }}>
        <div className="panel-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <h3 className="panel-title">Active DNA Sequence Target</h3>
            {isLoaded ? (
              <span className="badge badge-success font-mono" style={{ fontSize: '10.5px' }}>
                VALID SEQUENCE
              </span>
            ) : (
              <span className="badge badge-neutral font-mono" style={{ fontSize: '10.5px' }}>
                NO SEQUENCE LOADED
              </span>
            )}
          </div>
          {isLoaded && (
            <div className="font-mono" style={{ fontSize: '11px', color: 'var(--muted)' }}>
              {liveSequenceInfo.length.toLocaleString()} bp &bull; GC {liveSequenceInfo.gcPercent}%
            </div>
          )}
        </div>

        <div className="panel-body">
          {!isLoaded ? (
            <div style={{ padding: '24px 0', textAlign: 'center' }}>
              <p style={{ color: 'var(--muted)', fontSize: '13px', margin: '0 0 16px 0' }}>
                No DNA sequence is currently loaded in this workspace session. You can paste sequence data, upload a GenBank/FASTA file, or load the verified pPCP1 sample.
              </p>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '10px' }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={handleLoadSample}
                >
                  <Dna size={14} />
                  <span>Load Sample (pPCP1, 9,609 bp)</span>
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => navigate('/workspace/restriction')}
                >
                  <Scissors size={14} />
                  <span>Go to Restriction Input</span>
                </button>
              </div>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: analysis ? '1fr 280px' : '1fr', gap: '20px', alignItems: 'center' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginBottom: '8px' }}>
                  <h4 style={{ fontSize: '18px', fontWeight: 800, color: 'var(--text)', margin: 0 }}>
                    {liveSequenceInfo.name}
                  </h4>
                  <span className="font-mono" style={{ fontSize: '12px', color: 'var(--text)' }}>
                    [{analysis?.circular ? 'Circular Plasmid' : 'Linear Sequence'}]
                  </span>
                </div>

                <p style={{ color: 'var(--muted)', fontSize: '13px', lineHeight: '1.5', margin: '0 0 16px 0' }}>
                  Molecular length: <strong>{liveSequenceInfo.length.toLocaleString()} base pairs</strong>.
                  Calculated guanine-cytosine ratio: <strong>{liveSequenceInfo.gcPercent}% GC content</strong>.
                  {analysis?.features?.length ? ` ${analysis.features.length} structured GenBank features annotated.` : ''}
                </p>

                {analysis && (
                  <div className="kpi-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px' }}>
                    <div className="kpi-card" style={{ padding: '10px 12px' }}>
                      <div className="kpi-label">Active Cuts</div>
                      <div className="kpi-value font-mono" style={{ fontSize: '17px', color: 'var(--text)' }}>
                        {analysis.digestResult.cuts.length}
                      </div>
                    </div>
                    <div className="kpi-card" style={{ padding: '10px 12px' }}>
                      <div className="kpi-label">Fragments</div>
                      <div className="kpi-value font-mono" style={{ fontSize: '17px' }}>
                        {analysis.digestResult.fragments.length}
                      </div>
                    </div>
                    <div className="kpi-card" style={{ padding: '10px 12px' }}>
                      <div className="kpi-label">Single Cutters</div>
                      <div className="kpi-value font-mono" style={{ fontSize: '17px', color: 'var(--text)' }}>
                        {analysis.singleCutters.length}
                      </div>
                    </div>
                    <div className="kpi-card" style={{ padding: '10px 12px' }}>
                      <div className="kpi-label">Non-Cutters</div>
                      <div className="kpi-value font-mono" style={{ fontSize: '17px', color: 'var(--muted)' }}>
                        {analysis.nonCutters.length}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Compact Plasmid Map Widget in Overview */}
              {analysis && (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <PlasmidMap
                    name={analysis.sequenceName}
                    length={analysis.sequence.length}
                    circular={analysis.circular}
                    cuts={plasmidCuts}
                    size={240}
                    compact={true}
                  />
                  <button
                    type="button"
                    className="btn btn-outline btn-xs"
                    onClick={() => navigate('/workspace/map')}
                    style={{ marginTop: '8px' }}
                  >
                    <span>View Full Vector Map &rarr;</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Tool Navigation Cards */}
      <h3 className="overview-subheading">Analysis Tool Suite</h3>
      <div className="overview-tools-grid">
        {TOOL_CARDS.map((tool) => (
          <button
            key={tool.path}
            type="button"
            className="overview-tool-card"
            onClick={() => navigate(tool.path)}
          >
            <div className="overview-tool-icon">
              <tool.icon size={20} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '2px' }}>
                <span className="overview-tool-label">{tool.label}</span>
                <span className="badge badge-neutral font-mono" style={{ fontSize: '9.5px', padding: '1px 5px' }}>
                  {tool.badge}
                </span>
              </div>
              <p className="overview-tool-desc">{tool.desc}</p>
            </div>
            <ArrowRight size={16} className="overview-tool-arrow" />
          </button>
        ))}
      </div>
    </div>
  );
}


