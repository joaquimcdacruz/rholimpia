import { Bell, MessageCircle, X } from 'lucide-react';
import type { NotificationRecord } from '../types';
import { formatDateTimePtBr, formatWhatsAppHref } from '../utils/formatters';

interface NotificationToastProps {
  toasts: NotificationRecord[];
  onDismiss: (id: string) => void;
  onOpenNotifications: (notification: NotificationRecord) => void;
}

export function NotificationToast({
  toasts,
  onDismiss,
  onOpenNotifications,
}: NotificationToastProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-20 md:bottom-4 right-3 sm:right-4 z-50 flex flex-col gap-2.5 w-[calc(100vw-1.5rem)] sm:w-[calc(100vw-2rem)] max-w-sm print:hidden"
    >
      {toasts.slice(0, 3).map((ntf) => {
        const waHref = ntf.recipientPhone
          ? formatWhatsAppHref(ntf.recipientPhone, `${ntf.title}\n\n${ntf.message}`)
          : null;

        return (
          <div
            key={ntf.id}
            role="status"
            className="bg-white border border-slate-200 border-l-4 border-l-red-600 rounded-xl shadow-lg p-4 space-y-2"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Bell className="w-4 h-4 text-red-600 shrink-0" aria-hidden="true" />
                <p className="font-display text-sm font-bold text-slate-900 truncate">
                  {ntf.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onDismiss(ntf.id)}
                aria-label="Fechar aviso"
                className="p-1 text-slate-400 hover:text-slate-700 rounded cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">{ntf.message}</p>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px]">
              <div className="flex items-center gap-3 text-slate-500">
                <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                  <MessageCircle className="w-3 h-3" aria-hidden="true" />
                  <span>
                    {ntf.eventType === 'admin_announcement'
                      ? 'Comunicado do Administrador'
                      : 'Aviso do portal'}
                  </span>
                </span>
              </div>
              <span className="text-slate-400 font-mono">{formatDateTimePtBr(ntf.createdAt)}</span>
            </div>

            <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100">
              <button
                type="button"
                onClick={() => onOpenNotifications(ntf)}
                className="text-xs font-semibold text-red-700 hover:text-red-800 cursor-pointer"
              >
                Ver detalhes
              </button>
              {waHref && (
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-emerald-700 hover:text-emerald-800"
                >
                  Abrir WhatsApp
                </a>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
