import './App.css';
import { AnalysisProvider } from '@/context/AnalysisContext';
import { useHashRouter } from '@/hooks/useHashRouter';
import LandingPage from '@/pages/LandingPage';
import WorkspaceLayout from '@/layouts/WorkspaceLayout';

function AppRouter() {
  const { route } = useHashRouter();

  if (route.startsWith('/workspace')) {
    return <WorkspaceLayout route={route} />;
  }

  return <LandingPage />;
}

export default function App() {
  return (
    <AnalysisProvider>
      <AppRouter />
    </AnalysisProvider>
  );
}

