import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { AnnouncementConfig, ThemeTokens } from '../../types/site';

interface Props {
  config: AnnouncementConfig;
  theme: ThemeTokens;
}

export function AnnouncementBar({ config, theme }: Props) {
  const [index, setIndex] = useState(0);
  const messages = config.messages.length > 0 ? config.messages : ['Bienvenida a Fergis Marrero'];

  useEffect(() => {
    if (messages.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % messages.length);
    }, 5200);
    return () => clearInterval(timer);
  }, [messages.length]);

  if (!config.enabled) return null;

  const safeIndex = index % messages.length;

  return (
    <div
      className="relative z-40 flex h-9 w-full items-center justify-between px-4 text-xs tracking-wide transition-colors duration-300"
      style={{
        backgroundColor: theme.announcementBg,
        color: theme.announcementText,
      }}
      role="region"
      aria-label="Anuncios"
    >
      <button
        type="button"
        onClick={() => setIndex((prev) => (prev - 1 + messages.length) % messages.length)}
        className="flex h-7 w-7 items-center justify-center rounded-full opacity-75 transition hover:opacity-100"
        aria-label="Anuncio anterior"
      >
        <ChevronLeft className="h-3.5 w-3.5" />
      </button>

      <p className="truncate px-3 text-center text-[11px] font-medium tracking-[0.04em] sm:text-xs">
        {messages[safeIndex]}
      </p>

      <button
        type="button"
        onClick={() => setIndex((prev) => (prev + 1) % messages.length)}
        className="flex h-7 w-7 items-center justify-center rounded-full opacity-75 transition hover:opacity-100"
        aria-label="Siguiente anuncio"
      >
        <ChevronRight className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
