import { useCallback, useEffect, useState } from 'react';

function getCurrentRoute(): string {
  const hash = window.location.hash.replace(/^#/, '');
  return hash || '/';
}

export function useHashRouter() {
  const [route, setRoute] = useState<string>(getCurrentRoute);

  useEffect(() => {
    const handleHashChange = () => {
      setRoute(getCurrentRoute());
    };

    window.addEventListener('hashchange', handleHashChange);

    return () => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  const navigate = useCallback((path: string) => {
    const nextPath = path.startsWith('/') ? path : `/${path}`;
    window.location.hash = nextPath;
  }, []);

  return { route, navigate };
}
