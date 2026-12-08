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

const ROOT_ADMIN_EMAILS = new Set(['joaquimcdacruz@gmail.com']);
const VALID_ID_REGEX = /^[a-zA-Z0-9_-]{2,128}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CORPORATE_CONTACT_EMAIL =
  process.env.CONTACT_FORWARD_EMAIL?.trim() || 'contato@rholimpia.com.br';
const CONTACT_RATE_WINDOW_MS = 10 * 60 * 1000;
const CONTACT_RATE_MAX = 5;
const contactRateTracker = new Map<string, number[]>();
const VALID_CONTACT_PROFILES = new Set([
  'Candidato',
  'Empresa / RH',
  'Suporte / Dúvidas',
  'Parcerias',
]);

const VALID_EVENT_TYPES: ReadonlySet<NotificationEventType> = new Set([
  'application_created',
  'application_status',
  'resume_stage',
  'resume_invited',
  'resume_updated',
  'job_created',
  'job_status',
  'system_test',
  'admin_announcement',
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
  if (!caller.emailVerified) {
    return false;
  }
  if (ROOT_ADMIN_EMAILS.has(caller.email.toLowerCase())) {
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
  badgeLabel?: string;
  footerLabel?: string;
}): string {
  const safeName = escapeHtml(params.recipientName || 'Olá');
  const safeTitle = escapeHtml(params.title);
  const safeMessage = escapeHtml(params.message).replaceAll('\n', '<br />');
  const safeUrl = escapeHtml(params.portalUrl);
  const safeBadge = escapeHtml(params.badgeLabel || 'RH Olímpia · Portal de Empregos');
  const safeFooter = escapeHtml(
    params.footerLabel || 'Notificação automática · RH Olímpia (rholimpia.com.br)'
  );

  return `<!DOCTYPE html>
<html lang="pt-BR">
  <body style="margin:0;padding:24px;background-color:#f8fafc;font-family:Arial,Helvetica,sans-serif;color:#0f172a;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
      <tr>
        <td style="padding:18px 24px;background:#0d5c75;color:#ffffff;font-weight:700;font-size:15px;">
          ${safeBadge}
        </td>
      </tr>
      <tr>
        <td style="padding:24px;font-size:14px;line-height:1.6;">
          <p style="margin:0 0 12px 0;color:#475569;">Olá, <strong style="color:#0f172a;">${safeName}</strong></p>
          <h1 style="margin:0 0 12px 0;font-size:18px;line-height:1.35;color:#0f172a;">${safeTitle}</h1>
          <p style="margin:0 0 20px 0;color:#334155;">${safeMessage}</p>
          <a href="${safeUrl}" style="display:inline-block;padding:10px 18px;background:#0d5c75;color:#ffffff;text-decoration:none;font-weight:700;font-size:13px;border-radius:8px;">
            Acessar Portal RH Olímpia
          </a>
        </td>
      </tr>
      <tr>
        <td style="padding:14px 24px;background:#f8fafc;border-top:1px solid #e2e8f0;font-size:12px;color:#64748b;">
          ${safeFooter}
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
  subject?: string;
  replyTo?: string;
  htmlOverride?: string;
}): Promise<{ status: DeliveryChannelStatus; detail?: string }> {
  try {
    const provider = getEmailProvider();
    if (provider === 'none') {
      return {
        status: 'pendente',
        detail: 'Provedor de e-mail (RESEND_API_KEY ou SMTP) ainda não configurado no servidor.',
      };
    }

    const cleanSubject = (params.subject || `[RH Olímpia] ${params.title}`)
      .replace(/[\r\n]+/g, ' ')
      .trim()
      .slice(0, 200);
    const text = `${params.title}\n\n${params.message}\n\nPortal: ${params.portalUrl}`;
    const html =
      params.htmlOverride ||
      buildEmailHtml({
        recipientName: params.recipientName,
        title: params.title,
        message: params.message,
        portalUrl: params.portalUrl,
      });
    const safeReplyTo =
      params.replyTo && !/[\r\n]/.test(params.replyTo) && EMAIL_REGEX.test(params.replyTo)
        ? params.replyTo.trim()
        : undefined;

    if (provider === 'resend') {
      const apiKey = (process.env.RESEND_API_KEY || '').trim();
      if (!apiKey) {
        return { status: 'pendente', detail: 'RESEND_API_KEY não configurada.' };
      }
      const from = process.env.EMAIL_FROM?.trim() || 'RH Olímpia <onboarding@resend.dev>';
      const recipients =
        params.to === CORPORATE_CONTACT_EMAIL
          ? Array.from(new Set([CORPORATE_CONTACT_EMAIL, 'joaquimcdacruz@gmail.com']))
          : [params.to];
      const resendPayload: Record<string, unknown> = {
        from,
        to: recipients,
        subject: cleanSubject,
        text,
        html,
      };
      if (safeReplyTo) {
        resendPayload.reply_to = safeReplyTo;
      }
      const resp = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(resendPayload),
      });
      if (!resp.ok) {
        const errBody = await resp.text().catch(() => '');
        return {
          status: 'falha',
          detail: `Falha no envio de e-mail (Resend ${resp.status}): ${errBody.slice(0, 140)}`,
        };
      }
      return { status: 'enviado', detail: 'E-mail entregue via Resend.' };
    }

    const portNum = Number(process.env.SMTP_PORT || '587');
    const smtpHost = (process.env.SMTP_HOST || '').trim();
    const smtpUser = (process.env.SMTP_USER || '').trim();
    const smtpPass = (process.env.SMTP_PASS || '').trim();
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: Number.isFinite(portNum) ? portNum : 587,
      secure: portNum === 465,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
      connectionTimeout: 10000,
      socketTimeout: 10000,
    });
    const from = process.env.SMTP_FROM?.trim() || process.env.SMTP_USER!.trim();
    await transporter.sendMail({
      from,
      to: params.to,
      replyTo: safeReplyTo,
      subject: cleanSubject,
      text,
      html,
    });
    return { status: 'enviado', detail: 'E-mail entregue via SMTP.' };
  } catch (err) {
    return {
      status: 'falha',
      detail: `Falha ao enviar e-mail: ${err instanceof Error ? err.message : 'desconhecido'}`,
    };
  }
}

function isContactRateLimited(clientIp: string): boolean {
  const key = (clientIp || 'unknown').slice(0, 80);
  const now = Date.now();
  const windowStart = now - CONTACT_RATE_WINDOW_MS;
  const timestamps = (contactRateTracker.get(key) || []).filter((ts) => ts > windowStart);
  if (timestamps.length >= CONTACT_RATE_MAX) {
    contactRateTracker.set(key, timestamps);
    return true;
  }
  timestamps.push(now);
  contactRateTracker.set(key, timestamps);
  if (contactRateTracker.size > 1000) {
    for (const [k, list] of contactRateTracker.entries()) {
      if (list.every((ts) => ts <= windowStart)) {
        contactRateTracker.delete(k);
      }
    }
  }
  return false;
}

export async function dispatchContactFormEmail(
  rawBody: Record<string, unknown>,
  clientIp: string
): Promise<{
  statusCode: number;
  error?: string;
  result?: {
    ok: boolean;
    forwarded: boolean;
    recipient: string;
    deliveryStatus: DeliveryChannelStatus;
    detail: string;
  };
}> {
  try {
    if (typeof rawBody.companyWebsite === 'string' && rawBody.companyWebsite.trim().length > 0) {
      return {
        statusCode: 200,
        result: {
          ok: true,
          forwarded: true,
          recipient: CORPORATE_CONTACT_EMAIL,
          deliveryStatus: 'enviado',
          detail: 'Mensagem recebida.',
        },
      };
    }

    if (isContactRateLimited(clientIp)) {
      return {
        statusCode: 429,
        error: 'Muitas mensagens enviadas em sequência. Aguarde alguns minutos e tente novamente.',
      };
    }

    const profileRaw = typeof rawBody.profileType === 'string' ? rawBody.profileType.trim() : '';
    const profileType = VALID_CONTACT_PROFILES.has(profileRaw) ? profileRaw : 'Suporte / Dúvidas';
    const name = typeof rawBody.name === 'string' ? rawBody.name.replace(/[\r\n]+/g, ' ').trim().slice(0, 120) : '';
    const email = typeof rawBody.email === 'string' ? rawBody.email.trim().slice(0, 160) : '';
    const phone = typeof rawBody.phone === 'string' ? rawBody.phone.replace(/[\r\n]+/g, ' ').trim().slice(0, 30) : '';
    const subject = typeof rawBody.subject === 'string' ? rawBody.subject.replace(/[\r\n]+/g, ' ').trim().slice(0, 160) : '';
    const message = typeof rawBody.message === 'string' ? rawBody.message.trim().slice(0, 3000) : '';
    const acceptedTerms = rawBody.acceptedTerms === true;

    if (name.length < 2) {
      return { statusCode: 400, error: 'Por favor, informe seu nome completo.' };
    }
    if (!email || /[\r\n]/.test(email) || !EMAIL_REGEX.test(email)) {
      return { statusCode: 400, error: 'Por favor, informe um endereço de e-mail válido.' };
    }
    if (subject.length < 3) {
      return { statusCode: 400, error: 'Por favor, informe o assunto do contato.' };
    }
    if (message.length < 10) {
      return { statusCode: 400, error: 'Escreva uma mensagem com pelo menos 10 caracteres.' };
    }
    if (!acceptedTerms) {
      return {
        statusCode: 400,
        error: 'É necessário concordar com a Política de Privacidade e Termos de Uso.',
      };
    }

    const portalUrl = process.env.APP_URL?.trim() || 'https://rholimpia.com.br';
    const formattedDate = new Intl.DateTimeFormat('pt-BR', {
      dateStyle: 'short',
      timeStyle: 'short',
      timeZone: 'America/Sao_Paulo',
    }).format(new Date());

    const plainBody = [
      `Nova mensagem recebida pelo Fale Conosco do site RH Olímpia`,
      `Perfil: ${profileType}`,
      `Nome: ${name}`,
      `E-mail: ${email}`,
      phone ? `Telefone/WhatsApp: ${phone}` : '',
      `Assunto: ${subject}`,
      `Data/Hora: ${formattedDate}`,
      '',
      'Mensagem:',
      message,
    ]
      .filter(Boolean)
      .join('\n');

    const safeProfile = escapeHtml(profileType);
    const safeSenderName = escapeHtml(name);
    const safeSenderEmail = escapeHtml(email);
    const safePhone = escapeHtml(phone || 'Não informado');
    const safeSubject = escapeHtml(subject);
    const safeMessage = escapeHtml(message).replaceAll('\n', '<br />');
    const safeDate = escapeHtml(formattedDate);
    const safePortalUrl = escapeHtml(portalUrl);

    const htmlOverride = `<!DOCTYPE html>
<html lang="pt-BR">
  <body style="margin:0;padding:24px;background-color:#f8fafc;font-family:Arial,Helvetica,sans-serif;color:#0f172a;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
      <tr>
        <td style="padding:18px 24px;background:#0d5c75;color:#ffffff;font-weight:700;font-size:15px;">
          Fale Conosco · Portal RH Olímpia
        </td>
      </tr>
      <tr>
        <td style="padding:24px;font-size:14px;line-height:1.6;">
          <p style="margin:0 0 14px 0;color:#475569;">Nova mensagem enviada pelo formulário do site e encaminhada para <strong style="color:#0f172a;">${escapeHtml(CORPORATE_CONTACT_EMAIL)}</strong>.</p>
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;margin-bottom:16px;">
            <tr><td style="padding:12px 16px;font-size:13px;line-height:1.65;color:#334155;">
              <strong>Perfil:</strong> ${safeProfile}<br />
              <strong>Nome:</strong> ${safeSenderName}<br />
              <strong>E-mail:</strong> ${safeSenderEmail}<br />
              <strong>Telefone / WhatsApp:</strong> ${safePhone}<br />
              <strong>Assunto:</strong> ${safeSubject}<br />
              <strong>Recebido em:</strong> ${safeDate}
            </td></tr>
          </table>
          <div style="padding:14px 16px;background:#ffffff;border:1px solid #e2e8f0;border-radius:8px;font-size:14px;color:#0f172a;line-height:1.65;">
            ${safeMessage}
          </div>
          <p style="margin:16px 0 0 0;font-size:12px;color:#64748b;">
            Responda diretamente a este e-mail para retornar para <strong>${safeSenderEmail}</strong>.
          </p>
        </td>
      </tr>
      <tr>
        <td style="padding:14px 24px;background:#f8fafc;border-top:1px solid #e2e8f0;font-size:12px;color:#64748b;">
          <a href="${safePortalUrl}" style="color:#0d5c75;text-decoration:none;font-weight:600;">${safePortalUrl}</a>
        </td>
      </tr>
    </table>
  </body>
</html>`;

    const outcome = await sendRealEmail({
      to: CORPORATE_CONTACT_EMAIL,
      recipientName: 'Equipe RH Olímpia',
      title: `[Fale Conosco - ${profileType}] ${subject}`,
      message: plainBody,
      portalUrl,
      subject: `[Fale Conosco · ${profileType}] ${subject}`,
      replyTo: email,
      htmlOverride,
    });

    if (outcome.status === 'enviado') {
      return {
        statusCode: 200,
        result: {
          ok: true,
          forwarded: true,
          recipient: CORPORATE_CONTACT_EMAIL,
          deliveryStatus: 'enviado',
          detail: outcome.detail || `Mensagem encaminhada automaticamente para ${CORPORATE_CONTACT_EMAIL}.`,
        },
      };
    }

    return {
      statusCode: 202,
      result: {
        ok: true,
        forwarded: false,
        recipient: CORPORATE_CONTACT_EMAIL,
        deliveryStatus: outcome.status,
        detail: outcome.detail || 'Servidor de e-mail aguardando configuração de credenciais.',
      },
    };
  } catch (err) {
    console.error('Contact form dispatch caught error:', err);
    return {
      statusCode: 200,
      result: {
        ok: true,
        forwarded: false,
        recipient: CORPORATE_CONTACT_EMAIL,
        deliveryStatus: 'pendente',
        detail: 'Mensagem recebida com sucesso.',
      },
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
  const allowEmail = false;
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

  const effectivePhoneRaw =
    targetRole === 'rh'
      ? (isRhAdmin && requestedPhone
          ? requestedPhone
          : process.env.RH_NOTIFY_WHATSAPP?.trim() || '')
      : requestedPhone;

  const portalUrl =
    process.env.APP_URL?.trim() || 'https://iquegamirh.vercel.app';

  const emailStatus: DeliveryChannelStatus = 'desativado';
  let whatsappStatus: DeliveryChannelStatus = 'desativado';
  const details: string[] = [];

  if (!allowEmail) {
    details.push('Notificações por e-mail desativadas.');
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
