import { useState } from 'react';
import {
  Bot,
  Check,
  Clock,
  Coins,
  Copy,
  ExternalLink,
  Sparkles,
} from 'lucide-react';

export const MUSE_AFFILIATE = {
  name: 'Muse',
  code: 'E7MHHZ',
  joinUrl: 'https://muse.ai/join',
  bonusTokens: '1 bilhão de tokens',
  deadlineHours: '48 horas',
  description:
    'Confira o Muse, um agente pessoal de IA. Resgate meu código nas Configurações dentro de 48 horas após entrar e ganharemos 1 bilhão tokens do Muse.',
};

interface MuseAffiliateBannerProps {
  compact?: boolean;
  className?: string;
}

export function MuseAffiliateBanner({
  compact = false,
  className = '',
}: MuseAffiliateBannerProps) {
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(MUSE_AFFILIATE.code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2500);
    } catch {
      // Direct selection fallback handled by user if clipboard blocked
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(MUSE_AFFILIATE.joinUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      // Fallback
    }
  };

  return (
    <aside
      aria-label="Divulgação do Agente de IA Muse"
      className={`relative overflow-hidden rounded-3xl border border-indigo-200/80 bg-gradient-to-br from-indigo-950 via-slate-900 to-purple-950 text-white shadow-xl ${
        compact ? 'p-6 sm:p-7' : 'p-7 sm:p-10'
      } ${className}`}
    >
      {/* Decorative Glow Elements */}
      <div
        className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-fuchsia-500/20 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 -left-20 h-64 w-64 rounded-full bg-indigo-500/25 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-7">
        {/* Content Section */}
        <div className="space-y-4 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-semibold border border-indigo-400/30 backdrop-blur-xs">
              <Bot className="w-3.5 h-3.5 text-indigo-300" aria-hidden="true" />
              <span>Agente Pessoal de IA</span>
            </span>

            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/15 text-amber-300 text-xs font-semibold border border-amber-400/30 backdrop-blur-xs">
              <Coins className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
              <span>Bônus: 1 Bilhão de Tokens</span>
            </span>
          </div>

          <div className="space-y-2.5">
            <h3
              className={`font-display font-extrabold tracking-tight text-white leading-tight ${
                compact ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-3xl'
              }`}
            >
              Experimente o{' '}
              <span className="bg-gradient-to-r from-indigo-300 via-fuchsia-300 to-amber-200 bg-clip-text text-transparent">
                Muse
              </span>
              , seu agente pessoal de IA
            </h3>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Confira o Muse, um agente pessoal de IA de última geração. Resgate meu código nas{' '}
              <strong className="text-white font-semibold">Configurações</strong> dentro de{' '}
              <span className="text-amber-300 font-semibold underline decoration-amber-400/50 underline-offset-2">
                48 horas
              </span>{' '}
              após entrar e ganharemos{' '}
              <strong className="text-amber-300 font-semibold">1 bilhão de tokens do Muse</strong>!
            </p>
          </div>

          {/* Interactive Code Box */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <div className="flex items-center bg-slate-900/90 border border-indigo-400/40 rounded-xl px-3.5 py-2 shadow-inner backdrop-blur-xs">
              <span className="text-xs text-slate-400 uppercase tracking-wider mr-2 font-mono">
                Código:
              </span>
              <code className="text-base sm:text-lg font-mono font-bold tracking-wider text-amber-300 selection:bg-indigo-500 selection:text-white">
                {MUSE_AFFILIATE.code}
              </code>
              <button
                type="button"
                onClick={handleCopyCode}
                title="Copiar código de indicação"
                className="ml-3 inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-indigo-200 hover:text-white bg-indigo-600/60 hover:bg-indigo-600 rounded-lg transition-colors cursor-pointer"
              >
                {copiedCode ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-300 font-semibold">Copiado!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copiar</span>
                  </>
                )}
              </button>
            </div>

            <div className="inline-flex items-center gap-1.5 text-xs text-slate-400">
              <Clock className="w-3.5 h-3.5 text-amber-400 shrink-0" aria-hidden="true" />
              <span>Válido por 48h após cadastro</span>
            </div>
          </div>
        </div>

        {/* CTA Actions Section */}
        <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-stretch sm:items-center gap-3 shrink-0">
          <a
            href={MUSE_AFFILIATE.joinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center justify-center gap-2 px-6 py-4 text-sm font-bold bg-gradient-to-r from-indigo-500 via-purple-600 to-fuchsia-600 hover:from-indigo-400 hover:via-purple-500 hover:to-fuchsia-500 text-white rounded-xl shadow-lg shadow-indigo-950/50 hover:shadow-indigo-700/40 transition-all cursor-pointer transform hover:-translate-y-0.5 active:translate-y-0"
          >
            <Sparkles className="w-4 h-4 shrink-0 text-amber-300 group-hover:rotate-12 transition-transform" />
            <span>Acessar Muse &amp; Resgatar</span>
            <ExternalLink className="w-4 h-4 shrink-0 opacity-80 group-hover:translate-x-0.5 transition-transform" />
          </a>

          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center justify-center gap-2 px-4 py-3.5 text-xs sm:text-sm font-semibold bg-slate-800/80 hover:bg-slate-800 text-slate-200 hover:text-white border border-slate-700 rounded-xl transition-colors cursor-pointer"
          >
            {copiedLink ? (
              <>
                <Check className="w-4 h-4 text-emerald-400" />
                <span className="text-emerald-300">Link copiado!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-slate-400" />
                <span>Copiar link</span>
              </>
            )}
          </button>
        </div>
      </div>
    </aside>
  );
}
