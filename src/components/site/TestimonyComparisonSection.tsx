import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { TestimonyConfig, ThemeTokens } from '../../types/site';

interface Props {
  config: TestimonyConfig;
  theme: ThemeTokens;
}

export function TestimonyComparisonSection({ config, theme }: Props) {
  const [position, setPosition] = useState(50);

  return (
    <section
      className="py-16 transition-colors duration-300 sm:py-24"
      style={{ backgroundColor: theme.background, color: theme.text }}
    >
      <div className="mx-auto grid max-w-[1380px] grid-cols-1 items-center gap-10 px-5 sm:px-10 lg:grid-cols-12 lg:gap-12 lg:px-14">
        {/* Left (~35%): Centered Testimony + 2 Pill CTAs */}
        <div className="flex flex-col items-center text-center lg:col-span-4">
          <h2 className="font-editorial text-5xl leading-none sm:text-6xl">{config.title}</h2>
          <p className="mt-5 text-sm leading-relaxed" style={{ color: theme.mutedText }}>
            {config.body}
          </p>
          <p className="font-editorial mt-4 text-2xl italic" style={{ color: theme.accent }}>
            {config.signature}
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <a
              href={config.primaryCtaHref}
              className="rounded-full px-6 py-2.5 text-xs font-semibold tracking-wide transition hover:opacity-85"
              style={{ backgroundColor: theme.text, color: theme.background }}
            >
              {config.primaryCtaLabel}
            </a>
            <a
              href={config.secondaryCtaHref}
              className="rounded-full border px-6 py-2.5 text-xs font-semibold tracking-wide transition hover:opacity-80"
              style={{ borderColor: theme.text, color: theme.text }}
            >
              {config.secondaryCtaLabel}
            </a>
          </div>
        </div>

        {/* Right (~65%): Interactive Comparison Slider (1:1 Selvian mechanic) */}
        <div className="lg:col-span-8">
          <div className="relative aspect-[16/10] w-full select-none overflow-hidden rounded-3xl bg-neutral-900 shadow-lg">
            {/* Base (After) Image */}
            <img
              src={config.afterImage}
              alt={config.afterLabel}
              className="h-full w-full object-cover"
              draggable={false}
            />

            {/* Clipped (Before) Image */}
            <div
              className="absolute inset-0 overflow-hidden"
              style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
            >
              <img
                src={config.beforeImage}
                alt={config.beforeLabel}
                className="h-full w-full object-cover"
                draggable={false}
              />
            </div>

            {/* Labels */}
            <span className="pointer-events-none absolute left-4 top-4 rounded-full bg-black/55 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
              {config.beforeLabel}
            </span>
            <span className="pointer-events-none absolute right-4 top-4 rounded-full bg-black/55 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
              {config.afterLabel}
            </span>

            {/* Vertical Divider & Circular < > Drag Handle */}
            <div
              className="pointer-events-none absolute bottom-0 top-0 w-0.5 bg-white/90 shadow"
              style={{ left: `${position}%` }}
            >
              <div className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-neutral-900 shadow-xl">
                <ChevronLeft className="h-3.5 w-3.5 -mr-0.5" />
                <ChevronRight className="h-3.5 w-3.5 -ml-0.5" />
              </div>
            </div>

            {/* Accessible Range Overlay */}
            <input
              type="range"
              min={5}
              max={95}
              value={position}
              onChange={(e) => setPosition(Number(e.target.value))}
              aria-label="Comparador antes y después"
              className="absolute inset-0 z-10 h-full w-full cursor-ew-resize opacity-0"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
