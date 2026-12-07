import { DEFAULT_SITE_CONFIG } from '../data/defaultSite';
import type { SiteConfig } from '../types/site';

const LOCAL_DRAFT_KEY = 'fergismarrero_draft_v1';
const LOCAL_PUBLISHED_KEY = 'fergismarrero_published_v1';

export interface PublishResult {
  ok: boolean;
  mode: 'netlify' | 'local';
  updatedAt: string;
  message: string;
}

export async function fetchPublishedSite(): Promise<SiteConfig> {
  try {
    const res = await fetch('/api/site-config', {
      headers: { Accept: 'application/json' },
      cache: 'no-store',
    });
    if (res.ok) {
      const data = await res.json();
      if (data && data.theme && data.header) {
        return { ...DEFAULT_SITE_CONFIG, ...data };
      }
    }
  } catch {
    // Fallback to localStorage when backend is unavailable
  }

  try {
    const saved = localStorage.getItem(LOCAL_PUBLISHED_KEY);
    if (saved) {
      return { ...DEFAULT_SITE_CONFIG, ...JSON.parse(saved) };
    }
  } catch {
    // Ignore storage errors
  }

  return DEFAULT_SITE_CONFIG;
}

export function loadDraftSite(fallback: SiteConfig): SiteConfig {
  try {
    const raw = localStorage.getItem(LOCAL_DRAFT_KEY);
    if (raw) {
      return { ...DEFAULT_SITE_CONFIG, ...JSON.parse(raw) };
    }
  } catch {
    // Ignore
  }
  return fallback;
}

export function saveDraftSite(config: SiteConfig): void {
  try {
    localStorage.setItem(LOCAL_DRAFT_KEY, JSON.stringify(config));
  } catch {
    // Ignore quota errors
  }
}

export function clearDraftSite(): void {
  try {
    localStorage.removeItem(LOCAL_DRAFT_KEY);
  } catch {
    // Ignore
  }
}

export async function publishSiteToProduction(
  config: SiteConfig,
  passcode: string
): Promise<PublishResult> {
  const payload: SiteConfig = {
    ...config,
    updatedAt: new Date().toISOString(),
  };

  try {
    const res = await fetch('/api/site-config', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-editor-passcode': passcode,
      },
      body: JSON.stringify(payload),
    });

    if (res.status === 401) {
      return {
        ok: false,
        mode: 'netlify',
        updatedAt: payload.updatedAt,
        message: 'Clave de publicación incorrecta. Verifica tu contraseña del editor.',
      };
    }

    if (res.ok) {
      const json = await res.json();
      localStorage.setItem(LOCAL_PUBLISHED_KEY, JSON.stringify(payload));
      localStorage.setItem(LOCAL_DRAFT_KEY, JSON.stringify(payload));
      return {
        ok: true,
        mode: 'netlify',
        updatedAt: json.updatedAt || payload.updatedAt,
        message: 'Publicado en producción en Netlify Blobs al instante.',
      };
    }
  } catch {
    // Local fallback when running without Netlify functions
  }

  localStorage.setItem(LOCAL_PUBLISHED_KEY, JSON.stringify(payload));
  localStorage.setItem(LOCAL_DRAFT_KEY, JSON.stringify(payload));
  return {
    ok: true,
    mode: 'local',
    updatedAt: payload.updatedAt,
    message: 'Publicado en vista local (conecta Netlify para guardar en producción global).',
  };
}

export async function uploadEditorAsset(file: File, passcode: string): Promise<string> {
  try {
    const form = new FormData();
    form.append('file', file);
    const res = await fetch('/api/upload-asset', {
      method: 'POST',
      headers: {
        'x-editor-passcode': passcode,
      },
      body: form,
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.url) return data.url;
    }
  } catch {
    // Fallback to client-side data URL
  }

  return await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('No se pudo leer la imagen'));
    reader.readAsDataURL(file);
  });
}
