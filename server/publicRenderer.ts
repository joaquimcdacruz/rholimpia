import { PORTAL_BRAND } from '../src/data/iquegamiStores';
import {
  buildBlogPostSeoPayload,
  buildCompanySeoPayload,
  buildJobSeoPayload,
  buildTabSeoPayload,
  type ComputedSeoPayload,
} from '../src/utils/seoBuilders';
import {
  buildBlogPostPath,
  buildCompanyPath,
  buildJobPath,
  findJobBySlugOrId,
  parseRouteFromPathAndSearch,
  slugifyUrlSegment,
} from '../src/utils/urlSlug';
import { fetchPublicPortalCatalog } from './sitemap.ts';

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

  out = out.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(seo.title)}</title>`);
  out = out.replace(
    /<link\s+rel=["']canonical["'][^>]*>/i,
    `<link rel="canonical" href="${escapeHtml(seo.canonicalHref)}" />`
  );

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
      out = out.replace(regex, tag);
    } else {
      out = out.replace('</head>', `    ${tag}\n  </head>`);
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
      out = out.replace(regex, tag);
    } else {
      out = out.replace('</head>', `    ${tag}\n  </head>`);
    }
  }

  if (seo.jsonLdGraph.length > 0) {
    const jsonLdTag = `<script id="dynamic-seo-jsonld" type="application/ld+json">${JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': seo.jsonLdGraph,
    }).replace(/</g, '\\u003c')}</script>`;
    out = out.replace('</head>', `    ${jsonLdTag}\n  </head>`);
  }

  return out;
}

function injectRootContent(html: string, innerHtml: string): string {
  if (!innerHtml) return html;
  return html.replace(/<div\s+id=["']root["']\s*>\s*<\/div>/i, `<div id="root">${innerHtml}</div>`);
}

export async function renderPublicPageHtml(
  templateHtml: string,
  requestUrl: string
): Promise<{ html: string; statusCode: number }> {
  const base = PORTAL_BRAND.website.replace(/\/+$/, '');
  const parsedUrl = new URL(requestUrl || '/', base);
  const route = parseRouteFromPathAndSearch(parsedUrl.pathname, parsedUrl.search);

  // Private/authenticated views keep the clean SPA shell with noindex metadata
  if (
    route.kind === 'tab' &&
    (route.tab === 'candidato' ||
      route.tab === 'curriculos' ||
      route.tab === 'empresa' ||
      route.tab === 'rh-login')
  ) {
    const seo = buildTabSeoPayload(route.tab, base);
    return {
      html: replaceHeadSeoTags(templateHtml, seo),
      statusCode: 200,
    };
  }

  const { jobs, publicCompanies, blogArticles } = await fetchPublicPortalCatalog();

  if (route.kind === 'job') {
    const job = findJobBySlugOrId(route.jobId, jobs);
    if (job) {
      const companyProfile =
        publicCompanies.find(
          (c) =>
            c.id === job.employerId ||
            c.companyName.trim().toLowerCase() === job.company.trim().toLowerCase()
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
        html: injectRootContent(replaceHeadSeoTags(templateHtml, seo), body),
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
        html: injectRootContent(replaceHeadSeoTags(templateHtml, seo), body),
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
        </article>
      `);
      return {
        html: injectRootContent(replaceHeadSeoTags(templateHtml, seo), body),
        statusCode: 200,
      };
    }
  }

  const activeTab = route.kind === 'tab' ? route.tab : 'vagas';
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
  } else {
    bodyInner = renderPortalShellHtml(`
      <section class="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
        <h1 class="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">${escapeHtml(seo.title)}</h1>
        <p class="text-sm text-slate-700">${escapeHtml(seo.description)}</p>
      </section>
    `);
  }

  return {
    html: injectRootContent(replaceHeadSeoTags(templateHtml, seo), bodyInner),
    statusCode: 200,
  };
}
