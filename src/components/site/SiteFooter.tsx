import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import type { FooterConfig, ThemeTokens } from '../../types/site';

interface Props {
  config: FooterConfig;
  theme: ThemeTokens;
  onNavigateEditor?: () => void;
}

export function SiteFooter({ config, theme, onNavigateEditor }: Props) {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSent(true);
    setEmail('');
  };

  return (
    <footer className="relative overflow-hidden bg-neutral-950 pt-16 text-white sm:pt-24">
      {/* Full-bleed Photographic Backdrop */}
      <img
        src={config.backgroundImage}
        alt="Fondo editorial"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-black/35" />

      <div className="relative z-10 mx-auto max-w-[1380px] px-5 pb-10 sm:px-10 lg:px-14">
        {/* Large Floating Rounded Card (1:1 Selvian custom-footer__card) */}
        <div
          className="grid grid-cols-1 gap-8 rounded-[32px] p-7 shadow-2xl transition-colors duration-300 sm:p-10 lg:grid-cols-12 lg:p-12"
          style={{
            backgroundColor: theme.mode === 'dark' ? theme.surface : '#FFFFFF',
            color: theme.mode === 'dark' ? theme.text : '#111111',
          }}
        >
          {/* Column 1 */}
          <div className="lg:col-span-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] opacity-55">
              {config.col1Title}
            </h3>
            <ul className="mt-4 space-y-2.5">
              {config.col1Links.map((link) => (
                <li key={link.id}>
                  {link.href === '/editor' && onNavigateEditor ? (
                    <button
                      type="button"
                      onClick={onNavigateEditor}
                      className="text-sm transition hover:opacity-65"
                    >
                      {link.label}
                    </button>
                  ) : (
                    <a href={link.href} className="text-sm transition hover:opacity-65">
                      {link.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Column 2 */}
          <div className="lg:col-span-4">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] opacity-55">
              {config.col2Title}
            </h3>
            <ul className="mt-4 space-y-2.5">
              {config.col2Links.map((link) => (
                <li key={link.id}>
                  <a href={link.href} className="text-sm transition hover:opacity-65">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Embedded Accent Newsletter Box */}
          <div
            className="flex flex-col justify-between rounded-3xl p-6 sm:p-7 lg:col-span-5"
            style={{
              backgroundColor: theme.accent,
              color: theme.accentText,
            }}
          >
            <div>
              <p className="font-editorial text-2xl leading-snug sm:text-3xl">
                {config.newsletterHeading}
              </p>
            </div>

            {sent ? (
              <p className="mt-6 rounded-2xl bg-white/80 px-4 py-3 text-xs font-semibold text-neutral-900">
                ¡Gracias por suscribirte! Pronto recibirás novedades astrales.
              </p>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6">
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={config.newsletterPlaceholder}
                    className="flex-1 rounded-full bg-white px-4 py-2.5 text-xs text-neutral-900 outline-none placeholder:text-neutral-400"
                  />
                  <button
                    type="submit"
                    className="rounded-full bg-neutral-950 px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-white transition hover:bg-neutral-800"
                  >
                    {config.newsletterButton}
                  </button>
                </div>
                <p className="mt-3 text-[10px] leading-snug opacity-75">
                  {config.newsletterDisclaimer}
                </p>
              </form>
            )}
          </div>
        </div>

        {/* Bottom Bar Over Photo */}
        <div className="mt-10 flex flex-col items-center justify-between gap-4 text-xs text-white/85 sm:flex-row">
          <div className="flex items-center gap-4">
            <a
              href={config.instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="underline-offset-4 hover:underline"
            >
              Instagram
            </a>
            <a
              href={config.tiktokUrl}
              target="_blank"
              rel="noreferrer"
              className="underline-offset-4 hover:underline"
            >
              TikTok
            </a>
            <span className="inline-flex items-center gap-1 opacity-90">
              <Sparkles className="h-3.5 w-3.5" />
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 text-[11px] text-white/80">
            <span>{config.copyrightText}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
