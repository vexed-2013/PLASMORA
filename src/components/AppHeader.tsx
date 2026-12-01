import { Dna, FileText, Trash2, ArrowUpRight } from 'lucide-react';
import { useAnalysis } from '@/context/AnalysisContext';
import { useHashRouter } from '@/hooks/useHashRouter';

export default function AppHeader() {
  const { handleLoadSample, handleClear, liveSequenceInfo, isCircular, analysis } = useAnalysis();
  const { navigate } = useHashRouter();

  const isLoaded = liveSequenceInfo.length > 0;

  return (
    <header className="app-header">
      <div className="header-brand">
        <button
          type="button"
          className="brand-icon"
          onClick={() => navigate('/')}
          title="Return to Landing Page"
          style={{ cursor: 'pointer' }}
        >
          <Dna size={20} />
        </button>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <h1 className="brand-title">
              {isLoaded ? liveSequenceInfo.name : 'Plasmid Analysis & Restriction Engine'}
            </h1>
            {isLoaded && (
              <span className="badge badge-info font-mono" style={{ fontSize: '10px' }}>
                {isCircular ? 'CIRCULAR' : 'LINEAR'} &bull; {liveSequenceInfo.length.toLocaleString()} BP
              </span>
            )}
            {analysis && (
              <span className="badge badge-success font-mono" style={{ fontSize: '10px' }}>
                {analysis.digestResult.cuts.length} CUTS
              </span>
            )}
          </div>
          <p className="brand-subtitle">
            0-based coordinate system &bull; Biopython 1.88 ground truth &bull; Molecular cloning suite
          </p>
        </div>
      </div>

      <div className="header-actions">
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={handleLoadSample}
          title="Load sample 9,609 bp pPCP1 plasmid fixture"
        >
          <FileText size={14} />
          <span>Load pPCP1 (Sample)</span>
        </button>

        {isLoaded && (
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={handleClear}
            title="Clear all sequence inputs and analysis results"
          >
            <Trash2 size={14} />
            <span>Clear</span>
          </button>
        )}

        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={() => navigate('/')}
          title="Exit to Landing Overview"
        >
          <span>Landing</span>
          <ArrowUpRight size={13} />
        </button>
      </div>
    </header>
  );
}
