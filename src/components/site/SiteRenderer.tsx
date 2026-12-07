import { useEffect, useState } from 'react';
import type { SectionId, SiteConfig } from '../../types/site';
import { AnnouncementBar } from './AnnouncementBar';
import { BeforeAfterEditorialSection } from './BeforeAfterEditorialSection';
import { CommunitySliderSection } from './CommunitySliderSection';
import { FounderNoteSection } from './FounderNoteSection';
import { HeroSection } from './HeroSection';
import { MarqueeSection } from './MarqueeSection';
import { MethodBannerSection } from './MethodBannerSection';
import { ReviewsCarouselSection } from './ReviewsCarouselSection';
import { ServicesCarousel } from './ServicesCarousel';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';
import { TestimonyComparisonSection } from './TestimonyComparisonSection';
import { ValuesAccordionSection } from './ValuesAccordionSection';
import { WelcomeModal } from './WelcomeModal';

interface Props {
  config: SiteConfig;
  isEditorPreview?: boolean;
  selectedSection?: string;
  onSelectSection?: (section: string) => void;
  onNavigateEditor?: () => void;
}

export function SiteRenderer({
  config,
  isEditorPreview = false,
  selectedSection,
  onSelectSection,
  onNavigateEditor,
}: Props) {
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    if (isEditorPreview || !config.welcomeModal.enabled) return;
    const seen = sessionStorage.getItem('fergis_welcome_seen');
    if (!seen) {
      const t = setTimeout(() => {
        setModalOpen(true);
        sessionStorage.setItem('fergis_welcome_seen', '1');
      }, 1800);
      return () => clearTimeout(t);
    }
  }, [isEditorPreview, config.welcomeModal.enabled]);

  const themeVars = {
    '--color-bg': config.theme.background,
    '--color-surface': config.theme.surface,
    '--color-text': config.theme.text,
    '--font-heading': `'${config.theme.headingFont}', Georgia, serif`,
    '--font-body': `'${config.theme.bodyFont}', system-ui, -apple-system, sans-serif`,
  } as React.CSSProperties;

  const hidden = new Set(config.hiddenSections);

  const wrapSection = (id: SectionId, node: React.ReactNode) => {
    if (hidden.has(id)) return null;
    if (!isEditorPreview) return <div key={id}>{node}</div>;

    const isSelected = selectedSection === id;
    return (
      <div
        key={id}
        onClick={(e) => {
          if (onSelectSection) {
            e.stopPropagation();
            onSelectSection(id);
          }
        }}
        className={`relative cursor-pointer transition-all ${
          isSelected ? 'ring-2 ring-inset ring-amber-400' : 'hover:ring-1 hover:ring-inset hover:ring-amber-300/60'
        }`}
      >
        {isSelected && (
          <span
            className={`pointer-events-none absolute left-3 z-40 rounded-full bg-amber-400 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-neutral-950 shadow ${
              id === 'hero' ? 'top-20' : 'top-3'
            }`}
          >
            Editando: {id}
          </span>
        )}
        {node}
      </div>
    );
  };

  const renderSection = (id: SectionId) => {
    switch (id) {
      case 'hero':
        return (
          <div className="relative">
            <SiteHeader
              config={config.header}
              theme={config.theme}
              services={config.services.items}
              onNavigateEditor={onNavigateEditor}
              isEditorPreview={isEditorPreview}
            />
            <HeroSection slides={config.heroSlides} theme={config.theme} />
          </div>
        );
      case 'services':
        return <ServicesCarousel config={config.services} theme={config.theme} />;
      case 'founderNote':
        return <FounderNoteSection config={config.founderNote} theme={config.theme} />;
      case 'methodBanner':
        return <MethodBannerSection config={config.methodBanner} theme={config.theme} />;
      case 'community':
        return <CommunitySliderSection config={config.community} theme={config.theme} />;
      case 'testimony':
        return <TestimonyComparisonSection config={config.testimony} theme={config.theme} />;
      case 'marquee':
        return <MarqueeSection config={config.marquee} theme={config.theme} />;
      case 'values':
        return <ValuesAccordionSection config={config.values} theme={config.theme} />;
      case 'beforeAfter':
        return <BeforeAfterEditorialSection config={config.beforeAfter} theme={config.theme} />;
      case 'reviews':
        return <ReviewsCarouselSection config={config.reviews} theme={config.theme} />;
      default:
        return null;
    }
  };

  return (
    <div
      style={themeVars}
      className="min-h-screen w-full transition-colors duration-300"
    >
      <AnnouncementBar config={config.announcement} theme={config.theme} />

      {/* If hero is hidden, still render header cleanly */}
      {hidden.has('hero') && (
        <div
          className="relative h-20"
          style={{ backgroundColor: config.theme.background }}
        >
          <SiteHeader
            config={config.header}
            theme={config.theme}
            services={config.services.items}
            onNavigateEditor={onNavigateEditor}
            isEditorPreview={isEditorPreview}
          />
        </div>
      )}

      <main>{config.sectionOrder.map((id) => wrapSection(id, renderSection(id)))}</main>

      <SiteFooter
        config={config.footer}
        theme={config.theme}
        onNavigateEditor={onNavigateEditor}
      />

      <WelcomeModal
        config={config.welcomeModal}
        theme={config.theme}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
}
