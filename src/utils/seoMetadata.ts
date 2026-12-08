import { BLOG_ARTICLES, findBlogArticleBySlug, type BlogArticle } from '../data/blogArticles';
import { PORTAL_BRAND } from '../data/iquegamiStores';
import type { ActiveTab } from '../components/Header';
import type { Job, PublicCompany } from '../types';
import {
  buildBlogPostSeoPayload,
  buildCompanySeoPayload,
  buildJobSeoPayload,
  buildTabSeoPayload,
} from './seoBuilders';
import { findJobBySlugOrId, slugifyCompany } from './urlSlug';

interface SeoConfigInput {
  activeTab: ActiveTab;
  selectedCareerCompany: string | null;
  deepLinkJobId: string | null;
  selectedBlogSlug?: string | null;
  blogArticles?: BlogArticle[];
  jobs: Job[];
  publicCompanies: PublicCompany[];
}

function upsertMetaByName(name: string, content: string): void {
  if (typeof document === 'undefined') return;
  let el = document.querySelector<HTMLMetaElement>(`meta[name="${name}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.name = name;
    document.head.appendChild(el);
  }
  el.content = content;
}

function upsertMetaByProperty(property: string, content: string): void {
  if (typeof document === 'undefined') return;
  let el = document.querySelector<HTMLMetaElement>(`meta[property="${property}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute('property', property);
    document.head.appendChild(el);
  }
  el.content = content;
}

function upsertCanonical(href: string): void {
  if (typeof document === 'undefined') return;
  let el = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.rel = 'canonical';
    document.head.appendChild(el);
  }
  el.href = href;
}

function upsertDynamicJsonLd(graphItems: Record<string, unknown>[]): void {
  if (typeof document === 'undefined') return;
  const id = 'dynamic-seo-jsonld';
  let script = document.getElementById(id) as HTMLScriptElement | null;
  if (graphItems.length === 0) {
    script?.remove();
    return;
  }
  if (!script) {
    script = document.createElement('script');
    script.id = id;
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': graphItems,
  });
}

export function syncSeoMetadata({
  activeTab,
  selectedCareerCompany,
  deepLinkJobId,
  selectedBlogSlug = null,
  blogArticles = BLOG_ARTICLES,
  jobs,
  publicCompanies,
}: SeoConfigInput): void {
  if (typeof document === 'undefined') return;

  const base = PORTAL_BRAND.website.replace(/\/+$/, '');
  const activeJob = deepLinkJobId ? findJobBySlugOrId(deepLinkJobId, jobs) : null;
  const activeArticle =
    activeTab === 'blog' && selectedBlogSlug
      ? findBlogArticleBySlug(selectedBlogSlug, blogArticles)
      : null;

  const companyProfile = selectedCareerCompany
    ? publicCompanies.find(
        (c) =>
          c.companyName.trim().toLowerCase() === selectedCareerCompany.trim().toLowerCase() ||
          c.slug === slugifyCompany(selectedCareerCompany)
      ) ?? null
    : activeJob
      ? publicCompanies.find(
          (c) =>
            c.id === activeJob.employerId ||
            c.companyName.trim().toLowerCase() === activeJob.company.trim().toLowerCase()
        ) ?? null
      : null;

  const payload = activeJob
    ? buildJobSeoPayload(activeJob, companyProfile, base)
    : selectedCareerCompany
      ? buildCompanySeoPayload(
          selectedCareerCompany,
          companyProfile,
          jobs.filter(
            (j) =>
              j.company.trim().toLowerCase() === selectedCareerCompany.trim().toLowerCase() ||
              (companyProfile && j.employerId === companyProfile.id)
          ),
          base
        )
      : activeArticle
        ? buildBlogPostSeoPayload(activeArticle, base)
        : buildTabSeoPayload(activeTab, base, jobs);

  document.title = payload.title;
  upsertCanonical(payload.canonicalHref);
  upsertMetaByName('description', payload.description);
  upsertMetaByName('keywords', payload.keywords);
  upsertMetaByName('robots', payload.robots);
  upsertMetaByProperty('og:type', payload.ogType);
  upsertMetaByProperty('og:url', payload.canonicalHref);
  upsertMetaByProperty('og:title', payload.title);
  upsertMetaByProperty('og:description', payload.description);
  upsertMetaByProperty('og:image', payload.imageUrl);
  upsertMetaByName('twitter:title', payload.title);
  upsertMetaByName('twitter:description', payload.description);
  upsertMetaByName('twitter:image', payload.imageUrl);
  upsertDynamicJsonLd(payload.jsonLdGraph);
}
