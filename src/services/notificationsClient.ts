import { doc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import type {
  DeliveryChannelStatus,
  NotificationChannelStatusInfo,
  NotificationEventType,
} from '../types';

function clip(val: unknown, max: number): string {
  return String(val ?? '')
    .trim()
    .slice(0, max);
}

function safeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  return cleaned.length >= 2 ? cleaned : `ntf_${Date.now()}`;
}

async function getIdTokenOrNull(): Promise<string | null> {
  const user = auth.currentUser;
  if (!user) return null;
  try {
    return await user.getIdToken();
  } catch {
    return null;
  }
}

export async function fetchNotificationChannelStatus(): Promise<NotificationChannelStatusInfo | null> {
  const token = await getIdTokenOrNull();
  if (!token) return null;
  try {
    const resp = await fetch('/api/notifications/status', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    if (!resp.ok) return null;
    const data = (await resp.json()) as { channels?: NotificationChannelStatusInfo };
    return data.channels ?? null;
  } catch {
    return null;
  }
}

export async function dispatchNotificationToServer(payload: {
  targetRole: 'candidate' | 'rh';
  eventType: NotificationEventType;
  recipientName: string;
  recipientEmail: string;
  recipientPhone: string;
  title: string;
  message: string;
  allowEmail: boolean;
  allowWhatsapp: boolean;
}): Promise<{
  emailStatus: DeliveryChannelStatus;
  whatsappStatus: DeliveryChannelStatus;
  deliveryDetail: string;
}> {
  const token = await getIdTokenOrNull();
  if (!token) {
    return {
      emailStatus: payload.allowEmail ? 'falha' : 'desativado',
      whatsappStatus: payload.allowWhatsapp ? 'falha' : 'desativado',
      deliveryDetail: 'Sessão não autenticada para envio externo.',
    };
  }

  try {
    const resp = await fetch('/api/notifications/dispatch', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
    const data = (await resp.json().catch(() => ({}))) as {
      emailStatus?: DeliveryChannelStatus;
      whatsappStatus?: DeliveryChannelStatus;
      deliveryDetail?: string;
      error?: string;
    };
    if (!resp.ok) {
      return {
        emailStatus: payload.allowEmail ? 'falha' : 'desativado',
        whatsappStatus: payload.allowWhatsapp ? 'falha' : 'desativado',
        deliveryDetail: clip(data.error || `Erro HTTP ${resp.status} ao enviar notificação.`, 500),
      };
    }
    return {
      emailStatus: data.emailStatus ?? (payload.allowEmail ? 'pendente' : 'desativado'),
      whatsappStatus: data.whatsappStatus ?? (payload.allowWhatsapp ? 'pendente' : 'desativado'),
      deliveryDetail: clip(data.deliveryDetail || '', 500),
    };
  } catch {
    return {
      emailStatus: payload.allowEmail ? 'falha' : 'desativado',
      whatsappStatus: payload.allowWhatsapp ? 'falha' : 'desativado',
      deliveryDetail: 'Não foi possível contactar o servidor para envio por E-mail/WhatsApp.',
    };
  }
}

export async function createAndDispatchNotification(params: {
  actorUid: string;
  recipientRole: 'candidate' | 'rh';
  recipientUid: string;
  recipientName: string;
  recipientEmail: string;
  recipientPhone: string;
  eventType: NotificationEventType;
  title: string;
  message: string;
  relatedJobId?: string;
  relatedApplicationId?: string;
  relatedResumeId?: string;
  allowEmail?: boolean;
  allowWhatsapp?: boolean;
}): Promise<string | null> {
  const allowEmail = params.allowEmail !== false;
  const allowWhatsapp = params.allowWhatsapp !== false;
  const randomSuffix = Math.random().toString(36).slice(2, 7);
  const notificationId = safeId(`ntf-${Date.now()}-${randomSuffix}`);
  const ref = doc(db, 'notifications', notificationId);

  const isCandidateToRh =
    params.recipientRole === 'rh' &&
    (params.eventType === 'application_created' || params.eventType === 'resume_updated') &&
    (!params.recipientEmail || params.recipientUid === 'rh_team');

  const docData: Record<string, unknown> = {
    id: notificationId,
    recipientRole: params.recipientRole,
    recipientUid: safeId(params.recipientUid),
    recipientName: clip(params.recipientName, 120),
    recipientEmail: isCandidateToRh ? '' : clip(params.recipientEmail, 160),
    recipientPhone: isCandidateToRh ? '' : clip(params.recipientPhone, 30),
    actorUid: safeId(params.actorUid),
    eventType: params.eventType,
    title: clip(params.title, 160) || 'Atualização no portal',
    message: clip(params.message, 1500) || 'Nova atualização registrada.',
    read: false,
    emailStatus: allowEmail ? 'pendente' : 'desativado',
    whatsappStatus: allowWhatsapp ? 'pendente' : 'desativado',
    deliveryDetail: 'Processando envio em tempo real...',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (params.relatedJobId) docData.relatedJobId = safeId(params.relatedJobId);
  if (params.relatedApplicationId) docData.relatedApplicationId = safeId(params.relatedApplicationId);
  if (params.relatedResumeId) docData.relatedResumeId = safeId(params.relatedResumeId);

  try {
    await setDoc(ref, docData);
  } catch {
    return null;
  }

  // Fire external Email + WhatsApp dispatch asynchronously without blocking Firestore UI
  void dispatchNotificationToServer({
    targetRole: params.recipientRole,
    eventType: params.eventType,
    recipientName: clip(params.recipientName, 120),
    recipientEmail: isCandidateToRh ? '' : clip(params.recipientEmail, 160),
    recipientPhone: isCandidateToRh ? '' : clip(params.recipientPhone, 30),
    title: clip(params.title, 160),
    message: clip(params.message, 1500),
    allowEmail,
    allowWhatsapp,
  }).then(async (outcome) => {
    try {
      await updateDoc(ref, {
        emailStatus: outcome.emailStatus,
        whatsappStatus: outcome.whatsappStatus,
        deliveryDetail: clip(outcome.deliveryDetail, 500),
        updatedAt: serverTimestamp(),
      });
    } catch {
      // ignore if user signed out or doc deleted
    }
  });

  return notificationId;
}
