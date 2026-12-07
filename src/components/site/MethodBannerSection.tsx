import type { MethodBannerConfig, ThemeTokens } from '../../types/site';

interface Props {
  config: MethodBannerConfig;
  theme: ThemeTokens;
}

export function MethodBannerSection({ config }: Props) {
  return (
    <section
      id="metodo"
      className="relative flex min-h-[78vh] w-full flex-col justify-between overflow-hidden bg-neutral-950 text-white"
    >
      <img
        src={config.image}
        alt={config.title}
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div
        className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/25 to-black/75"
        style={{ opacity: Math.min(0.95, config.overlayOpacity + 0.4) }}
      />

      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-between px-5 py-14 sm:px-10 sm:py-20 lg:px-14">
        {/* Top Left Eyebrow & H2 */}
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white/85">
            {config.eyebrow}
          </p>
          <h2 className="font-editorial mt-2 text-5xl leading-none sm:text-7xl lg:text-8xl">
            {config.title}
          </h2>
        </div>

        {/* Bottom Left Circular Stamp + Copy / Bottom Right Sharp White CTA */}
        <div className="mt-16 flex flex-col items-start justify-between gap-8 md:flex-row md:items-end">
          <div className="flex max-w-xl flex-col gap-5 sm:flex-row sm:items-center">
            {/* Circular Astrological Stamp Badge (1:1 Selvian Botanical Badge equivalent) */}
            <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
              <svg viewBox="0 0 100 100" className="animate-spin-slow h-full w-full">
                <defs>
                  <path
                    id="astralStampPath"
                    d="M 50, 50 m -37, 0 a 37,37 0 1,1 74,0 a 37,37 0 1,1 -74,0"
                  />
                </defs>
                <text
                  fill="rgba(255,255,255,0.9)"
                  fontSize="8.4"
                  letterSpacing="2.2"
                  fontWeight="600"
                >
                  <textPath href="#astralStampPath">{config.badgeText}</textPath>
                </text>
              </svg>
              <span className="absolute text-lg text-white">✦</span>
            </div>

            <p className="text-sm leading-relaxed text-white/90 sm:text-base">{config.body}</p>
          </div>

          <a
            href={config.ctaHref}
            className="inline-flex shrink-0 items-center justify-center rounded-none bg-white px-8 py-4 text-xs font-semibold uppercase tracking-[0.16em] text-neutral-950 transition hover:bg-neutral-100"
          >
            {config.ctaLabel}
          </a>
        </div>
      </div>
    </section>
  );
}
