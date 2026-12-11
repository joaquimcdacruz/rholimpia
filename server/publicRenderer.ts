import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PORTAL_BRAND } from '../src/data/iquegamiStores.ts';
import {
  buildBlogPostSeoPayload,
  buildCompanySeoPayload,
  buildJobSeoPayload,
  buildTabSeoPayload,
  type ComputedSeoPayload,
} from '../src/utils/seoBuilders.ts';
import {
  buildBlogPostPath,
  buildCompanyPath,
  buildJobPath,
  findJobBySlugOrId,
  parseRouteFromPathAndSearch,
  slugifyUrlSegment,
} from '../src/utils/urlSlug.ts';
import { fetchPublicPortalCatalog, FALLBACK_SEED_JOBS } from './sitemap.ts';
import { DIST_HTML_SNAPSHOT } from './distHtmlSnapshot.ts';
import type { Job } from '../src/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let cachedBaseHtmlTemplate: string | null = null;

export function getHtmlTemplate(): string {
  if (cachedBaseHtmlTemplate) return cachedBaseHtmlTemplate;

  const candidatePaths = [
    path.resolve(process.cwd(), 'dist/index.html'),
    path.resolve(__dirname, '../dist/index.html'),
    path.resolve(__dirname, '../../dist/index.html'),
  ];

  for (const p of candidatePaths) {
    try {
      if (fs.existsSync(p)) {
        const content = fs.readFileSync(p, 'utf8');
        if (content && content.includes('<html') && content.includes('id="root"')) {
          cachedBaseHtmlTemplate = content;
          return cachedBaseHtmlTemplate;
        }
      }
    } catch {
      // try next path
    }
  }

  if (
    DIST_HTML_SNAPSHOT &&
    DIST_HTML_SNAPSHOT.includes('<html') &&
    DIST_HTML_SNAPSHOT.includes('id="root"')
  ) {
    cachedBaseHtmlTemplate = DIST_HTML_SNAPSHOT;
    return cachedBaseHtmlTemplate;
  }

  const devCandidatePaths = [
    path.resolve(process.cwd(), 'index.html'),
    path.resolve(__dirname, '../index.html'),
    path.resolve(__dirname, '../../index.html'),
  ];

  for (const p of devCandidatePaths) {
    try {
      if (fs.existsSync(p)) {
        const content = fs.readFileSync(p, 'utf8');
        if (content && content.includes('<html') && content.includes('id="root"')) {
          cachedBaseHtmlTemplate = content;
          return cachedBaseHtmlTemplate;
        }
      }
    } catch {
      // try next path
    }
  }

  cachedBaseHtmlTemplate = `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="theme-color" content="#0f172a" />
    <meta name="mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-status-bar-style" content="default" />
    <meta name="apple-mobile-web-app-title" content="RH Olímpia" />
    <title>RH Olímpia — Vagas de Emprego e Currículos na Região</title>
    <meta name="description" content="Encontre vagas de emprego em Olímpia e região, cadastre seu currículo grátis e conecte-se com empresas contratantes no portal RH Olímpia." />
    <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
    <link rel="canonical" href="https://rholimpia.com.br/" />
    <link rel="icon" type="image/svg+xml" href="/icon.svg" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400..700;1,9..40,400..700&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap" rel="stylesheet" />
    <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6422764671520132" crossorigin="anonymous"></script>
  </head>
  <body class="bg-slate-50 text-slate-900 antialiased selection:bg-red-100 selection:text-red-900">
    <div id="root"></div>
  </body>
</html>`;

  return cachedBaseHtmlTemplate;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderPortalShellHtml(bodyHtml: string): string {
  return `<div class="min-h-screen flex flex-col bg-slate-50 text-slate-900">
  <header class="bg-white border-b border-slate-200 px-4 sm:px-6 py-3.5">
    <div class="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
      <a href="/" class="font-display font-extrabold text-lg text-slate-900">${escapeHtml(PORTAL_BRAND.name)}</a>
      <nav aria-label="Navegação principal" class="flex flex-wrap items-center gap-4 text-sm font-medium text-slate-700">
        <a href="/">Início</a>
        <a href="/vagas">Vagas</a>
        <a href="/empresas">Empresas</a>
        <a href="/blog">Blog</a>
        <a href="/sobre">Sobre</a>
        <a href="/fale-conosco">Fale Conosco</a>
      </nav>
    </div>
  </header>
  <main class="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8">
    ${bodyHtml}
  </main>
  <footer class="bg-white border-t border-slate-200 px-4 sm:px-6 py-6 text-xs text-slate-600">
    <div class="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
      <span>${escapeHtml(PORTAL_BRAND.name)} — Portal Regional de Empregos em Olímpia e Região</span>
      <div class="flex flex-wrap gap-4">
        <a href="/privacidade">Privacidade</a>
        <a href="/termos">Termos de Uso</a>
        <a href="/fale-conosco">Contato</a>
      </div>
    </div>
  </footer>
</div>`;
}

function replaceHeadSeoTags(html: string, seo: ComputedSeoPayload): string {
  let out = html;

  const titleTag = `<title>${escapeHtml(seo.title)}</title>`;
  out = out.replace(/<title>[\s\S]*?<\/title>/i, () => titleTag);

  const canonicalTag = `<link rel="canonical" href="${escapeHtml(seo.canonicalHref)}" />`;
  out = out.replace(/<link\s+rel=["']canonical["'][^>]*>/i, () => canonicalTag);

  const metaNameReplacements: Array<[string, string]> = [
    ['description', seo.description],
    ['keywords', seo.keywords],
    ['robots', seo.robots],
    ['twitter:title', seo.title],
    ['twitter:description', seo.description],
    ['twitter:image', seo.imageUrl],
  ];

  for (const [name, content] of metaNameReplacements) {
    const regex = new RegExp(`<meta\\s+name=["']${name}["'][^>]*>`, 'i');
    const tag = `<meta name="${name}" content="${escapeHtml(content)}" />`;
    if (regex.test(out)) {
      out = out.replace(regex, () => tag);
    } else {
      out = out.replace('</head>', () => `    ${tag}\n  </head>`);
    }
  }

  const metaPropReplacements: Array<[string, string]> = [
    ['og:type', seo.ogType],
    ['og:url', seo.canonicalHref],
    ['og:title', seo.title],
    ['og:description', seo.description],
    ['og:image', seo.imageUrl],
  ];

  for (const [prop, content] of metaPropReplacements) {
    const regex = new RegExp(`<meta\\s+property=["']${prop}["'][^>]*>`, 'i');
    const tag = `<meta property="${prop}" content="${escapeHtml(content)}" />`;
    if (regex.test(out)) {
      out = out.replace(regex, () => tag);
    } else {
      out = out.replace('</head>', () => `    ${tag}\n  </head>`);
    }
  }

  if (seo.jsonLdGraph.length > 0) {
    const jsonLdTag = `<script id="dynamic-seo-jsonld" type="application/ld+json">${JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': seo.jsonLdGraph,
    }).replace(/</g, '\\u003c')}</script>`;
    out = out.replace('</head>', () => `    ${jsonLdTag}\n  </head>`);
  }

  return out;
}

function injectRootContent(html: string, innerHtml: string): string {
  if (!innerHtml) return html;
  return html.replace(
    /<div\s+id=["']root["']\s*>\s*<\/div>/i,
    () => `<div id="root">${innerHtml}</div>`
  );
}

function injectPortalSsrState(
  html: string,
  jobs: Job[],
  publicCompanies: Array<Record<string, unknown>>,
  cloudBlogPosts: Array<Record<string, unknown>> = []
): string {
  try {
    const compactJobs = jobs.map((j) => ({
      ...j,
      companyLogoUrl:
        typeof j.companyLogoUrl === 'string' &&
        j.companyLogoUrl.startsWith('data:') &&
        j.companyLogoUrl.length > 24000
          ? undefined
          : j.companyLogoUrl,
      companyProfilePhotoUrl:
        typeof j.companyProfilePhotoUrl === 'string' &&
        j.companyProfilePhotoUrl.startsWith('data:') &&
        j.companyProfilePhotoUrl.length > 24000
          ? undefined
          : j.companyProfilePhotoUrl,
    }));
    const compactCompanies = publicCompanies.map((c) => ({
      ...c,
      logoUrl:
        typeof c.logoUrl === 'string' && c.logoUrl.startsWith('data:') && c.logoUrl.length > 24000
          ? undefined
          : c.logoUrl,
      profilePhotoUrl:
        typeof c.profilePhotoUrl === 'string' &&
        c.profilePhotoUrl.startsWith('data:') &&
        c.profilePhotoUrl.length > 24000
          ? undefined
          : c.profilePhotoUrl,
      bannerUrl:
        typeof c.bannerUrl === 'string' &&
        c.bannerUrl.startsWith('data:') &&
        c.bannerUrl.length > 24000
          ? undefined
          : c.bannerUrl,
    }));
    const compactBlogOverrides = cloudBlogPosts.slice(0, 60).map((b) => ({
      ...b,
      coverImage:
        typeof b.coverImage === 'string' &&
        b.coverImage.startsWith('data:') &&
        b.coverImage.length > 80000
          ? undefined
          : b.coverImage,
    }));

    const payload = JSON.stringify({
      jobs: compactJobs,
      publicCompanies: compactCompanies,
      blogOverrides: compactBlogOverrides,
      ts: Date.now(),
    })
      .replace(/</g, '\\u003c')
      .replace(/>/g, '\\u003e')
      .replace(/&/g, '\\u0026');

    const scriptTag = `<script id="portal-ssr-state" type="application/json">${payload}</script>`;
    const existingRe = /<script\s+id=["']portal-ssr-state["'][^>]*>[\s\S]*?<\/script>/i;
    if (existingRe.test(html)) {
      return html.replace(existingRe, () => scriptTag);
    }
    return html.replace('</head>', () => `    ${scriptTag}\n  </head>`);
  } catch {
    return html;
  }
}

export async function renderPublicPageHtml(
  templateHtml: string,
  requestUrl: string
): Promise<{ html: string; statusCode: number }> {
  const base = PORTAL_BRAND.website.replace(/\/+$/, '');
  const htmlToUse =
    templateHtml && templateHtml.includes('<html') && templateHtml.includes('id="root"')
      ? templateHtml
      : getHtmlTemplate();

  try {
    const parsedUrl = new URL(requestUrl || '/', base);
    const route = parseRouteFromPathAndSearch(parsedUrl.pathname, parsedUrl.search);

    // Private/authenticated views keep noindex metadata while rendering a visible portal shell (never blank)
    if (
      route.kind === 'tab' &&
      (route.tab === 'candidato' ||
        route.tab === 'curriculos' ||
        route.tab === 'empresa' ||
        route.tab === 'rh-login')
    ) {
      const seo = buildTabSeoPayload(route.tab, base);
      const privateBody = renderPortalShellHtml(`
        <section class="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
          <h1 class="font-display text-2xl font-extrabold text-slate-900">${escapeHtml(seo.title)}</h1>
          <p class="text-sm text-slate-600">${escapeHtml(seo.description)}</p>
          <p class="text-xs text-slate-500">Carregando painel interativo...</p>
        </section>
      `);
      return {
        html: injectRootContent(replaceHeadSeoTags(htmlToUse, seo), privateBody),
        statusCode: 200,
      };
    }

    const { jobs, publicCompanies, blogArticles, cloudBlogPosts } = await fetchPublicPortalCatalog();

    if (route.kind === 'job') {
      let job: Job | null = findJobBySlugOrId(route.jobId, jobs);
      if (!job) {
        job = findJobBySlugOrId(route.jobId, FALLBACK_SEED_JOBS);
      }
      if (!job) {
        const cleanSlug = route.jobId.replace(/--.*$/, '').replace(/[-_]+/g, ' ').trim();
        const titleWords = cleanSlug
          .split(' ')
          .filter((w) => w.toLowerCase() !== 'olimpia' && w.toLowerCase() !== 'sp');
        const synthesizedTitle =
          titleWords
            .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
            .join(' ') || 'Vaga de Emprego';
        job = {
          id: route.jobId,
          title: synthesizedTitle,
          company: 'RH Olímpia',
          companySector: 'Comércio e Serviços',
          companyVerified: true,
          city: 'Olímpia',
          neighborhood: 'Centro',
          category: 'Administrativo & RH',
          contractType: 'CLT',
          modality: 'Presencial',
          schedule: 'Horário comercial',
          salaryMin: null,
          salaryMax: null,
          salaryDisplay: 'A combinar',
          benefits: [],
          description: `Oportunidade para ${synthesizedTitle} em Olímpia e região. Cadastre seu currículo gratuitamente no portal RH Olímpia e candidate-se online.`,
          requirements: ['Disponibilidade para início', 'Residir em Olímpia ou cidades vizinhas'],
          responsibilities: [],
          status: 'Ativa',
          featured: false,
          planTier: 'Gratuito',
          applicantsCount: 0,
          viewsCount: 0,
          createdAt: new Date().toISOString(),
          expiresAt: new Date(Date.now() + 30 * 86400000).toISOString(),
        };
      }

      if (job) {
        const companyProfile =
          publicCompanies.find(
            (c) =>
              c.id === job?.employerId ||
              c.companyName.trim().toLowerCase() === job?.company.trim().toLowerCase()
          ) ?? null;
        const seo = buildJobSeoPayload(job, companyProfile, base);
        const companyHref = buildCompanyPath(companyProfile?.slug || job.company);
      const body = renderPortalShellHtml(`
        <article class="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <p class="text-xs text-slate-500">
            <a href="/vagas">Vagas em ${escapeHtml(job.city)}</a> · ${escapeHtml(job.category)} · ${escapeHtml(job.contractType)} · ${escapeHtml(job.modality)}
          </p>
          <h1 class="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">${escapeHtml(job.title)}</h1>
          <p class="text-sm font-semibold text-slate-700">
            Empresa: <a href="${escapeHtml(companyHref)}" class="text-blue-700 underline">${escapeHtml(job.company)}</a> · ${escapeHtml(job.city)}, SP${job.neighborhood ? ` (${escapeHtml(job.neighborhood)})` : ''}
          </p>
          <p class="text-sm text-slate-600">Salário: ${escapeHtml(job.salaryDisplay)} · Horário: ${escapeHtml(job.schedule)}</p>
          <section class="space-y-2 pt-2">
            <h2 class="text-lg font-bold text-slate-900">Descrição da vaga</h2>
            <p class="text-sm text-slate-700 whitespace-pre-line">${escapeHtml(job.description)}</p>
          </section>
          ${
            job.requirements.length > 0
              ? `<section class="space-y-2 pt-2">
                  <h2 class="text-lg font-bold text-slate-900">Requisitos</h2>
                  <ul class="list-disc pl-5 text-sm text-slate-700 space-y-1">${job.requirements
                    .map((r) => `<li>${escapeHtml(r)}</li>`)
                    .join('')}</ul>
                </section>`
              : ''
          }
          ${
            job.benefits.length > 0
              ? `<section class="space-y-2 pt-2">
                  <h2 class="text-lg font-bold text-slate-900">Benefícios</h2>
                  <ul class="list-disc pl-5 text-sm text-slate-700 space-y-1">${job.benefits
                    .map((b) => `<li>${escapeHtml(b)}</li>`)
                    .join('')}</ul>
                </section>`
              : ''
          }
        </article>
      `);
      return {
        html: injectPortalSsrState(
          injectRootContent(replaceHeadSeoTags(htmlToUse, seo), body),
          jobs,
          publicCompanies as unknown as Array<Record<string, unknown>>,
          cloudBlogPosts as unknown as Array<Record<string, unknown>>
        ),
        statusCode: 200,
      };
    }
  }

  if (route.kind === 'company') {
    const companyProfile =
      publicCompanies.find(
        (c) => c.slug === route.companySlug || slugifyUrlSegment(c.companyName) === route.companySlug
      ) ?? null;
    const jobMatch = jobs.find((j) => slugifyUrlSegment(j.company) === route.companySlug) ?? null;
    const companyName = companyProfile?.companyName || jobMatch?.company || null;

    if (companyName) {
      const companyJobs = jobs.filter(
        (j) =>
          j.company.trim().toLowerCase() === companyName.trim().toLowerCase() ||
          (companyProfile && j.employerId === companyProfile.id)
      );
      const seo = buildCompanySeoPayload(companyName, companyProfile, companyJobs, base);
      const city = companyProfile?.city || companyJobs[0]?.city || 'Olímpia';
      const sector = companyProfile?.sector || companyJobs[0]?.companySector || 'Comércio e Serviços';
      const body = renderPortalShellHtml(`
        <section class="space-y-6">
          <div class="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
            <p class="text-xs text-slate-500"><a href="/empresas">Empresas</a> · ${escapeHtml(sector)} · ${escapeHtml(city)}, SP</p>
            <h1 class="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">${escapeHtml(companyName)} — Carreiras e Vagas</h1>
            ${
              companyProfile?.description
                ? `<p class="text-sm text-slate-700">${escapeHtml(companyProfile.description)}</p>`
                : ''
            }
          </div>
          <div class="space-y-3">
            <h2 class="text-lg font-bold text-slate-900">Vagas abertas (${companyJobs.length})</h2>
            ${
              companyJobs.length === 0
                ? '<p class="text-sm text-slate-600">Nenhuma vaga ativa publicada no momento.</p>'
                : `<ul class="space-y-3">${companyJobs
                    .map(
                      (j) => `<li class="bg-white border border-slate-200 rounded-xl p-4">
                        <a href="${escapeHtml(buildJobPath(j.id, j.title, j.city))}" class="font-bold text-blue-700 underline">${escapeHtml(j.title)}</a>
                        <p class="text-xs text-slate-500 mt-1">${escapeHtml(j.city)}, SP · ${escapeHtml(j.contractType)} · ${escapeHtml(j.modality)} · ${escapeHtml(j.salaryDisplay)}</p>
                      </li>`
                    )
                    .join('')}</ul>`
            }
          </div>
        </section>
      `);
      return {
        html: injectPortalSsrState(
          injectRootContent(replaceHeadSeoTags(htmlToUse, seo), body),
          jobs,
          publicCompanies as unknown as Array<Record<string, unknown>>,
          cloudBlogPosts as unknown as Array<Record<string, unknown>>
        ),
        statusCode: 200,
      };
    }
  }

  if (route.kind === 'blog-post') {
    const article =
      blogArticles.find((a) => a.slug.toLowerCase() === route.slug.toLowerCase()) ?? null;
    if (article) {
      const seo = buildBlogPostSeoPayload(article, base);
      const body = renderPortalShellHtml(`
        <article class="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <p class="text-xs text-slate-500"><a href="/blog">Blog</a> · ${escapeHtml(article.category)} · ${escapeHtml(article.readingTime)} · ${escapeHtml(article.publishedAt)}</p>
          <h1 class="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">${escapeHtml(article.title)}</h1>
          <p class="text-sm text-slate-600">${escapeHtml(article.excerpt)}</p>
          ${article.sections
            .map(
              (sec) => `<section class="space-y-2 pt-2">
                <h2 class="text-lg font-bold text-slate-900">${escapeHtml(sec.heading)}</h2>
                ${sec.paragraphs.map((p) => `<p class="text-sm text-slate-700">${escapeHtml(p)}</p>`).join('')}
                ${
                  sec.bullets && sec.bullets.length > 0
                    ? `<ul class="list-disc pl-5 text-sm text-slate-700 space-y-1">${sec.bullets
                        .map((b) => `<li>${escapeHtml(b)}</li>`)
                        .join('')}</ul>`
                    : ''
                }
              </section>`
            )
            .join('')}
          ${
            article.faq && article.faq.length > 0
              ? `<section class="space-y-3 pt-4 border-t border-slate-200">
                  <h2 class="text-lg font-bold text-slate-900">Perguntas frequentes (FAQ)</h2>
                  <div class="space-y-2.5">
                    ${article.faq
                      .map(
                        (item) => `<details class="border border-slate-200 rounded-xl p-4 bg-slate-50" open>
                          <summary class="font-bold text-sm text-slate-900 cursor-pointer">${escapeHtml(item.question)}</summary>
                          <p class="text-sm text-slate-700 mt-2 whitespace-pre-line">${escapeHtml(item.answer)}</p>
                        </details>`
                      )
                      .join('')}
                  </div>
                </section>`
              : ''
          }
        </article>
      `);
      return {
        html: injectPortalSsrState(
          injectRootContent(replaceHeadSeoTags(htmlToUse, seo), body),
          jobs,
          publicCompanies as unknown as Array<Record<string, unknown>>,
          cloudBlogPosts as unknown as Array<Record<string, unknown>>
        ),
        statusCode: 200,
      };
    }
  }

  const rawTab = route.kind === 'tab' ? route.tab : 'vagas';
  const activeTab = rawTab === 'contato' ? 'fale-conosco' : rawTab;
  const seo = buildTabSeoPayload(activeTab, base, jobs);

  let bodyInner = '';
  if (activeTab === 'inicio' || activeTab === 'vagas') {
    const jobLinksHtml = jobs
      .slice(0, 24)
      .map(
        (j) => `<li class="bg-white border border-slate-200 rounded-xl p-4">
          <a href="${escapeHtml(buildJobPath(j.id, j.title, j.city))}" class="font-bold text-blue-700 underline">${escapeHtml(j.title)}</a>
          <p class="text-xs text-slate-600 mt-1">${escapeHtml(j.company)} · ${escapeHtml(j.city)}, SP · ${escapeHtml(j.contractType)} · ${escapeHtml(j.salaryDisplay)}</p>
        </li>`
      )
      .join('');
    bodyInner = renderPortalShellHtml(`
      <section class="space-y-6">
        <div class="space-y-2">
          <h1 class="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">${escapeHtml(seo.title)}</h1>
          <p class="text-sm text-slate-600">${escapeHtml(seo.description)}</p>
        </div>
        <section class="space-y-3">
          <h2 class="text-lg font-bold text-slate-900">Vagas de emprego abertas em Olímpia e região</h2>
          <ul class="grid grid-cols-1 md:grid-cols-2 gap-3">${jobLinksHtml}</ul>
        </section>
      </section>
    `);
  } else if (activeTab === 'empresas') {
    bodyInner = renderPortalShellHtml(`
      <section class="space-y-6">
        <h1 class="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">${escapeHtml(seo.title)}</h1>
        <p class="text-sm text-slate-600">${escapeHtml(seo.description)}</p>
        <ul class="grid grid-cols-1 md:grid-cols-2 gap-3">
          ${publicCompanies
            .slice(0, 30)
            .map(
              (c) => `<li class="bg-white border border-slate-200 rounded-xl p-4">
                <a href="${escapeHtml(buildCompanyPath(c.slug || c.companyName))}" class="font-bold text-blue-700 underline">${escapeHtml(c.companyName)}</a>
                <p class="text-xs text-slate-600 mt-1">${escapeHtml(c.sector)} · ${escapeHtml(c.city)}, SP</p>
              </li>`
            )
            .join('')}
        </ul>
      </section>
    `);
  } else if (activeTab === 'blog') {
    bodyInner = renderPortalShellHtml(`
      <section class="space-y-6">
        <h1 class="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">${escapeHtml(seo.title)}</h1>
        <p class="text-sm text-slate-600">${escapeHtml(seo.description)}</p>
        <ul class="space-y-3">
          ${blogArticles
            .map(
              (a) => `<li class="bg-white border border-slate-200 rounded-xl p-4">
                <a href="${escapeHtml(buildBlogPostPath(a.slug))}" class="font-bold text-blue-700 underline">${escapeHtml(a.title)}</a>
                <p class="text-xs text-slate-600 mt-1">${escapeHtml(a.category)} · ${escapeHtml(a.publishedAt)} — ${escapeHtml(a.excerpt)}</p>
              </li>`
            )
            .join('')}
        </ul>
      </section>
    `);
  } else if (activeTab === 'fale-conosco') {
    bodyInner = renderPortalShellHtml(`
      <section class="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h1 class="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">${escapeHtml(seo.title)}</h1>
        <p class="text-sm text-slate-700">${escapeHtml(seo.description)}</p>
        <p class="text-sm text-slate-700">Atendimento direto para candidatos e empresas de Olímpia e região: contato@rholimpia.com.br</p>
      </section>
    `);
  } else if (activeTab === 'privacidade' || activeTab === 'termos') {
    bodyInner = renderPortalShellHtml(`
      <section class="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h1 class="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">${escapeHtml(seo.title)}</h1>
        <p class="text-sm text-slate-700">${escapeHtml(seo.description)}</p>
        <p class="text-sm text-slate-700">Portal RH Olímpia · Transparência, proteção de dados pessoais (LGPD) e segurança para candidatos e empresas.</p>
      </section>
    `);
  } else {
    bodyInner = renderPortalShellHtml(`
      <section class="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
        <h1 class="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">${escapeHtml(seo.title)}</h1>
        <p class="text-sm text-slate-700">${escapeHtml(seo.description)}</p>
      </section>
    `);
  }

    return {
      html: injectPortalSsrState(
        injectRootContent(replaceHeadSeoTags(htmlToUse, seo), bodyInner),
        jobs,
        publicCompanies as unknown as Array<Record<string, unknown>>,
        cloudBlogPosts as unknown as Array<Record<string, unknown>>
      ),
      statusCode: 200,
    };
  } catch (err) {
    console.error('Unhandled render error in renderPublicPageHtml:', err);
    const seo = buildTabSeoPayload('inicio', base);
    return {
      html: replaceHeadSeoTags(htmlToUse, seo),
      statusCode: 200,
    };
  }
}
