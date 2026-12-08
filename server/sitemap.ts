import fs from 'node:fs';
import path from 'node:path';
import { BLOG_ARTICLES, mergeBlogArticles, type BlogArticle } from '../src/data/blogArticles';
import type { Job, PublicCompany } from '../src/types';
import { buildBlogPostPath, buildCompanyPath, buildJobPath, slugifyUrlSegment } from '../src/utils/urlSlug';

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
  fetchedAt: number;
}

const CANONICAL_BASE_URL = 'https://rholimpia.com.br';
const CATALOG_CACHE_TTL_MS = 30_000;
const SITEMAP_CACHE_TTL_MS = 60_000;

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
  return null;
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
      jobs: [],
      jobUpdatedAtById: {},
      publicCompanies: [],
      blogArticles: BLOG_ARTICLES,
      fetchedAt: now,
    };
  }

  const databaseId = cfg.firestoreDatabaseId || '(default)';
  const baseUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    cfg.projectId
  )}/databases/${encodeURIComponent(databaseId)}/documents`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3500);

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
          description: String(fields.description || ''),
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
        jobs.push({
          id,
          title: String(fields.title || 'Oportunidade').trim(),
          company: isConf ? 'RH Olímpia' : rawCompany,
          companySector: isConf
            ? 'Comércio e Serviços'
            : String(fields.companySector || 'Comércio e Serviços'),
          companyVerified: isConf ? true : Boolean(fields.companyVerified),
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
        });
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
          keywords: Array.isArray(fields.keywords) ? fields.keywords.map(String) : [],
          sections: Array.isArray(fields.sections) ? fields.sections : [],
          published: fields.published !== false,
          isCloudSaved: true,
        });
      }
    }

    const catalog: PublicPortalCatalog = {
      jobs,
      jobUpdatedAtById,
      publicCompanies: publicCompanies.sort((a, b) =>
        a.companyName.localeCompare(b.companyName, 'pt-BR')
      ),
      blogArticles: mergeBlogArticles(cloudBlogPosts, false),
      fetchedAt: now,
    };
    cachedCatalog = catalog;
    return catalog;
  } catch {
    return {
      jobs: [],
      jobUpdatedAtById: {},
      publicCompanies: [],
      blogArticles: BLOG_ARTICLES,
      fetchedAt: now,
    };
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
