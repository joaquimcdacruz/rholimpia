import fs from 'node:fs';
import path from 'node:path';
import { BLOG_ARTICLES } from '../src/data/blogArticles';

interface FirebaseAppletConfig {
  projectId: string;
  firestoreDatabaseId?: string;
}

interface FirestoreFieldVal {
  stringValue?: string;
  timestampValue?: string;
  booleanValue?: boolean;
}

interface FirestoreDoc {
  name?: string;
  updateTime?: string;
  fields?: Record<string, FirestoreFieldVal>;
}

const CANONICAL_BASE_URL = 'https://rholimpia.com.br';

let cachedConfig: FirebaseAppletConfig | null = null;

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

function slugifyCompany(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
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

async function fetchPublicSitemapEntities(): Promise<{
  jobs: Array<{ id: string; lastmod?: string; company?: string }>;
  companies: Array<{ slug: string; lastmod?: string }>;
  blogPosts: Array<{ slug: string; lastmod?: string; published: boolean }>;
}> {
  const cfg = getFirebaseConfig();
  if (!cfg?.projectId) {
    return { jobs: [], companies: [], blogPosts: [] };
  }

  const databaseId = cfg.firestoreDatabaseId || '(default)';
  const baseUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    cfg.projectId
  )}/databases/${encodeURIComponent(databaseId)}/documents`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3000);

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
      fetch(`${baseUrl}/publicCompanies?pageSize=100`, {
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

    const jobs: Array<{ id: string; lastmod?: string; company?: string }> = [];
    const companiesMap = new Map<string, { slug: string; lastmod?: string }>();
    const blogPosts: Array<{ slug: string; lastmod?: string; published: boolean }> = [];

    if (companiesResp?.ok) {
      const compJson = (await companiesResp.json()) as { documents?: FirestoreDoc[] };
      for (const d of compJson.documents ?? []) {
        const companyName = d.fields?.companyName?.stringValue?.trim() || '';
        const explicitSlug = d.fields?.slug?.stringValue?.trim() || '';
        if (companyName.toLowerCase().includes('confidencial')) continue;
        const slug = explicitSlug || slugifyCompany(companyName);
        if (!slug) continue;
        const lastmod = toIsoDate(d.fields?.updatedAt?.timestampValue || d.updateTime);
        companiesMap.set(slug, { slug, lastmod });
      }
    }

    if (jobsResp?.ok) {
      const rows = (await jobsResp.json()) as Array<{ document?: FirestoreDoc }>;
      for (const row of rows) {
        const d = row.document;
        if (!d) continue;
        const id = extractDocId(d.name);
        if (!id) continue;
        const company = d.fields?.company?.stringValue?.trim() || '';
        const lastmod = toIsoDate(d.fields?.updatedAt?.timestampValue || d.updateTime);
        jobs.push({ id, lastmod, company });

        if (company && !company.toLowerCase().includes('confidencial')) {
          const slug = slugifyCompany(company);
          if (slug && !companiesMap.has(slug)) {
            companiesMap.set(slug, { slug, lastmod });
          }
        }
      }
    }

    if (blogResp?.ok) {
      const rows = (await blogResp.json()) as Array<{ document?: FirestoreDoc }>;
      for (const row of rows) {
        const d = row.document;
        if (!d) continue;
        const slug = d.fields?.slug?.stringValue?.trim() || extractDocId(d.name);
        if (!slug) continue;
        const lastmod = toIsoDate(
          d.fields?.updatedAt?.stringValue ||
            d.fields?.publishedAt?.stringValue ||
            d.updateTime
        );
        const published = d.fields?.published?.booleanValue !== false;
        blogPosts.push({ slug, lastmod, published });
      }
    }

    return {
      jobs,
      companies: Array.from(companiesMap.values()),
      blogPosts,
    };
  } catch {
    return { jobs: [], companies: [], blogPosts: [] };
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

export async function generateSitemapXml(baseUrl = CANONICAL_BASE_URL): Promise<string> {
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

  const { jobs, companies, blogPosts } = await fetchPublicSitemapEntities();

  const mergedBlogMap = new Map<string, { slug: string; lastmod?: string }>();
  for (const article of BLOG_ARTICLES) {
    mergedBlogMap.set(article.slug.toLowerCase(), {
      slug: article.slug,
      lastmod: article.updatedAt || article.publishedAt,
    });
  }
  for (const bp of blogPosts) {
    if (bp.published) {
      mergedBlogMap.set(bp.slug.toLowerCase(), {
        slug: bp.slug,
        lastmod: bp.lastmod,
      });
    }
  }

  const blogEntries: SitemapEntry[] = Array.from(mergedBlogMap.values()).map((article) => ({
    loc: `${cleanBase}/blog/${encodeURIComponent(article.slug)}`,
    lastmod: article.lastmod,
    changefreq: 'monthly',
    priority: '0.7',
  }));

  const companyEntries: SitemapEntry[] = companies.map((c) => ({
    loc: `${cleanBase}/?empresa=${encodeURIComponent(c.slug)}`,
    lastmod: c.lastmod,
    changefreq: 'weekly',
    priority: '0.7',
  }));

  const jobEntries: SitemapEntry[] = jobs.map((j) => ({
    loc: `${cleanBase}/?vaga=${encodeURIComponent(j.id)}`,
    lastmod: j.lastmod,
    changefreq: 'daily',
    priority: '0.8',
  }));

  const allEntries = [...staticEntries, ...blogEntries, ...companyEntries, ...jobEntries];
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

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlNodes}\n</urlset>\n`;
}
