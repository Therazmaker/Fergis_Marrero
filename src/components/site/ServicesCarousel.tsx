import { useRef } from 'react';
import { ArrowLeft, ArrowRight, ExternalLink } from 'lucide-react';
import type { ServicesConfig, ThemeTokens } from '../../types/site';

interface Props {
  config: ServicesConfig;
  theme: ThemeTokens;
}

export function ServicesCarousel({ config, theme }: Props) {
  const trackRef = useRef<HTMLDivElement>(null);

  const scrollByCard = (dir: -1 | 1) => {
    if (!trackRef.current) return;
    trackRef.current.scrollBy({ left: dir * 350, behavior: 'smooth' });
  };

  return (
    <section
      id="servicios"
      className="py-16 transition-colors duration-300 sm:py-24"
      style={{ backgroundColor: theme.background, color: theme.text }}
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-10 lg:px-14">
        <div className="mb-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-editorial text-4xl leading-none tracking-tight sm:text-6xl">
              {config.title}
            </h2>
            {config.subtitle && (
              <p className="mt-2.5 max-w-xl text-sm" style={{ color: theme.mutedText }}>
                {config.subtitle}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => scrollByCard(-1)}
              className="flex h-11 w-11 items-center justify-center rounded-full border transition hover:scale-105"
              style={{
                backgroundColor: theme.text,
                color: theme.background,
                borderColor: theme.text,
              }}
              aria-label="Diapositiva anterior"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByCard(1)}
              className="flex h-11 w-11 items-center justify-center rounded-full border transition hover:scale-105"
              style={{
                backgroundColor: theme.text,
                color: theme.background,
                borderColor: theme.text,
              }}
              aria-label="Siguiente diapositiva"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Horizontal multi-card carousel with peeking right edge */}
      <div
        ref={trackRef}
        className="no-scrollbar flex gap-5 overflow-x-auto px-5 pb-4 sm:px-10 lg:px-14"
      >
        {config.items.map((item) => (
          <article
            key={item.id}
            className="group flex w-[290px] shrink-0 flex-col sm:w-[330px]"
          >
            <div
              className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl"
              style={{ backgroundColor: theme.surface }}
            >
              <img
                src={item.image}
                alt={item.title}
                className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
              />

              {/* Optional top-right accent pill badge */}
              {item.badge && (
                <span
                  className="absolute right-3.5 top-3.5 rounded-full px-3 py-1 text-[11px] font-semibold tracking-wide shadow-sm"
                  style={{
                    backgroundColor: theme.accent,
                    color: theme.accentText,
                  }}
                >
                  {item.badge}
                </span>
              )}

              {/* Floating Quick Action Button (no cart, direct link to PayPal/booking) */}
              <a
                href={item.ctaHref}
                target={item.ctaHref.startsWith('http') ? '_blank' : undefined}
                rel={item.ctaHref.startsWith('http') ? 'noreferrer' : undefined}
                className="absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-center gap-1.5 rounded-full bg-white/95 py-2.5 text-xs font-semibold tracking-wide text-neutral-950 shadow-md backdrop-blur transition hover:bg-white"
              >
                <span>{item.ctaLabel}</span>
                {item.ctaHref.startsWith('http') && <ExternalLink className="h-3 w-3 opacity-60" />}
              </a>
            </div>

            <div className="mt-3.5 flex flex-col gap-1 px-0.5">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-[15px] font-medium leading-snug">{item.title}</h3>
                <span className="shrink-0 text-sm font-semibold">{item.price}</span>
              </div>
              <p className="text-xs" style={{ color: theme.mutedText }}>
                {item.subtitle}
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
