import type { ContractType, Job, JobCategory, WorkModality } from '../src/types.ts';

const BASE_URL = 'https://www.olimpia.sp.me-emprega.com';

interface RawMeEmpregaProps {
  id?: string;
  key?: string;
  title?: string;
  type?: string;
  description?: string;
  category?: string;
  subcategories?: string[];
  tags?: string[];
  level?: string;
  city?: string;
  state?: string;
  createdAt?: string;
  expiresIn?: string;
  isExpired?: boolean;
  cnh?: string;
  salary?: string;
  scheme?: string;
  itKnowledge?: string;
  companyName?: string;
  requirements?: string;
  benefits?: string;
  address?: {
    cep?: string;
    logradouro?: string;
  };
  options?: {
    listHighlight?: boolean;
    visualHighlight?: boolean;
  };
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\u00a0/g, ' ');
}

function stripTags(html: string): string {
  return decodeHtmlEntities(html.replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

function extractListItems(html: string): string[] {
  if (!html) return [];
  const liMatches = [...html.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)];
  if (liMatches.length > 0) {
    return liMatches.map((m) => stripTags(m[1])).filter(Boolean);
  }
  return html
    .split(/<\/p>|<br\s*\/?>|\n/i)
    .map((part) => stripTags(part))
    .filter(Boolean);
}

function parseDescriptionSections(html: string): {
  summary: string;
  sector: string;
  responsibilities: string[];
} {
  if (!html) {
    return { summary: 'Consulte os detalhes da oportunidade.', sector: '', responsibilities: [] };
  }

  let sector = '';
  const sectorMatch = html.match(
    /Segmento de atuação:[\s\S]*?<\/p>\s*<ul[^>]*>([\s\S]*?)<\/ul>/i
  );
  if (sectorMatch) {
    sector = extractListItems(sectorMatch[1]).join(' · ');
  }

  // Extract main description items before "Segmento de atuação" or "Local de Trabalho"
  const mainPart = html.split(/<p[^>]*>\s*<strong[^>]*>\s*(?:Segmento de atuação|Local de Trabalho)/i)[0] || html;
  const bullets = extractListItems(mainPart).filter(
    (line) => !/^Descrição da Vaga:?$/i.test(line)
  );

  const summary =
    bullets.length > 0
      ? bullets.join(' ')
      : stripTags(mainPart).replace(/^Descrição da Vaga:?\s*/i, '').trim() ||
        'Oportunidade aberta em Olímpia e região.';

  return {
    summary,
    sector,
    responsibilities: bullets.length > 1 ? bullets : [],
  };
}

function inferCategory(title: string, sector: string, description: string): JobCategory {
  const haystack = `${title} ${sector} ${description}`.toLowerCase();

  if (/caixa|operador de caixa|fiscal de caixa|empacotador/i.test(haystack)) {
    return 'Frente de Caixa';
  }
  if (/açougue|acougue|peixaria|desossador|balconista de carnes/i.test(haystack)) {
    return 'Açougue & Peixaria';
  }
  if (/padaria|padeiro|confeiteir|salgadeir|rotisseria|cozinha|lanchonete/i.test(haystack)) {
    return 'Padaria & Confeitaria';
  }
  if (/hortifr|flv|verdura|frutas|legumes/i.test(haystack)) {
    return 'Hortifrúti & FLV';
  }
  if (/gerente|subgerente|líder|lider|encarregad|supervisor|coordena/i.test(haystack)) {
    return 'Liderança & Gerência';
  }
  if (/repositor|mercearia|balconista|frios|laticínio|atendente|vendedor|loja/i.test(haystack)) {
    return 'Reposição & Mercearia';
  }
  if (/motorista|entregador|logística|logistica|estoque|almoxarif|expedição|cd\b|empilhadeira|carga/i.test(haystack)) {
    return 'Logística & CD';
  }
  if (/administrativ|financeiro|contábil|rh\b|recursos humanos|recepcionista|escritório|marketing|faturamento/i.test(haystack)) {
    return 'Administrativo & RH';
  }
  return 'Tecnologia & Manutenção';
}

function inferContractType(title: string, rawType: string, desc: string): ContractType {
  const haystack = `${title} ${rawType} ${desc}`.toLowerCase();
  if (/jovem aprendiz|aprendiz/i.test(haystack)) return 'Jovem Aprendiz';
  if (/estágio|estagio|estagiário|estagiario/i.test(haystack)) return 'Estágio';
  if (/temporário|temporario/i.test(haystack)) return 'Temporário';
  if (/\bpj\b|pessoa jurídica|autônomo|diarista/i.test(haystack)) return 'PJ';
  return 'CLT';
}

function inferModality(scheme: string, desc: string): WorkModality {
  const haystack = `${scheme} ${desc}`.toLowerCase();
  if (/home office|remoto|100% remoto/i.test(haystack)) return 'Remoto';
  if (/híbrido|hibrido/i.test(haystack)) return 'Híbrido';
  return 'Presencial';
}

function formatSalary(rawSalary: string | undefined): {
  salaryMin: number | null;
  salaryDisplay: string;
} {
  if (!rawSalary) return { salaryMin: null, salaryDisplay: 'A combinar' };
  const trimmed = rawSalary.trim();
  if (!trimmed || trimmed === '0' || trimmed === '0.00' || trimmed === '0,00') {
    return { salaryMin: null, salaryDisplay: 'A combinar' };
  }
  const normalized = Number(trimmed.replace(/[^\d.,]/g, '').replace(',', '.'));
  if (!Number.isNaN(normalized) && normalized > 0) {
    return {
      salaryMin: normalized,
      salaryDisplay: `R$ ${normalized.toLocaleString('pt-BR', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`,
    };
  }
  return { salaryMin: null, salaryDisplay: trimmed };
}

function extractBalancedObject(source: string, openBraceIndex: number): string | null {
  if (source[openBraceIndex] !== '{') return null;
  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let i = openBraceIndex; i < source.length; i++) {
    const ch = source[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === '\\' && inString) {
      escaped = true;
      continue;
    }
    if (ch === '"') {
      inString = !inString;
      continue;
    }
    if (inString) continue;

    if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) {
        return source.slice(openBraceIndex, i + 1);
      }
    }
  }
  return null;
}

function parsePropsFromHtml(html: string): RawMeEmpregaProps | null {
  const chunks = [...html.matchAll(/self\.__next_f\.push\(\[1,"([\s\S]*?)"\]\)/g)]
    .map((m) => {
      try {
        return JSON.parse(`"${m[1]}"`) as string;
      } catch {
        return m[1];
      }
    })
    .join('');

  const propsMarker = chunks.indexOf('{"props":{"id":');
  if (propsMarker !== -1) {
    const wrapperJson = extractBalancedObject(chunks, propsMarker);
    if (wrapperJson) {
      try {
        const parsed = JSON.parse(wrapperJson) as { props?: RawMeEmpregaProps };
        if (parsed.props) return parsed.props;
      } catch {
        // Fallback below
      }
    }
  }

  // Fallback to job-posting-schema JSON-LD inside chunks
  const ldIdx = chunks.indexOf('"@type":"JobPosting"');
  if (ldIdx !== -1) {
    const objStart = chunks.lastIndexOf('{', ldIdx);
    if (objStart !== -1) {
      const ldJson = extractBalancedObject(chunks, objStart);
      if (ldJson) {
        try {
          const ld = JSON.parse(ldJson) as {
            title?: string;
            description?: string;
            datePosted?: string;
            validThrough?: string;
            hiringOrganization?: { name?: string };
            jobLocation?: { address?: { addressLocality?: string; streetAddress?: string } };
          };
          return {
            title: ld.title,
            description: ld.description,
            createdAt: ld.datePosted,
            expiresIn: ld.validThrough,
            companyName: ld.hiringOrganization?.name,
            city: ld.jobLocation?.address?.addressLocality || 'Olímpia',
            address: { logradouro: ld.jobLocation?.address?.streetAddress || '' },
          };
        } catch {
          return null;
        }
      }
    }
  }

  return null;
}

async function fetchJobDetail(url: string): Promise<Job | null> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; EmpregaOlimpiaSync/1.0)',
      },
    });
    clearTimeout(timer);

    if (!res.ok) return null;
    const html = await res.text();
    const raw = parsePropsFromHtml(html);
    if (!raw || !raw.title) return null;
    if (raw.isExpired) return null;

    const { summary, sector, responsibilities } = parseDescriptionSections(raw.description || '');
    const requirements = extractListItems(raw.requirements || '');
    if (raw.cnh && raw.cnh.trim()) {
      requirements.push(`CNH: ${raw.cnh.trim()}`);
    }
    const benefits = extractListItems(raw.benefits || '');
    const { salaryMin, salaryDisplay } = formatSalary(raw.salary);

    const rawCompany =
      raw.companyName && raw.companyName !== '$undefined' && raw.companyName.trim().length > 0
        ? raw.companyName.trim()
        : 'Empresa confidencial';

    const keyMatch = url.match(/-(\d+)$/);
    const key = raw.key || (keyMatch ? keyMatch[1] : String(Date.now()));
    const title = raw.title.trim();
    const category = inferCategory(title, sector, summary);
    const contractType = inferContractType(title, raw.type || '', summary);
    const modality = inferModality(raw.scheme || '', summary);

    const featured = Boolean(raw.options?.listHighlight || raw.options?.visualHighlight);
    const neighborhood =
      raw.address?.logradouro && raw.address.logradouro.trim().length > 0
        ? raw.address.logradouro.trim()
        : 'Olímpia';

    return {
      id: `me-emprega-${key}`,
      sourceKey: key,
      sourceUrl: url,
      title,
      company: rawCompany,
      companySector: sector || category,
      companyVerified: rawCompany !== 'Empresa confidencial',
      city: raw.city?.trim() || 'Olímpia',
      neighborhood,
      category,
      contractType,
      modality,
      schedule: raw.scheme?.trim() || 'Horário comercial / a combinar',
      salaryMin,
      salaryMax: null,
      salaryDisplay,
      benefits,
      description: summary,
      requirements,
      responsibilities,
      status: 'Ativa',
      featured,
      planTier: featured ? 'Destaque 15d' : 'Gratuito',
      createdAt: raw.createdAt || new Date().toISOString(),
      expiresAt: raw.expiresIn || new Date(Date.now() + 14 * 86400000).toISOString(),
      applicantsCount: 0,
      viewsCount: 0,
    };
  } catch {
    return null;
  }
}

export async function fetchLiveJobsFromMeEmprega(limit = 100): Promise<{
  jobs: Job[];
  totalFoundInSitemap: number;
  syncedAt: string;
}> {
  const sitemapRes = await fetch(`${BASE_URL}/sitemap.xml`, {
    headers: { 'User-Agent': 'Mozilla/5.0 (compatible; EmpregaOlimpiaSync/1.0)' },
  });
  if (!sitemapRes.ok) {
    throw new Error(`Falha ao acessar sitemap (${sitemapRes.status})`);
  }

  const sitemapXml = await sitemapRes.text();
  const urls = [
    ...sitemapXml.matchAll(
      /<loc>(https:\/\/www\.olimpia\.sp\.me-emprega\.com\/vagas\/[^<]+)<\/loc>/g
    ),
  ].map((m) => m[1]);

  const targetUrls = urls.slice(0, limit);
  const results: Job[] = [];

  // Process in batches of 12 for fast & respectful parallel fetching
  const batchSize = 12;
  for (let i = 0; i < targetUrls.length; i += batchSize) {
    const batch = targetUrls.slice(i, i + batchSize);
    const batchResults = await Promise.all(batch.map((u) => fetchJobDetail(u)));
    for (const job of batchResults) {
      if (job) results.push(job);
    }
  }

  return {
    jobs: results,
    totalFoundInSitemap: urls.length,
    syncedAt: new Date().toISOString(),
  };
}
