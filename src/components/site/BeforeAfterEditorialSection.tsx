import { ArrowRight } from 'lucide-react';
import type { BeforeAfterConfig, ThemeTokens } from '../../types/site';

interface Props {
  config: BeforeAfterConfig;
  theme: ThemeTokens;
}

export function BeforeAfterEditorialSection({ config, theme }: Props) {
  return (
    <section
      className="py-16 transition-colors duration-300 sm:py-24"
      style={{ backgroundColor: theme.background, color: theme.text }}
    >
      <div className="mx-auto max-w-[1120px] px-5 sm:px-10">
        {/* Centered Header */}
        <div className="text-center">
          <p
            className="text-[11px] font-semibold uppercase tracking-[0.22em]"
            style={{ color: theme.mutedText }}
          >
            {config.eyebrow}
          </p>
          <h2 className="font-editorial mt-2 text-5xl leading-none lowercase sm:text-7xl">
            {config.title}
          </h2>
        </div>

        {/* Two Side-by-Side 4:5 Photos Bridged by Floating Circular Arrow Badge */}
        <div className="relative mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-8">
          <figure className="flex flex-col">
            <div
              className="aspect-[4/5] overflow-hidden rounded-3xl"
              style={{ backgroundColor: theme.surface }}
            >
              <img
                src={config.leftImage}
                alt={config.leftCaption}
                className="h-full w-full object-cover"
              />
            </div>
            <figcaption
              className="mt-3 text-center text-xs font-medium tracking-wide"
              style={{ color: theme.mutedText }}
            >
              {config.leftCaption}
            </figcaption>
          </figure>

          {/* Centered Floating Arrow Badge */}
          <div className="pointer-events-none hidden sm:flex absolute left-1/2 top-[44%] z-10 h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-neutral-950 shadow-xl">
            <ArrowRight className="h-5 w-5" />
          </div>

          <figure className="flex flex-col">
            <div
              className="aspect-[4/5] overflow-hidden rounded-3xl"
              style={{ backgroundColor: theme.surface }}
            >
              <img
                src={config.rightImage}
                alt={config.rightCaption}
                className="h-full w-full object-cover"
              />
            </div>
            <figcaption
              className="mt-3 text-center text-xs font-medium tracking-wide"
              style={{ color: theme.mutedText }}
            >
              {config.rightCaption}
            </figcaption>
          </figure>
        </div>

        <p
          className="mx-auto mt-8 max-w-xl text-center text-sm leading-relaxed"
          style={{ color: theme.mutedText }}
        >
          {config.description}
        </p>
      </div>
    </section>
  );
}
