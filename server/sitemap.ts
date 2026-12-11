import fs from 'node:fs';
import path from 'node:path';
import { BLOG_ARTICLES, mergeBlogArticles, type BlogArticle } from '../src/data/blogArticles.ts';
import { resolveCompanyDescription } from '../src/data/iquegamiStores.ts';
import type { Job, PublicCompany } from '../src/types.ts';
import { sanitizePublicJob } from '../src/utils/jobSanitizer.ts';
import { buildBlogPostPath, buildCompanyPath, buildJobPath, slugifyUrlSegment } from '../src/utils/urlSlug.ts';

export const FALLBACK_SEED_JOBS: Job[] = [
  {
    id: 'vaga-1796498102581',
    title: 'Auxiliar de Limpeza',
    company: 'RH Olímpia',
    companySector: 'Serviços Gerais e Limpeza',
    companyVerified: true,
    city: 'Olímpia',
    neighborhood: 'Centro',
    category: 'Serviços Gerais e Limpeza',
    contractType: 'CLT',
    modality: 'Presencial',
    schedule: 'Horário comercial',
    salaryMin: null,
    salaryMax: null,
    salaryDisplay: 'A combinar',
    benefits: ['Vale transporte', 'Cesta básica'],
    description: 'Profissional responsável pela higienização, conservação e organização geral dos ambientes, zelando pela limpeza e bem-estar de todos.',
    requirements: ['Experiência prévia na função é um diferencial', 'Disponibilidade de horário', 'Residir em Olímpia'],
    responsibilities: ['Limpeza de pisos, banheiros e áreas comuns', 'Recolhimento de resíduos e reposição de descartáveis'],
    status: 'Ativa',
    featured: true,
    planTier: 'Destaque 15d',
    applicantsCount: 0,
    viewsCount: 0,
    createdAt: '2026-12-07T10:00:00.000Z',
    expiresAt: '2027-01-07T10:00:00.000Z',
  },
  {
    id: 'vaga-1796583897918',
    title: 'Trabalho em Espetaria',
    company: 'RH Olímpia',
    companySector: 'Restaurantes & Bares',
    companyVerified: true,
    city: 'Olímpia',
    neighborhood: 'Centro',
    category: 'Restaurantes & Bares',
    contractType: 'CLT',
    modality: 'Presencial',
    schedule: 'Horário noturno / escala',
    salaryMin: null,
    salaryMax: null,
    salaryDisplay: 'A combinar',
    benefits: ['Alimentação no local', 'Adicional noturno'],
    description: 'Profissionais para compor a equipe de espetaria e bar, atuando no atendimento aos clientes, preparo de pedidos e organização.',
    requirements: ['Boa comunicação e pontualidade', 'Disponibilidade para trabalhar à noite e fins de semana'],
    responsibilities: ['Atendimento aos clientes', 'Apoio na montagem e finalização de espetos'],
    status: 'Ativa',
    featured: true,
    planTier: 'Destaque 15d',
    applicantsCount: 0,
    viewsCount: 0,
    createdAt: '2026-12-07T10:00:00.000Z',
    expiresAt: '2027-01-07T10:00:00.000Z',
  },
  {
    id: 'vaga-1796493556317',
    title: 'Padeiro',
    company: 'RH Olímpia',
    companySector: 'Padaria & Confeitaria',
    companyVerified: true,
    city: 'Olímpia',
    neighborhood: 'Centro',
    category: 'Padaria & Confeitaria',
    contractType: 'CLT',
    modality: 'Presencial',
    schedule: 'Escala 6x1',
    salaryMin: null,
    salaryMax: null,
    salaryDisplay: 'A combinar',
    benefits: ['Vale alimentação', 'Vale transporte'],
    description: 'Profissional responsável por assar e fritar produtos de panificação e salgados, trabalhar com produtos de fermentação natural e controle de qualidade.',
    requirements: ['Experiência comprovada em panificação', 'Higiene e boas práticas de manipulação de alimentos'],
    responsibilities: ['Preparo de massas, pães e assados', 'Controle de estoque de insumos'],
    status: 'Ativa',
    featured: false,
    planTier: 'Gratuito',
    applicantsCount: 0,
    viewsCount: 0,
    createdAt: '2026-12-07T10:00:00.000Z',
    expiresAt: '2027-01-07T10:00:00.000Z',
  },
  {
    id: 'vaga-1796493317287',
    title: 'Faxineira',
    company: 'RH Olímpia',
    companySector: 'Serviços Gerais e Limpeza',
    companyVerified: true,
    city: 'Olímpia',
    neighborhood: 'Centro',
    category: 'Serviços Gerais e Limpeza',
    contractType: 'Temporário',
    modality: 'Presencial',
    schedule: 'Horário comercial',
    salaryMin: null,
    salaryMax: null,
    salaryDisplay: 'A combinar',
    benefits: ['Vale transporte'],
    description: 'Profissional responsável pela limpeza, higienização e organização geral dos ambientes, assegurando a conservação do patrimônio.',
    requirements: ['Experiência na área', 'Agilidade e comprometimento'],
    responsibilities: ['Higienização de salas e áreas de circulação'],
    status: 'Ativa',
    featured: false,
    planTier: 'Gratuito',
    applicantsCount: 0,
    viewsCount: 0,
    createdAt: '2026-12-07T10:00:00.000Z',
    expiresAt: '2027-01-07T10:00:00.000Z',
  },
  {
    id: 'vaga-1796403048156',
    title: 'Auxiliar de Cozinha',
    company: 'Tropicalia Terra e Mar',
    companySector: 'Restaurantes e Alimentação',
    companyVerified: true,
    city: 'Olímpia',
    neighborhood: 'Centro',
    category: 'Restaurantes e Alimentação',
    contractType: 'CLT',
    modality: 'Presencial',
    schedule: 'Escala 6x1',
    salaryMin: null,
    salaryMax: null,
    salaryDisplay: 'A combinar',
    benefits: ['Alimentação no local', 'Vale transporte'],
    description: 'Profissional responsável pelo apoio no pré-preparo, higienização, corte e porcionamento de alimentos.',
    requirements: ['Disponibilidade para trabalhar em escala', 'Trabalho em equipe'],
    responsibilities: ['Apoio ao cozinheiro', 'Limpeza e organização da praça'],
    status: 'Ativa',
    featured: false,
    planTier: 'Gratuito',
    applicantsCount: 0,
    viewsCount: 0,
    createdAt: '2026-12-07T10:00:00.000Z',
    expiresAt: '2027-01-07T10:00:00.000Z',
  },
  {
    id: 'vaga-1796402657150',
    title: '2º Cozinheiro(a)',
    company: 'Tropicalia Terra e Mar',
    companySector: 'Restaurantes e Alimentação',
    companyVerified: true,
    city: 'Olímpia',
    neighborhood: 'Centro',
    category: 'Restaurantes e Alimentação',
    contractType: 'CLT',
    modality: 'Presencial',
    schedule: 'Escala 6x1',
    salaryMin: null,
    salaryMax: null,
    salaryDisplay: 'A combinar',
    benefits: ['Alimentação no local', 'Vale transporte'],
    description: 'Profissional responsável pelo pré-preparo, cocção e montagem de pratos seguindo fichas técnicas.',
    requirements: ['Experiência na área culinária', 'Proatividade'],
    responsibilities: ['Cocção de alimentos e finalização de pratos'],
    status: 'Ativa',
    featured: false,
    planTier: 'Gratuito',
    applicantsCount: 0,
    viewsCount: 0,
    createdAt: '2026-12-07T10:00:00.000Z',
    expiresAt: '2027-01-07T10:00:00.000Z',
  },
  {
    id: 'vaga-1796318087927',
    title: 'Operador de Caixa',
    company: 'Iquegami Supermercados',
    companySector: 'Frente de Caixa',
    companyVerified: true,
    city: 'Olímpia',
    neighborhood: 'Centro',
    category: 'Frente de Caixa',
    contractType: 'CLT',
    modality: 'Presencial',
    schedule: 'Escala 6x1',
    salaryMin: null,
    salaryMax: null,
    salaryDisplay: 'A combinar',
    benefits: ['Vale alimentação', 'Plano de saúde', 'Seguro de vida'],
    description: 'Atendimento aos clientes no checkout, registro de mercadorias, recebimento de pagamentos e fechamento do caixa.',
    requirements: ['Ensino médio completo', 'Boa comunicação e atenção aos detalhes'],
    responsibilities: ['Registro de compras e conferência de valores', 'Atendimento com cordialidade'],
    status: 'Ativa',
    featured: true,
    planTier: 'Destaque 15d',
    applicantsCount: 0,
    viewsCount: 0,
    createdAt: '2026-12-07T10:00:00.000Z',
    expiresAt: '2027-01-07T10:00:00.000Z',
  },
];

interface FirebaseAppletConfig {
  projectId: string;
  firestoreDatabaseId?: string;
}

interface FirestoreFieldVal {
  stringValue?: string;
  integerValue?: string | number;
  doubleValue?: number;
  booleanValue?: boolean;
  timestampValue?: string;
  nullValue?: null;
  arrayValue?: { values?: FirestoreFieldVal[] };
  mapValue?: { fields?: Record<string, FirestoreFieldVal> };
}

interface FirestoreDoc {
  name?: string;
  createTime?: string;
  updateTime?: string;
  fields?: Record<string, FirestoreFieldVal>;
}

export interface PublicPortalCatalog {
  jobs: Job[];
  jobUpdatedAtById: Record<string, string>;
  publicCompanies: PublicCompany[];
  blogArticles: BlogArticle[];
  cloudBlogPosts: BlogArticle[];
  fetchedAt: number;
}

const CANONICAL_BASE_URL = 'https://rholimpia.com.br';
const CATALOG_CACHE_TTL_MS = 5 * 60_000;
const SITEMAP_CACHE_TTL_MS = 10 * 60_000;

let cachedConfig: FirebaseAppletConfig | null = null;
let cachedCatalog: PublicPortalCatalog | null = null;
let cachedSitemap: { xml: string; generatedAt: number } | null = null;

export function invalidatePublicSeoCaches(): void {
  cachedCatalog = null;
  cachedSitemap = null;
}

function getFirebaseConfig(): FirebaseAppletConfig | null {
  if (cachedConfig) return cachedConfig;
  const candidatePaths = [
    new URL('../firebase-applet-config.json', import.meta.url),
    path.resolve(process.cwd(), 'firebase-applet-config.json'),
  ];
  for (const filePath of candidatePaths) {
    try {
      const raw = fs.readFileSync(filePath, 'utf8');
      cachedConfig = JSON.parse(raw) as FirebaseAppletConfig;
      return cachedConfig;
    } catch {
      // try next path
    }
  }
  cachedConfig = {
    projectId: 'gen-lang-client-0415141841',
    firestoreDatabaseId: 'ai-studio-remixrhiquegami-ef4cdbb5-25a2-4707-a8f4-5cc9474e9831',
  };
  return cachedConfig;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function toIsoDate(raw?: string): string | undefined {
  if (!raw) return undefined;
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return undefined;
  return parsed.toISOString().slice(0, 10);
}

function extractDocId(docName?: string): string {
  if (!docName) return '';
  const idx = docName.lastIndexOf('/');
  return idx >= 0 ? docName.slice(idx + 1) : docName;
}

function decodeFirestoreValue(val?: FirestoreFieldVal): any {
  if (!val || typeof val !== 'object') return undefined;
  if ('stringValue' in val) return val.stringValue ?? '';
  if ('booleanValue' in val) return Boolean(val.booleanValue);
  if ('integerValue' in val) return Number(val.integerValue);
  if ('doubleValue' in val) return Number(val.doubleValue);
  if ('timestampValue' in val) return val.timestampValue;
  if ('nullValue' in val) return null;
  if ('arrayValue' in val) {
    return (val.arrayValue?.values ?? []).map((item) => decodeFirestoreValue(item));
  }
  if ('mapValue' in val) {
    const out: Record<string, any> = {};
    const fields = val.mapValue?.fields ?? {};
    for (const [k, v] of Object.entries(fields)) {
      out[k] = decodeFirestoreValue(v);
    }
    return out;
  }
  return undefined;
}

function decodeFirestoreFields(fields?: Record<string, FirestoreFieldVal>): Record<string, any> {
  const out: Record<string, any> = {};
  if (!fields) return out;
  for (const [k, v] of Object.entries(fields)) {
    out[k] = decodeFirestoreValue(v);
  }
  return out;
}

export async function fetchPublicPortalCatalog(forceRefresh = false): Promise<PublicPortalCatalog> {
  const now = Date.now();
  if (!forceRefresh && cachedCatalog && now - cachedCatalog.fetchedAt < CATALOG_CACHE_TTL_MS) {
    return cachedCatalog;
  }

  const cfg = getFirebaseConfig();
  if (!cfg?.projectId) {
    return {
      jobs: [...FALLBACK_SEED_JOBS],
      jobUpdatedAtById: {},
      publicCompanies: [],
      blogArticles: BLOG_ARTICLES,
      cloudBlogPosts: [],
      fetchedAt: now,
    };
  }

  const databaseId = cfg.firestoreDatabaseId || '(default)';
  const baseUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    cfg.projectId
  )}/databases/${encodeURIComponent(databaseId)}/documents`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);

  try {
    const [jobsResp, companiesResp, blogResp] = await Promise.all([
      fetch(`${baseUrl}:runQuery`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          structuredQuery: {
            from: [{ collectionId: 'jobs' }],
            where: {
              fieldFilter: {
                field: { fieldPath: 'status' },
                op: 'EQUAL',
                value: { stringValue: 'Ativa' },
              },
            },
            limit: 200,
          },
        }),
        signal: controller.signal,
      }).catch(() => null),
      fetch(`${baseUrl}/publicCompanies?pageSize=120`, {
        method: 'GET',
        signal: controller.signal,
      }).catch(() => null),
      fetch(`${baseUrl}:runQuery`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          structuredQuery: {
            from: [{ collectionId: 'blogPosts' }],
            where: {
              fieldFilter: {
                field: { fieldPath: 'published' },
                op: 'EQUAL',
                value: { booleanValue: true },
              },
            },
            limit: 100,
          },
        }),
        signal: controller.signal,
      }).catch(() => null),
    ]);

    const publicCompanies: PublicCompany[] = [];
    if (companiesResp?.ok) {
      const compJson = (await companiesResp.json()) as { documents?: FirestoreDoc[] };
      for (const d of compJson.documents ?? []) {
        const id = extractDocId(d.name);
        const fields = decodeFirestoreFields(d.fields);
        const companyName = String(fields.companyName || '').trim();
        if (!companyName || companyName.toLowerCase().includes('confidencial')) continue;
        publicCompanies.push({
          id: id || String(fields.id || slugifyUrlSegment(companyName)),
          companyName,
          sector: String(fields.sector || 'Comércio e Serviços'),
          city: String(fields.city || 'Olímpia'),
          neighborhood: String(fields.neighborhood || ''),
          description: resolveCompanyDescription(companyName, fields.description),
          logoUrl: typeof fields.logoUrl === 'string' ? fields.logoUrl : undefined,
          profilePhotoUrl:
            typeof fields.profilePhotoUrl === 'string' ? fields.profilePhotoUrl : undefined,
          bannerUrl: typeof fields.bannerUrl === 'string' ? fields.bannerUrl : undefined,
          slug:
            typeof fields.slug === 'string' && fields.slug.trim()
              ? fields.slug.trim()
              : slugifyUrlSegment(companyName),
          accentColor: typeof fields.accentColor === 'string' ? fields.accentColor : undefined,
          stores: Array.isArray(fields.stores) ? fields.stores : undefined,
          verified: Boolean(fields.verified),
          ownerUid: String(fields.ownerUid || ''),
          updatedAt: String(fields.updatedAt || d.updateTime || new Date().toISOString()),
        });
      }
    }

    const jobs: Job[] = [];
    const jobUpdatedAtById: Record<string, string> = {};
    if (jobsResp?.ok) {
      const rows = (await jobsResp.json()) as Array<{ document?: FirestoreDoc }>;
      for (const row of rows) {
        const d = row.document;
        if (!d) continue;
        const id = extractDocId(d.name);
        if (!id) continue;
        const fields = decodeFirestoreFields(d.fields);
        const rawCompany = String(fields.company || 'RH Olímpia').trim();
        const isConf =
          rawCompany.toLowerCase().includes('confidencial') ||
          String(fields.title || '').toLowerCase().includes('confidencial');
        jobUpdatedAtById[id] = String(
          fields.updatedAt || d.updateTime || fields.createdAt || d.createTime || ''
        );
        jobs.push(
          sanitizePublicJob({
            id,
            title: String(fields.title || 'Oportunidade').trim(),
            company: isConf ? 'RH Olímpia' : rawCompany,
            companySector: isConf
              ? 'Comércio e Serviços'
              : String(fields.companySector || 'Comércio e Serviços'),
            companyVerified: isConf ? true : Boolean(fields.companyVerified),
            hiringCompany:
              typeof fields.hiringCompany === 'string' ? fields.hiringCompany : undefined,
            isThirdPartyAnnouncement:
              typeof fields.isThirdPartyAnnouncement === 'boolean'
                ? fields.isThirdPartyAnnouncement
                : undefined,
            vacanciesCount:
              typeof fields.vacanciesCount === 'number' ? fields.vacanciesCount : undefined,
            city: String(fields.city || 'Olímpia'),
            neighborhood: String(fields.neighborhood || ''),
            category: (fields.category || 'Administrativo & RH') as Job['category'],
            contractType: (fields.contractType || 'CLT') as Job['contractType'],
            modality: (fields.modality || 'Presencial') as Job['modality'],
            schedule: String(fields.schedule || 'Horário comercial'),
            salaryMin: typeof fields.salaryMin === 'number' ? fields.salaryMin : null,
            salaryMax: typeof fields.salaryMax === 'number' ? fields.salaryMax : null,
            salaryDisplay: String(fields.salaryDisplay || 'A combinar'),
            benefits: Array.isArray(fields.benefits) ? fields.benefits.map(String) : [],
            description: String(fields.description || ''),
            requirements: Array.isArray(fields.requirements) ? fields.requirements.map(String) : [],
            responsibilities: Array.isArray(fields.responsibilities)
              ? fields.responsibilities.map(String)
              : [],
            status: 'Ativa',
            featured: Boolean(fields.featured),
            planTier: (fields.planTier || 'Gratuito') as Job['planTier'],
            applicantsCount: 0,
            viewsCount: 0,
            createdAt: String(fields.createdAt || d.createTime || new Date().toISOString()),
            expiresAt: String(
              fields.expiresAt || new Date(Date.now() + 30 * 86400000).toISOString()
            ),
            employerId: typeof fields.employerId === 'string' ? fields.employerId : undefined,
            companyLogoUrl:
              typeof fields.companyLogoUrl === 'string' ? fields.companyLogoUrl : undefined,
          })
        );
      }
      jobs.sort((a, b) => {
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        return String(b.createdAt).localeCompare(String(a.createdAt));
      });
    }

    const cloudBlogPosts: BlogArticle[] = [];
    if (blogResp?.ok) {
      const rows = (await blogResp.json()) as Array<{ document?: FirestoreDoc }>;
      for (const row of rows) {
        const d = row.document;
        if (!d) continue;
        const fields = decodeFirestoreFields(d.fields);
        const slug = String(fields.slug || extractDocId(d.name)).trim();
        if (!slug) continue;
        cloudBlogPosts.push({
          slug,
          title: String(fields.title || ''),
          excerpt: String(fields.excerpt || ''),
          category: fields.category || 'Mercado Regional',
          publishedAt: String(fields.publishedAt || new Date().toISOString().slice(0, 10)),
          updatedAt: String(fields.updatedAt || fields.publishedAt || new Date().toISOString().slice(0, 10)),
          readingTime: String(fields.readingTime || '5 min de leitura'),
          author: String(fields.author || 'Equipe Editorial RH Olímpia'),
          coverImage:
            typeof fields.coverImage === 'string' && fields.coverImage.trim()
              ? fields.coverImage.trim()
              : undefined,
          keywords: Array.isArray(fields.keywords) ? fields.keywords.map(String) : [],
          sections: Array.isArray(fields.sections) ? fields.sections : [],
          faq: Array.isArray(fields.faq)
            ? fields.faq
                .filter(
                  (item): item is Record<string, unknown> =>
                    Boolean(item && typeof item === 'object')
                )
                .map((item) => ({
                  question: String(item.question || '').trim(),
                  answer: String(item.answer || '').trim(),
                }))
                .filter((item) => item.question.length > 0 && item.answer.length > 0)
                .slice(0, 15)
            : [],
          published: fields.published !== false,
          isCloudSaved: true,
          cloudUpdatedAt: d.updateTime ? String(d.updateTime) : undefined,
          hasFaqField: Array.isArray(fields.faq),
        });
      }
    }

    const resolvedPublicCompanies = companiesResp?.ok
      ? publicCompanies.sort((a, b) => a.companyName.localeCompare(b.companyName, 'pt-BR'))
      : (cachedCatalog?.publicCompanies ?? []);

    const resolvedJobs = jobsResp?.ok
      ? jobs.length > 0
        ? jobs
        : [...FALLBACK_SEED_JOBS]
      : cachedCatalog?.jobs && cachedCatalog.jobs.length > 0
        ? cachedCatalog.jobs
        : [...FALLBACK_SEED_JOBS];

    const resolvedJobUpdatedAtById = jobsResp?.ok
      ? jobUpdatedAtById
      : (cachedCatalog?.jobUpdatedAtById ?? {});

    const resolvedCloudBlogPosts = blogResp?.ok
      ? cloudBlogPosts
      : (cachedCatalog?.cloudBlogPosts ?? []);

    const resolvedBlogArticles = blogResp?.ok
      ? mergeBlogArticles(cloudBlogPosts, false)
      : (cachedCatalog?.blogArticles ?? mergeBlogArticles(resolvedCloudBlogPosts, false));

    const catalog: PublicPortalCatalog = {
      jobs: resolvedJobs,
      jobUpdatedAtById: resolvedJobUpdatedAtById,
      publicCompanies: resolvedPublicCompanies,
      blogArticles: resolvedBlogArticles,
      cloudBlogPosts: resolvedCloudBlogPosts,
      fetchedAt: now,
    };
    cachedCatalog = catalog;
    return catalog;
  } catch {
    if (cachedCatalog) {
      cachedCatalog = { ...cachedCatalog, fetchedAt: now };
      return cachedCatalog;
    }
    const fallback: PublicPortalCatalog = {
      jobs: [...FALLBACK_SEED_JOBS],
      jobUpdatedAtById: {},
      publicCompanies: [],
      blogArticles: BLOG_ARTICLES,
      cloudBlogPosts: [],
      fetchedAt: now,
    };
    cachedCatalog = fallback;
    return fallback;
  } finally {
    clearTimeout(timer);
  }
}

interface SitemapEntry {
  loc: string;
  lastmod?: string;
  changefreq: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';
  priority: string;
}

export async function generateSitemapXml(
  baseUrl = CANONICAL_BASE_URL,
  forceRefresh = false
): Promise<string> {
  const now = Date.now();
  if (
    !forceRefresh &&
    baseUrl === CANONICAL_BASE_URL &&
    cachedSitemap &&
    now - cachedSitemap.generatedAt < SITEMAP_CACHE_TTL_MS
  ) {
    return cachedSitemap.xml;
  }

  const cleanBase = baseUrl.replace(/\/+$/, '');
  const today = new Date().toISOString().slice(0, 10);

  const staticEntries: SitemapEntry[] = [
    { loc: `${cleanBase}/`, lastmod: today, changefreq: 'daily', priority: '1.0' },
    { loc: `${cleanBase}/vagas`, lastmod: today, changefreq: 'daily', priority: '0.9' },
    { loc: `${cleanBase}/empresas`, lastmod: today, changefreq: 'weekly', priority: '0.8' },
    { loc: `${cleanBase}/blog`, lastmod: today, changefreq: 'weekly', priority: '0.8' },
    { loc: `${cleanBase}/sobre`, lastmod: today, changefreq: 'monthly', priority: '0.7' },
    { loc: `${cleanBase}/fale-conosco`, changefreq: 'monthly', priority: '0.6' },
    { loc: `${cleanBase}/privacidade`, changefreq: 'monthly', priority: '0.4' },
    { loc: `${cleanBase}/termos`, changefreq: 'monthly', priority: '0.4' },
  ];

  const { jobs, jobUpdatedAtById, publicCompanies, blogArticles } =
    await fetchPublicPortalCatalog(forceRefresh);

  const blogEntries: SitemapEntry[] = blogArticles.map((article) => ({
    loc: `${cleanBase}${buildBlogPostPath(article.slug)}`,
    lastmod: toIsoDate(article.updatedAt || article.publishedAt),
    changefreq: 'monthly',
    priority: '0.7',
  }));

  const companiesMap = new Map<string, { slug: string; lastmod?: string }>();
  for (const c of publicCompanies) {
    const slug = slugifyUrlSegment(c.slug || c.companyName);
    if (!slug) continue;
    companiesMap.set(slug, {
      slug,
      lastmod: toIsoDate(c.updatedAt),
    });
  }
  for (const j of jobs) {
    if (!j.company || j.company.toLowerCase().includes('confidencial')) continue;
    const slug = slugifyUrlSegment(j.company);
    if (slug && !companiesMap.has(slug)) {
      companiesMap.set(slug, {
        slug,
        lastmod: toIsoDate(jobUpdatedAtById[j.id] || j.createdAt),
      });
    }
  }

  const companyEntries: SitemapEntry[] = Array.from(companiesMap.values()).map((c) => ({
    loc: `${cleanBase}${buildCompanyPath(c.slug)}`,
    lastmod: c.lastmod,
    changefreq: 'weekly',
    priority: '0.8',
  }));

  const jobEntries: SitemapEntry[] = jobs.map((j) => ({
    loc: `${cleanBase}${buildJobPath(j.id, j.title, j.city, jobs)}`,
    lastmod: toIsoDate(jobUpdatedAtById[j.id] || j.createdAt),
    changefreq: 'daily',
    priority: '0.9',
  }));

  const allEntries = [...staticEntries, ...jobEntries, ...companyEntries, ...blogEntries];
  const urlNodes = allEntries
    .map((entry) => {
      const lines = [
        '  <url>',
        `    <loc>${escapeXml(entry.loc)}</loc>`,
        ...(entry.lastmod ? [`    <lastmod>${escapeXml(entry.lastmod)}</lastmod>`] : []),
        `    <changefreq>${entry.changefreq}</changefreq>`,
        `    <priority>${entry.priority}</priority>`,
        '  </url>',
      ];
      return lines.join('\n');
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlNodes}\n</urlset>\n`;

  if (baseUrl === CANONICAL_BASE_URL) {
    cachedSitemap = { xml, generatedAt: now };
  }
  return xml;
}
