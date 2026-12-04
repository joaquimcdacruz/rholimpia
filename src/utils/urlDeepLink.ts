import type { Job, PublicCompany } from '../types';
import { PORTAL_BRAND } from '../data/iquegamiStores';

export function slugifyCompany(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function getJobDirectUrl(jobId: string): string {
  if (typeof window === 'undefined') return `/#vaga=${jobId}`;
  return `${window.location.origin}${window.location.pathname}#vaga=${jobId}`;
}

export function getCompanyDirectUrl(companyName: string): string {
  if (typeof window === 'undefined') return `/#empresa_slug=${slugifyCompany(companyName)}`;
  return `${window.location.origin}${window.location.pathname}#empresa_slug=${slugifyCompany(companyName)}`;
}

export function buildJobWhatsAppShareUrl(job: Job): string {
  const url = getJobDirectUrl(job.id);
  const text = `🔥 *Oportunidade em destaque no ${PORTAL_BRAND.name}*\n\n*${job.title}*\n🏢 ${job.company} (${job.city}, SP)\n💰 ${job.salaryDisplay}\n\nCandidate-se diretamente pelo link:\n${url}`;
  return `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
}

export function buildCompanyWhatsAppShareUrl(companyName: string, city: string): string {
  const url = getCompanyDirectUrl(companyName);
  const text = `🏢 *Carreiras em ${companyName} (${city}, SP) via ${PORTAL_BRAND.name}*\n\nConfira as vagas abertas e cadastre seu currículo:\n${url}`;
  return `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
}

export function readInitialDeepLinkParams(): { jobId: string | null; companySlug: string | null } {
  if (typeof window === 'undefined') return { jobId: null, companySlug: null };
  const hash = window.location.hash;
  const matchJob = hash.match(/#vaga=([a-zA-Z0-9_-]+)/);
  const matchCompany = hash.match(/#empresa_slug=([a-zA-Z0-9_-]+)/);
  return {
    jobId: matchJob ? matchJob[1] : null,
    companySlug: matchCompany ? matchCompany[1] : null,
  };
}

export function syncUrlDeepLink(params: { jobId?: string | null; companySlug?: string | null }): void {
  if (typeof window === 'undefined') return;
  let targetHash = '#vagas';
  if (params.jobId) {
    targetHash = `#vaga=${params.jobId}`;
  } else if (params.companySlug) {
    targetHash = `#empresa_slug=${params.companySlug}`;
  }
  if (window.location.hash !== targetHash) {
    window.history.replaceState(null, '', targetHash);
  }
}
