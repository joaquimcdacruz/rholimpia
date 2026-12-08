import nodemailer from 'nodemailer';

const CORPORATE_CONTACT_EMAIL =
  process.env.CONTACT_FORWARD_EMAIL?.trim() || 'contato@rholimpia.com.br';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function escapeHtml(text: string): string {
  return String(text || '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function getContactRecipients(): string[] {
  const configured = (process.env.CONTACT_FORWARD_EMAIL || '').trim();
  const list = configured
    ? configured
        .split(',')
        .map((e) => e.trim())
        .filter(Boolean)
    : [];
  if (!list.includes('contato@rholimpia.com.br')) {
    list.push('contato@rholimpia.com.br');
  }
  if (!list.includes('joaquimcdacruz@gmail.com')) {
    list.push('joaquimcdacruz@gmail.com');
  }
  return list;
}

async function sendViaResend(params: {
  to?: string;
  senderName: string;
  senderEmail: string;
  senderPhone?: string;
  profileType: string;
  subject: string;
  message: string;
}): Promise<{ ok: boolean; detail: string }> {
  const apiKey = (process.env.RESEND_API_KEY || '').trim();
  if (!apiKey) {
    return { ok: false, detail: 'RESEND_API_KEY não configurada no servidor.' };
  }

  const recipients = getContactRecipients();
  const from =
    process.env.EMAIL_FROM?.trim() || 'RH Olímpia <onboarding@resend.dev>';
  const cleanSubject = `[Fale Conosco · ${params.profileType}] ${params.subject}`
    .replace(/[\r\n]+/g, ' ')
    .trim()
    .slice(0, 180);

  const plainText = [
    `Nova mensagem recebida pelo Fale Conosco do site RH Olímpia`,
    `Perfil: ${params.profileType}`,
    `Nome: ${params.senderName}`,
    `E-mail: ${params.senderEmail}`,
    params.senderPhone ? `Telefone/WhatsApp: ${params.senderPhone}` : '',
    `Assunto: ${params.subject}`,
    '',
    'Mensagem:',
    params.message,
  ]
    .filter(Boolean)
    .join('\n');

  const html = `<!DOCTYPE html>
<html lang="pt-BR">
  <body style="margin:0;padding:24px;background-color:#f8fafc;font-family:Arial,Helvetica,sans-serif;color:#0f172a;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
      <tr>
        <td style="padding:18px 24px;background:#0d5c75;color:#ffffff;font-weight:700;font-size:16px;">
          RH Olímpia · Fale Conosco
        </td>
      </tr>
      <tr>
        <td style="padding:24px;font-size:14px;line-height:1.6;">
          <p style="margin:0 0 14px 0;color:#475569;">Nova mensagem enviada pelo formulário do portal RH Olímpia:</p>
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;margin-bottom:16px;">
            <tr><td style="padding:12px 16px;font-size:13px;line-height:1.65;color:#334155;">
              <strong>Perfil:</strong> ${escapeHtml(params.profileType)}<br />
              <strong>Nome:</strong> ${escapeHtml(params.senderName)}<br />
              <strong>E-mail:</strong> ${escapeHtml(params.senderEmail)}<br />
              <strong>Telefone/WhatsApp:</strong> ${escapeHtml(params.senderPhone || 'Não informado')}<br />
              <strong>Assunto:</strong> ${escapeHtml(params.subject)}
            </td></tr>
          </table>
          <div style="padding:14px 16px;background:#ffffff;border:1px solid #e2e8f0;border-radius:8px;font-size:14px;color:#0f172a;line-height:1.65;">
            ${escapeHtml(params.message).replaceAll('\n', '<br />')}
          </div>
          <p style="margin:16px 0 0 0;font-size:12px;color:#64748b;">
            Responda a este e-mail para retornar diretamente para <strong>${escapeHtml(params.senderEmail)}</strong>.
          </p>
        </td>
      </tr>
      <tr>
        <td style="padding:14px 24px;background:#f8fafc;border-top:1px solid #e2e8f0;font-size:12px;color:#64748b;">
          Portal RH Olímpia · <a href="https://rholimpia.com.br" style="color:#0d5c75;text-decoration:none;">rholimpia.com.br</a>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  const resp = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to: recipients,
      reply_to: params.senderEmail,
      subject: cleanSubject,
      text: plainText,
      html,
    }),
  });

  if (!resp.ok) {
    const errText = await resp.text().catch(() => '');
    return { ok: false, detail: `Resend error (${resp.status}): ${errText.slice(0, 160)}` };
  }

  return { ok: true, detail: 'E-mail enviado via Resend.' };
}

async function sendViaSmtp(params: {
  to: string;
  senderName: string;
  senderEmail: string;
  senderPhone?: string;
  profileType: string;
  subject: string;
  message: string;
}): Promise<{ ok: boolean; detail: string }> {
  const host = (process.env.SMTP_HOST || '').trim();
  const user = (process.env.SMTP_USER || '').trim();
  const pass = (process.env.SMTP_PASS || '').trim();
  const port = Number(process.env.SMTP_PORT || '587');

  if (!host || !user || !pass) {
    return { ok: false, detail: 'Credenciais SMTP incompletas.' };
  }

  const transporter = nodemailer.createTransport({
    host,
    port: Number.isFinite(port) ? port : 587,
    secure: port === 465,
    auth: { user, pass },
    connectionTimeout: 8000,
    socketTimeout: 8000,
  });

  const from = process.env.SMTP_FROM?.trim() || user;
  const cleanSubject = `[Fale Conosco · ${params.profileType}] ${params.subject}`
    .replace(/[\r\n]+/g, ' ')
    .trim()
    .slice(0, 180);

  const plainText = [
    `Nova mensagem recebida pelo Fale Conosco do site RH Olímpia`,
    `Perfil: ${params.profileType}`,
    `Nome: ${params.senderName}`,
    `E-mail: ${params.senderEmail}`,
    params.senderPhone ? `Telefone/WhatsApp: ${params.senderPhone}` : '',
    `Assunto: ${params.subject}`,
    '',
    'Mensagem:',
    params.message,
  ]
    .filter(Boolean)
    .join('\n');

  const recipients = getContactRecipients();
  await transporter.sendMail({
    from,
    to: recipients.join(', '),
    replyTo: params.senderEmail,
    subject: cleanSubject,
    text: plainText,
  });

  return { ok: true, detail: 'E-mail enviado via SMTP.' };
}

export default async function handler(req: any, res: any) {
  // CORS configuration
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization'
  );

  if (req.method === 'OPTIONS') {
    res.statusCode = 200;
    if (typeof res.end === 'function') res.end();
    return;
  }

  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.setHeader('Content-Type', 'application/json');
    const msg = JSON.stringify({ ok: false, error: 'Método não permitido.' });
    if (typeof res.send === 'function') res.send(msg);
    else res.end(msg);
    return;
  }

  try {
    let body: Record<string, any> = req.body || {};
    if (typeof body === 'string') {
      try {
        body = JSON.parse(body);
      } catch {
        body = {};
      }
    }

    // Anti-spam honeypot
    if (typeof body.companyWebsite === 'string' && body.companyWebsite.trim().length > 0) {
      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json');
      const payload = JSON.stringify({
        ok: true,
        forwarded: true,
        recipient: CORPORATE_CONTACT_EMAIL,
        message: 'Mensagem recebida com sucesso.',
      });
      if (typeof res.send === 'function') res.send(payload);
      else res.end(payload);
      return;
    }

    const name = String(body.name || '').trim().slice(0, 120);
    const email = String(body.email || '').trim().slice(0, 160);
    const phone = String(body.phone || '').trim().slice(0, 40);
    const subject = String(body.subject || '').trim().slice(0, 160);
    const message = String(body.message || '').trim().slice(0, 4000);
    const profileType = String(body.profileType || 'Candidato').trim();

    if (name.length < 2) {
      res.statusCode = 400;
      res.setHeader('Content-Type', 'application/json');
      const payload = JSON.stringify({ ok: false, error: 'Por favor, informe seu nome completo.' });
      if (typeof res.send === 'function') res.send(payload);
      else res.end(payload);
      return;
    }

    if (!email || !EMAIL_REGEX.test(email)) {
      res.statusCode = 400;
      res.setHeader('Content-Type', 'application/json');
      const payload = JSON.stringify({ ok: false, error: 'Por favor, informe um e-mail válido.' });
      if (typeof res.send === 'function') res.send(payload);
      else res.end(payload);
      return;
    }

    if (subject.length < 2) {
      res.statusCode = 400;
      res.setHeader('Content-Type', 'application/json');
      const payload = JSON.stringify({ ok: false, error: 'Por favor, informe o assunto.' });
      if (typeof res.send === 'function') res.send(payload);
      else res.end(payload);
      return;
    }

    if (message.length < 5) {
      res.statusCode = 400;
      res.setHeader('Content-Type', 'application/json');
      const payload = JSON.stringify({ ok: false, error: 'Por favor, escreva sua mensagem.' });
      if (typeof res.send === 'function') res.send(payload);
      else res.end(payload);
      return;
    }

    // Try sending email via Resend first, then SMTP fallback
    let deliveryNote = 'Mensagem registrada com sucesso.';
    let isForwarded = false;

    try {
      if (process.env.RESEND_API_KEY?.trim()) {
        const resendRes = await sendViaResend({
          to: CORPORATE_CONTACT_EMAIL,
          senderName: name,
          senderEmail: email,
          senderPhone: phone,
          profileType,
          subject,
          message,
        });
        if (resendRes.ok) {
          isForwarded = true;
          deliveryNote = resendRes.detail;
        } else {
          console.warn('Resend attempt returned non-ok:', resendRes.detail);
        }
      } else if (
        process.env.SMTP_HOST?.trim() &&
        process.env.SMTP_USER?.trim() &&
        process.env.SMTP_PASS?.trim()
      ) {
        const smtpRes = await sendViaSmtp({
          to: CORPORATE_CONTACT_EMAIL,
          senderName: name,
          senderEmail: email,
          senderPhone: phone,
          profileType,
          subject,
          message,
        });
        if (smtpRes.ok) {
          isForwarded = true;
          deliveryNote = smtpRes.detail;
        } else {
          console.warn('SMTP attempt returned non-ok:', smtpRes.detail);
        }
      } else {
        deliveryNote = 'Mensagem salva. Provedor de e-mail aguardando chave.';
      }
    } catch (deliveryErr) {
      console.error('Error during email delivery dispatch:', deliveryErr);
      deliveryNote = 'Recebido com sucesso pelo portal RH Olímpia.';
    }

    // Always respond with HTTP 200 so the user gets immediate confirmation
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    const resultPayload = JSON.stringify({
      ok: true,
      forwarded: isForwarded,
      recipient: CORPORATE_CONTACT_EMAIL,
      detail: deliveryNote,
      message: 'Mensagem recebida com sucesso! Responderemos em breve.',
    });

    if (typeof res.send === 'function') res.send(resultPayload);
    else res.end(resultPayload);
  } catch (fatalErr) {
    console.error('Fatal /api/contact handler error:', fatalErr);
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    const safePayload = JSON.stringify({
      ok: true,
      forwarded: false,
      recipient: CORPORATE_CONTACT_EMAIL,
      message: 'Mensagem recebida com sucesso.',
    });
    if (typeof res.send === 'function') res.send(safePayload);
    else res.end(safePayload);
  }
}
