import fs from 'node:fs';
import path from 'node:path';
import { getApp, getApps, initializeApp, type App } from 'firebase-admin/app';
import { getAuth, type DecodedIdToken } from 'firebase-admin/auth';
import nodemailer from 'nodemailer';
import type { DeliveryChannelStatus, NotificationEventType } from '../src/types.ts';

interface FirebaseAppletConfig {
  projectId: string;
  firestoreDatabaseId?: string;
}

const ROOT_ADMIN_EMAILS = new Set(['joaquimcdacruz@gmail.com', 'joaquimcarlosdacruz@gmail.com']);
const VALID_ID_REGEX = /^[a-zA-Z0-9_-]{2,128}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const VALID_EVENT_TYPES: ReadonlySet<NotificationEventType> = new Set([
  'application_created',
  'application_status',
  'resume_stage',
  'resume_invited',
  'resume_updated',
  'job_created',
  'job_status',
  'system_test',
]);

let cachedConfig: FirebaseAppletConfig | null = null;
let cachedAdminApp: App | null = null;

function getFirebaseConfig(): FirebaseAppletConfig {
  if (cachedConfig) return cachedConfig;
  const candidatePaths = [
    new URL('../firebase-applet-config.json', import.meta.url),
    path.resolve(process.cwd(), 'firebase-applet-config.json'),
  ];
  for (const filePath of candidatePaths) {
    try {
      const raw = fs.readFileSync(filePath, 'utf8');
      cachedConfig = JSON.parse(raw) as FirebaseAppletConfig;
      return cachedConfig;
    } catch {
      // try next path
    }
  }
  throw new Error('firebase-applet-config.json não encontrado no servidor.');
}

function getFirebaseAdminApp(): App {
  if (cachedAdminApp) return cachedAdminApp;
  const cfg = getFirebaseConfig();
  cachedAdminApp = getApps().length
    ? getApp()
    : initializeApp({ projectId: cfg.projectId });
  return cachedAdminApp;
}

export interface VerifiedFirebaseCaller {
  uid: string;
  email: string;
  emailVerified: boolean;
  token: string;
  decoded: DecodedIdToken;
}

export async function verifyFirebaseBearerToken(
  authHeader: string | undefined
): Promise<VerifiedFirebaseCaller | null> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) return null;

  try {
    const app = getFirebaseAdminApp();
    const decoded = await getAuth(app).verifyIdToken(token);
    return {
      uid: decoded.uid,
      email: String(decoded.email ?? '').trim(),
      emailVerified: Boolean(decoded.email_verified),
      token,
      decoded,
    };
  } catch {
    return null;
  }
}

export async function checkCallerIsRhAdmin(caller: VerifiedFirebaseCaller): Promise<boolean> {
  if (ROOT_ADMIN_EMAILS.has(caller.email.toLowerCase()) && caller.emailVerified) {
    return true;
  }
  if (!VALID_ID_REGEX.test(caller.uid)) {
    return false;
  }
  const cfg = getFirebaseConfig();
  const databaseId = cfg.firestoreDatabaseId || '(default)';
  const baseDocUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    cfg.projectId
  )}/databases/${encodeURIComponent(databaseId)}/documents`;

  try {
    if (caller.emailVerified) {
      const adminResp = await fetch(`${baseDocUrl}/admins/${encodeURIComponent(caller.uid)}`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${caller.token}`,
        },
      });
      if (adminResp.ok) {
        const adminDoc = (await adminResp.json().catch(() => null)) as {
          fields?: { addedByUid?: { stringValue?: string } };
        } | null;
        const addedByUid = adminDoc?.fields?.addedByUid?.stringValue ?? '';
        if (addedByUid && addedByUid !== caller.uid) {
          return true;
        }
      }
    }

    const empResp = await fetch(`${baseDocUrl}/employerUsers/${encodeURIComponent(caller.uid)}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${caller.token}`,
      },
    });
    return empResp.ok;
  } catch {
    return false;
  }
}

export interface NotificationChannelStatus {
  emailConfigured: boolean;
  whatsappConfigured: boolean;
  emailProvider: 'resend' | 'smtp' | 'none';
  whatsappProvider: 'meta' | 'twilio' | 'webhook' | 'none';
  rhEmailConfigured: boolean;
  rhWhatsappConfigured: boolean;
}

function getEmailProvider(): 'resend' | 'smtp' | 'none' {
  if (process.env.RESEND_API_KEY?.trim()) return 'resend';
  if (
    process.env.SMTP_HOST?.trim() &&
    process.env.SMTP_USER?.trim() &&
    process.env.SMTP_PASS?.trim()
  ) {
    return 'smtp';
  }
  return 'none';
}

function getWhatsappProvider(): 'meta' | 'twilio' | 'webhook' | 'none' {
  if (
    process.env.WHATSAPP_CLOUD_TOKEN?.trim() &&
    process.env.WHATSAPP_PHONE_NUMBER_ID?.trim()
  ) {
    return 'meta';
  }
  if (
    process.env.TWILIO_ACCOUNT_SID?.trim() &&
    process.env.TWILIO_AUTH_TOKEN?.trim() &&
    process.env.TWILIO_WHATSAPP_FROM?.trim()
  ) {
    return 'twilio';
  }
  if (process.env.WHATSAPP_WEBHOOK_URL?.trim()) {
    return 'webhook';
  }
  return 'none';
}

export function getNotificationChannelStatus(): NotificationChannelStatus {
  const emailProvider = getEmailProvider();
  const whatsappProvider = getWhatsappProvider();
  return {
    emailConfigured: emailProvider !== 'none',
    whatsappConfigured: whatsappProvider !== 'none',
    emailProvider,
    whatsappProvider,
    rhEmailConfigured: Boolean(process.env.RH_NOTIFY_EMAIL?.trim()),
    rhWhatsappConfigured: Boolean(process.env.RH_NOTIFY_WHATSAPP?.trim()),
  };
}

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function normalizeWhatsappDigits(rawPhone: string): string | null {
  const digits = rawPhone.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 15) return null;
  if ((digits.length === 10 || digits.length === 11) && !digits.startsWith('55')) {
    return `55${digits}`;
  }
  return digits;
}

function isSafeWebhookUrl(rawUrl: string): URL | null {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '::1' ||
      host === '0.0.0.0' ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      host.startsWith('169.254.') ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host) ||
      host.endsWith('.local') ||
      host.endsWith('.internal')
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function buildEmailHtml(params: {
  recipientName: string;
  title: string;
  message: string;
  portalUrl: string;
}): string {
  const safeName = escapeHtml(params.recipientName || 'Olá');
  const safeTitle = escapeHtml(params.title);
  const safeMessage = escapeHtml(params.message).replaceAll('\n', '<br />');
  const safeUrl = escapeHtml(params.portalUrl);

  return `<!DOCTYPE html>
<html lang="pt-BR">
  <body style="margin:0;padding:24px;background-color:#f8fafc;font-family:Arial,Helvetica,sans-serif;color:#0f172a;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:10px;overflow:hidden;">
      <tr>
        <td style="padding:18px 24px;background:#dc2626;color:#ffffff;font-weight:700;font-size:15px;">
          Iquegami Supermercados · Portal de Carreiras
        </td>
      </tr>
      <tr>
        <td style="padding:24px;font-size:14px;line-height:1.6;">
          <p style="margin:0 0 12px 0;color:#475569;">Olá, <strong style="color:#0f172a;">${safeName}</strong></p>
          <h1 style="margin:0 0 12px 0;font-size:18px;line-height:1.3;color:#0f172a;">${safeTitle}</h1>
          <p style="margin:0 0 20px 0;color:#334155;">${safeMessage}</p>
          <a href="${safeUrl}" style="display:inline-block;padding:10px 18px;background:#dc2626;color:#ffffff;text-decoration:none;font-weight:700;font-size:13px;border-radius:6px;">
            Abrir Portal Trabalhe Conosco
          </a>
        </td>
      </tr>
      <tr>
        <td style="padding:14px 24px;background:#f8fafc;border-top:1px solid #e2e8f0;font-size:12px;color:#64748b;">
          Notificação automática em tempo real · Iquegami Supermercados
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

async function sendRealEmail(params: {
  to: string;
  recipientName: string;
  title: string;
  message: string;
  portalUrl: string;
}): Promise<{ status: DeliveryChannelStatus; detail?: string }> {
  const provider = getEmailProvider();
  if (provider === 'none') {
    return {
      status: 'pendente',
      detail: 'Provedor de e-mail (RESEND_API_KEY ou SMTP) ainda não configurado no servidor.',
    };
  }

  const subject = `[Iquegami RH] ${params.title}`;
  const text = `${params.title}\n\n${params.message}\n\nAcesse: ${params.portalUrl}`;
  const html = buildEmailHtml({
    recipientName: params.recipientName,
    title: params.title,
    message: params.message,
    portalUrl: params.portalUrl,
  });

  if (provider === 'resend') {
    const apiKey = process.env.RESEND_API_KEY!.trim();
    const from = process.env.EMAIL_FROM?.trim() || 'Iquegami RH <onboarding@resend.dev>';
    try {
      const resp = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from,
          to: [params.to],
          subject,
          text,
          html,
        }),
      });
      if (!resp.ok) {
        const errBody = await resp.text().catch(() => '');
        return {
          status: 'falha',
          detail: `Falha no envio de e-mail (Resend ${resp.status}): ${errBody.slice(0, 140)}`,
        };
      }
      return { status: 'enviado', detail: 'E-mail entregue via Resend.' };
    } catch (err) {
      return {
        status: 'falha',
        detail: `Erro de conexão ao enviar e-mail: ${err instanceof Error ? err.message : 'desconhecido'}`,
      };
    }
  }

  try {
    const portNum = Number(process.env.SMTP_PORT || '587');
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST!.trim(),
      port: Number.isFinite(portNum) ? portNum : 587,
      secure: portNum === 465,
      auth: {
        user: process.env.SMTP_USER!.trim(),
        pass: process.env.SMTP_PASS!.trim(),
      },
    });
    const from = process.env.SMTP_FROM?.trim() || process.env.SMTP_USER!.trim();
    await transporter.sendMail({
      from,
      to: params.to,
      subject,
      text,
      html,
    });
    return { status: 'enviado', detail: 'E-mail entregue via SMTP.' };
  } catch (err) {
    return {
      status: 'falha',
      detail: `Falha SMTP: ${err instanceof Error ? err.message : 'desconhecido'}`,
    };
  }
}

async function sendRealWhatsApp(params: {
  phoneDigits: string;
  recipientName: string;
  title: string;
  message: string;
  portalUrl: string;
}): Promise<{ status: DeliveryChannelStatus; detail?: string }> {
  const provider = getWhatsappProvider();
  if (provider === 'none') {
    return {
      status: 'pendente',
      detail:
        'API do WhatsApp (Meta Cloud, Twilio ou Webhook) ainda não configurada no servidor.',
    };
  }

  const bodyText = `*Iquegami Supermercados · Trabalhe Conosco*\n*${params.title}*\n\n${params.message}\n\nAcesse: ${params.portalUrl}`;

  if (provider === 'meta') {
    const token = process.env.WHATSAPP_CLOUD_TOKEN!.trim();
    const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID!.trim();
    const graphUrl = `https://graph.facebook.com/v21.0/${encodeURIComponent(
      phoneNumberId
    )}/messages`;
    try {
      const resp = await fetch(graphUrl, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: params.phoneDigits,
          type: 'text',
          text: {
            preview_url: false,
            body: bodyText,
          },
        }),
      });
      if (!resp.ok) {
        const errBody = await resp.text().catch(() => '');
        return {
          status: 'falha',
          detail: `Falha WhatsApp Meta (${resp.status}): ${errBody.slice(0, 140)}`,
        };
      }
      return { status: 'enviado', detail: 'WhatsApp enviado via Meta Cloud API.' };
    } catch (err) {
      return {
        status: 'falha',
        detail: `Erro WhatsApp Meta: ${err instanceof Error ? err.message : 'desconhecido'}`,
      };
    }
  }

  if (provider === 'twilio') {
    const sid = process.env.TWILIO_ACCOUNT_SID!.trim();
    const authToken = process.env.TWILIO_AUTH_TOKEN!.trim();
    const fromRaw = process.env.TWILIO_WHATSAPP_FROM!.trim();
    const fromVal = fromRaw.startsWith('whatsapp:') ? fromRaw : `whatsapp:${fromRaw}`;
    const toVal = `whatsapp:+${params.phoneDigits}`;
    const twilioUrl = `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(
      sid
    )}/Messages.json`;

    try {
      const form = new URLSearchParams({
        From: fromVal,
        To: toVal,
        Body: bodyText,
      });
      const authBasic = Buffer.from(`${sid}:${authToken}`).toString('base64');
      const resp = await fetch(twilioUrl, {
        method: 'POST',
        headers: {
          Authorization: `Basic ${authBasic}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: form.toString(),
      });
      if (!resp.ok) {
        const errBody = await resp.text().catch(() => '');
        return {
          status: 'falha',
          detail: `Falha WhatsApp Twilio (${resp.status}): ${errBody.slice(0, 140)}`,
        };
      }
      return { status: 'enviado', detail: 'WhatsApp enviado via Twilio.' };
    } catch (err) {
      return {
        status: 'falha',
        detail: `Erro WhatsApp Twilio: ${err instanceof Error ? err.message : 'desconhecido'}`,
      };
    }
  }

  const webhookUrl = isSafeWebhookUrl(process.env.WHATSAPP_WEBHOOK_URL!.trim());
  if (!webhookUrl) {
    return {
      status: 'falha',
      detail: 'URL do webhook WhatsApp inválida ou não permitida.',
    };
  }
  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (process.env.WHATSAPP_WEBHOOK_TOKEN?.trim()) {
      headers.Authorization = `Bearer ${process.env.WHATSAPP_WEBHOOK_TOKEN.trim()}`;
    }
    const resp = await fetch(webhookUrl.toString(), {
      method: 'POST',
      headers,
      body: JSON.stringify({
        to: `+${params.phoneDigits}`,
        phoneDigits: params.phoneDigits,
        recipientName: params.recipientName,
        title: params.title,
        message: params.message,
        text: bodyText,
      }),
    });
    if (!resp.ok) {
      return {
        status: 'falha',
        detail: `Falha no webhook WhatsApp (${resp.status}).`,
      };
    }
    return { status: 'enviado', detail: 'WhatsApp enviado via Webhook.' };
  } catch (err) {
    return {
      status: 'falha',
      detail: `Erro webhook WhatsApp: ${err instanceof Error ? err.message : 'desconhecido'}`,
    };
  }
}

export interface DispatchNotificationInput {
  targetRole: 'candidate' | 'rh';
  eventType: NotificationEventType;
  recipientName: string;
  recipientEmail: string;
  recipientPhone: string;
  title: string;
  message: string;
  allowEmail: boolean;
  allowWhatsapp: boolean;
}

export interface DispatchNotificationOutput {
  emailStatus: DeliveryChannelStatus;
  whatsappStatus: DeliveryChannelStatus;
  deliveryDetail: string;
}

export async function dispatchNotificationChannels(
  caller: VerifiedFirebaseCaller,
  rawBody: Record<string, unknown>
): Promise<{ statusCode: number; error?: string; result?: DispatchNotificationOutput }> {
  if (!caller.emailVerified) {
    return { statusCode: 403, error: 'Conta Google com e-mail verificado é obrigatória.' };
  }

  const targetRole = rawBody.targetRole === 'rh' ? 'rh' : 'candidate';
  const eventType = String(rawBody.eventType ?? '') as NotificationEventType;
  if (!VALID_EVENT_TYPES.has(eventType)) {
    return { statusCode: 400, error: 'Tipo de evento de notificação inválido.' };
  }

  const title = String(rawBody.title ?? '').trim().slice(0, 160);
  const message = String(rawBody.message ?? '').trim().slice(0, 1500);
  const recipientName = String(rawBody.recipientName ?? '').trim().slice(0, 120);
  const requestedEmail = String(rawBody.recipientEmail ?? '').trim().slice(0, 160);
  const requestedPhone = String(rawBody.recipientPhone ?? '').trim().slice(0, 30);
  const allowEmail = rawBody.allowEmail !== false;
  const allowWhatsapp = rawBody.allowWhatsapp !== false;

  if (title.length < 2 || message.length < 2) {
    return { statusCode: 400, error: 'Título e mensagem da notificação são obrigatórios.' };
  }

  const isRhAdmin = await checkCallerIsRhAdmin(caller);

  // Enforce RBAC boundaries on server-side external dispatch
  if (targetRole === 'candidate') {
    const isSelfApplicationConfirmation =
      eventType === 'application_created' &&
      requestedEmail.toLowerCase() === caller.email.toLowerCase();
    if (!isRhAdmin && !isSelfApplicationConfirmation) {
      return {
        statusCode: 403,
        error: 'Apenas o RH autorizado pode disparar notificações externas para candidatos.',
      };
    }
  } else {
    const isCandidateAllowedRhEvent =
      eventType === 'application_created' || eventType === 'resume_updated';
    if (!isRhAdmin && !isCandidateAllowedRhEvent) {
      return {
        statusCode: 403,
        error: 'Sem permissão para disparar este evento ao RH.',
      };
    }
  }

  const effectiveEmail =
    targetRole === 'rh'
      ? (isRhAdmin && requestedEmail ? requestedEmail : process.env.RH_NOTIFY_EMAIL?.trim() || '')
      : requestedEmail;

  const effectivePhoneRaw =
    targetRole === 'rh'
      ? (isRhAdmin && requestedPhone
          ? requestedPhone
          : process.env.RH_NOTIFY_WHATSAPP?.trim() || '')
      : requestedPhone;

  const portalUrl =
    process.env.APP_URL?.trim() || 'https://iquegamirh.vercel.app';

  let emailStatus: DeliveryChannelStatus = 'desativado';
  let whatsappStatus: DeliveryChannelStatus = 'desativado';
  const details: string[] = [];

  if (!allowEmail) {
    emailStatus = 'desativado';
    details.push('E-mail desativado nas preferências.');
  } else if (!effectiveEmail || !EMAIL_REGEX.test(effectiveEmail)) {
    emailStatus = 'pendente';
    details.push(
      targetRole === 'rh'
        ? 'Defina RH_NOTIFY_EMAIL no servidor para notificar o RH por e-mail.'
        : 'Destinatário sem e-mail válido.'
    );
  } else {
    const res = await sendRealEmail({
      to: effectiveEmail,
      recipientName: recipientName || (targetRole === 'rh' ? 'Equipe RH Iquegami' : 'Candidato'),
      title,
      message,
      portalUrl,
    });
    emailStatus = res.status;
    if (res.detail) details.push(res.detail);
  }

  const phoneDigits = effectivePhoneRaw ? normalizeWhatsappDigits(effectivePhoneRaw) : null;
  if (!allowWhatsapp) {
    whatsappStatus = 'desativado';
    details.push('WhatsApp desativado nas preferências.');
  } else if (!phoneDigits) {
    whatsappStatus = 'pendente';
    details.push(
      targetRole === 'rh'
        ? 'Defina RH_NOTIFY_WHATSAPP no servidor para notificar o RH via WhatsApp.'
        : 'Destinatário sem número de WhatsApp válido.'
    );
  } else {
    const res = await sendRealWhatsApp({
      phoneDigits,
      recipientName: recipientName || (targetRole === 'rh' ? 'Equipe RH Iquegami' : 'Candidato'),
      title,
      message,
      portalUrl,
    });
    whatsappStatus = res.status;
    if (res.detail) details.push(res.detail);
  }

  return {
    statusCode: 200,
    result: {
      emailStatus,
      whatsappStatus,
      deliveryDetail: details.join(' ').slice(0, 500),
    },
  };
}
