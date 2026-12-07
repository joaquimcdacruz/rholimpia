import { useState } from 'react';
import { Check, Copy, ExternalLink, Gift, Sparkles } from 'lucide-react';

export const FACIO_REFERRAL_URL =
  'https://facio.com.br?amigo=d50f9e79-e9dc-4aca-8ce9-46991fb558ef&utm_source=rholimpia';

interface RecommendationsBannerProps {
  compact?: boolean;
}

export function RecommendationsBanner({ compact = false }: RecommendationsBannerProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(FACIO_REFERRAL_URL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard fallback not required when user can use the direct CTA link
    }
  };

  return (
    <div
      className={`relative overflow-hidden rounded-3xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50 via-white to-teal-50/70 shadow-sm ${
        compact ? 'p-6 sm:p-7' : 'p-7 sm:p-10'
      }`}
    >
      <div
        className="pointer-events-none absolute -top-20 -right-20 h-56 w-56 rounded-full bg-emerald-200/35 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-20 -left-16 h-52 w-52 rounded-full bg-teal-200/30 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="space-y-3 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-semibold border border-emerald-200">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
            <span>Recomendação RH Olímpia · Parceiro Facio</span>
          </div>

          <div className="flex items-start gap-3">
            <div className="hidden sm:flex shrink-0 w-11 h-11 rounded-2xl bg-emerald-600 text-white items-center justify-center shadow-sm mt-0.5">
              <Gift className="w-5 h-5" />
            </div>
            <div className="space-y-2">
              <h2
                className={`font-display font-bold text-slate-900 ${
                  compact ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-3xl'
                }`}
              >
                Eu tenho um presente exclusivo para você!
              </h2>
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                Use o meu link para fazer uma contratação na{' '}
                <strong className="font-semibold text-slate-900">Facio</strong>: você pode pagar
                contas, investir no seu negócio, fazer compras ou resolver qualquer emergência.
              </p>
              <p className="text-sm font-semibold text-emerald-800">
                Eu usei e recomendo! 🤩
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-stretch sm:items-center gap-3 shrink-0">
          <a
            href={FACIO_REFERRAL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-md hover:shadow-lg transition-all"
          >
            <Gift className="w-4 h-4 shrink-0" />
            <span>Resgatar Meu Presente na Facio</span>
            <ExternalLink className="w-4 h-4 shrink-0 opacity-90" />
          </a>

          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center justify-center gap-2 px-4 py-3.5 text-xs sm:text-sm font-semibold bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-xl transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-600" />
                <span className="text-emerald-700">Link copiado!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-slate-500" />
                <span>Copiar link</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
