import { ArrowUpRight } from 'lucide-react';
import type { ReviewsConfig, ThemeTokens } from '../../types/site';

interface Props {
  config: ReviewsConfig;
  theme: ThemeTokens;
}

export function ReviewsCarouselSection({ config, theme }: Props) {
  return (
    <section
      className="py-16 transition-colors duration-300 sm:py-24"
      style={{ backgroundColor: theme.background, color: theme.text }}
    >
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-10 px-5 sm:px-10 lg:grid-cols-12 lg:px-14">
        {/* Left Intro Column */}
        <div className="flex flex-col justify-between lg:col-span-4 lg:pr-6">
          <div>
            <h2 className="font-editorial text-5xl leading-[0.98] sm:text-6xl">
              {config.title}
            </h2>
            <p className="mt-4 text-sm leading-relaxed" style={{ color: theme.mutedText }}>
              {config.subtitle}
            </p>
          </div>

          <div className="mt-8">
            <a
              href={config.ctaHref}
              className="inline-flex items-center justify-center rounded-full px-7 py-3 text-xs font-semibold tracking-wide transition hover:opacity-90"
              style={{ backgroundColor: theme.pillBg, color: theme.pillText }}
            >
              {config.ctaLabel}
            </a>
          </div>
        </div>

        {/* Right Horizontal Scroll Track of Accent-Colored Review Cards */}
        <div className="lg:col-span-8">
          <div className="no-scrollbar flex gap-5 overflow-x-auto pb-4">
            {config.items.map((review) => (
              <article
                key={review.id}
                className="flex w-[300px] shrink-0 flex-col justify-between rounded-3xl p-6 transition-colors duration-300 sm:w-[340px] sm:p-7"
                style={{
                  backgroundColor: theme.accent,
                  color: theme.accentText,
                }}
              >
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] opacity-80">
                    {review.serviceName}
                  </p>
                  <p className="font-editorial mt-4 text-2xl leading-snug sm:text-[27px]">
                    {review.quote}
                  </p>
                </div>

                <div className="mt-8">
                  <div className="flex items-center justify-between text-xs">
                    <span className="tracking-[0.2em]" aria-label={`${review.rating} estrellas`}>
                      {'★'.repeat(Math.min(5, Math.max(1, review.rating)))}
                    </span>
                    <span className="font-medium opacity-85">{review.handle}</span>
                  </div>

                  <div className="my-4 h-px w-full bg-current opacity-25" />

                  {/* Embedded Mini Service Link Bar */}
                  <a
                    href={review.serviceHref}
                    className="group flex items-center gap-3 rounded-2xl p-1 transition hover:bg-black/5"
                  >
                    <img
                      src={review.serviceThumb}
                      alt={review.serviceName}
                      className="h-12 w-12 rounded-xl object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold">{review.serviceName}</p>
                      <p className="text-[11px] opacity-80">{review.servicePrice}</p>
                    </div>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-current/30 transition group-hover:scale-105">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
