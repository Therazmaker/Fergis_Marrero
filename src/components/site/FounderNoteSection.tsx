import { useEffect, useRef, useState } from 'react';
import type { FounderNoteConfig, ThemeTokens } from '../../types/site';

interface Props {
  config: FounderNoteConfig;
  theme: ThemeTokens;
}

export function FounderNoteSection({ config, theme }: Props) {
  const sectionRef = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setVisible(true);
      },
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const words = config.title.split(' ');

  return (
    <section
      ref={sectionRef}
      className="py-16 transition-colors duration-300 sm:py-28"
      style={{ backgroundColor: theme.background, color: theme.text }}
    >
      <div className="mx-auto grid max-w-[1380px] grid-cols-1 items-center gap-10 px-5 sm:px-10 lg:grid-cols-12 lg:gap-16 lg:px-14">
        {/* Left Portrait */}
        <div className="lg:col-span-5">
          <div
            className="overflow-hidden rounded-3xl"
            style={{ backgroundColor: theme.surface }}
          >
            <img
              src={config.image}
              alt={config.eyebrow}
              className="aspect-[3/4] w-full object-cover"
            />
          </div>
        </div>

        {/* Right Editorial Note with per-word reveal */}
        <div className="flex flex-col justify-center lg:col-span-7 lg:pl-6">
          <p
            className="text-[11px] font-semibold uppercase tracking-[0.2em]"
            style={{ color: theme.mutedText }}
          >
            {config.eyebrow}
          </p>

          <h2 className="font-editorial mt-4 text-4xl leading-[1.04] tracking-tight sm:text-6xl lg:text-[64px]">
            {words.map((word, idx) => (
              <span
                key={`${word}-${idx}`}
                className="mr-[0.22em] inline-block transition-all duration-700"
                style={{
                  opacity: visible ? 1 : 0.18,
                  transform: visible ? 'translateY(0)' : 'translateY(10px)',
                  transitionDelay: `${idx * 45}ms`,
                }}
              >
                {word}
              </span>
            ))}
          </h2>

          <p
            className="mt-7 max-w-2xl text-base leading-relaxed sm:text-lg"
            style={{ color: theme.mutedText }}
          >
            {config.body}
          </p>

          <div className="mt-10 flex justify-end">
            <span
              className="font-editorial text-3xl italic tracking-wide sm:text-4xl"
              style={{ color: theme.accent }}
            >
              {config.signatureText}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
