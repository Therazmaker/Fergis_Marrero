import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Globe, Search, Sparkles, X } from 'lucide-react';
import type { HeaderConfig, ServiceItem, ThemeTokens } from '../../types/site';

interface Props {
  config: HeaderConfig;
  theme: ThemeTokens;
  services: ServiceItem[];
  onNavigateEditor?: () => void;
  isEditorPreview?: boolean;
}

const REGIONS = [
  'Estados Unidos · USD $',
  'España · EUR €',
  'México · USD $',
  'Colombia · USD $',
  'Argentina · USD $',
  'Chile · USD $',
  'Venezuela · USD $',
  'República Dominicana · USD $',
  'Perú · USD $',
  'Panamá · USD $',
];

const LANGUAGES = ['Español', 'English'];

export function SiteHeader({
  config,
  theme,
  services,
  onNavigateEditor,
  isEditorPreview,
}: Props) {
  const [openMenu, setOpenMenu] = useState<'none' | 'region' | 'shop' | 'search'>('none');
  const [regionQuery, setRegionQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState(config.regionLabel);
  const [selectedLang, setSelectedLang] = useState('Español');
  const [searchQuery, setSearchQuery] = useState('');
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSelectedRegion(config.regionLabel);
  }, [config.regionLabel]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu('none');
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const filteredRegions = REGIONS.filter((r) =>
    r.toLowerCase().includes(regionQuery.toLowerCase())
  );

  const filteredServices = services.filter(
    (s) =>
      s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.subtitle.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <header
      ref={navRef}
      className="absolute left-0 right-0 top-0 z-30 flex items-center justify-between px-4 py-5 sm:px-8 lg:px-12"
    >
      {/* Brand Wordmark */}
      <a
        href="#top"
        className="font-editorial text-xl tracking-[0.14em] transition-opacity hover:opacity-80 sm:text-2xl"
        style={{ color: theme.heroText }}
      >
        {config.brandName}
      </a>

      {/* Right Floating Pill Container (1:1 Selvian signature) */}
      <div className="relative flex items-center gap-2">
        <nav
          className="flex items-center gap-1 rounded-full px-2.5 py-1.5 shadow-lg backdrop-blur-md transition-colors duration-300 sm:gap-2 sm:px-4"
          style={{
            backgroundColor: theme.pillBg,
            color: theme.pillText,
          }}
        >
          {/* Region & Language Switcher */}
          <button
            type="button"
            onClick={() => setOpenMenu(openMenu === 'region' ? 'none' : 'region')}
            className="hidden items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition hover:bg-black/5 sm:flex"
          >
            <Globe className="h-3.5 w-3.5" />
            <span>{selectedRegion}</span>
          </button>

          {/* Shop / Sesiones Dropdown */}
          <button
            type="button"
            onClick={() => setOpenMenu(openMenu === 'shop' ? 'none' : 'shop')}
            className="flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium transition hover:bg-black/5 sm:text-[13px]"
          >
            <span>{config.shopLabel}</span>
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform ${
                openMenu === 'shop' ? 'rotate-180' : ''
              }`}
            />
          </button>

          {/* Highlight Link */}
          <a
            href={config.highlightLinkHref}
            className="hidden rounded-full px-2.5 py-1 text-[13px] font-medium transition hover:bg-black/5 md:inline-block"
          >
            {config.highlightLinkLabel}
          </a>

          <span className="mx-0.5 h-4 w-px bg-current opacity-20" />

          {/* Search Icon */}
          <button
            type="button"
            onClick={() => setOpenMenu(openMenu === 'search' ? 'none' : 'search')}
            className="flex h-7 w-7 items-center justify-center rounded-full transition hover:bg-black/5"
            aria-label="Buscar sesiones"
          >
            <Search className="h-3.5 w-3.5" />
          </button>

          {/* Primary Action (replaces cart per user request) */}
          <a
            href={config.primaryActionHref}
            className="rounded-full bg-black/90 px-3.5 py-1 text-xs font-medium text-white transition hover:bg-black"
          >
            {config.primaryActionLabel}
          </a>

          {/* Quick Editor Shortcut when viewing public site */}
          {!isEditorPreview && onNavigateEditor && (
            <button
              type="button"
              onClick={onNavigateEditor}
              title="Abrir Editor Visual"
              className="hidden items-center gap-1 rounded-full border border-black/15 px-2.5 py-1 text-[11px] font-medium transition hover:bg-black/10 lg:flex"
            >
              <Sparkles className="h-3 w-3" />
              <span>Editor</span>
            </button>
          )}
        </nav>

        {/* Region / Language Popover (auto-closes Shop so no overlap bug!) */}
        {openMenu === 'region' && (
          <div className="absolute right-0 top-14 z-50 w-72 rounded-2xl border border-black/10 bg-white p-4 text-neutral-900 shadow-2xl">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-neutral-500">
                Región e Idioma
              </span>
              <button
                type="button"
                onClick={() => setOpenMenu('none')}
                className="rounded-full p-1 hover:bg-neutral-100"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <input
              type="text"
              value={regionQuery}
              onChange={(e) => setRegionQuery(e.target.value)}
              placeholder="Buscar país..."
              className="mb-3 w-full rounded-full border border-neutral-200 px-3 py-1.5 text-xs outline-none focus:border-neutral-900"
            />
            <div className="max-h-40 space-y-1 overflow-y-auto pr-1">
              {filteredRegions.map((region) => (
                <button
                  key={region}
                  type="button"
                  onClick={() => {
                    const code = region.slice(0, 2).toUpperCase();
                    setSelectedRegion(`${code} · ${region.includes('EUR') ? 'EUR' : 'USD'}`);
                    setOpenMenu('none');
                  }}
                  className="block w-full rounded-lg px-2.5 py-1.5 text-left text-xs transition hover:bg-neutral-100"
                >
                  {region}
                </button>
              ))}
            </div>
            <div className="mt-3 border-t border-neutral-100 pt-3">
              <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-neutral-400">
                Idioma
              </div>
              <div className="flex gap-2">
                {LANGUAGES.map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setSelectedLang(lang)}
                    className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                      selectedLang === lang
                        ? 'bg-neutral-900 text-white'
                        : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Shop / Sesiones 2-Column Mega-Menu Card */}
        {openMenu === 'shop' && (
          <div className="absolute right-0 top-14 z-50 grid w-[min(92vw,540px)] grid-cols-1 gap-5 rounded-3xl border border-black/10 bg-white p-6 text-neutral-900 shadow-2xl sm:grid-cols-2">
            <div className="flex flex-col justify-between">
              <div>
                <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-neutral-400">
                  {config.shopHeading}
                </p>
                <ul className="space-y-2.5">
                  {config.shopItems.map((item) => (
                    <li key={item.id}>
                      <a
                        href={item.href}
                        onClick={() => setOpenMenu('none')}
                        className="font-editorial text-xl text-neutral-900 transition hover:opacity-65"
                      >
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
              <a
                href={config.shopAllHref}
                onClick={() => setOpenMenu('none')}
                className="mt-5 inline-block text-xs font-semibold tracking-wide text-neutral-900 underline underline-offset-4 hover:opacity-70"
              >
                {config.shopAllLabel}
              </a>
            </div>

            <a
              href={config.featuredHref}
              onClick={() => setOpenMenu('none')}
              className="group relative overflow-hidden rounded-2xl bg-neutral-100"
            >
              <img
                src={config.featuredImage}
                alt={config.featuredTitle}
                className="h-52 w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
              <div className="absolute bottom-3.5 left-3.5 right-3.5 text-white">
                <span className="block text-[10px] uppercase tracking-[0.14em] opacity-80">
                  {config.featuredEyebrow}
                </span>
                <p className="font-editorial text-xl leading-tight">{config.featuredTitle}</p>
                <span className="mt-1 inline-block text-[11px] underline underline-offset-4">
                  {config.featuredCta}
                </span>
              </div>
            </a>
          </div>
        )}

        {/* Search Popover */}
        {openMenu === 'search' && (
          <div className="absolute right-0 top-14 z-50 w-80 rounded-2xl border border-black/10 bg-white p-4 text-neutral-900 shadow-2xl">
            <div className="mb-3 flex items-center gap-2 rounded-full border border-neutral-200 px-3 py-1.5">
              <Search className="h-3.5 w-3.5 text-neutral-400" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar carta natal, solar..."
                className="w-full bg-transparent text-xs outline-none"
              />
              <button type="button" onClick={() => setOpenMenu('none')}>
                <X className="h-3.5 w-3.5 text-neutral-400" />
              </button>
            </div>
            <div className="max-h-56 space-y-2 overflow-y-auto">
              {filteredServices.length === 0 ? (
                <p className="py-4 text-center text-xs text-neutral-400">
                  No se encontraron sesiones.
                </p>
              ) : (
                filteredServices.map((srv) => (
                  <a
                    key={srv.id}
                    href="#servicios"
                    onClick={() => setOpenMenu('none')}
                    className="flex items-center gap-3 rounded-xl p-1.5 transition hover:bg-neutral-100"
                  >
                    <img
                      src={srv.image}
                      alt={srv.title}
                      className="h-11 w-11 rounded-lg object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-medium text-neutral-900">{srv.title}</p>
                      <p className="text-[11px] text-neutral-500">{srv.price}</p>
                    </div>
                  </a>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
