import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Check, Copy, FileText, MessageCircle, Share2 } from 'lucide-react';
import type { Job } from '../types';
import {
  buildJobShareText,
  buildJobWhatsAppShareUrl,
  copyTextToClipboard,
  getJobDirectUrl,
} from '../utils/urlDeepLink';

interface ShareJobButtonProps {
  job: Job;
  variant?: 'button' | 'icon';
  align?: 'left' | 'right';
  label?: string;
}

const MENU_WIDTH = 240;
const ESTIMATED_MENU_HEIGHT = 196;

export function ShareJobButton({
  job,
  variant = 'button',
  align = 'right',
  label = 'Compartilhar',
}: ShareJobButtonProps) {
  const [open, setOpen] = useState(false);
  const [copiedMode, setCopiedMode] = useState<'link' | 'text' | null>(null);
  const [menuPos, setMenuPos] = useState<{ top: number; left: number } | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const canNativeShare =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  useLayoutEffect(() => {
    if (!open || !containerRef.current) {
      setMenuPos(null);
      return;
    }
    const updatePosition = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const openUpward = vh - rect.bottom < ESTIMATED_MENU_HEIGHT && rect.top > ESTIMATED_MENU_HEIGHT;
      const top = openUpward
        ? Math.max(8, rect.top - ESTIMATED_MENU_HEIGHT - 6)
        : Math.min(vh - ESTIMATED_MENU_HEIGHT - 8, rect.bottom + 6);
      const rawLeft = align === 'right' ? rect.right - MENU_WIDTH : rect.left;
      const left = Math.max(8, Math.min(vw - MENU_WIDTH - 8, rawLeft));
      setMenuPos({ top, left });
    };

    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [open, align]);

  useEffect(() => {
    if (!open) return;

    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  const handleCopyLink = async () => {
    const ok = await copyTextToClipboard(getJobDirectUrl(job.id));
    if (ok) {
      setCopiedMode('link');
      window.setTimeout(() => {
        setCopiedMode(null);
        setOpen(false);
      }, 1300);
    }
  };

  const handleCopyFullText = async () => {
    const ok = await copyTextToClipboard(buildJobShareText(job));
    if (ok) {
      setCopiedMode('text');
      window.setTimeout(() => {
        setCopiedMode(null);
        setOpen(false);
      }, 1300);
    }
  };

  const handleNativeShare = async () => {
    if (!canNativeShare) return;
    try {
      await navigator.share({
        title: `${job.title} — ${job.company}`,
        text: `${job.title} em ${job.company} (${job.city}, SP · ${job.salaryDisplay})`,
        url: getJobDirectUrl(job.id),
      });
      setOpen(false);
    } catch {
      // user cancelled native share
    }
  };

  const whatsappUrl = buildJobWhatsAppShareUrl(job);

  return (
    <div ref={containerRef} className="relative inline-flex">
      {variant === 'icon' ? (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setOpen((prev) => !prev);
          }}
          aria-expanded={open}
          aria-haspopup="menu"
          aria-label={`Compartilhar vaga ${job.title}`}
          title="Compartilhar vaga"
          className={`w-9 h-9 inline-flex items-center justify-center rounded-lg border transition-colors cursor-pointer shrink-0 ${
            open || copiedMode
              ? 'border-teal-600 bg-teal-50 text-teal-800'
              : 'border-transparent text-slate-500 hover:text-teal-800 hover:bg-slate-100'
          }`}
        >
          {copiedMode ? (
            <Check className="w-4 h-4 text-emerald-700" aria-hidden="true" />
          ) : (
            <Share2 className="w-4 h-4" aria-hidden="true" />
          )}
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-haspopup="menu"
          className={`inline-flex items-center gap-1.5 px-3 min-h-[38px] py-1.5 text-xs font-medium border rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            open || copiedMode
              ? 'border-teal-600 bg-teal-50 text-teal-800'
              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          {copiedMode ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
              <span className="text-emerald-700 font-semibold">
                {copiedMode === 'link' ? 'Link copiado' : 'Texto copiado'}
              </span>
            </>
          ) : (
            <>
              <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{label}</span>
            </>
          )}
        </button>
      )}

      {open && menuPos && (
        <div
          role="menu"
          aria-label={`Opções para compartilhar ${job.title}`}
          onClick={(e) => e.stopPropagation()}
          style={{ top: menuPos.top, left: menuPos.left, width: MENU_WIDTH }}
          className="fixed z-[60] bg-white border border-slate-200 rounded-xl shadow-lg p-1.5 space-y-0.5"
        >
          <a
            role="menuitem"
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
            className="w-full flex items-center gap-2.5 px-3 min-h-[40px] py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-50 rounded-lg transition-colors"
          >
            <MessageCircle className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
            <span>Enviar no WhatsApp</span>
          </a>

          <button
            role="menuitem"
            type="button"
            onClick={handleCopyLink}
            className="w-full flex items-center gap-2.5 px-3 min-h-[40px] py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-950 rounded-lg transition-colors text-left cursor-pointer"
          >
            {copiedMode === 'link' ? (
              <Check className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
            ) : (
              <Copy className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
            )}
            <span>{copiedMode === 'link' ? 'Link copiado!' : 'Copiar link da vaga'}</span>
          </button>

          <button
            role="menuitem"
            type="button"
            onClick={handleCopyFullText}
            className="w-full flex items-center gap-2.5 px-3 min-h-[40px] py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-950 rounded-lg transition-colors text-left cursor-pointer"
          >
            {copiedMode === 'text' ? (
              <Check className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
            ) : (
              <FileText className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
            )}
            <span>{copiedMode === 'text' ? 'Texto copiado!' : 'Copiar anúncio completo'}</span>
          </button>

          {canNativeShare && (
            <button
              role="menuitem"
              type="button"
              onClick={handleNativeShare}
              className="w-full flex items-center gap-2.5 px-3 min-h-[40px] py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-950 rounded-lg transition-colors text-left cursor-pointer border-t border-slate-100 mt-1 pt-2"
            >
              <Share2 className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
              <span>Mais opções do aparelho...</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
