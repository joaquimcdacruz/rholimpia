import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FileText,
  Image as ImageIcon,
  Link2,
  MessageCircle,
  Share2,
} from 'lucide-react';
import type { Job } from '../types';
import {
  buildJobShareText,
  buildJobWhatsAppShareUrl,
  copyTextToClipboard,
  getJobDirectUrl,
  slugifyCompany,
} from '../utils/urlDeepLink';
import {
  PORTAL_SHARE_BANNER_PATH,
  copyImageBlobToClipboard,
  createJobShareImageFile,
  downloadBlobAsPng,
  generateJobShareCardBlob,
  type ShareCardVariant,
} from '../utils/jobShareCard';

interface ShareJobButtonProps {
  job: Job;
  variant?: 'button' | 'icon';
  align?: 'left' | 'right';
  label?: string;
}

const MAX_MENU_WIDTH = 324;
const ESTIMATED_MENU_HEIGHT = 480;

export function ShareJobButton({
  job,
  variant = 'button',
  align = 'right',
  label = 'Compartilhar',
}: ShareJobButtonProps) {
  const [open, setOpen] = useState(false);
  const [cardVariant, setCardVariant] = useState<ShareCardVariant>('card');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [cachedBlob, setCachedBlob] = useState<Blob | null>(null);
  const [generatingCard, setGeneratingCard] = useState(false);
  const [feedbackLabel, setFeedbackLabel] = useState<string | null>(null);
  const [menuPos, setMenuPos] = useState<{
    top: number;
    left: number;
    width: number;
    maxHeight: number;
  } | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const directUrl = getJobDirectUrl(job.id, job.title, job.city);
  const whatsappUrl = buildJobWhatsAppShareUrl(job);

  const triggerFeedback = (msg: string, autoClose = false) => {
    setFeedbackLabel(msg);
    window.setTimeout(() => {
      setFeedbackLabel(null);
      if (autoClose) setOpen(false);
    }, 1600);
  };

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
      const width = Math.min(MAX_MENU_WIDTH, vw - 16);
      const maxHeight = vh - 20;
      const clampedHeight = Math.min(ESTIMATED_MENU_HEIGHT, maxHeight);
      const openUpward =
        vh - rect.bottom < clampedHeight && rect.top > clampedHeight * 0.65;
      const rawTop = openUpward ? rect.top - clampedHeight - 6 : rect.bottom + 6;
      const top = Math.max(10, Math.min(vh - clampedHeight - 10, rawTop));
      const rawLeft = align === 'right' ? rect.right - width : rect.left;
      const left = Math.max(8, Math.min(vw - width - 8, rawLeft));
      setMenuPos({ top, left, width, maxHeight });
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

  // Generate preview image whenever the menu opens or user toggles card variant
  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    let objectUrl: string | null = null;

    if (cardVariant === 'banner') {
      setPreviewUrl(PORTAL_SHARE_BANNER_PATH);
      setCachedBlob(null);
      setGeneratingCard(false);
      return;
    }

    setGeneratingCard(true);
    generateJobShareCardBlob(job, 'card')
      .then((blob) => {
        if (cancelled) return;
        objectUrl = URL.createObjectURL(blob);
        setCachedBlob(blob);
        setPreviewUrl(objectUrl);
      })
      .catch(() => {
        if (!cancelled) {
          setPreviewUrl(PORTAL_SHARE_BANNER_PATH);
        }
      })
      .finally(() => {
        if (!cancelled) setGeneratingCard(false);
      });

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [open, cardVariant, job]);

  const getCurrentCardBlob = async (): Promise<Blob> => {
    if (cardVariant === 'card' && cachedBlob) return cachedBlob;
    return generateJobShareCardBlob(job, cardVariant);
  };

  const handleCopyLink = async () => {
    const ok = await copyTextToClipboard(directUrl);
    if (ok) {
      triggerFeedback('Link da vaga copiado!', false);
    }
  };

  const handleCopyFullText = async () => {
    const ok = await copyTextToClipboard(buildJobShareText(job));
    if (ok) {
      triggerFeedback('Anúncio + link copiados!', true);
    }
  };

  const handleCopyCardImage = async () => {
    try {
      const blob = await getCurrentCardBlob();
      const copied = await copyImageBlobToClipboard(blob);
      if (copied) {
        triggerFeedback('Cartão copiado! Cole (Ctrl+V) na conversa.', false);
        return;
      }
      const slug = slugifyCompany(`${job.title}-${job.company}`) || 'vaga-rholimpia';
      downloadBlobAsPng(
        blob,
        cardVariant === 'banner' ? `rh-olimpia-${slug}.png` : `vaga-${slug}.png`
      );
      triggerFeedback('Imagem do cartão baixada!', false);
    } catch {
      triggerFeedback('Não foi possível gerar a imagem.', false);
    }
  };

  const handleDownloadCard = async () => {
    try {
      const blob = await getCurrentCardBlob();
      const slug = slugifyCompany(`${job.title}-${job.company}`) || 'vaga-rholimpia';
      downloadBlobAsPng(
        blob,
        cardVariant === 'banner' ? `rh-olimpia-${slug}.png` : `vaga-${slug}.png`
      );
      triggerFeedback('Cartão salvo em Downloads!', false);
    } catch {
      triggerFeedback('Erro ao baixar imagem.', false);
    }
  };

  const handleShareCardAndLink = async () => {
    try {
      const file = await createJobShareImageFile(job, cardVariant);
      const shareText = buildJobShareText(job);

      if (
        typeof navigator !== 'undefined' &&
        typeof navigator.share === 'function' &&
        typeof navigator.canShare === 'function' &&
        navigator.canShare({ files: [file] })
      ) {
        await navigator.share({
          files: [file],
          title: `${job.title} — ${job.company}`,
          text: shareText,
          url: directUrl,
        });
        setOpen(false);
        return;
      }

      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        await navigator.share({
          title: `${job.title} — ${job.company}`,
          text: shareText,
          url: directUrl,
        });
        setOpen(false);
        return;
      }

      // Desktop fallback when Web Share API is unavailable: copy image + text/link or download
      const copiedImg = await copyImageBlobToClipboard(file);
      if (copiedImg) {
        triggerFeedback('Cartão copiado! Cole (Ctrl+V) onde desejar.', false);
      } else {
        downloadBlobAsPng(file, file.name);
        await copyTextToClipboard(shareText);
        triggerFeedback('Cartão baixado e link copiado!', false);
      }
    } catch {
      // user cancelled share sheet or fallback
    }
  };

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
          aria-haspopup="dialog"
          aria-label={`Compartilhar vaga ${job.title}`}
          title="Compartilhar vaga com cartão e link"
          className={`w-9 h-9 inline-flex items-center justify-center rounded-lg border transition-colors cursor-pointer shrink-0 ${
            open || feedbackLabel
              ? 'border-teal-600 bg-teal-50 text-teal-800'
              : 'border-transparent text-slate-500 hover:text-teal-800 hover:bg-slate-100'
          }`}
        >
          {feedbackLabel ? (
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
          aria-haspopup="dialog"
          className={`inline-flex items-center gap-1.5 px-3 min-h-[38px] py-1.5 text-xs font-medium border rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            open || feedbackLabel
              ? 'border-teal-600 bg-teal-50 text-teal-800'
              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          {feedbackLabel ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
              <span className="text-emerald-700 font-semibold">Compartilhado</span>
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
          role="dialog"
          aria-label={`Compartilhar ${job.title}`}
          onClick={(e) => e.stopPropagation()}
          style={{
            top: menuPos.top,
            left: menuPos.left,
            width: menuPos.width,
            maxHeight: menuPos.maxHeight,
          }}
          className="fixed z-[60] bg-white border border-slate-200 rounded-xl shadow-xl p-2.5 space-y-2 overflow-y-auto"
        >
          {/* Card Visual Style Selector */}
          <div className="flex items-center justify-between gap-1 p-0.5 bg-slate-100 rounded-lg border border-slate-200/80">
            <button
              type="button"
              onClick={() => setCardVariant('card')}
              className={`flex-1 py-1.5 px-2 text-[11px] font-semibold rounded-md transition-colors cursor-pointer ${
                cardVariant === 'card'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Cartão da vaga
            </button>
            <button
              type="button"
              onClick={() => setCardVariant('banner')}
              className={`flex-1 py-1.5 px-2 text-[11px] font-semibold rounded-md transition-colors cursor-pointer ${
                cardVariant === 'banner'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Imagem RH Olímpia
            </button>
          </div>

          {/* Live Share Card Preview */}
          <div className="relative rounded-lg overflow-hidden border border-slate-200 bg-slate-100 aspect-video">
            {previewUrl ? (
              <img
                src={previewUrl}
                alt={`Prévia do cartão da vaga ${job.title}`}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-xs text-slate-500">
                Gerando cartão...
              </div>
            )}
            {generatingCard && (
              <div className="absolute inset-0 bg-white/70 flex items-center justify-center text-xs font-medium text-slate-700">
                Gerando cartão...
              </div>
            )}
          </div>

          {/* Direct Job Link */}
          <div className="px-2 py-1.5 bg-slate-50 border border-slate-200/80 rounded-lg space-y-1">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-600">
              <Link2 className="w-3.5 h-3.5 text-teal-700 shrink-0" aria-hidden="true" />
              <span>Link da vaga compartilhada</span>
            </div>
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                readOnly
                value={directUrl}
                aria-label="Link direto da vaga"
                onFocus={(e) => e.currentTarget.select()}
                className="w-full min-w-0 px-2 py-1 text-[11px] font-mono text-slate-700 bg-white border border-slate-200 rounded-md focus:outline-none focus:border-teal-600"
              />
              <button
                type="button"
                onClick={handleCopyLink}
                className="px-2 py-1 text-[11px] font-semibold text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-md shrink-0 cursor-pointer"
              >
                Copiar
              </button>
            </div>
          </div>

          {feedbackLabel && (
            <p
              role="status"
              className="px-2.5 py-1.5 text-[11px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg"
            >
              {feedbackLabel}
            </p>
          )}

          <div className="space-y-1">
            <button
              type="button"
              onClick={handleShareCardAndLink}
              className="w-full flex items-center justify-center gap-2 px-3 min-h-[40px] py-2 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors cursor-pointer"
            >
              <Share2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Compartilhar cartão + link</span>
            </button>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="w-full flex items-center gap-2.5 px-3 min-h-[38px] py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-50 border border-emerald-200/80 rounded-lg transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
              <span>Enviar no WhatsApp (com link)</span>
            </a>

            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={handleCopyCardImage}
                className="flex items-center justify-center gap-1.5 px-2.5 min-h-[36px] py-1.5 text-[11px] font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors cursor-pointer"
              >
                <ImageIcon className="w-3.5 h-3.5 text-slate-500 shrink-0" aria-hidden="true" />
                <span>Copiar cartão</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadCard}
                className="flex items-center justify-center gap-1.5 px-2.5 min-h-[36px] py-1.5 text-[11px] font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-slate-500 shrink-0" aria-hidden="true" />
                <span>Baixar PNG</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={handleCopyLink}
                className="flex items-center justify-center gap-1.5 px-2.5 min-h-[36px] py-1.5 text-[11px] font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 border border-slate-200/70 rounded-lg transition-colors cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                <span>Copiar link</span>
              </button>

              <button
                type="button"
                onClick={handleCopyFullText}
                className="flex items-center justify-center gap-1.5 px-2.5 min-h-[36px] py-1.5 text-[11px] font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 border border-slate-200/70 rounded-lg transition-colors cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                <span>Copiar texto</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
