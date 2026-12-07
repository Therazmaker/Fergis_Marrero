import { useEffect, useState } from 'react';
import { VisualEditor } from './components/editor/VisualEditor';
import { SiteRenderer } from './components/site/SiteRenderer';
import { DEFAULT_SITE_CONFIG } from './data/defaultSite';
import { fetchPublishedSite, loadDraftSite } from './lib/siteStorage';
import type { SiteConfig } from './types/site';

export default function App() {
  const [route, setRoute] = useState<'public' | 'editor'>(() =>
    window.location.pathname.startsWith('/editor') ? 'editor' : 'public'
  );
  const [publishedConfig, setPublishedConfig] = useState<SiteConfig>(DEFAULT_SITE_CONFIG);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    fetchPublishedSite().then((cfg) => {
      if (!active) return;
      setPublishedConfig(cfg);
      setLoaded(true);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setRoute(window.location.pathname.startsWith('/editor') ? 'editor' : 'public');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateTo = (target: 'public' | 'editor') => {
    const nextPath = target === 'editor' ? '/editor' : '/';
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    setRoute(target);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  if (!loaded) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-neutral-950 text-amber-200">
        <span className="font-editorial text-2xl tracking-widest">FERGIS MARRERO</span>
      </div>
    );
  }

  if (route === 'editor') {
    const draft = loadDraftSite(publishedConfig);
    return (
      <VisualEditor
        initialConfig={draft}
        onExitEditor={() => {
          fetchPublishedSite().then((cfg) => setPublishedConfig(cfg));
          navigateTo('public');
        }}
      />
    );
  }

  return (
    <SiteRenderer
      config={publishedConfig}
      onNavigateEditor={() => navigateTo('editor')}
    />
  );
}
