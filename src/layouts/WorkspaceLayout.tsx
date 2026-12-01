import { AlertCircle, Check } from 'lucide-react';
import { useAnalysis } from '@/context/AnalysisContext';
import AppHeader from '@/components/AppHeader';
import Sidebar from '@/components/Sidebar';
import OverviewPage from '@/pages/OverviewPage';
import RestrictionPage from '@/pages/RestrictionPage';
import PlasmidMapPage from '@/pages/PlasmidMapPage';
import GelSimulatorPage from '@/pages/GelSimulatorPage';
import SequenceViewerPage from '@/pages/SequenceViewerPage';

function resolveWorkspacePage(route: string): string {
  const sub = route.replace(/^\/workspace\/?/, '');
  if (!sub || sub === '' || sub === '/') return 'overview';
  return sub;
}

export default function WorkspaceLayout({ route }: { route: string }) {
  const page = resolveWorkspacePage(route);
  const { errorMessage, successMessage } = useAnalysis();

  return (
    <div className="app-container" data-theme="paper">
      <AppHeader />

      {/* Global alert notices */}
      {errorMessage && (
        <div className="alert alert-error" role="alert">
          <AlertCircle size={18} className="alert-icon" />
          <div className="alert-content">
            <span className="font-semibold">Validation Error:</span> {errorMessage}
          </div>
        </div>
      )}
      {successMessage && (
        <div className="alert alert-success" role="status">
          <Check size={18} className="alert-icon" />
          <div className="alert-content">{successMessage}</div>
        </div>
      )}

      <div className="workspace-shell">
        <Sidebar />
        <div className="workspace-content">
          {page === 'overview' && <OverviewPage />}
          {page === 'restriction' && <RestrictionPage />}
          {page === 'map' && <PlasmidMapPage />}
          {page === 'gel' && <GelSimulatorPage />}
          {page === 'sequence' && <SequenceViewerPage />}
        </div>
      </div>
    </div>
  );
}

