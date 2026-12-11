import type { BlogArticle } from '../data/blogArticles.ts';
import type { Job, PublicCompany } from '../types.ts';
import { buildBlogPostPath, buildCompanyPath, buildJobPath } from './urlSlug.ts';

export const DEFAULT_PORTAL_IMAGE_PATH =
  '/assets/aistudio/Portal_RH_Ol_mpia__Oportunidades_em_Destaque_f6ff232d.png';

export const PRIVATE_ROUTE_TABS = new Set<string>([
  'candidato',
  'curriculos',
  'empresa',
  'rh-login',
]);

export const TAB_BASE_META: Record<string, { title: string; description: string; keywords: string[] }> = {
  inicio: {
    title: 'RH Olímpia — Vagas de Emprego e Currículos na Região',
    description:
      'Encontre vagas de emprego em Olímpia e região, cadastre seu currículo grátis e conecte-se com empresas contratantes no portal RH Olímpia.',
    keywords: [
      'vagas de emprego Olímpia',
      'empregos Olímpia SP',
      'currículo grátis Olímpia',
      'trabalho Olímpia e região',
      'RH Olímpia',
    ],
  },
  vagas: {
    title: 'Vagas de Emprego em Olímpia e Região — RH Olímpia',
    description:
      'Confira vagas de emprego abertas em Olímpia, Bebedouro, Barretos, Catanduva e Rio Preto. Candidate-se online com seu currículo digital.',
    keywords: [
      'vagas abertas Olímpia',
      'empregos Bebedouro Barretos Catanduva',
      'candidatura online grátis',
      'mural de vagas Olímpia',
    ],
  },
  empresas: {
    title: 'Empresas Contratantes em Olímpia — RH Olímpia',
    description:
      'Conheça as empresas que contratam em Olímpia e região, explore páginas de carreiras e veja todas as oportunidades abertas.',
    keywords: [
      'empresas contratando em Olímpia',
      'trabalhe conosco Olímpia',
      'páginas de carreiras Olímpia',
      'empregadores Olímpia SP',
    ],
  },
  blog: {
    title: 'Blog e Guias de Carreira — RH Olímpia',
    description:
      'Artigos práticos sobre como montar currículo, entrevistas de emprego, mercado de trabalho em Olímpia e região e direitos trabalhistas.',
    keywords: [
      'dicas de currículo Olímpia',
      'entrevista de emprego',
      'mercado de trabalho Olímpia',
      'guias de carreira',
    ],
  },
  sobre: {
    title: 'Sobre Nós e Compromisso Regional — RH Olímpia',
    description:
      'Conheça o RH Olímpia, nossa missão de conectar candidatos e empresas em Olímpia e região de forma gratuita, transparente e segura.',
    keywords: ['sobre RH Olímpia', 'portal de empregos Olímpia', 'recrutamento regional'],
  },
  candidato: {
    title: 'Área do Candidato — RH Olímpia',
    description:
      'Acompanhe suas candidaturas, vagas salvas e notificações de processos seletivos no portal RH Olímpia.',
    keywords: ['área do candidato RH Olímpia'],
  },
  curriculos: {
    title: 'Currículo Digital Gratuito — RH Olímpia',
    description:
      'Crie, atualize e imprima seu currículo digital gratuito no portal RH Olímpia para se candidatar às melhores vagas da região.',
    keywords: ['currículo digital grátis', 'criar currículo Olímpia'],
  },
  empresa: {
    title: 'Painel Corporativo / RH — RH Olímpia',
    description:
      'Gerencie vagas, acompanhe candidatos e organize seu funil de recrutamento no portal RH Olímpia.',
    keywords: ['painel empresarial RH Olímpia'],
  },
  'rh-login': {
    title: 'Acesso Corporativo para Empresas — RH Olímpia',
    description:
      'Entre com sua conta Google corporativa para publicar vagas e gerenciar processos seletivos em Olímpia e região.',
    keywords: ['acesso empresas RH Olímpia'],
  },
  privacidade: {
    title: 'Política de Privacidade e LGPD — RH Olímpia',
    description:
      'Saiba como o portal RH Olímpia protege seus dados pessoais e currículos conforme a Lei Geral de Proteção de Dados (LGPD).',
    keywords: ['privacidade LGPD RH Olímpia', 'proteção de dados currículos'],
  },
  termos: {
    title: 'Termos de Uso do Portal — RH Olímpia',
    description:
      'Leia os Termos de Uso do portal RH Olímpia com as regras e condições para candidatos e empresas anunciantes.',
    keywords: ['termos de uso RH Olímpia'],
  },
  'fale-conosco': {
    title: 'Fale Conosco e Atendimento — RH Olímpia',
    description:
      'Entre em contato com a equipe do RH Olímpia por e-mail, WhatsApp ou formulário de atendimento para candidatos e empresas.',
    keywords: ['contato RH Olímpia', 'atendimento portal de empregos'],
  },
  contato: {
    title: 'Fale Conosco e Atendimento — RH Olímpia',
    description:
      'Entre em contato com a equipe do RH Olímpia por e-mail, WhatsApp ou formulário de atendimento para candidatos e empresas.',
    keywords: ['contato RH Olímpia', 'atendimento portal de empregos'],
  },
};

export interface ComputedSeoPayload {
  title: string;
  description: string;
  keywords: string;
  canonicalHref: string;
  imageUrl: string;
  ogType: 'website' | 'article';
  robots: string;
  jsonLdGraph: Record<string, unknown>[];
}

export function cleanSnippet(raw: string, maxLen: number): string {
  const normalized = raw.replace(/\s+/g, ' ').trim();
  if (normalized.length <= maxLen) return normalized;
  const cut = normalized.slice(0, maxLen - 1);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > 40 ? cut.slice(0, lastSpace) : cut).trim()}…`;
}

export function resolvePublicImageUrl(rawUrl: string | undefined, baseUrl: string): string {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const trimmed = (rawUrl || '').trim();
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
    return trimmed;
  }
  if (trimmed.startsWith('/')) {
    return `${cleanBase}${trimmed}`;
  }
  return `${cleanBase}${DEFAULT_PORTAL_IMAGE_PATH}`;
}

export function mapEmploymentType(contractType: string): string {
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

export function buildJobPostingSchema(
  job: Job,
  baseUrl: string,
  companyProfile?: PublicCompany | null
): Record<string, unknown> {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const companyPath = buildCompanyPath(companyProfile?.slug || job.company);
  const jobUrl = `${cleanBase}${buildJobPath(job.id, job.title, job.city)}`;
  const logoUrl = resolvePublicImageUrl(job.companyLogoUrl || companyProfile?.logoUrl, cleanBase);

  const schema: Record<string, unknown> = {
    '@type': 'JobPosting',
    title: job.title,
    description: [
      job.description,
      job.requirements?.length ? `Requisitos: ${job.requirements.join('; ')}.` : '',
      job.benefits?.length ? `Benefícios: ${job.benefits.join(', ')}.` : '',
    ]
      .filter(Boolean)
      .join(' '),
    datePosted: (job.createdAt || new Date().toISOString()).slice(0, 10),
    validThrough: (job.expiresAt || new Date(Date.now() + 30 * 86400000).toISOString()).slice(
      0,
      10
    ),
    employmentType: mapEmploymentType(job.contractType),
    hiringOrganization: {
      '@type': 'Organization',
      name: job.company,
      sameAs: `${cleanBase}${companyPath}`,
      logo: logoUrl,
    },
    jobLocation: {
      '@type': 'Place',
      address: {
        '@type': 'PostalAddress',
        streetAddress: job.neighborhood || undefined,
        addressLocality: job.city || 'Olímpia',
        addressRegion: 'SP',
        addressCountry: 'BR',
      },
    },
    identifier: {
      '@type': 'PropertyValue',
      name: job.company,
      value: job.id,
    },
    url: jobUrl,
    directApply: true,
    ...(job.schedule ? { workHours: job.schedule } : {}),
    ...(job.category ? { occupationalCategory: job.category } : {}),
    ...(job.requirements?.length ? { qualifications: job.requirements.join('; ') } : {}),
    ...(job.responsibilities?.length ? { responsibilities: job.responsibilities.join('; ') } : {}),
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

export function buildJobSeoPayload(
  job: Job,
  companyProfile: PublicCompany | null,
  baseUrl: string
): ComputedSeoPayload {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const canonicalHref = `${cleanBase}${buildJobPath(job.id, job.title, job.city)}`;
  const locationParts = [job.city || 'Olímpia', 'SP'];
  const neighborhoodBit = job.neighborhood ? ` (${job.neighborhood})` : '';
  const salaryBit =
    job.salaryDisplay && !job.salaryDisplay.toLowerCase().includes('combinar')
      ? ` · ${job.salaryDisplay}`
      : '';

  const title = `${job.title} — ${job.company} (${job.city}, SP) | RH Olímpia`;
  const lead = `Vaga de ${job.title} em ${job.company} — ${locationParts.join(', ')}${neighborhoodBit}. ${job.contractType}, ${job.modality}${salaryBit}.`;
  const descBody = cleanSnippet(job.description || '', 72);
  const description = cleanSnippet(
    descBody ? `${lead} ${descBody}` : `${lead} Candidate-se grátis no portal RH Olímpia.`,
    160
  );

  const keywords = Array.from(
    new Set(
      [
        job.title,
        `vaga ${job.title}`,
        job.company,
        `emprego ${job.city}`,
        job.category,
        job.contractType,
        job.modality,
        'vagas Olímpia',
        'RH Olímpia',
      ].filter(Boolean)
    )
  ).join(', ');

  return {
    title,
    description,
    keywords,
    canonicalHref,
    imageUrl: resolvePublicImageUrl(
      job.companyLogoUrl || companyProfile?.logoUrl || companyProfile?.bannerUrl,
      cleanBase
    ),
    ogType: 'website',
    robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    jsonLdGraph: [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Início', item: `${cleanBase}/` },
          { '@type': 'ListItem', position: 2, name: 'Vagas', item: `${cleanBase}/vagas` },
          { '@type': 'ListItem', position: 3, name: job.title, item: canonicalHref },
        ],
      },
      buildJobPostingSchema(job, cleanBase, companyProfile),
    ],
  };
}

export function buildCompanySeoPayload(
  companyName: string,
  companyProfile: PublicCompany | null,
  companyJobs: Job[],
  baseUrl: string
): ComputedSeoPayload {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const slugSource = companyProfile?.slug || companyName;
  const canonicalHref = `${cleanBase}${buildCompanyPath(slugSource)}`;
  const city = companyProfile?.city || companyJobs[0]?.city || 'Olímpia';
  const sector = companyProfile?.sector || companyJobs[0]?.companySector || 'Mercado Regional';
  const openLabel =
    companyJobs.length === 1
      ? '1 vaga aberta'
      : companyJobs.length > 1
        ? `${companyJobs.length} vagas abertas`
        : 'página de carreiras';

  const title = `Vagas em ${companyName} (${city}, SP) — Carreiras | RH Olímpia`;
  const baseLead = `Confira ${openLabel} na ${companyName} (${sector}) em ${city} e região.`;
  const extra = companyProfile?.description
    ? cleanSnippet(companyProfile.description, 85)
    : 'Veja requisitos, benefícios e envie seu currículo no portal RH Olímpia.';
  const description = cleanSnippet(`${baseLead} ${extra}`, 160);

  const keywords = Array.from(
    new Set(
      [
        companyName,
        `vagas ${companyName}`,
        `trabalhe conosco ${companyName}`,
        `empregos ${city}`,
        sector,
        'RH Olímpia',
      ].filter(Boolean)
    )
  ).join(', ');

  const orgImage = resolvePublicImageUrl(
    companyProfile?.bannerUrl || companyProfile?.logoUrl || companyProfile?.profilePhotoUrl,
    cleanBase
  );

  return {
    title,
    description,
    keywords,
    canonicalHref,
    imageUrl: orgImage,
    ogType: 'website',
    robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    jsonLdGraph: [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Início', item: `${cleanBase}/` },
          { '@type': 'ListItem', position: 2, name: 'Empresas', item: `${cleanBase}/empresas` },
          { '@type': 'ListItem', position: 3, name: companyName, item: canonicalHref },
        ],
      },
      {
        '@type': 'CollectionPage',
        name: title,
        url: canonicalHref,
        description,
        about: {
          '@type': 'Organization',
          name: companyName,
          url: canonicalHref,
          logo: resolvePublicImageUrl(companyProfile?.logoUrl, cleanBase),
          address: {
            '@type': 'PostalAddress',
            addressLocality: city,
            addressRegion: 'SP',
            addressCountry: 'BR',
          },
        },
      },
      ...companyJobs.slice(0, 10).map((j) => buildJobPostingSchema(j, cleanBase, companyProfile)),
    ],
  };
}

export function buildBlogPostSeoPayload(
  article: BlogArticle,
  baseUrl: string
): ComputedSeoPayload {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const canonicalHref = `${cleanBase}${buildBlogPostPath(article.slug)}`;
  const title = `${article.title} — Blog RH Olímpia`;
  const description = cleanSnippet(article.excerpt, 160);

  const validFaq = (article.faq || [])
    .map((item) => ({
      question: (item.question || '').trim(),
      answer: (item.answer || '').trim(),
    }))
    .filter((item) => item.question.length > 0 && item.answer.length > 0)
    .slice(0, 15);

  const jsonLdGraph: Record<string, unknown>[] = [
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Início', item: `${cleanBase}/` },
        { '@type': 'ListItem', position: 2, name: 'Blog', item: `${cleanBase}/blog` },
        { '@type': 'ListItem', position: 3, name: article.title, item: canonicalHref },
      ],
    },
    {
      '@type': 'BlogPosting',
      headline: article.title,
      description: article.excerpt,
      datePublished: article.publishedAt,
      dateModified: article.updatedAt || article.publishedAt,
      articleSection: article.category,
      keywords: article.keywords.join(', '),
      inLanguage: 'pt-BR',
      author: {
        '@type': 'Organization',
        name: article.author,
      },
      publisher: {
        '@id': `${cleanBase}/#organization`,
      },
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': canonicalHref,
      },
    },
  ];

  if (validFaq.length > 0) {
    jsonLdGraph.push({
      '@type': 'FAQPage',
      mainEntity: validFaq.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    });
  }

  return {
    title,
    description,
    keywords: article.keywords.join(', ') || 'carreira Olímpia, emprego Olímpia, RH Olímpia',
    canonicalHref,
    imageUrl: resolvePublicImageUrl(article.coverImage, cleanBase),
    ogType: 'article',
    robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    jsonLdGraph,
  };
}

export function buildTabSeoPayload(
  tab: string,
  baseUrl: string,
  jobs: Job[] = []
): ComputedSeoPayload {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const meta = TAB_BASE_META[tab] || TAB_BASE_META.inicio;
  const canonicalHref = tab === 'inicio' ? `${cleanBase}/` : `${cleanBase}/${tab}`;
  const isPrivate = PRIVATE_ROUTE_TABS.has(tab);

  const graph: Record<string, unknown>[] = [];
  if (!isPrivate) {
    const breadcrumbItems: Record<string, unknown>[] = [
      { '@type': 'ListItem', position: 1, name: 'Início', item: `${cleanBase}/` },
    ];
    if (tab !== 'inicio') {
      breadcrumbItems.push({
        '@type': 'ListItem',
        position: 2,
        name: meta.title.split(' — ')[0],
        item: canonicalHref,
      });
    }
    graph.push({ '@type': 'BreadcrumbList', itemListElement: breadcrumbItems });

    if (tab === 'vagas') {
      for (const job of jobs.slice(0, 10)) {
        graph.push(buildJobPostingSchema(job, cleanBase));
      }
    } else if (tab === 'sobre') {
      graph.push({
        '@type': 'AboutPage',
        name: meta.title,
        url: canonicalHref,
        description: meta.description,
      });
    } else if (tab === 'fale-conosco') {
      graph.push({
        '@type': 'ContactPage',
        name: meta.title,
        url: canonicalHref,
        description: meta.description,
      });
    } else if (tab === 'empresas' || tab === 'blog') {
      graph.push({
        '@type': 'CollectionPage',
        name: meta.title,
        url: canonicalHref,
        description: meta.description,
      });
    }
  }

  return {
    title: meta.title,
    description: meta.description,
    keywords: meta.keywords.join(', '),
    canonicalHref,
    imageUrl: resolvePublicImageUrl(undefined, cleanBase),
    ogType: 'website',
    robots: isPrivate
      ? 'noindex, nofollow'
      : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    jsonLdGraph: graph,
  };
}
