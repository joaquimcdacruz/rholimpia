import type { Job } from '../types';
import { formatRelativeDate } from './formatters';
import { getJobDirectUrl, slugifyCompany } from './urlDeepLink';

export type ShareCardVariant = 'card' | 'banner';

export const PORTAL_SHARE_BANNER_PATH =
  '/assets/aistudio/Portal_RH_Ol_mpia__Oportunidades_em_Destaque_f6ff232d.png';
const PORTAL_LOGO_PATH =
  '/assets/aistudio/Logo_RH_Portal_Ol_mpia_em_Azul_e_Teal_a2d57807.png';

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  const words = clean.split(' ');
  const lines: string[] = [];
  let current = '';

  for (let i = 0; i < words.length; i += 1) {
    const word = words[i];
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) {
        lines.push(current);
        current = word;
      } else {
        let truncated = word;
        while (truncated.length > 1 && ctx.measureText(`${truncated}...`).width > maxWidth) {
          truncated = truncated.slice(0, -1);
        }
        lines.push(`${truncated}...`);
        current = '';
      }

      if (lines.length === maxLines) {
        const lastIdx = lines.length - 1;
        let lastLine = lines[lastIdx];
        if (!lastLine.endsWith('...')) {
          while (lastLine.length > 1 && ctx.measureText(`${lastLine}...`).width > maxWidth) {
            lastLine = lastLine.slice(0, -1);
          }
          lines[lastIdx] = `${lastLine.trimEnd()}...`;
        }
        return lines;
      }
    }
  }

  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

function loadSafeCanvasImage(src?: string): Promise<HTMLImageElement | null> {
  if (!src) return Promise.resolve(null);
  const isData = src.startsWith('data:');
  const isLocalPath = src.startsWith('/');
  const isSameOrigin =
    typeof window !== 'undefined' && src.startsWith(window.location.origin);

  return new Promise((resolve) => {
    const img = new Image();
    if (!isData && !isLocalPath && !isSameOrigin) {
      img.crossOrigin = 'anonymous';
    }
    const timer = window.setTimeout(() => resolve(null), 2500);
    img.onload = () => {
      window.clearTimeout(timer);
      resolve(img);
    };
    img.onerror = () => {
      window.clearTimeout(timer);
      resolve(null);
    };
    img.src = src;
  });
}

function drawCardCanvas(
  job: Job,
  companyLogoImg: HTMLImageElement | null,
  portalLogoImg: HTMLImageElement | null
): HTMLCanvasElement {
  const width = 1200;
  const height = 675;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  // Soft page backdrop matching the portal board
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, '#f8fafc');
  bgGrad.addColorStop(1, '#eef2f6');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Outer card geometry modeled directly after the reference job card
  const cardX = 56;
  const cardY = 44;
  const cardW = width - 112;
  const cardH = height - 88;
  const cardR = 28;

  // Subtle card shadow
  ctx.save();
  ctx.shadowColor = 'rgba(15, 23, 42, 0.08)';
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 10;
  drawRoundedRectPath(ctx, cardX, cardY, cardW, cardH, cardR);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.restore();

  // Crisp green card outline
  ctx.save();
  drawRoundedRectPath(ctx, cardX, cardY, cardW, cardH, cardR);
  ctx.clip();

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(cardX, cardY, cardW, cardH);

  // Signature emerald top accent stripe from reference card
  ctx.fillStyle = '#059669';
  ctx.fillRect(cardX, cardY, cardW, 7);
  ctx.restore();

  // Subtle green border around card
  drawRoundedRectPath(ctx, cardX, cardY, cardW, cardH, cardR);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#86efac';
  ctx.stroke();

  const innerX = cardX + 52;
  const innerRight = cardX + cardW - 52;
  const maxContentW = innerRight - innerX;

  // Top metadata row: Category · Em aberto   +   RH Olímpia logo
  const topRowY = cardY + 62;
  ctx.textBaseline = 'middle';
  ctx.font = '600 22px "DM Sans", "Plus Jakarta Sans", system-ui, sans-serif';
  const catText = job.category || 'Oportunidade';
  ctx.fillStyle = '#2563eb';
  ctx.fillText(catText, innerX, topRowY);
  const catWidth = ctx.measureText(catText).width;

  ctx.fillStyle = '#94a3b8';
  ctx.fillText('  ·  ', innerX + catWidth, topRowY);
  const dotWidth = ctx.measureText('  ·  ').width;

  ctx.fillStyle = '#047857';
  const statusText = job.status === 'Ativa' ? 'Em aberto' : job.status;
  ctx.fillText(statusText, innerX + catWidth + dotWidth, topRowY);

  if (portalLogoImg && portalLogoImg.naturalWidth > 0) {
    const logoMaxH = 44;
    const ratio = portalLogoImg.naturalWidth / portalLogoImg.naturalHeight;
    const logoW = Math.min(180, logoMaxH * ratio);
    const logoH = logoW / ratio;
    ctx.drawImage(portalLogoImg, innerRight - logoW, topRowY - logoH / 2, logoW, logoH);
  } else {
    ctx.font = '700 20px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillStyle = '#0f172a';
    const brandText = 'RH Olímpia';
    const bw = ctx.measureText(brandText).width;
    ctx.fillText(brandText, innerRight - bw, topRowY);
  }

  // Job Title (Bold, up to 2 lines)
  ctx.font = '800 42px "Plus Jakarta Sans", "DM Sans", system-ui, sans-serif';
  ctx.fillStyle = '#0f172a';
  ctx.textBaseline = 'top';
  const titleLines = wrapTextLines(ctx, job.title, maxContentW, 2);
  let cursorY = cardY + 98;
  for (const line of titleLines) {
    ctx.fillText(line, innerX, cursorY);
    cursorY += 50;
  }

  // Company logo + Company name · Neighborhood
  cursorY += 10;
  const badgeSize = 40;
  ctx.save();
  drawRoundedRectPath(ctx, innerX, cursorY, badgeSize, badgeSize, 9);
  ctx.clip();
  if (companyLogoImg && companyLogoImg.naturalWidth > 0) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(innerX, cursorY, badgeSize, badgeSize);
    ctx.drawImage(companyLogoImg, innerX, cursorY, badgeSize, badgeSize);
  } else {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(innerX, cursorY, badgeSize, badgeSize);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 20px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textBaseline = 'middle';
    const initial = (job.company || 'E').trim().charAt(0).toUpperCase();
    const iw = ctx.measureText(initial).width;
    ctx.fillText(initial, innerX + (badgeSize - iw) / 2, cursorY + badgeSize / 2 + 1);
  }
  ctx.restore();

  drawRoundedRectPath(ctx, innerX, cursorY, badgeSize, badgeSize, 9);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#e2e8f0';
  ctx.stroke();

  ctx.textBaseline = 'middle';
  ctx.font = '500 26px "DM Sans", system-ui, sans-serif';
  ctx.fillStyle = '#334155';
  const companyLabel = `${job.company}${job.neighborhood ? ` · ${job.neighborhood}` : ''}`;
  const companyLines = wrapTextLines(ctx, companyLabel, maxContentW - badgeSize - 18, 1);
  ctx.fillText(companyLines[0] || companyLabel, innerX + badgeSize + 14, cursorY + badgeSize / 2);

  // Salary display
  cursorY += badgeSize + 24;
  ctx.textBaseline = 'top';
  ctx.font = '700 32px "JetBrains Mono", "DM Sans", monospace';
  ctx.fillStyle = '#0f172a';
  ctx.fillText(job.salaryDisplay || 'A combinar', innerX, cursorY);

  // Description snippet (up to 3 lines)
  cursorY += 50;
  ctx.font = '400 22px "DM Sans", system-ui, sans-serif';
  ctx.fillStyle = '#475569';
  const descLines = wrapTextLines(
    ctx,
    job.description || 'Confira todos os detalhes e candidate-se diretamente pelo Portal RH Olímpia.',
    maxContentW,
    titleLines.length > 1 ? 2 : 3
  );
  for (const line of descLines) {
    ctx.fillText(line, innerX, cursorY);
    cursorY += 32;
  }

  // Divider above footer
  const dividerY = cardY + cardH - 138;
  ctx.beginPath();
  ctx.moveTo(innerX, dividerY);
  ctx.lineTo(innerRight, dividerY);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#e2e8f0';
  ctx.stroke();

  // Footer meta line: Cidade, SP · Contrato · Modalidade · Publicada...
  const metaY = dividerY + 26;
  ctx.font = '500 21px "DM Sans", system-ui, sans-serif';
  ctx.fillStyle = '#64748b';
  const metaLine = `${job.city}, SP  ·  ${job.contractType}  ·  ${job.modality}  ·  ${formatRelativeDate(job.createdAt)}`;
  const metaWrapped = wrapTextLines(ctx, metaLine, maxContentW - 230, 1);
  ctx.fillText(metaWrapped[0] || metaLine, innerX, metaY);

  // Direct clickable URL text hint at bottom-left
  const directUrl = getJobDirectUrl(job.id, job.title, job.city).replace(/^https?:\/\//, '');
  ctx.font = '600 18px "JetBrains Mono", "DM Sans", monospace';
  ctx.fillStyle = '#0f766e';
  const urlWrapped = wrapTextLines(ctx, `Link: ${directUrl}`, maxContentW - 230, 1);
  ctx.fillText(urlWrapped[0] || directUrl, innerX, metaY + 42);

  // Iconic red CTA button "Ver vaga  ›" matching the reference card
  const btnW = 206;
  const btnH = 66;
  const btnX = innerRight - btnW;
  const btnY = dividerY + 34;

  ctx.save();
  ctx.shadowColor = 'rgba(220, 38, 38, 0.25)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 4;
  drawRoundedRectPath(ctx, btnX, btnY, btnW, btnH, 14);
  ctx.fillStyle = '#dc2626';
  ctx.fill();
  ctx.restore();

  ctx.font = '700 24px "Plus Jakarta Sans", "DM Sans", system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.textBaseline = 'middle';
  const btnText = 'Ver vaga  ›';
  const btnTextW = ctx.measureText(btnText).width;
  ctx.fillText(btnText, btnX + (btnW - btnTextW) / 2, btnY + btnH / 2 + 1);

  return canvas;
}

function canvasToPngBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    try {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Falha ao gerar imagem do cartão.'));
      }, 'image/png');
    } catch (err) {
      reject(err);
    }
  });
}

export async function generateJobShareCardBlob(
  job: Job,
  variant: ShareCardVariant
): Promise<Blob> {
  if (variant === 'banner') {
    const response = await fetch(PORTAL_SHARE_BANNER_PATH);
    if (response.ok) {
      return await response.blob();
    }
  }

  const [companyLogoImg, portalLogoImg] = await Promise.all([
    loadSafeCanvasImage(job.companyLogoUrl),
    loadSafeCanvasImage(PORTAL_LOGO_PATH),
  ]);

  try {
    const canvas = drawCardCanvas(job, companyLogoImg, portalLogoImg);
    return await canvasToPngBlob(canvas);
  } catch {
    // Retry without external company logo in case remote host blocked canvas export (CORS taint)
    const fallbackCanvas = drawCardCanvas(job, null, portalLogoImg);
    return await canvasToPngBlob(fallbackCanvas);
  }
}

export async function createJobShareImageFile(
  job: Job,
  variant: ShareCardVariant
): Promise<File> {
  const blob = await generateJobShareCardBlob(job, variant);
  const slug = slugifyCompany(`${job.title}-${job.company}`) || 'vaga-rholimpia';
  const filename = variant === 'banner' ? `rh-olimpia-${slug}.png` : `vaga-${slug}.png`;
  return new File([blob], filename, { type: 'image/png' });
}

export async function copyImageBlobToClipboard(blob: Blob): Promise<boolean> {
  if (
    typeof navigator === 'undefined' ||
    !navigator.clipboard?.write ||
    typeof ClipboardItem === 'undefined'
  ) {
    return false;
  }
  try {
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
    return true;
  } catch {
    return false;
  }
}

export function downloadBlobAsPng(blob: Blob, filename: string): void {
  const objectUrl = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = objectUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
}
