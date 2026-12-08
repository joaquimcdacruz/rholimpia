import type { Job } from '../types';
import { PORTAL_BRAND } from '../data/iquegamiStores';
import { isMobileDevice } from './formatters';
import {
  buildCompanyPath,
  buildJobPath,
  parseRouteFromPathAndSearch,
  slugifyUrlSegment,
} from './urlSlug';

export function slugifyCompany(name: string): string {
  return slugifyUrlSegment(name);
}

export function getJobDirectUrl(
  jobId: string,
  jobTitle?: string | null,
  jobCity?: string | null
): string {
  const base = typeof window === 'undefined' ? PORTAL_BRAND.website : window.location.origin;
  return `${base}${buildJobPath(jobId, jobTitle, jobCity)}`;
}

export function getCompanyDirectUrl(companyName: string): string {
  const base = typeof window === 'undefined' ? PORTAL_BRAND.website : window.location.origin;
  return `${base}${buildCompanyPath(companyName)}`;
}

export function buildJobShareText(job: Job): string {
  const url = getJobDirectUrl(job.id, job.title, job.city);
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

  const parsed = parseRouteFromPathAndSearch(window.location.pathname, window.location.search);
  const searchParams = new URLSearchParams(window.location.search);
  const hash = window.location.hash;
  const matchJob = hash.match(/#vaga=([^&#]+)/);
  const matchCompany = hash.match(/#empresa_slug=([^&#]+)/);

  const jobId =
    parsed.kind === 'job'
      ? parsed.jobId
      : matchJob
        ? decodeURIComponent(matchJob[1])
        : null;

  const companySlug =
    parsed.kind === 'company'
      ? parsed.companySlug
      : matchCompany
        ? decodeURIComponent(matchCompany[1])
        : null;

  const searchQuery = searchParams.get('q')?.trim() || null;

  return {
    jobId,
    companySlug,
    searchQuery,
  };
}

export function syncUrlDeepLink(params: {
  jobId?: string | null;
  jobTitle?: string | null;
  jobCity?: string | null;
  companySlug?: string | null;
  fallbackPath?: string;
  pushHistory?: boolean;
}): void {
  if (typeof window === 'undefined') return;
  let targetUrl = params.fallbackPath || '/vagas';
  if (params.jobId) {
    targetUrl = buildJobPath(params.jobId, params.jobTitle, params.jobCity);
  } else if (params.companySlug) {
    targetUrl = buildCompanyPath(params.companySlug);
  }
  const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (current !== targetUrl) {
    if (params.pushHistory) {
      window.history.pushState(null, '', targetUrl);
    } else {
      window.history.replaceState(null, '', targetUrl);
    }
  }
}
