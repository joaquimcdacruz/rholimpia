export function slugifyUrlSegment(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export function slugifyCompany(name: string): string {
  return slugifyUrlSegment(name);
}

export function buildJobSlug(
  job: { id?: string; title: string; city?: string; company?: string },
  allJobs?: Array<{ id: string; title: string; city?: string; company?: string }>
): string {
  const titleSlug = slugifyUrlSegment(job.title || 'vaga') || 'vaga';
  const citySlug = slugifyUrlSegment(job.city || 'olimpia');
  const base =
    citySlug && !titleSlug.includes(citySlug)
      ? `${titleSlug}-${citySlug}`
      : titleSlug;

  if (!allJobs || allJobs.length === 0 || !job.id) {
    return base;
  }

  // Check if another job in the list produces the exact same base slug
  const duplicates = allJobs.filter((other) => {
    if (other.id === job.id) return false;
    const otherTitleSlug = slugifyUrlSegment(other.title || 'vaga') || 'vaga';
    const otherCitySlug = slugifyUrlSegment(other.city || 'olimpia');
    const otherBase =
      otherCitySlug && !otherTitleSlug.includes(otherCitySlug)
        ? `${otherTitleSlug}-${otherCitySlug}`
        : otherTitleSlug;
    return otherBase === base;
  });

  if (duplicates.length === 0) {
    return base;
  }

  // Disambiguate duplicate titles in the same city by company name without numeric/hash IDs
  const companySlug = slugifyUrlSegment(job.company || '');
  if (companySlug && !base.includes(companySlug)) {
    const withCompany = `${base}-${companySlug}`;
    const companyDuplicates = duplicates.filter((other) => {
      const otherCompany = slugifyUrlSegment(other.company || '');
      return otherCompany === companySlug;
    });
    if (companyDuplicates.length === 0) {
      return withCompany;
    }
  }

  return base;
}

export function buildJobPath(
  jobOrId: { id?: string; title: string; city?: string; company?: string } | string,
  jobTitle?: string | null,
  jobCity?: string | null,
  allJobs?: Array<{ id: string; title: string; city?: string; company?: string }>
): string {
  if (typeof jobOrId === 'object' && jobOrId !== null) {
    const slug = buildJobSlug(jobOrId, allJobs);
    return `/vagas/${encodeURIComponent(slug)}`;
  }
  if (jobTitle) {
    const slug = buildJobSlug(
      { id: jobOrId, title: jobTitle, city: jobCity || undefined },
      allJobs
    );
    return `/vagas/${encodeURIComponent(slug)}`;
  }
  const clean = slugifyUrlSegment(jobOrId) || jobOrId;
  return `/vagas/${encodeURIComponent(clean)}`;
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

export function findJobBySlugOrId<
  T extends { id: string; title: string; city?: string; company?: string }
>(slugOrId: string | null | undefined, jobs: T[]): T | null {
  if (!slugOrId) return null;
  let decoded = slugOrId.trim();
  try {
    decoded = decodeURIComponent(decoded).trim();
  } catch {
    // keep raw
  }
  if (!decoded) return null;
  const decodedLower = decoded.toLowerCase();

  // 1. Direct ID match (legacy query ?vaga=job_123 or raw ID in path)
  const byId = jobs.find((j) => j.id.toLowerCase() === decodedLower);
  if (byId) return byId;

  // 2. Exact match against clean slug (e.g. auxiliar-administrativo-olimpia)
  const byComputedSlug = jobs.find((j) => buildJobSlug(j).toLowerCase() === decodedLower);
  if (byComputedSlug) return byComputedSlug;

  // 3. Exact match against disambiguated slug with company
  const byDisambiguatedSlug = jobs.find((j) => buildJobSlug(j, jobs).toLowerCase() === decodedLower);
  if (byDisambiguatedSlug) return byDisambiguatedSlug;

  // 4. Backward compatibility with earlier --id format
  const extractedId = extractJobIdFromSegment(decoded);
  if (extractedId && extractedId.toLowerCase() !== decodedLower) {
    const byExtracted = jobs.find((j) => j.id.toLowerCase() === extractedId.toLowerCase());
    if (byExtracted) return byExtracted;
  }

  // 5. Match by title slug alone
  const byTitleSlug = jobs.find((j) => slugifyUrlSegment(j.title) === decodedLower);
  if (byTitleSlug) return byTitleSlug;

  // 6. Match by title-city-company slug
  const byFullSlug = jobs.find((j) => {
    const full = `${slugifyUrlSegment(j.title)}-${slugifyUrlSegment(j.city || '')}-${slugifyUrlSegment(j.company || '')}`;
    return full === decodedLower;
  });
  if (byFullSlug) return byFullSlug;

  return null;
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

  // Individual job route: /vagas/:slug (e.g. /vagas/auxiliar-administrativo-olimpia)
  const jobMatch = cleanPath.match(/^\/vagas?\/([^/?#]+)$/i);
  if (jobMatch) {
    let raw = jobMatch[1];
    try {
      raw = decodeURIComponent(raw);
    } catch {
      // keep raw
    }
    const clean = raw.trim();
    if (clean) return { kind: 'job', jobId: clean };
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

  const rawSegment = cleanPath.replace(/^\/+/, '').toLowerCase();
  const segment = rawSegment === 'contato' ? 'fale-conosco' : rawSegment;
  return {
    kind: 'tab',
    tab: segment || 'inicio',
    searchQuery: querySearch ? querySearch.trim() : null,
  };
}
