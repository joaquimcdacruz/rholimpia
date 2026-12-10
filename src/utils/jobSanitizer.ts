import type { Job } from '../types.ts';

const TEST_DESCRIPTION_PATTERNS = [
  /teste\s+de\s+vaga/i,
  /vaga\s+de\s+teste/i,
  /^teste[\s.!]*$/i,
];

const KNOWN_CONCAT_BENEFIT_SPLIT_RE =
  /(Vale[- ]alimenta[cç][aã]o|Vale[- ]transporte|Vale[- ]refei[cç][aã]o|Conv[eê]nio m[eé]dico(?:\s+e\s+odontol[oó]gico)?|Plano de sa[úu]de|Plano odontol[oó]gico|Seguro de vida|Cesta b[aá]sica|Bonifica[cç][aã]o|Comiss[aã]o|Treinamento|Plano de carreira|Day off|Aux[ií]lio educac[aã]o|Gympass|TotalPass)/gi;

/**
 * Unifies duplicated / legacy category aliases (Item 13).
 */
export function normalizeJobCategory(rawCategory?: string | null): string {
  const val = String(rawCategory || '').trim();
  if (!val) return 'Comércio e Serviços';
  const lower = val.toLowerCase();
  if (
    lower === 'restaurantes & bares' ||
    lower === 'restaurantes e bares' ||
    lower === 'bares e restaurantes'
  ) {
    return 'Restaurantes e Alimentação';
  }
  return val;
}

/**
 * Replaces European Portuguese "equipa" with Brazilian Portuguese "equipe" (Item 5)
 * and cleans trailing truncation artifacts.
 */
export function normalizeBrazilianPortugueseText(raw?: string | null): string {
  const text = String(raw || '');
  if (!text) return '';
  return text
    .replace(/\bequipa\b/g, 'equipe')
    .replace(/\bEquipa\b/g, 'Equipe')
    .replace(/\bEQUIPA\b/g, 'EQUIPE')
    .trim();
}

/**
 * Extracts embedded salary strings out of benefits arrays (e.g. "Salário: R$ 2.371,00")
 * and cleans broken / concatenated / truncated benefit items (Item 4).
 */
export function cleanBenefitsAndExtractSalary(
  rawBenefits: unknown,
  currentSalaryDisplay?: string | null
): { benefits: string[]; extractedSalaryDisplay: string } {
  const list: string[] = Array.isArray(rawBenefits)
    ? rawBenefits.map((item) => String(item ?? ''))
    : typeof rawBenefits === 'string'
      ? [rawBenefits]
      : [];

  let salaryCandidate = String(currentSalaryDisplay || '').trim();
  const mergedTokens: string[] = [];

  for (let i = 0; i < list.length; i++) {
    let token = normalizeBrazilianPortugueseText(list[i]);
    if (!token) continue;

    // Repair comma-split Brazilian currency like ["Salário: R$ 2.371", "00"] or ["R$ 2.371", "00"]
    const nextToken = i + 1 < list.length ? String(list[i + 1] ?? '').trim() : '';
    if (/^(?:Sal[aá]rio\s*:?\s*)?R\$\s*[\d.]+$/i.test(token) && /^\d{2}$/.test(nextToken)) {
      token = `${token},${nextToken}`;
      i += 1;
    }

    // Extract salary if mistakenly placed in benefits list
    const salaryMatch = token.match(/(?:Sal[aá]rio\s*:?\s*)?(R\$\s*[\d.]+(?:,\d{2})?)/i);
    if (salaryMatch && /^(?:Sal[aá]rio|Remunera[cç][aã]o|R\$)/i.test(token)) {
      if (!salaryCandidate || salaryCandidate.toLowerCase() === 'a combinar') {
        salaryCandidate = salaryMatch[1].replace(/\s+/g, ' ').trim();
      }
      continue;
    }

    // Fix known corrupted concatenated artifacts seen in production
    token = token
      .replace(/desenvolvimentoale-transporte/gi, 'Plano de desenvolvimento, Vale-transporte')
      .replace(/Otimo ambiente de trabalho/gi, 'Ótimo ambiente de trabalho');

    // Strip broken truncated stubs that end mid-word or with ellipsis
    if (
      /Experi[eê]ncia pr[aá]…*$/i.test(token) ||
      /^Aux[ií]lio Ed$/i.test(token) ||
      /^Otimo ambiente de\s*$/i.test(token) ||
      /^Ótimo ambiente de\s*$/i.test(token) ||
      token.endsWith('…') ||
      token.endsWith('...')
    ) {
      if (/Experi[eê]ncia pr[aá]/i.test(token)) {
        mergedTokens.push('Aprendizado e experiência prática na função');
      } else if (/^Aux[ií]lio Ed/i.test(token)) {
        mergedTokens.push('Auxílio Educação');
      } else if (/ambiente de\s*$/i.test(token)) {
        mergedTokens.push('Ótimo ambiente de trabalho');
      }
      continue;
    }

    // Split multiple known benefits concatenated without delimiter
    const withSplits = token
      .replace(KNOWN_CONCAT_BENEFIT_SPLIT_RE, '|$1')
      .split(/[|;\n]+/)
      .map((part) => part.trim().replace(/^,+|,+$/g, '').trim())
      .filter(Boolean);

    for (const part of withSplits) {
      if (part.length >= 2) {
        mergedTokens.push(part);
      }
    }
  }

  // Deduplicate preserving order (case-insensitive)
  const seen = new Set<string>();
  const cleaned: string[] = [];
  for (const item of mergedTokens) {
    const key = item.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      cleaned.push(item);
    }
  }

  return {
    benefits: cleaned,
    extractedSalaryDisplay: salaryCandidate || 'A combinar',
  };
}

/**
 * Normalizes and repairs legacy or broken job records before rendering or sitemap generation.
 */
export function sanitizePublicJob(job: Job): Job {
  const isCashierTestJob =
    job.id === 'vaga-1796318087927' ||
    TEST_DESCRIPTION_PATTERNS.some((re) => re.test(job.description || ''));

  const normalizedCategory = normalizeJobCategory(job.category);
  const normalizedSector = normalizeJobCategory(job.companySector);

  const rawBenefits =
    isCashierTestJob && (!job.benefits || job.benefits.length === 0)
      ? [
          'Vale-transporte',
          'Vale-alimentação',
          'Registro em carteira (CLT)',
          'Treinamento completo na função',
        ]
      : job.benefits;

  const { benefits: cleanedBenefits, extractedSalaryDisplay } = cleanBenefitsAndExtractSalary(
    rawBenefits,
    job.salaryDisplay
  );

  let description = normalizeBrazilianPortugueseText(job.description);
  let requirements = (job.requirements || []).map((r) => normalizeBrazilianPortugueseText(r)).filter(Boolean);
  let responsibilities = (job.responsibilities || [])
    .map((r) => normalizeBrazilianPortugueseText(r))
    .filter(Boolean);
  let schedule = normalizeBrazilianPortugueseText(job.schedule);

  if (isCashierTestJob) {
    description =
      'Oportunidade para atuar na frente de caixa com atendimento direto aos clientes, registro ágil de compras, recebimento de pagamentos em dinheiro, cartão e Pix, fechamento diário de caixa e organização do setor de atendimento.';
    if (responsibilities.length === 0) {
      responsibilities = [
        'Realizar a abertura, operação e fechamento diário do caixa com precisão',
        'Atender os clientes com cordialidade, agilidade e clareza na passagem dos produtos',
        'Processar pagamentos via dinheiro, cartões de débito/crédito, vale-alimentação e Pix',
        'Manter o posto de trabalho organizado e apoiar na conferência de mercadorias no PDV',
      ];
    }
    if (requirements.length === 0) {
      requirements = [
        'Ensino Médio completo',
        'Boa comunicação, atenção aos detalhes e facilidade com matemática básica',
        'Disponibilidade para atuação presencial e trabalho em equipe',
      ];
    }
    if (!schedule || /test/i.test(schedule)) {
      schedule = 'Escala 6x1 · Horário comercial a combinar na entrevista';
    }
  }

  return {
    ...job,
    title: normalizeBrazilianPortugueseText(job.title),
    companySector: normalizedSector,
    category: normalizedCategory,
    schedule,
    salaryDisplay: extractedSalaryDisplay,
    benefits: cleanedBenefits,
    description,
    requirements,
    responsibilities,
    vacanciesCount:
      typeof job.vacanciesCount === 'number' && Number.isFinite(job.vacanciesCount) && job.vacanciesCount >= 1
        ? Math.floor(job.vacanciesCount)
        : 1,
    isThirdPartyAnnouncement:
      typeof job.isThirdPartyAnnouncement === 'boolean'
        ? job.isThirdPartyAnnouncement
        : Boolean(
            (job.hiringCompany &&
              job.hiringCompany.trim() &&
              job.hiringCompany.trim().toLowerCase() !== job.company.trim().toLowerCase()) ||
              (job.company.trim().toLowerCase().includes('rh olímpia') &&
                !/portal\s+rh\s+ol[ií]mpia/i.test(job.title))
          ),
  };
}
