import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  Download,
  Eye,
  EyeOff,
  Layers,
  Lock,
  Monitor,
  Palette,
  Plus,
  Redo2,
  Rocket,
  RotateCcw,
  Sliders,
  Smartphone,
  Trash2,
  Undo2,
  Upload,
} from 'lucide-react';
import { DEFAULT_SITE_CONFIG, THEME_PRESETS } from '../../data/defaultSite';
import {
  clearDraftSite,
  publishSiteToProduction,
  saveDraftSite,
} from '../../lib/siteStorage';
import type { SectionId, SiteConfig, ThemeTokens } from '../../types/site';
import { SiteRenderer } from '../site/SiteRenderer';
import { ColorField, ImageField, TextAreaField, TextField } from './EditorFields';

interface Props {
  initialConfig: SiteConfig;
  onExitEditor: (latestPublished?: SiteConfig) => void;
}

type EditorTab = 'theme' | 'sections' | 'content';

const SECTION_LABELS: Record<SectionId, string> = {
  hero: 'Hero Principal (3 Slides)',
  services: 'Carrusel de Sesiones',
  founderNote: 'Nota de Fergis',
  methodBanner: 'Banner Método Astral™',
  community: 'Comunidad / Reels 9:16',
  testimony: 'Testimonio + Comparador',
  marquee: 'Cinta Marquee Infinita',
  values: 'Acordeón de Valores',
  beforeAfter: 'Editorial Antes y Después',
  reviews: 'Reseñas / Historias Reales',
};

type ContentPanelId = SectionId | 'announcement' | 'header' | 'welcomeModal' | 'footer';

const EXTRA_PANELS: { id: ContentPanelId; label: string }[] = [
  { id: 'announcement', label: 'Barra de Anuncios' },
  { id: 'header', label: 'Header y Menú' },
  { id: 'welcomeModal', label: 'Modal de Bienvenida' },
  { id: 'footer', label: 'Footer y Newsletter' },
];

function hexLuminance(hex: string): number {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return 0.5;
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

function contrastOn(hex: string): string {
  return hexLuminance(hex) > 0.58 ? '#111111' : '#FFFFFF';
}

function buildThemeFromFiveColors(
  name: string,
  colors: [string, string, string, string, string],
  baseTheme: ThemeTokens
): ThemeTokens {
  const [background, text, pillBg, accent, announcementBg] = colors;
  const isDark = hexLuminance(background) < 0.45;
  return {
    id: `custom-${Date.now()}`,
    name: name.trim() || 'Mi Paleta Personalizada',
    mode: isDark ? 'dark' : 'light',
    background,
    surface: isDark ? '#171B26' : '#F6F3EC',
    text,
    mutedText: isDark ? '#A7A39B' : '#5E5B55',
    announcementBg,
    announcementText: contrastOn(announcementBg),
    pillBg,
    pillText: contrastOn(pillBg),
    accent,
    accentText: contrastOn(accent),
    heroText: '#F7EBC6',
    borderColor: isDark ? '#272D3F' : '#E6E1D6',
    headingFont: baseTheme.headingFont,
    bodyFont: baseTheme.bodyFont,
  };
}

export function VisualEditor({ initialConfig, onExitEditor }: Props) {
  const [config, setConfig] = useState<SiteConfig>(initialConfig);
  const [history, setHistory] = useState<SiteConfig[]>([initialConfig]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [activeTab, setActiveTab] = useState<EditorTab>('theme');
  const [selectedPanel, setSelectedPanel] = useState<ContentPanelId>('hero');
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [passcode, setPasscode] = useState(
    () => sessionStorage.getItem('fergis_editor_pass') || ''
  );
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [showPaletteCreator, setShowPaletteCreator] = useState(false);
  const [newPaletteName, setNewPaletteName] = useState('');
  const [newPaletteColors, setNewPaletteColors] = useState<[string, string, string, string, string]>([
    '#FFFFFF',
    '#141414',
    '#F2E8B8',
    '#98AD66',
    '#7A1C1C',
  ]);

  useEffect(() => {
    saveDraftSite(config);
  }, [config]);

  const notify = (type: 'ok' | 'err', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  const commitChange = (updater: (prev: SiteConfig) => SiteConfig) => {
    setConfig((prev) => {
      const next = updater(prev);
      const sliced = history.slice(0, historyIndex + 1);
      const updatedHistory = [...sliced, next].slice(-40);
      setHistory(updatedHistory);
      setHistoryIndex(updatedHistory.length - 1);
      return next;
    });
  };

  const undo = () => {
    if (historyIndex <= 0) return;
    const nextIdx = historyIndex - 1;
    setHistoryIndex(nextIdx);
    setConfig(history[nextIdx]);
  };

  const redo = () => {
    if (historyIndex >= history.length - 1) return;
    const nextIdx = historyIndex + 1;
    setHistoryIndex(nextIdx);
    setConfig(history[nextIdx]);
  };

  const updateTheme = (patch: Partial<ThemeTokens>) => {
    commitChange((prev) => ({
      ...prev,
      theme: { ...prev.theme, ...patch },
    }));
  };

  const moveSection = (id: SectionId, dir: -1 | 1) => {
    commitChange((prev) => {
      const list = [...prev.sectionOrder];
      const idx = list.indexOf(id);
      const target = idx + dir;
      if (idx < 0 || target < 0 || target >= list.length) return prev;
      [list[idx], list[target]] = [list[target], list[idx]];
      return { ...prev, sectionOrder: list };
    });
  };

  const toggleSectionVisibility = (id: SectionId) => {
    commitChange((prev) => {
      const exists = prev.hiddenSections.includes(id);
      return {
        ...prev,
        hiddenSections: exists
          ? prev.hiddenSections.filter((s) => s !== id)
          : [...prev.hiddenSections, id],
      };
    });
  };

  const handlePublish = async () => {
    setPublishing(true);
    sessionStorage.setItem('fergis_editor_pass', passcode);
    const res = await publishSiteToProduction(config, passcode);
    setPublishing(false);
    if (res.ok) {
      setShowPublishModal(false);
      notify('ok', res.message);
    } else {
      notify('err', res.message);
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'fergismarrero-site-config.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (parsed && parsed.theme && parsed.header) {
          commitChange(() => ({ ...DEFAULT_SITE_CONFIG, ...parsed }));
          notify('ok', 'Configuración importada al borrador.');
        } else {
          notify('err', 'El archivo JSON no tiene el formato válido.');
        }
      } catch {
        notify('err', 'No se pudo leer el JSON.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleResetDefault = () => {
    if (!window.confirm('¿Restaurar todo el diseño a los valores originales?')) return;
    clearDraftSite();
    commitChange(() => DEFAULT_SITE_CONFIG);
    notify('ok', 'Diseño restaurado al estado inicial.');
  };

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-neutral-950 text-white">
      {/* Top Studio Bar */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-neutral-800 bg-neutral-950 px-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onExitEditor(config)}
            className="flex items-center gap-1.5 rounded-lg border border-neutral-800 px-3 py-1.5 text-xs font-medium text-neutral-300 transition hover:bg-neutral-900 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Ver web pública</span>
          </button>
          <div className="hidden sm:block">
            <span className="font-editorial text-lg tracking-wide text-amber-200">
              Fergis Marrero Studio
            </span>
            <span className="ml-2 rounded-full bg-amber-400/15 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
              Borrador en vivo
            </span>
          </div>
        </div>

        {/* Center Viewport Switch */}
        <div className="hidden items-center gap-1 rounded-lg border border-neutral-800 bg-neutral-900 p-1 md:flex">
          <button
            type="button"
            onClick={() => setViewport('desktop')}
            className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs transition ${
              viewport === 'desktop'
                ? 'bg-neutral-800 text-white'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Monitor className="h-3.5 w-3.5" />
            <span>Desktop</span>
          </button>
          <button
            type="button"
            onClick={() => setViewport('mobile')}
            className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs transition ${
              viewport === 'mobile'
                ? 'bg-neutral-800 text-white'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Smartphone className="h-3.5 w-3.5" />
            <span>Móvil</span>
          </button>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={undo}
            disabled={historyIndex <= 0}
            title="Deshacer"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-neutral-800 text-neutral-300 transition hover:bg-neutral-900 disabled:opacity-30"
          >
            <Undo2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={redo}
            disabled={historyIndex >= history.length - 1}
            title="Rehacer"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-neutral-800 text-neutral-300 transition hover:bg-neutral-900 disabled:opacity-30"
          >
            <Redo2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            title="Exportar copia de seguridad JSON"
            className="hidden h-8 w-8 items-center justify-center rounded-lg border border-neutral-800 text-neutral-300 transition hover:bg-neutral-900 sm:flex"
          >
            <Download className="h-3.5 w-3.5" />
          </button>
          <label
            title="Importar copia JSON"
            className="hidden h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-neutral-800 text-neutral-300 transition hover:bg-neutral-900 sm:flex"
          >
            <Upload className="h-3.5 w-3.5" />
            <input type="file" accept="application/json" onChange={handleImportJson} className="hidden" />
          </label>
          <button
            type="button"
            onClick={handleResetDefault}
            title="Restaurar diseño inicial"
            className="hidden h-8 w-8 items-center justify-center rounded-lg border border-neutral-800 text-neutral-300 transition hover:bg-neutral-900 sm:flex"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setShowPublishModal(true)}
            className="flex items-center gap-1.5 rounded-lg bg-amber-300 px-3.5 py-1.5 text-xs font-semibold text-neutral-950 shadow transition hover:bg-amber-200"
          >
            <Rocket className="h-3.5 w-3.5" />
            <span>Publicar a producción</span>
          </button>
        </div>
      </header>

      {/* Main Split Workspace */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Left Control Sidebar */}
        <aside className="flex w-[340px] shrink-0 flex-col border-r border-neutral-800 bg-neutral-950 lg:w-[390px]">
          {/* Sidebar Mode Tabs */}
          <div className="grid grid-cols-3 border-b border-neutral-800 p-2">
            <button
              type="button"
              onClick={() => setActiveTab('theme')}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-medium transition ${
                activeTab === 'theme'
                  ? 'bg-neutral-800 text-amber-200'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <Palette className="h-3.5 w-3.5" />
              <span>Estilos</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('sections')}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-medium transition ${
                activeTab === 'sections'
                  ? 'bg-neutral-800 text-amber-200'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              <span>Secciones</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('content')}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-medium transition ${
                activeTab === 'content'
                  ? 'bg-neutral-800 text-amber-200'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <Sliders className="h-3.5 w-3.5" />
              <span>Contenido</span>
            </button>
          </div>

          {/* Sidebar Scroll Area */}
          <div className="flex-1 space-y-5 overflow-y-auto p-4">
            {/* TAB 1: THEME & PRESETS */}
            {activeTab === 'theme' && (
              <>
                <div>
                  <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-neutral-400">
                    Temas listos con 1 clic
                  </h3>
                  <div className="mt-2.5 space-y-2">
                    {THEME_PRESETS.map((preset) => {
                      const active = config.theme.id === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => commitChange((prev) => ({ ...prev, theme: { ...preset } }))}
                          className={`flex w-full items-center justify-between rounded-xl border p-3 text-left transition ${
                            active
                              ? 'border-amber-300 bg-amber-300/10'
                              : 'border-neutral-800 bg-neutral-900/60 hover:border-neutral-700'
                          }`}
                        >
                          <div>
                            <p className="text-xs font-semibold text-white">{preset.name}</p>
                            <div className="mt-1.5 flex items-center gap-1.5">
                              {[
                                preset.background,
                                preset.text,
                                preset.pillBg,
                                preset.accent,
                                preset.announcementBg,
                              ].map((c, idx) => (
                                <span
                                  key={idx}
                                  className="h-4 w-4 rounded-full border border-white/25"
                                  style={{ backgroundColor: c }}
                                />
                              ))}
                            </div>
                          </div>
                          {active && <Check className="h-4 w-4 text-amber-300" />}
                        </button>
                      );
                    })}

                    {/* Saved Custom Palettes */}
                    {(config.customPalettes || []).map((palette) => {
                      const active = config.theme.id === palette.id;
                      return (
                        <div
                          key={palette.id}
                          className={`flex w-full items-center justify-between gap-2 rounded-xl border p-3 transition ${
                            active
                              ? 'border-amber-300 bg-amber-300/10'
                              : 'border-neutral-800 bg-neutral-900/60 hover:border-neutral-700'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() =>
                              commitChange((prev) => ({ ...prev, theme: { ...palette } }))
                            }
                            className="min-w-0 flex-1 text-left"
                          >
                            <p className="truncate text-xs font-semibold text-white">
                              {palette.name}
                            </p>
                            <div className="mt-1.5 flex items-center gap-1.5">
                              {[
                                palette.background,
                                palette.text,
                                palette.pillBg,
                                palette.accent,
                                palette.announcementBg,
                              ].map((c, idx) => (
                                <span
                                  key={idx}
                                  className="h-4 w-4 rounded-full border border-white/25"
                                  style={{ backgroundColor: c }}
                                />
                              ))}
                            </div>
                          </button>
                          <div className="flex items-center gap-1.5">
                            {active && <Check className="h-4 w-4 text-amber-300" />}
                            <button
                              type="button"
                              title="Eliminar paleta"
                              onClick={() =>
                                commitChange((prev) => ({
                                  ...prev,
                                  customPalettes: (prev.customPalettes || []).filter(
                                    (p) => p.id !== palette.id
                                  ),
                                }))
                              }
                              className="rounded p-1 text-neutral-500 transition hover:bg-neutral-800 hover:text-red-400"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Create & Save 5-Color Custom Palette */}
                  {!showPaletteCreator ? (
                    <button
                      type="button"
                      onClick={() => {
                        setNewPaletteName('');
                        setNewPaletteColors([
                          config.theme.background,
                          config.theme.text,
                          config.theme.pillBg,
                          config.theme.accent,
                          config.theme.announcementBg,
                        ]);
                        setShowPaletteCreator(true);
                      }}
                      className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-neutral-700 py-2.5 text-xs font-medium text-amber-200 transition hover:border-amber-300 hover:bg-amber-300/5"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Agregar mi paleta (5 colores)</span>
                    </button>
                  ) : (
                    <div className="mt-2.5 space-y-2.5 rounded-xl border border-amber-300/40 bg-neutral-900/90 p-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-200">
                          Nueva paleta (5 colores)
                        </span>
                        <button
                          type="button"
                          onClick={() => setShowPaletteCreator(false)}
                          className="text-[11px] text-neutral-400 hover:text-white"
                        >
                          Cerrar
                        </button>
                      </div>

                      <TextField
                        label="Nombre de la paleta"
                        value={newPaletteName}
                        onChange={setNewPaletteName}
                        placeholder="Ej. Luna Rosa, Oro Celestial..."
                      />

                      <div className="space-y-1.5">
                        {[
                          { idx: 0, label: '1. Fondo principal' },
                          { idx: 1, label: '2. Texto principal' },
                          { idx: 2, label: '3. Menú píldora / botón' },
                          { idx: 3, label: '4. Color acento (reseñas)' },
                          { idx: 4, label: '5. Barra superior' },
                        ].map(({ idx, label }) => (
                          <ColorField
                            key={idx}
                            label={label}
                            value={newPaletteColors[idx]}
                            onChange={(val) => {
                              const next = [...newPaletteColors] as [
                                string,
                                string,
                                string,
                                string,
                                string,
                              ];
                              next[idx] = val;
                              setNewPaletteColors(next);
                            }}
                          />
                        ))}
                      </div>

                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            const created = buildThemeFromFiveColors(
                              newPaletteName,
                              newPaletteColors,
                              config.theme
                            );
                            commitChange((prev) => ({
                              ...prev,
                              theme: created,
                              customPalettes: [...(prev.customPalettes || []), created],
                            }));
                            setShowPaletteCreator(false);
                            notify('ok', `Paleta "${created.name}" guardada y aplicada.`);
                          }}
                          className="flex-1 rounded-lg bg-amber-300 py-2 text-xs font-semibold text-neutral-950 transition hover:bg-amber-200"
                        >
                          Guardar y aplicar paleta
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-2 border-t border-neutral-800 pt-4">
                  <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-neutral-400">
                    Tipografía Editorial (Títulos)
                  </h3>
                  <div className="grid grid-cols-1 gap-1.5">
                    {(['Instrument Serif', 'Cormorant Garamond', 'Playfair Display'] as const).map(
                      (font) => (
                        <button
                          key={font}
                          type="button"
                          onClick={() => updateTheme({ headingFont: font })}
                          className={`rounded-lg border px-3 py-2 text-left text-sm transition ${
                            config.theme.headingFont === font
                              ? 'border-amber-300 bg-amber-300/10 text-amber-200'
                              : 'border-neutral-800 bg-neutral-900/60 text-neutral-300 hover:border-neutral-700'
                          }`}
                          style={{ fontFamily: `'${font}', Georgia, serif` }}
                        >
                          {font} — Fergis Marrero
                        </button>
                      )
                    )}
                  </div>
                </div>

                <div className="space-y-2 border-t border-neutral-800 pt-4">
                  <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-neutral-400">
                    Personalizar colores manualmente
                  </h3>
                  <ColorField
                    label="Fondo principal"
                    value={config.theme.background}
                    onChange={(background) => updateTheme({ id: 'custom', background })}
                  />
                  <ColorField
                    label="Superficie / Tarjetas"
                    value={config.theme.surface}
                    onChange={(surface) => updateTheme({ id: 'custom', surface })}
                  />
                  <ColorField
                    label="Texto principal"
                    value={config.theme.text}
                    onChange={(text) => updateTheme({ id: 'custom', text })}
                  />
                  <ColorField
                    label="Texto secundario"
                    value={config.theme.mutedText}
                    onChange={(mutedText) => updateTheme({ id: 'custom', mutedText })}
                  />
                  <ColorField
                    label="Color acento (reseñas/badges)"
                    value={config.theme.accent}
                    onChange={(accent) => updateTheme({ id: 'custom', accent })}
                  />
                  <ColorField
                    label="Texto sobre acento"
                    value={config.theme.accentText}
                    onChange={(accentText) => updateTheme({ id: 'custom', accentText })}
                  />
                  <ColorField
                    label="Píldora del menú"
                    value={config.theme.pillBg}
                    onChange={(pillBg) => updateTheme({ id: 'custom', pillBg })}
                  />
                  <ColorField
                    label="Barra superior"
                    value={config.theme.announcementBg}
                    onChange={(announcementBg) => updateTheme({ id: 'custom', announcementBg })}
                  />
                  <ColorField
                    label="Texto sobre Hero"
                    value={config.theme.heroText}
                    onChange={(heroText) => updateTheme({ id: 'custom', heroText })}
                  />
                </div>
              </>
            )}

            {/* TAB 2: SECTIONS ORDER & VISIBILITY */}
            {activeTab === 'sections' && (
              <div className="space-y-2">
                <p className="text-xs text-neutral-400">
                  Oculta, reordena o haz clic en cualquier sección para editar sus textos y fotos.
                </p>

                {config.sectionOrder.map((secId, idx) => {
                  const isHidden = config.hiddenSections.includes(secId);
                  return (
                    <div
                      key={secId}
                      className={`flex items-center justify-between gap-2 rounded-xl border p-2.5 transition ${
                        selectedPanel === secId
                          ? 'border-amber-300/70 bg-amber-300/10'
                          : 'border-neutral-800 bg-neutral-900/60'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedPanel(secId);
                          setActiveTab('content');
                        }}
                        className={`min-w-0 flex-1 truncate text-left text-xs font-medium ${
                          isHidden ? 'text-neutral-500 line-through' : 'text-white'
                        }`}
                      >
                        {SECTION_LABELS[secId]}
                      </button>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveSection(secId, -1)}
                          className="rounded p-1 text-neutral-400 hover:bg-neutral-800 hover:text-white disabled:opacity-25"
                          title="Subir sección"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === config.sectionOrder.length - 1}
                          onClick={() => moveSection(secId, 1)}
                          className="rounded p-1 text-neutral-400 hover:bg-neutral-800 hover:text-white disabled:opacity-25"
                          title="Bajar sección"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleSectionVisibility(secId)}
                          className="rounded p-1 text-neutral-400 hover:bg-neutral-800 hover:text-white"
                          title={isHidden ? 'Mostrar sección' : 'Ocultar sección'}
                        >
                          {isHidden ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                        </button>
                      </div>
                    </div>
                  );
                })}

                <div className="border-t border-neutral-800 pt-3">
                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-neutral-400">
                    Elementos globales
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {EXTRA_PANELS.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          setSelectedPanel(p.id);
                          setActiveTab('content');
                        }}
                        className="rounded-lg border border-neutral-800 bg-neutral-900/60 px-2.5 py-2 text-left text-xs text-neutral-200 transition hover:border-amber-300/60"
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: CONTEXTUAL CONTENT EDITOR */}
            {activeTab === 'content' && (
              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.14em] text-neutral-400">
                    Editando bloque
                  </label>
                  <select
                    value={selectedPanel}
                    onChange={(e) => setSelectedPanel(e.target.value as ContentPanelId)}
                    className="w-full rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-2 text-xs font-medium text-white outline-none focus:border-amber-400"
                  >
                    <optgroup label="Elementos globales">
                      {EXTRA_PANELS.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.label}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="Secciones de la página">
                      {config.sectionOrder.map((id) => (
                        <option key={id} value={id}>
                          {SECTION_LABELS[id]}
                        </option>
                      ))}
                    </optgroup>
                  </select>
                </div>

                {/* ANNOUNCEMENT BAR */}
                {selectedPanel === 'announcement' && (
                  <div className="space-y-3">
                    <label className="flex items-center gap-2 text-xs text-neutral-200">
                      <input
                        type="checkbox"
                        checked={config.announcement.enabled}
                        onChange={(e) =>
                          commitChange((p) => ({
                            ...p,
                            announcement: { ...p.announcement, enabled: e.target.checked },
                          }))
                        }
                      />
                      <span>Mostrar barra superior de anuncios</span>
                    </label>
                    {config.announcement.messages.map((msg, idx) => (
                      <div key={idx} className="flex items-end gap-1.5">
                        <div className="flex-1">
                          <TextField
                            label={`Mensaje ${idx + 1}`}
                            value={msg}
                            onChange={(val) =>
                              commitChange((p) => {
                                const messages = [...p.announcement.messages];
                                messages[idx] = val;
                                return { ...p, announcement: { ...p.announcement, messages } };
                              })
                            }
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            commitChange((p) => ({
                              ...p,
                              announcement: {
                                ...p.announcement,
                                messages: p.announcement.messages.filter((_, i) => i !== idx),
                              },
                            }))
                          }
                          className="mb-1 rounded-lg border border-neutral-800 p-2 text-neutral-400 hover:text-red-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() =>
                        commitChange((p) => ({
                          ...p,
                          announcement: {
                            ...p.announcement,
                            messages: [...p.announcement.messages, 'Nuevo anuncio astral ✨'],
                          },
                        }))
                      }
                      className="flex w-full items-center justify-center gap-1 rounded-lg border border-dashed border-neutral-700 py-2 text-xs text-neutral-300 hover:border-amber-300"
                    >
                      <Plus className="h-3.5 w-3.5" /> Añadir mensaje
                    </button>
                  </div>
                )}

                {/* HEADER */}
                {selectedPanel === 'header' && (
                  <div className="space-y-3">
                    <TextField
                      label="Nombre / Logo"
                      value={config.header.brandName}
                      onChange={(brandName) =>
                        commitChange((p) => ({ ...p, header: { ...p.header, brandName } }))
                      }
                    />
                    <TextField
                      label="Etiqueta del menú desplegable"
                      value={config.header.shopLabel}
                      onChange={(shopLabel) =>
                        commitChange((p) => ({ ...p, header: { ...p.header, shopLabel } }))
                      }
                    />
                    <TextField
                      label="Enlace destacado"
                      value={config.header.highlightLinkLabel}
                      onChange={(highlightLinkLabel) =>
                        commitChange((p) => ({
                          ...p,
                          header: { ...p.header, highlightLinkLabel },
                        }))
                      }
                    />
                    <TextField
                      label="Botón principal del header"
                      value={config.header.primaryActionLabel}
                      onChange={(primaryActionLabel) =>
                        commitChange((p) => ({
                          ...p,
                          header: { ...p.header, primaryActionLabel },
                        }))
                      }
                    />
                    <TextField
                      label="URL botón principal (ej. PayPal / Calendly / #servicios)"
                      value={config.header.primaryActionHref}
                      onChange={(primaryActionHref) =>
                        commitChange((p) => ({
                          ...p,
                          header: { ...p.header, primaryActionHref },
                        }))
                      }
                    />
                    <ImageField
                      label="Foto destacada del mega-menú"
                      value={config.header.featuredImage}
                      onChange={(featuredImage) =>
                        commitChange((p) => ({ ...p, header: { ...p.header, featuredImage } }))
                      }
                      passcode={passcode}
                    />
                  </div>
                )}

                {/* WELCOME MODAL */}
                {selectedPanel === 'welcomeModal' && (
                  <div className="space-y-3">
                    <label className="flex items-center gap-2 text-xs text-neutral-200">
                      <input
                        type="checkbox"
                        checked={config.welcomeModal.enabled}
                        onChange={(e) =>
                          commitChange((p) => ({
                            ...p,
                            welcomeModal: { ...p.welcomeModal, enabled: e.target.checked },
                          }))
                        }
                      />
                      <span>Activar ventana de bienvenida al entrar</span>
                    </label>
                    <TextField
                      label="Título"
                      value={config.welcomeModal.title}
                      onChange={(title) =>
                        commitChange((p) => ({
                          ...p,
                          welcomeModal: { ...p.welcomeModal, title },
                        }))
                      }
                    />
                    <TextAreaField
                      label="Subtítulo"
                      value={config.welcomeModal.subtitle}
                      onChange={(subtitle) =>
                        commitChange((p) => ({
                          ...p,
                          welcomeModal: { ...p.welcomeModal, subtitle },
                        }))
                      }
                    />
                    <TextField
                      label="Texto botón CTA"
                      value={config.welcomeModal.ctaLabel}
                      onChange={(ctaLabel) =>
                        commitChange((p) => ({
                          ...p,
                          welcomeModal: { ...p.welcomeModal, ctaLabel },
                        }))
                      }
                    />
                    <ImageField
                      label="Imagen lateral"
                      value={config.welcomeModal.image}
                      onChange={(image) =>
                        commitChange((p) => ({
                          ...p,
                          welcomeModal: { ...p.welcomeModal, image },
                        }))
                      }
                      passcode={passcode}
                    />
                  </div>
                )}

                {/* HERO SLIDES */}
                {selectedPanel === 'hero' && (
                  <div className="space-y-4">
                    {config.heroSlides.map((slide, idx) => (
                      <div
                        key={slide.id}
                        className="space-y-2.5 rounded-xl border border-neutral-800 bg-neutral-900/50 p-3"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-amber-200">
                            Slide {idx + 1} · {slide.label}
                          </span>
                          {config.heroSlides.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                commitChange((p) => ({
                                  ...p,
                                  heroSlides: p.heroSlides.filter((_, i) => i !== idx),
                                }))
                              }
                              className="text-neutral-400 hover:text-red-400"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                        <TextField
                          label="Botón lateral"
                          value={slide.label}
                          onChange={(label) =>
                            commitChange((p) => {
                              const heroSlides = [...p.heroSlides];
                              heroSlides[idx] = { ...slide, label };
                              return { ...p, heroSlides };
                            })
                          }
                        />
                        <TextField
                          label="Eyebrow superior"
                          value={slide.eyebrow}
                          onChange={(eyebrow) =>
                            commitChange((p) => {
                              const heroSlides = [...p.heroSlides];
                              heroSlides[idx] = { ...slide, eyebrow };
                              return { ...p, heroSlides };
                            })
                          }
                        />
                        <TextField
                          label="Titular principal"
                          value={slide.title}
                          onChange={(title) =>
                            commitChange((p) => {
                              const heroSlides = [...p.heroSlides];
                              heroSlides[idx] = { ...slide, title };
                              return { ...p, heroSlides };
                            })
                          }
                        />
                        <TextField
                          label="Botón CTA"
                          value={slide.ctaLabel}
                          onChange={(ctaLabel) =>
                            commitChange((p) => {
                              const heroSlides = [...p.heroSlides];
                              heroSlides[idx] = { ...slide, ctaLabel };
                              return { ...p, heroSlides };
                            })
                          }
                        />
                        <ImageField
                          label="Imagen de fondo"
                          value={slide.image}
                          onChange={(image) =>
                            commitChange((p) => {
                              const heroSlides = [...p.heroSlides];
                              heroSlides[idx] = { ...slide, image };
                              return { ...p, heroSlides };
                            })
                          }
                          passcode={passcode}
                        />
                      </div>
                    ))}
                  </div>
                )}

                {/* SERVICES CAROUSEL */}
                {selectedPanel === 'services' && (
                  <div className="space-y-4">
                    <TextField
                      label="Título de sección"
                      value={config.services.title}
                      onChange={(title) =>
                        commitChange((p) => ({ ...p, services: { ...p.services, title } }))
                      }
                    />
                    <TextAreaField
                      label="Subtítulo"
                      rows={2}
                      value={config.services.subtitle}
                      onChange={(subtitle) =>
                        commitChange((p) => ({ ...p, services: { ...p.services, subtitle } }))
                      }
                    />
                    {config.services.items.map((item, idx) => (
                      <div
                        key={item.id}
                        className="space-y-2 rounded-xl border border-neutral-800 bg-neutral-900/50 p-3"
                      >
                        <div className="flex items-center justify-between">
                          <span className="truncate text-xs font-semibold text-amber-200">
                            {item.title || `Sesión ${idx + 1}`}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              commitChange((p) => ({
                                ...p,
                                services: {
                                  ...p.services,
                                  items: p.services.items.filter((_, i) => i !== idx),
                                },
                              }))
                            }
                            className="text-neutral-400 hover:text-red-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <TextField
                          label="Nombre"
                          value={item.title}
                          onChange={(title) =>
                            commitChange((p) => {
                              const items = [...p.services.items];
                              items[idx] = { ...item, title };
                              return { ...p, services: { ...p.services, items } };
                            })
                          }
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <TextField
                            label="Precio"
                            value={item.price}
                            onChange={(price) =>
                              commitChange((p) => {
                                const items = [...p.services.items];
                                items[idx] = { ...item, price };
                                return { ...p, services: { ...p.services, items } };
                              })
                            }
                          />
                          <TextField
                            label="Badge (opcional)"
                            value={item.badge || ''}
                            onChange={(badge) =>
                              commitChange((p) => {
                                const items = [...p.services.items];
                                items[idx] = { ...item, badge };
                                return { ...p, services: { ...p.services, items } };
                              })
                            }
                          />
                        </div>
                        <TextField
                          label="Descripción corta"
                          value={item.subtitle}
                          onChange={(subtitle) =>
                            commitChange((p) => {
                              const items = [...p.services.items];
                              items[idx] = { ...item, subtitle };
                              return { ...p, services: { ...p.services, items } };
                            })
                          }
                        />
                        <TextField
                          label="Enlace de reserva / PayPal"
                          value={item.ctaHref}
                          onChange={(ctaHref) =>
                            commitChange((p) => {
                              const items = [...p.services.items];
                              items[idx] = { ...item, ctaHref };
                              return { ...p, services: { ...p.services, items } };
                            })
                          }
                        />
                        <ImageField
                          label="Foto"
                          value={item.image}
                          onChange={(image) =>
                            commitChange((p) => {
                              const items = [...p.services.items];
                              items[idx] = { ...item, image };
                              return { ...p, services: { ...p.services, items } };
                            })
                          }
                          passcode={passcode}
                        />
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() =>
                        commitChange((p) => ({
                          ...p,
                          services: {
                            ...p.services,
                            items: [
                              ...p.services.items,
                              {
                                id: `srv-${Date.now()}`,
                                title: 'Nueva Sesión Astrológica',
                                subtitle: '60 min · Zoom en vivo',
                                price: '$110.00 USD',
                                badge: 'Nuevo',
                                ctaLabel: 'Reservar',
                                ctaHref: 'https://fergismarrero.com',
                                image: '/images/service-natal.jpg',
                              },
                            ],
                          },
                        }))
                      }
                      className="flex w-full items-center justify-center gap-1 rounded-lg border border-dashed border-neutral-700 py-2 text-xs text-neutral-300 hover:border-amber-300"
                    >
                      <Plus className="h-3.5 w-3.5" /> Añadir sesión
                    </button>
                  </div>
                )}

                {/* FOUNDER NOTE */}
                {selectedPanel === 'founderNote' && (
                  <div className="space-y-3">
                    <TextField
                      label="Eyebrow"
                      value={config.founderNote.eyebrow}
                      onChange={(eyebrow) =>
                        commitChange((p) => ({
                          ...p,
                          founderNote: { ...p.founderNote, eyebrow },
                        }))
                      }
                    />
                    <TextField
                      label="Titular (animado palabra a palabra)"
                      value={config.founderNote.title}
                      onChange={(title) =>
                        commitChange((p) => ({
                          ...p,
                          founderNote: { ...p.founderNote, title },
                        }))
                      }
                    />
                    <TextAreaField
                      label="Mensaje personal"
                      rows={5}
                      value={config.founderNote.body}
                      onChange={(body) =>
                        commitChange((p) => ({
                          ...p,
                          founderNote: { ...p.founderNote, body },
                        }))
                      }
                    />
                    <TextField
                      label="Firma"
                      value={config.founderNote.signatureText}
                      onChange={(signatureText) =>
                        commitChange((p) => ({
                          ...p,
                          founderNote: { ...p.founderNote, signatureText },
                        }))
                      }
                    />
                    <ImageField
                      label="Retrato de Fergis"
                      value={config.founderNote.image}
                      onChange={(image) =>
                        commitChange((p) => ({
                          ...p,
                          founderNote: { ...p.founderNote, image },
                        }))
                      }
                      passcode={passcode}
                    />
                  </div>
                )}

                {/* METHOD BANNER */}
                {selectedPanel === 'methodBanner' && (
                  <div className="space-y-3">
                    <TextField
                      label="Eyebrow"
                      value={config.methodBanner.eyebrow}
                      onChange={(eyebrow) =>
                        commitChange((p) => ({
                          ...p,
                          methodBanner: { ...p.methodBanner, eyebrow },
                        }))
                      }
                    />
                    <TextField
                      label="Título"
                      value={config.methodBanner.title}
                      onChange={(title) =>
                        commitChange((p) => ({
                          ...p,
                          methodBanner: { ...p.methodBanner, title },
                        }))
                      }
                    />
                    <TextField
                      label="Texto del sello circular"
                      value={config.methodBanner.badgeText}
                      onChange={(badgeText) =>
                        commitChange((p) => ({
                          ...p,
                          methodBanner: { ...p.methodBanner, badgeText },
                        }))
                      }
                    />
                    <TextAreaField
                      label="Descripción"
                      value={config.methodBanner.body}
                      onChange={(body) =>
                        commitChange((p) => ({
                          ...p,
                          methodBanner: { ...p.methodBanner, body },
                        }))
                      }
                    />
                    <TextField
                      label="Texto del botón"
                      value={config.methodBanner.ctaLabel}
                      onChange={(ctaLabel) =>
                        commitChange((p) => ({
                          ...p,
                          methodBanner: { ...p.methodBanner, ctaLabel },
                        }))
                      }
                    />
                    <ImageField
                      label="Foto de fondo"
                      value={config.methodBanner.image}
                      onChange={(image) =>
                        commitChange((p) => ({
                          ...p,
                          methodBanner: { ...p.methodBanner, image },
                        }))
                      }
                      passcode={passcode}
                    />
                  </div>
                )}

                {/* COMMUNITY */}
                {selectedPanel === 'community' && (
                  <div className="space-y-3">
                    <TextField
                      label="Eyebrow"
                      value={config.community.eyebrow}
                      onChange={(eyebrow) =>
                        commitChange((p) => ({ ...p, community: { ...p.community, eyebrow } }))
                      }
                    />
                    <TextField
                      label="Título"
                      value={config.community.title}
                      onChange={(title) =>
                        commitChange((p) => ({ ...p, community: { ...p.community, title } }))
                      }
                    />
                    <TextAreaField
                      label="Descripción"
                      value={config.community.body}
                      onChange={(body) =>
                        commitChange((p) => ({ ...p, community: { ...p.community, body } }))
                      }
                    />
                    {config.community.items.map((reel, idx) => (
                      <div
                        key={reel.id}
                        className="space-y-2 rounded-xl border border-neutral-800 bg-neutral-900/50 p-3"
                      >
                        <TextField
                          label={`Usuario ${idx + 1}`}
                          value={reel.handle}
                          onChange={(handle) =>
                            commitChange((p) => {
                              const items = [...p.community.items];
                              items[idx] = { ...reel, handle };
                              return { ...p, community: { ...p.community, items } };
                            })
                          }
                        />
                        <TextField
                          label="Frase"
                          value={reel.caption}
                          onChange={(caption) =>
                            commitChange((p) => {
                              const items = [...p.community.items];
                              items[idx] = { ...reel, caption };
                              return { ...p, community: { ...p.community, items } };
                            })
                          }
                        />
                        <ImageField
                          label="Imagen / Portada"
                          value={reel.image}
                          onChange={(image) =>
                            commitChange((p) => {
                              const items = [...p.community.items];
                              items[idx] = { ...reel, image };
                              return { ...p, community: { ...p.community, items } };
                            })
                          }
                          passcode={passcode}
                        />
                      </div>
                    ))}
                  </div>
                )}

                {/* TESTIMONY */}
                {selectedPanel === 'testimony' && (
                  <div className="space-y-3">
                    <TextField
                      label="Título"
                      value={config.testimony.title}
                      onChange={(title) =>
                        commitChange((p) => ({ ...p, testimony: { ...p.testimony, title } }))
                      }
                    />
                    <TextAreaField
                      label="Historia"
                      rows={4}
                      value={config.testimony.body}
                      onChange={(body) =>
                        commitChange((p) => ({ ...p, testimony: { ...p.testimony, body } }))
                      }
                    />
                    <TextField
                      label="Firma"
                      value={config.testimony.signature}
                      onChange={(signature) =>
                        commitChange((p) => ({ ...p, testimony: { ...p.testimony, signature } }))
                      }
                    />
                    <ImageField
                      label="Foto Antes (izquierda)"
                      value={config.testimony.beforeImage}
                      onChange={(beforeImage) =>
                        commitChange((p) => ({
                          ...p,
                          testimony: { ...p.testimony, beforeImage },
                        }))
                      }
                      passcode={passcode}
                    />
                    <ImageField
                      label="Foto Después (derecha)"
                      value={config.testimony.afterImage}
                      onChange={(afterImage) =>
                        commitChange((p) => ({
                          ...p,
                          testimony: { ...p.testimony, afterImage },
                        }))
                      }
                      passcode={passcode}
                    />
                  </div>
                )}

                {/* MARQUEE */}
                {selectedPanel === 'marquee' && (
                  <div className="space-y-3">
                    <TextField
                      label="Texto deslizante"
                      value={config.marquee.text}
                      onChange={(text) =>
                        commitChange((p) => ({ ...p, marquee: { ...p.marquee, text } }))
                      }
                    />
                    <label className="block space-y-1">
                      <span className="text-[11px] font-medium text-neutral-400">
                        Velocidad ({config.marquee.speedSeconds}s por vuelta)
                      </span>
                      <input
                        type="range"
                        min={10}
                        max={60}
                        value={config.marquee.speedSeconds}
                        onChange={(e) =>
                          commitChange((p) => ({
                            ...p,
                            marquee: { ...p.marquee, speedSeconds: Number(e.target.value) },
                          }))
                        }
                        className="w-full accent-amber-300"
                      />
                    </label>
                  </div>
                )}

                {/* VALUES */}
                {selectedPanel === 'values' && (
                  <div className="space-y-3">
                    <TextField
                      label="Eyebrow"
                      value={config.values.eyebrow}
                      onChange={(eyebrow) =>
                        commitChange((p) => ({ ...p, values: { ...p.values, eyebrow } }))
                      }
                    />
                    {config.values.items.map((val, idx) => (
                      <div
                        key={val.id}
                        className="space-y-2 rounded-xl border border-neutral-800 bg-neutral-900/50 p-3"
                      >
                        <TextField
                          label={`Título pilar ${idx + 1}`}
                          value={val.title}
                          onChange={(title) =>
                            commitChange((p) => {
                              const items = [...p.values.items];
                              items[idx] = { ...val, title };
                              return { ...p, values: { ...p.values, items } };
                            })
                          }
                        />
                        <TextAreaField
                          label="Descripción"
                          rows={3}
                          value={val.description}
                          onChange={(description) =>
                            commitChange((p) => {
                              const items = [...p.values.items];
                              items[idx] = { ...val, description };
                              return { ...p, values: { ...p.values, items } };
                            })
                          }
                        />
                        <ImageField
                          label="Imagen"
                          value={val.image}
                          onChange={(image) =>
                            commitChange((p) => {
                              const items = [...p.values.items];
                              items[idx] = { ...val, image };
                              return { ...p, values: { ...p.values, items } };
                            })
                          }
                          passcode={passcode}
                        />
                      </div>
                    ))}
                  </div>
                )}

                {/* BEFORE & AFTER EDITORIAL */}
                {selectedPanel === 'beforeAfter' && (
                  <div className="space-y-3">
                    <TextField
                      label="Eyebrow"
                      value={config.beforeAfter.eyebrow}
                      onChange={(eyebrow) =>
                        commitChange((p) => ({
                          ...p,
                          beforeAfter: { ...p.beforeAfter, eyebrow },
                        }))
                      }
                    />
                    <TextField
                      label="Título"
                      value={config.beforeAfter.title}
                      onChange={(title) =>
                        commitChange((p) => ({
                          ...p,
                          beforeAfter: { ...p.beforeAfter, title },
                        }))
                      }
                    />
                    <TextField
                      label="Pie de foto 01"
                      value={config.beforeAfter.leftCaption}
                      onChange={(leftCaption) =>
                        commitChange((p) => ({
                          ...p,
                          beforeAfter: { ...p.beforeAfter, leftCaption },
                        }))
                      }
                    />
                    <ImageField
                      label="Foto 01"
                      value={config.beforeAfter.leftImage}
                      onChange={(leftImage) =>
                        commitChange((p) => ({
                          ...p,
                          beforeAfter: { ...p.beforeAfter, leftImage },
                        }))
                      }
                      passcode={passcode}
                    />
                    <TextField
                      label="Pie de foto 02"
                      value={config.beforeAfter.rightCaption}
                      onChange={(rightCaption) =>
                        commitChange((p) => ({
                          ...p,
                          beforeAfter: { ...p.beforeAfter, rightCaption },
                        }))
                      }
                    />
                    <ImageField
                      label="Foto 02"
                      value={config.beforeAfter.rightImage}
                      onChange={(rightImage) =>
                        commitChange((p) => ({
                          ...p,
                          beforeAfter: { ...p.beforeAfter, rightImage },
                        }))
                      }
                      passcode={passcode}
                    />
                    <TextAreaField
                      label="Texto inferior"
                      value={config.beforeAfter.description}
                      onChange={(description) =>
                        commitChange((p) => ({
                          ...p,
                          beforeAfter: { ...p.beforeAfter, description },
                        }))
                      }
                    />
                  </div>
                )}

                {/* REVIEWS */}
                {selectedPanel === 'reviews' && (
                  <div className="space-y-3">
                    <TextField
                      label="Título"
                      value={config.reviews.title}
                      onChange={(title) =>
                        commitChange((p) => ({ ...p, reviews: { ...p.reviews, title } }))
                      }
                    />
                    <TextField
                      label="Subtítulo"
                      value={config.reviews.subtitle}
                      onChange={(subtitle) =>
                        commitChange((p) => ({ ...p, reviews: { ...p.reviews, subtitle } }))
                      }
                    />
                    {config.reviews.items.map((rev, idx) => (
                      <div
                        key={rev.id}
                        className="space-y-2 rounded-xl border border-neutral-800 bg-neutral-900/50 p-3"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-amber-200">{rev.handle}</span>
                          <button
                            type="button"
                            onClick={() =>
                              commitChange((p) => ({
                                ...p,
                                reviews: {
                                  ...p.reviews,
                                  items: p.reviews.items.filter((_, i) => i !== idx),
                                },
                              }))
                            }
                            className="text-neutral-400 hover:text-red-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <TextField
                          label="Sesión"
                          value={rev.serviceName}
                          onChange={(serviceName) =>
                            commitChange((p) => {
                              const items = [...p.reviews.items];
                              items[idx] = { ...rev, serviceName };
                              return { ...p, reviews: { ...p.reviews, items } };
                            })
                          }
                        />
                        <TextAreaField
                          label="Testimonio"
                          rows={3}
                          value={rev.quote}
                          onChange={(quote) =>
                            commitChange((p) => {
                              const items = [...p.reviews.items];
                              items[idx] = { ...rev, quote };
                              return { ...p, reviews: { ...p.reviews, items } };
                            })
                          }
                        />
                        <TextField
                          label="Usuario (@)"
                          value={rev.handle}
                          onChange={(handle) =>
                            commitChange((p) => {
                              const items = [...p.reviews.items];
                              items[idx] = { ...rev, handle };
                              return { ...p, reviews: { ...p.reviews, items } };
                            })
                          }
                        />
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() =>
                        commitChange((p) => ({
                          ...p,
                          reviews: {
                            ...p.reviews,
                            items: [
                              ...p.reviews.items,
                              {
                                id: `rev-${Date.now()}`,
                                serviceName: 'Carta Natal',
                                quote: '“Una experiencia profundamente reveladora y cálida.”',
                                rating: 5,
                                handle: '@nueva_clienta',
                                serviceThumb: '/images/service-natal.jpg',
                                servicePrice: 'Desde $145.00',
                                serviceHref: '#servicios',
                              },
                            ],
                          },
                        }))
                      }
                      className="flex w-full items-center justify-center gap-1 rounded-lg border border-dashed border-neutral-700 py-2 text-xs text-neutral-300 hover:border-amber-300"
                    >
                      <Plus className="h-3.5 w-3.5" /> Añadir reseña
                    </button>
                  </div>
                )}

                {/* FOOTER */}
                {selectedPanel === 'footer' && (
                  <div className="space-y-3">
                    <ImageField
                      label="Foto de fondo del footer"
                      value={config.footer.backgroundImage}
                      onChange={(backgroundImage) =>
                        commitChange((p) => ({ ...p, footer: { ...p.footer, backgroundImage } }))
                      }
                      passcode={passcode}
                    />
                    <TextField
                      label="Título caja newsletter"
                      value={config.footer.newsletterHeading}
                      onChange={(newsletterHeading) =>
                        commitChange((p) => ({
                          ...p,
                          footer: { ...p.footer, newsletterHeading },
                        }))
                      }
                    />
                    <TextField
                      label="Instagram URL"
                      value={config.footer.instagramUrl}
                      onChange={(instagramUrl) =>
                        commitChange((p) => ({ ...p, footer: { ...p.footer, instagramUrl } }))
                      }
                    />
                    <TextField
                      label="TikTok URL"
                      value={config.footer.tiktokUrl}
                      onChange={(tiktokUrl) =>
                        commitChange((p) => ({ ...p, footer: { ...p.footer, tiktokUrl } }))
                      }
                    />
                    <TextField
                      label="Texto Copyright"
                      value={config.footer.copyrightText}
                      onChange={(copyrightText) =>
                        commitChange((p) => ({ ...p, footer: { ...p.footer, copyrightText } }))
                      }
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        </aside>

        {/* Right Live Preview Pane */}
        <section className="flex flex-1 justify-center overflow-y-auto bg-neutral-900 p-3 sm:p-5">
          <div
            className={`h-fit overflow-hidden rounded-2xl border border-neutral-800 shadow-2xl transition-all duration-300 ${
              viewport === 'mobile' ? 'w-[390px]' : 'w-full'
            }`}
          >
            <SiteRenderer
              config={config}
              isEditorPreview
              selectedSection={selectedPanel}
              onSelectSection={(sec) => {
                setSelectedPanel(sec as ContentPanelId);
                setActiveTab('content');
              }}
            />
          </div>
        </section>
      </div>

      {/* Publish to Production Modal */}
      {showPublishModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-neutral-800 bg-neutral-950 p-6 shadow-2xl">
            <div className="flex items-center gap-2 text-amber-300">
              <Lock className="h-4 w-4" />
              <h3 className="font-editorial text-2xl text-white">Publicar en Fergismarrero.com</h3>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-neutral-400">
              Todos los cambios que hiciste en textos, colores, fotos y orden de secciones se
              guardarán en producción al instante.
            </p>

            <label className="mt-4 block space-y-1">
              <span className="text-[11px] font-medium text-neutral-300">
                Clave del editor (configurada en Netlify como EDITOR_PASSCODE)
              </span>
              <input
                type="password"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Deja vacío en local o escribe tu clave"
                className="w-full rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-2 text-xs text-white outline-none focus:border-amber-300"
              />
            </label>

            <div className="mt-6 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowPublishModal(false)}
                className="rounded-lg border border-neutral-700 px-4 py-2 text-xs text-neutral-300 hover:bg-neutral-900"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={publishing}
                onClick={handlePublish}
                className="flex items-center gap-1.5 rounded-lg bg-amber-300 px-4 py-2 text-xs font-semibold text-neutral-950 hover:bg-amber-200 disabled:opacity-50"
              >
                <Rocket className="h-3.5 w-3.5" />
                <span>{publishing ? 'Publicando...' : 'Confirmar y publicar'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 rounded-xl px-4 py-3 text-xs font-semibold shadow-2xl ${
            toast.type === 'ok' ? 'bg-emerald-500 text-neutral-950' : 'bg-red-500 text-white'
          }`}
        >
          {toast.text}
        </div>
      )}
    </div>
  );
}
