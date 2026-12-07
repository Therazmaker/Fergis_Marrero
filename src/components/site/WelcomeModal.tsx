import { useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import type { ThemeTokens, WelcomeModalConfig } from '../../types/site';

interface Props {
  config: WelcomeModalConfig;
  theme: ThemeTokens;
  open: boolean;
  onClose: () => void;
}

export function WelcomeModal({ config, theme, open, onClose }: Props) {
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(true);
  const [submitted, setSubmitted] = useState(false);

  if (!open || !config.enabled) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitted(true);
    setTimeout(() => {
      onClose();
    }, 1500);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div className="relative grid w-full max-w-2xl grid-cols-1 overflow-hidden rounded-3xl bg-white text-neutral-900 shadow-2xl sm:grid-cols-2">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3.5 top-3.5 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/85 text-neutral-800 shadow transition hover:bg-white"
          aria-label="Cerrar ventana"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Left Image */}
        <div className="hidden h-full min-h-[420px] sm:block">
          <img
            src={config.image}
            alt={config.title}
            className="h-full w-full object-cover"
          />
        </div>

        {/* Right Form Panel */}
        <div className="flex flex-col justify-center p-7 sm:p-9">
          <div
            className="mb-4 flex h-9 w-9 items-center justify-center rounded-full"
            style={{ backgroundColor: theme.accent, color: theme.accentText }}
          >
            <Sparkles className="h-4 w-4" />
          </div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-neutral-400">
            {config.eyebrow}
          </p>
          <h2 className="font-editorial mt-1 text-4xl leading-none text-neutral-900 sm:text-5xl">
            {config.title}
          </h2>
          <p className="mt-3 text-xs leading-relaxed text-neutral-600">{config.subtitle}</p>

          {submitted ? (
            <div className="mt-6 rounded-2xl bg-emerald-50 p-4 text-center text-xs font-medium text-emerald-800">
              ¡Bienvenida al círculo astral! Revisa tu bandeja de entrada pronto.
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-5 space-y-3">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={config.placeholder}
                className="w-full rounded-full border border-neutral-300 px-4 py-2.5 text-xs outline-none transition focus:border-neutral-900"
              />
              <button
                type="submit"
                className="w-full rounded-full py-2.5 text-xs font-semibold tracking-wide transition hover:opacity-90"
                style={{
                  backgroundColor: theme.accent,
                  color: theme.accentText,
                }}
              >
                {config.ctaLabel}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="block w-full py-1 text-center text-xs text-neutral-400 transition hover:text-neutral-700"
              >
                {config.dismissLabel}
              </button>
              <label className="flex items-start gap-2 pt-1 text-[10px] leading-snug text-neutral-400">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-0.5 accent-neutral-900"
                />
                <span>{config.consentText}</span>
              </label>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
