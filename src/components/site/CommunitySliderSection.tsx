import { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Play } from 'lucide-react';
import type { CommunityConfig, ThemeTokens } from '../../types/site';

interface Props {
  config: CommunityConfig;
  theme: ThemeTokens;
}

export function CommunitySliderSection({ config, theme }: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const total = Math.max(1, config.items.length);

  const navigate = (dir: -1 | 1) => {
    const next = (currentIndex + dir + total) % total;
    setCurrentIndex(next);
    if (trackRef.current) {
      const cardWidth = 310;
      trackRef.current.scrollTo({ left: next * cardWidth, behavior: 'smooth' });
    }
  };

  return (
    <section
      className="py-16 transition-colors duration-300 sm:py-24"
      style={{ backgroundColor: theme.background, color: theme.text }}
    >
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-10 px-5 sm:px-10 lg:grid-cols-12 lg:px-14">
        {/* Left Sidebar */}
        <div className="flex flex-col justify-between lg:col-span-4 lg:pr-6">
          <div>
            <p
              className="text-[11px] font-semibold uppercase tracking-[0.2em]"
              style={{ color: theme.mutedText }}
            >
              {config.eyebrow}
            </p>
            <h2 className="font-editorial mt-3 text-5xl leading-[0.98] sm:text-6xl">
              {config.title}
            </h2>
          </div>

          <div className="mt-8 lg:mt-16">
            <p className="text-sm leading-relaxed" style={{ color: theme.mutedText }}>
              {config.body}
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="flex h-10 w-10 items-center justify-center rounded-full border transition hover:scale-105"
                style={{ borderColor: theme.borderColor, color: theme.text }}
                aria-label="Anterior historia"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate(1)}
                className="flex h-10 w-10 items-center justify-center rounded-full border transition hover:scale-105"
                style={{ borderColor: theme.borderColor, color: theme.text }}
                aria-label="Siguiente historia"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
              <span className="ml-2 text-xs font-medium tracking-widest" style={{ color: theme.mutedText }}>
                {(currentIndex % total) + 1} / {total}
              </span>
            </div>
          </div>
        </div>

        {/* Right 9:16 Vertical Cards Track */}
        <div className="lg:col-span-8">
          <div ref={trackRef} className="no-scrollbar flex gap-4 overflow-x-auto pb-2">
            {config.items.map((item) => (
              <div
                key={item.id}
                className="group relative aspect-[9/16] w-[250px] shrink-0 overflow-hidden rounded-2xl bg-neutral-900 sm:w-[275px]"
              >
                {item.videoUrl ? (
                  <video
                    src={item.videoUrl}
                    poster={item.image}
                    autoPlay
                    muted
                    loop
                    playsInline
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <img
                    src={item.image}
                    alt={item.handle}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/35" />

                {/* Top-left @handle */}
                <div className="absolute left-3.5 top-3.5 flex items-center gap-1.5 rounded-full bg-black/40 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-md">
                  <Play className="h-2.5 w-2.5 fill-current" />
                  <span>{item.handle}</span>
                </div>

                {/* Caption + Bottom-right Floating Service Thumbnail */}
                <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-end justify-between gap-2.5">
                  <p className="line-clamp-3 text-xs leading-snug text-white/95">
                    {item.caption}
                  </p>
                  <a
                    href={item.linkedServiceHref}
                    title={item.linkedServiceTitle}
                    className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border-2 border-white/80 bg-white shadow-lg transition hover:scale-105"
                  >
                    <img
                      src={item.linkedServiceImage}
                      alt={item.linkedServiceTitle}
                      className="h-full w-full object-cover"
                    />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
