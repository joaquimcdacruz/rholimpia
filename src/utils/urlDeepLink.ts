import type { Job } from '../types';
import { PORTAL_BRAND } from '../data/iquegamiStores';
import { isMobileDevice } from './formatters';

export function slugifyCompany(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function getJobDirectUrl(jobId: string): string {
  const encoded = encodeURIComponent(jobId);
  const base = typeof window === 'undefined' ? PORTAL_BRAND.website : window.location.origin;
  return `${base}/?vaga=${encoded}`;
}

export function getCompanyDirectUrl(companyName: string): string {
  const slug = encodeURIComponent(slugifyCompany(companyName));
  const base = typeof window === 'undefined' ? PORTAL_BRAND.website : window.location.origin;
  return `${base}/?empresa=${slug}`;
}

export function buildJobShareText(job: Job): string {
  const url = getJobDirectUrl(job.id);
  const location = `${job.city}, SP${job.neighborhood ? ` (${job.neighborhood})` : ''}`;
  const salaryLine = job.salaryDisplay ? `💰 ${job.salaryDisplay}\n` : '';
  return `Vaga aberta no ${PORTAL_BRAND.name}:\n\n*${job.title}*\n🏢 ${job.company}\n📍 ${location} · ${job.contractType} · ${job.modality}\n${salaryLine}\nVeja os detalhes e envie seu currículo pelo link:\n${url}`;
}

export function buildJobWhatsAppShareUrl(job: Job): string {
  const base = isMobileDevice()
    ? 'https://api.whatsapp.com/send'
    : 'https://web.whatsapp.com/send';
  return `${base}?text=${encodeURIComponent(buildJobShareText(job))}`;
}

export function buildCompanyWhatsAppShareUrl(companyName: string, city: string): string {
  const url = getCompanyDirectUrl(companyName);
  const text = `Carreiras em *${companyName}* (${city}, SP) via ${PORTAL_BRAND.name}\n\nConfira as vagas abertas e cadastre seu currículo:\n${url}`;
  const base = isMobileDevice()
    ? 'https://api.whatsapp.com/send'
    : 'https://web.whatsapp.com/send';
  return `${base}?text=${encodeURIComponent(text)}`;
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // fall through to textarea fallback
    }
  }
  if (typeof document !== 'undefined') {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.left = '-9999px';
      textarea.style.top = '0';
      document.body.appendChild(textarea);
      textarea.select();
      const copied = document.execCommand('copy');
      document.body.removeChild(textarea);
      return copied;
    } catch {
      return false;
    }
  }
  return false;
}

export function readInitialDeepLinkParams(): {
  jobId: string | null;
  companySlug: string | null;
  searchQuery: string | null;
} {
  if (typeof window === 'undefined') {
    return { jobId: null, companySlug: null, searchQuery: null };
  }
  const searchParams = new URLSearchParams(window.location.search);
  const queryJob = searchParams.get('vaga');
  const queryCompany = searchParams.get('empresa') || searchParams.get('empresa_slug');
  const querySearch = searchParams.get('q');

  const hash = window.location.hash;
  const matchJob = hash.match(/#vaga=([^&#]+)/);
  const matchCompany = hash.match(/#empresa_slug=([^&#]+)/);

  return {
    jobId: queryJob || (matchJob ? decodeURIComponent(matchJob[1]) : null),
    companySlug: queryCompany || (matchCompany ? decodeURIComponent(matchCompany[1]) : null),
    searchQuery: querySearch ? querySearch.trim() : null,
  };
}

export function syncUrlDeepLink(params: { jobId?: string | null; companySlug?: string | null }): void {
  if (typeof window === 'undefined') return;
  let targetUrl = '/vagas';
  if (params.jobId) {
    targetUrl = `/?vaga=${encodeURIComponent(params.jobId)}`;
  } else if (params.companySlug) {
    targetUrl = `/?empresa=${encodeURIComponent(params.companySlug)}`;
  }
  const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (current !== targetUrl) {
    window.history.replaceState(null, '', targetUrl);
  }
}
