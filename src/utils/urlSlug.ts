export function slugifyUrlSegment(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export function buildJobSlugSegment(jobId: string, jobTitle?: string | null): string {
  const cleanId = jobId.trim();
  const titleSlug = jobTitle ? slugifyUrlSegment(jobTitle) : '';
  if (titleSlug.length >= 2 && !cleanId.includes('--')) {
    return `${titleSlug}--${cleanId}`;
  }
  return cleanId;
}

export function buildJobPath(jobId: string, jobTitle?: string | null): string {
  return `/vagas/${encodeURIComponent(buildJobSlugSegment(jobId, jobTitle))}`;
}

export function extractJobIdFromSegment(rawSegment: string): string {
  let decoded = rawSegment.trim();
  try {
    decoded = decodeURIComponent(decoded);
  } catch {
    // keep raw string
  }
  const sepIndex = decoded.lastIndexOf('--');
  if (sepIndex > 0 && sepIndex + 2 < decoded.length) {
    return decoded.slice(sepIndex + 2).trim();
  }
  return decoded;
}

export function buildCompanyPath(companyNameOrSlug: string): string {
  const slug = slugifyUrlSegment(companyNameOrSlug);
  return `/empresas/${encodeURIComponent(slug || 'empresa')}`;
}

export function buildBlogPostPath(slug: string): string {
  return `/blog/${encodeURIComponent(slug.trim())}`;
}

export type ParsedPublicRoute =
  | { kind: 'job'; jobId: string }
  | { kind: 'company'; companySlug: string }
  | { kind: 'blog-post'; slug: string }
  | { kind: 'tab'; tab: string; searchQuery?: string | null };

export function parseRouteFromPathAndSearch(
  pathname: string,
  search = ''
): ParsedPublicRoute {
  const cleanPath = (pathname || '/').replace(/\/+$/, '') || '/';
  const searchParams = new URLSearchParams(search.startsWith('?') ? search : search ? `?${search}` : '');

  const queryJob = searchParams.get('vaga');
  if (queryJob && queryJob.trim()) {
    return { kind: 'job', jobId: queryJob.trim() };
  }

  const queryCompany = searchParams.get('empresa') || searchParams.get('empresa_slug');
  if (queryCompany && queryCompany.trim()) {
    return { kind: 'company', companySlug: slugifyUrlSegment(queryCompany.trim()) || queryCompany.trim() };
  }

  // Individual job route: /vagas/:slugOrId or /vaga/:slugOrId
  const jobMatch = cleanPath.match(/^\/vagas?\/([^/?#]+)$/i);
  if (jobMatch) {
    const jobId = extractJobIdFromSegment(jobMatch[1]);
    if (jobId) return { kind: 'job', jobId };
  }

  // Individual company career route: /empresas/:slug or /empresa/:slug (note: /empresa alone stays private RH login/panel)
  const companyMatch = cleanPath.match(/^\/empresas?\/([^/?#]+)$/i);
  if (companyMatch) {
    let raw = companyMatch[1];
    try {
      raw = decodeURIComponent(raw);
    } catch {
      // keep raw
    }
    const slug = slugifyUrlSegment(raw) || raw.trim();
    if (slug) return { kind: 'company', companySlug: slug };
  }

  // Individual blog post route: /blog/:slug
  const blogMatch = cleanPath.match(/^\/blog\/([^/?#]+)$/i);
  if (blogMatch) {
    let slug = blogMatch[1];
    try {
      slug = decodeURIComponent(slug);
    } catch {
      // keep raw
    }
    if (slug) return { kind: 'blog-post', slug };
  }

  const querySearch = searchParams.get('q');
  if (cleanPath === '/' && querySearch && querySearch.trim()) {
    return { kind: 'tab', tab: 'vagas', searchQuery: querySearch.trim() };
  }

  const segment = cleanPath.replace(/^\/+/, '');
  return {
    kind: 'tab',
    tab: segment || 'inicio',
    searchQuery: querySearch ? querySearch.trim() : null,
  };
}
