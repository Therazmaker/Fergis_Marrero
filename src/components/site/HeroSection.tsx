import { useEffect, useState } from 'react';
import type { HeroSlide, ThemeTokens } from '../../types/site';

interface Props {
  slides: HeroSlide[];
  theme: ThemeTokens;
}

export function HeroSection({ slides, theme }: Props) {
  const [active, setActive] = useState(0);
  const safeSlides = slides.length > 0 ? slides : [];
  const current = safeSlides[active % Math.max(1, safeSlides.length)];

  useEffect(() => {
    if (safeSlides.length <= 1) return;
    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % safeSlides.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [safeSlides.length]);

  if (!current) return null;

  return (
    <section
      id="top"
      className="relative flex min-h-[88vh] w-full flex-col justify-end overflow-hidden bg-neutral-950 sm:min-h-[94vh]"
    >
      {/* Full-bleed crossfading slide imagery */}
      {safeSlides.map((slide, idx) => (
        <div
          key={slide.id}
          className={`absolute inset-0 transition-opacity duration-1000 ${
            idx === active % safeSlides.length ? 'opacity-100' : 'pointer-events-none opacity-0'
          }`}
        >
          <img
            src={slide.image}
            alt={slide.title}
            className="h-full w-full object-cover"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/35"
            style={{ opacity: Math.min(0.95, slide.overlayOpacity + 0.45) }}
          />
        </div>
      ))}

      {/* Left Vertical Slide Selector Rail (1:1 Selvian mechanic) */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-between px-5 pb-12 pt-28 sm:px-10 lg:px-14">
        <div className="my-auto flex flex-col items-start gap-3">
          {safeSlides.map((slide, idx) => {
            const isSelected = idx === active % safeSlides.length;
            return (
              <button
                key={slide.id}
                type="button"
                onClick={() => setActive(idx)}
                className={`group flex items-center gap-3 text-left transition-all ${
                  isSelected ? 'opacity-100' : 'opacity-60 hover:opacity-90'
                }`}
                style={{ color: theme.heroText }}
              >
                <span
                  className={`flex h-3.5 w-3.5 items-center justify-center rounded-full border transition-all ${
                    isSelected ? 'border-current scale-110' : 'border-current/50'
                  }`}
                >
                  {isSelected && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
                </span>
                <span className="text-xs font-medium tracking-[0.12em] uppercase sm:text-sm">
                  {slide.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Bottom Editorial Typography + Sharp Rectangular CTA */}
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl" style={{ color: theme.heroText }}>
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] opacity-90 sm:text-xs">
              {current.eyebrow}
            </p>
            <h1 className="font-editorial mt-2 text-5xl leading-[0.98] tracking-tight sm:text-7xl lg:text-[84px]">
              {current.title}
            </h1>
          </div>

          <a
            href={current.ctaHref}
            className="inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-none bg-white px-8 py-4 text-xs font-semibold uppercase tracking-[0.16em] text-neutral-950 shadow-lg transition hover:bg-neutral-100"
          >
            {current.ctaLabel}
          </a>
        </div>
      </div>
    </section>
  );
}
