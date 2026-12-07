import type { MarqueeConfig, ThemeTokens } from '../../types/site';

interface Props {
  config: MarqueeConfig;
  theme: ThemeTokens;
}

export function MarqueeSection({ config, theme }: Props) {
  const repeated = Array.from({ length: 6 }, () => config.text);

  return (
    <section
      className="overflow-hidden border-y py-8 transition-colors duration-300 sm:py-11"
      style={{
        backgroundColor: theme.background,
        color: theme.text,
        borderColor: theme.borderColor,
      }}
    >
      <div
        className="animate-marquee"
        style={{ ['--marquee-duration' as string]: `${Math.max(8, config.speedSeconds)}s` }}
      >
        <div className="flex shrink-0 items-center">
          {repeated.map((txt, i) => (
            <span
              key={`a-${i}`}
              className="font-editorial whitespace-nowrap pr-8 text-5xl tracking-tight sm:text-7xl"
            >
              {txt}
            </span>
          ))}
        </div>
        <div className="flex shrink-0 items-center" aria-hidden="true">
          {repeated.map((txt, i) => (
            <span
              key={`b-${i}`}
              className="font-editorial whitespace-nowrap pr-8 text-5xl tracking-tight sm:text-7xl"
            >
              {txt}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
