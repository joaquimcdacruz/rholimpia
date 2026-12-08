import { BLOG_ARTICLES, findBlogArticleBySlug, type BlogArticle } from '../data/blogArticles';
import { PORTAL_BRAND } from '../data/iquegamiStores';
import type { ActiveTab } from '../components/Header';
import type { Job, PublicCompany } from '../types';
import { slugifyCompany } from './urlDeepLink';

interface SeoConfigInput {
  activeTab: ActiveTab;
  selectedCareerCompany: string | null;
  deepLinkJobId: string | null;
  selectedBlogSlug?: string | null;
  blogArticles?: BlogArticle[];
  jobs: Job[];
  publicCompanies: PublicCompany[];
}

const PRIVATE_TABS = new Set<ActiveTab>(['candidato', 'curriculos', 'empresa', 'rh-login']);

const TAB_META: Record<ActiveTab, { title: string; description: string }> = {
  inicio: {
    title: 'RH Olímpia — Vagas de Emprego e Currículos na Região',
    description:
      'Encontre vagas de emprego em Olímpia e região, cadastre seu currículo grátis e conecte-se com empresas contratantes no portal RH Olímpia.',
  },
  vagas: {
    title: 'Vagas de Emprego em Olímpia e Região — RH Olímpia',
    description:
      'Confira vagas de emprego abertas em Olímpia, Bebedouro, Barretos, Catanduva e Rio Preto. Candidate-se online com seu currículo digital.',
  },
  empresas: {
    title: 'Empresas Contratantes em Olímpia — RH Olímpia',
    description:
      'Conheça as empresas que contratam em Olímpia e região, explore páginas de carreiras e veja todas as oportunidades abertas.',
  },
  blog: {
    title: 'Blog e Guias de Carreira — RH Olímpia',
    description:
      'Artigos práticos sobre como montar currículo, entrevistas de emprego, mercado de trabalho em Olímpia e região e direitos trabalhistas.',
  },
  sobre: {
    title: 'Sobre Nós e Compromisso Regional — RH Olímpia',
    description:
      'Conheça o RH Olímpia, nossa missão de conectar candidatos e empresas em Olímpia e região de forma gratuita, transparente e segura.',
  },
  candidato: {
    title: 'Área do Candidato — RH Olímpia',
    description:
      'Acompanhe suas candidaturas, vagas salvas e notificações de processos seletivos no portal RH Olímpia.',
  },
  curriculos: {
    title: 'Currículo Digital Gratuito — RH Olímpia',
    description:
      'Crie, atualize e imprima seu currículo digital gratuito no portal RH Olímpia para se candidatar às melhores vagas da região.',
  },
  empresa: {
    title: 'Painel Corporativo / RH — RH Olímpia',
    description:
      'Gerencie vagas, acompanhe candidatos e organize seu funil de recrutamento no portal RH Olímpia.',
  },
  'rh-login': {
    title: 'Acesso Corporativo para Empresas — RH Olímpia',
    description:
      'Entre com sua conta Google corporativa para publicar vagas e gerenciar processos seletivos em Olímpia e região.',
  },
  privacidade: {
    title: 'Política de Privacidade e LGPD — RH Olímpia',
    description:
      'Saiba como o portal RH Olímpia protege seus dados pessoais e currículos conforme a Lei Geral de Proteção de Dados (LGPD).',
  },
  termos: {
    title: 'Termos de Uso do Portal — RH Olímpia',
    description:
      'Leia os Termos de Uso do portal RH Olímpia com as regras e condições para candidatos e empresas anunciantes.',
  },
  'fale-conosco': {
    title: 'Fale Conosco e Atendimento — RH Olímpia',
    description:
      'Entre em contato com a equipe do RH Olímpia por e-mail, WhatsApp ou formulário de atendimento para candidatos e empresas.',
  },
};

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

function mapEmploymentType(contractType: string): string {
  switch (contractType) {
    case 'CLT':
      return 'FULL_TIME';
    case 'Temporário':
      return 'TEMPORARY';
    case 'Estágio':
    case 'Jovem Aprendiz':
      return 'INTERN';
    case 'PJ':
      return 'CONTRACTOR';
    default:
      return 'OTHER';
  }
}

function buildJobPostingSchema(job: Job, baseUrl: string) {
  const location = {
    '@type': 'Place',
    address: {
      '@type': 'PostalAddress',
      streetAddress: job.neighborhood || undefined,
      addressLocality: job.city || 'Olímpia',
      addressRegion: 'SP',
      addressCountry: 'BR',
    },
  };

  const schema: Record<string, unknown> = {
    '@type': 'JobPosting',
    title: job.title,
    description: job.description,
    datePosted: (job.createdAt || new Date().toISOString()).slice(0, 10),
    validThrough: (job.expiresAt || new Date(Date.now() + 30 * 86400000).toISOString()).slice(0, 10),
    employmentType: mapEmploymentType(job.contractType),
    hiringOrganization: {
      '@type': 'Organization',
      name: job.company,
      sameAs: `${baseUrl}/?empresa=${encodeURIComponent(slugifyCompany(job.company))}`,
    },
    jobLocation: location,
    url: `${baseUrl}/?vaga=${encodeURIComponent(job.id)}`,
    directApply: true,
  };

  if (job.modality === 'Remoto') {
    schema.jobLocationType = 'TELECOMMUTE';
  }

  if (typeof job.salaryMin === 'number' || typeof job.salaryMax === 'number') {
    schema.baseSalary = {
      '@type': 'MonetaryAmount',
      currency: 'BRL',
      value: {
        '@type': 'QuantitativeValue',
        minValue: job.salaryMin ?? job.salaryMax,
        maxValue: job.salaryMax ?? job.salaryMin,
        unitText: 'MONTH',
      },
    };
  }

  return schema;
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
  const activeJob = deepLinkJobId ? jobs.find((j) => j.id === deepLinkJobId) ?? null : null;
  const activeArticle =
    activeTab === 'blog' && selectedBlogSlug
      ? findBlogArticleBySlug(selectedBlogSlug, blogArticles)
      : null;
  const companyProfile = selectedCareerCompany
    ? publicCompanies.find(
        (c) => c.companyName.trim().toLowerCase() === selectedCareerCompany.trim().toLowerCase()
      ) ?? null
    : null;

  let title = TAB_META[activeTab]?.title || TAB_META.inicio.title;
  let description = TAB_META[activeTab]?.description || TAB_META.inicio.description;
  let canonicalHref = activeTab === 'inicio' ? `${base}/` : `${base}/${activeTab}`;
  const isPrivate = !activeJob && !selectedCareerCompany && PRIVATE_TABS.has(activeTab);

  if (activeJob) {
    title = `${activeJob.title} em ${activeJob.company} (${activeJob.city}) — RH Olímpia`;
    description = `${activeJob.title} na ${activeJob.company} em ${activeJob.city}, SP (${activeJob.contractType} · ${activeJob.modality}). Veja detalhes e envie seu currículo no RH Olímpia.`.slice(
      0,
      160
    );
    canonicalHref = `${base}/?vaga=${encodeURIComponent(activeJob.id)}`;
  } else if (selectedCareerCompany) {
    title = `Vagas em ${selectedCareerCompany} — Carreiras | RH Olímpia`;
    description = `Confira as vagas abertas e oportunidades na ${selectedCareerCompany} em ${
      companyProfile?.city || 'Olímpia'
    } e região pelo portal RH Olímpia.`.slice(0, 160);
    canonicalHref = `${base}/?empresa=${encodeURIComponent(slugifyCompany(selectedCareerCompany))}`;
  } else if (activeArticle) {
    title = `${activeArticle.title} — Blog RH Olímpia`;
    description = activeArticle.excerpt.slice(0, 160);
    canonicalHref = `${base}/blog/${encodeURIComponent(activeArticle.slug)}`;
  }

  document.title = title;
  upsertCanonical(canonicalHref);
  upsertMetaByName('description', description);
  upsertMetaByName(
    'robots',
    isPrivate
      ? 'noindex, nofollow'
      : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
  );
  upsertMetaByProperty('og:type', activeArticle ? 'article' : 'website');
  upsertMetaByProperty('og:url', canonicalHref);
  upsertMetaByProperty('og:title', title);
  upsertMetaByProperty('og:description', description);
  upsertMetaByName('twitter:title', title);
  upsertMetaByName('twitter:description', description);

  const graph: Record<string, unknown>[] = [];
  if (!isPrivate) {
    const breadcrumbItems: Record<string, unknown>[] = [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Início',
        item: `${base}/`,
      },
    ];
    if (activeJob) {
      breadcrumbItems.push(
        { '@type': 'ListItem', position: 2, name: 'Vagas', item: `${base}/vagas` },
        { '@type': 'ListItem', position: 3, name: activeJob.title, item: canonicalHref }
      );
    } else if (selectedCareerCompany) {
      breadcrumbItems.push(
        { '@type': 'ListItem', position: 2, name: 'Empresas', item: `${base}/empresas` },
        { '@type': 'ListItem', position: 3, name: selectedCareerCompany, item: canonicalHref }
      );
    } else if (activeArticle) {
      breadcrumbItems.push(
        { '@type': 'ListItem', position: 2, name: 'Blog', item: `${base}/blog` },
        { '@type': 'ListItem', position: 3, name: activeArticle.title, item: canonicalHref }
      );
    } else if (activeTab !== 'inicio') {
      breadcrumbItems.push({
        '@type': 'ListItem',
        position: 2,
        name: title.split(' — ')[0],
        item: canonicalHref,
      });
    }

    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumbItems,
    });

    if (activeJob) {
      graph.push(buildJobPostingSchema(activeJob, base));
    } else if (activeArticle) {
      graph.push({
        '@type': 'BlogPosting',
        headline: activeArticle.title,
        description: activeArticle.excerpt,
        datePublished: activeArticle.publishedAt,
        dateModified: activeArticle.updatedAt,
        articleSection: activeArticle.category,
        keywords: activeArticle.keywords.join(', '),
        inLanguage: 'pt-BR',
        author: {
          '@type': 'Organization',
          name: activeArticle.author,
        },
        publisher: {
          '@id': `${base}/#organization`,
        },
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': canonicalHref,
        },
      });
    } else if (activeTab === 'vagas') {
      for (const job of jobs.slice(0, 10)) {
        graph.push(buildJobPostingSchema(job, base));
      }
    } else if (activeTab === 'sobre') {
      graph.push({
        '@type': 'AboutPage',
        name: title,
        url: canonicalHref,
        description,
      });
    } else if (activeTab === 'fale-conosco') {
      graph.push({
        '@type': 'ContactPage',
        name: title,
        url: canonicalHref,
        description,
      });
    } else if (activeTab === 'empresas' || activeTab === 'blog' || selectedCareerCompany) {
      graph.push({
        '@type': 'CollectionPage',
        name: title,
        url: canonicalHref,
        description,
      });
    }
  }

  upsertDynamicJsonLd(graph);
}
