import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import type { ThemeTokens, ValuesConfig } from '../../types/site';

interface Props {
  config: ValuesConfig;
  theme: ThemeTokens;
}

export function ValuesAccordionSection({ config, theme }: Props) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const items = config.items;
  const total = Math.max(1, items.length);

  useEffect(() => {
    if (paused || items.length <= 1) return;
    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % items.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [paused, items.length]);

  if (items.length === 0) return null;
  const safeActive = active % total;

  return (
    <section
      id="valores"
      className="py-16 transition-colors duration-300 sm:py-28"
      style={{ backgroundColor: theme.background, color: theme.text }}
    >
      <div className="mx-auto grid max-w-[1380px] grid-cols-1 items-center gap-12 px-5 sm:px-10 lg:grid-cols-12 lg:px-14">
        {/* Left Column: Eyebrow + 3 Interactive Accordion Tabs + Square Control Bar */}
        <div className="flex flex-col justify-between lg:col-span-6 lg:pr-8">
          <p
            className="text-[11px] font-semibold uppercase tracking-[0.2em]"
            style={{ color: theme.mutedText }}
          >
            {config.eyebrow}
          </p>

          <div className="mt-8 divide-y" style={{ borderColor: theme.borderColor }}>
            {items.map((item, idx) => {
              const isOpen = idx === safeActive;
              return (
                <div
                  key={item.id}
                  className="py-5"
                  style={{ borderColor: theme.borderColor }}
                >
                  <button
                    type="button"
                    onClick={() => setActive(idx)}
                    className={`font-editorial w-full text-left text-3xl leading-tight transition-opacity sm:text-5xl ${
                      isOpen ? 'opacity-100' : 'opacity-35 hover:opacity-70'
                    }`}
                  >
                    {item.title}
                  </button>
                  <div
                    className={`grid transition-all duration-500 ${
                      isOpen ? 'mt-3 grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <p
                      className="overflow-hidden text-sm leading-relaxed sm:text-base"
                      style={{ color: theme.mutedText }}
                    >
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Square Control Bar (1:1 Selvian: Pause/Play, Prev, Next, 1/3 counter) */}
          <div className="mt-8 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              className="flex h-10 w-10 items-center justify-center rounded-none border transition hover:opacity-75"
              style={{ borderColor: theme.borderColor }}
              aria-label={paused ? 'Reanudar rotación' : 'Pausar rotación'}
            >
              {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            </button>
            <button
              type="button"
              onClick={() => setActive((prev) => (prev - 1 + total) % total)}
              className="flex h-10 w-10 items-center justify-center rounded-none border transition hover:opacity-75"
              style={{ borderColor: theme.borderColor }}
              aria-label="Valor anterior"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setActive((prev) => (prev + 1) % total)}
              className="flex h-10 w-10 items-center justify-center rounded-none border transition hover:opacity-75"
              style={{ borderColor: theme.borderColor }}
              aria-label="Siguiente valor"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <span
              className="ml-3 text-xs font-medium tracking-widest"
              style={{ color: theme.mutedText }}
            >
              {safeActive + 1}/{total}
            </span>
          </div>
        </div>

        {/* Right Column: Large Rounded Image Synced to Active Tab */}
        <div className="lg:col-span-6">
          <div
            className="relative aspect-[4/5] w-full overflow-hidden rounded-3xl"
            style={{ backgroundColor: theme.surface }}
          >
            {items.map((item, idx) => (
              <img
                key={item.id}
                src={item.image}
                alt={item.title}
                className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
                  idx === safeActive ? 'opacity-100' : 'pointer-events-none opacity-0'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
