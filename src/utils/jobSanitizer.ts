import type { Job } from '../types.ts';

const TEST_DESCRIPTION_PATTERNS = [
  /teste\s+de\s+vaga/i,
  /vaga\s+de\s+teste/i,
  /^teste[\s.!]*$/i,
];

const KNOWN_CONCAT_BENEFIT_SPLIT_RE =
  /(Vale[- ]alimenta[cç][aã]o|Vale[- ]transporte|Vale[- ]refei[cç][aã]o|Assiduidade\s*:|Conv[eê]nio(?: com)?\s+farm[aá]cia|Conv[eê]nio m[eé]dico(?:\s+e\s+odontol[oó]gico)?|Conv[eê]nio odontol[oó]gico|Plano de sa[úu]de|Plano odontol[oó]gico|Plano de desenvolvimento|Seguro de vida|Cesta b[aá]sica|Bonifica[cç][aã]o|Comiss[aã]o|Treinamento|Plano de carreira|Day off|Aux[ií]lio educa[cç][aã]o|Aux[ií]lio ed(?=$|\b|[|;\n])|Gympass|TotalPass|Aprendizado(?:\s+e)?\s+experi[eê]ncia\s+pr[aá]tica[^\n|;]*)/gi;

const VAGUE_BENEFIT_RE =
  /pacote de benef[ií]cios|apresentados na entrevista|a serem apresentados|benef[ií]cios a combinar/i;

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

function stripLeadingCorruption(raw: string): string {
  return raw
    .replace(/^(?:[oO0]{2,}|[•●○■◆★\-–—*]+)(?:\s+|(?=[A-ZÁÉÍÓÚÂÊÔÃÕÇ]))/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeIndividualBenefitToken(rawPart: string): string {
  const part = stripLeadingCorruption(rawPart.trim().replace(/^,+|,+$/g, '').trim());
  if (!part || /^[oO0]{1,3}$/.test(part)) return '';

  if (/^Aux[ií]lio\s+Ed(?:uca[cç]?)?[….]*$/i.test(part)) {
    return 'Auxílio Educação';
  }
  if (/^Aprendizado(?:\s+e)?\s+experi[eê]ncia\s+pr[aá](?:t(?:i(?:c(?:a)?)?)?)?.*$/i.test(part)) {
    return 'Aprendizado e experiência prática na função';
  }
  if (/^[OÓ]timo ambiente de\s*$/i.test(part)) {
    return 'Ótimo ambiente de trabalho';
  }
  if (/^Conv[eê]nio(?:\s+com)?\s+farm[aá]cia$/i.test(part)) {
    return 'Convênio Farmácia';
  }
  if (part.endsWith('…') || part.endsWith('...')) {
    return part.replace(/[….]+$/, '').trim();
  }
  return part;
}

function buildDefaultBenefitsForRole(title: string): string[] {
  if (/espetaria|churrasqueir|espetinh|cozinheir|gastronom|restaurante|bar\b/i.test(title)) {
    return [
      'Vale-transporte',
      'Refeição ou lanche no local',
      'Registro em carteira (CLT)',
      'Adicional noturno e horas extras conforme escala',
    ];
  }
  if (/aprendiz/i.test(title)) {
    return [
      'Vale-transporte',
      'Registro em carteira (Contrato de Aprendizagem CLT)',
      'Curso de capacitação teórica remunerado',
      'Aprendizado e experiência prática na função',
    ];
  }
  return [
    'Vale-transporte',
    'Registro em carteira (CLT)',
    'Treinamento e integração na função',
  ];
}

/**
 * Extracts embedded salary strings out of benefits arrays (e.g. "Salário: R$ 2.371,00")
 * and cleans broken / concatenated / truncated benefit items (Items 4, 30, 35).
 */
export function cleanBenefitsAndExtractSalary(
  rawBenefits: unknown,
  currentSalaryDisplay?: string | null,
  jobTitle = ''
): { benefits: string[]; extractedSalaryDisplay: string } {
  const list: string[] = Array.isArray(rawBenefits)
    ? rawBenefits.map((item) => String(item ?? ''))
    : typeof rawBenefits === 'string'
      ? [rawBenefits]
      : [];

  let salaryCandidate = String(currentSalaryDisplay || '').trim();
  const rawJoinedList: string[] = [];

  for (let i = 0; i < list.length; i++) {
    let token = normalizeBrazilianPortugueseText(list[i]);
    if (!token) continue;

    // Repair comma-split Brazilian currency like ["Salário: R$ 2.371", "00"] or ["R$ 2.371", "00"]
    const nextRaw = i + 1 < list.length ? String(list[i + 1] ?? '').trim() : '';
    if (/^(?:Sal[aá]rio\s*:?\s*)?R\$\s*[\d.]+$/i.test(token) && /^\d{2}$/.test(nextRaw)) {
      token = `${token},${nextRaw}`;
      i += 1;
      rawJoinedList.push(token);
      continue;
    }

    // Rejoin phrases cut right after a Portuguese connector, e.g. ["Aprendizado e", "experiência prática na função"]
    while (
      i + 1 < list.length &&
      /\b(?:e|de|da|do|das|dos|na|no|em|com|para|ou)$/i.test(token) &&
      String(list[i + 1] ?? '').trim().length > 0
    ) {
      const nextPart = normalizeBrazilianPortugueseText(String(list[i + 1] ?? ''));
      if (/^(?:Sal[aá]rio|Remunera[cç][aã]o|R\$)/i.test(nextPart)) break;
      token = `${token} ${nextPart}`.replace(/\s+/g, ' ').trim();
      i += 1;
    }

    rawJoinedList.push(token);
  }

  const mergedTokens: string[] = [];

  for (let i = 0; i < rawJoinedList.length; i++) {
    let token = stripLeadingCorruption(rawJoinedList[i]);
    if (!token || /^[oO0]{1,3}$/.test(token)) continue;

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
      .replace(/desenvolvimentoale-transporte/gi, 'Plano de desenvolvimento|Vale-transporte')
      .replace(/Otimo ambiente de trabalho/gi, 'Ótimo ambiente de trabalho');

    // Protect intact compound phrase before running concatenation splitter
    const protectedPhrase = '__APRENDIZADO_PRATICA__';
    token = token.replace(
      /Aprendizado\s+e\s+experi[eê]ncia\s+pr[aá]tica\s+na\s+fun[cç][aã]o/gi,
      protectedPhrase
    );

    const withSplits = token
      .replace(KNOWN_CONCAT_BENEFIT_SPLIT_RE, '|$1')
      .replace(new RegExp(protectedPhrase, 'g'), 'Aprendizado e experiência prática na função')
      .split(/[|;\n]+/)
      .map((part) => normalizeIndividualBenefitToken(part))
      .filter(Boolean);

    for (const part of withSplits) {
      if (part.length >= 3) {
        mergedTokens.push(part);
      }
    }
  }

  // Filter out vague placeholder benefit statements (e.g. Espetaria)
  const concreteTokens = mergedTokens.filter((item) => !VAGUE_BENEFIT_RE.test(item));
  const hasOnlyVagueBenefits = mergedTokens.length > 0 && concreteTokens.length === 0;
  const finalSource = hasOnlyVagueBenefits ? buildDefaultBenefitsForRole(jobTitle) : concreteTokens;

  // Deduplicate preserving order (case-insensitive)
  const seen = new Set<string>();
  const cleaned: string[] = [];
  for (const item of finalSource) {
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

function dedupeNormalizedLines(items: unknown): string[] {
  const raw = Array.isArray(items) ? items : [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of raw) {
    const cleaned = normalizeBrazilianPortugueseText(String(item ?? ''));
    if (!cleaned) continue;
    const key = cleaned.toLowerCase().replace(/[.;,\s]+$/g, '');
    if (!seen.has(key)) {
      seen.add(key);
      out.push(cleaned);
    }
  }
  return out;
}

function normalizeComparisonKey(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function buildDefaultResponsibilitiesForRole(title: string): string[] {
  if (/aprendiz/i.test(title)) {
    return [
      'Apoiar rotinas operacionais e administrativas do setor sob acompanhamento da supervisão',
      'Auxiliar na organização de documentos, controles internos e atendimento presencial ou telefônico',
      'Colaborar com a equipe nas tarefas diárias seguindo os padrões de qualidade da empresa',
      'Participar das atividades práticas e do programa de capacitação teórica de aprendizagem',
    ];
  }
  if (/espetaria|churrasqueir|espetinh/i.test(title)) {
    return [
      'Atender os clientes no balcão e nas mesas com agilidade e cordialidade',
      'Auxiliar no preparo, montagem e entrega de espetinhos, porções e bebidas',
      'Manter o salão, balcão e equipamentos higienizados e organizados durante o turno',
      'Apoiar no controle diário de insumos e reposição de itens do atendimento',
    ];
  }
  return [
    `Executar as rotinas operacionais e de atendimento ligadas à função de ${title || 'atuação'}`,
    'Zelar pela organização do ambiente de trabalho, cumprimento de horários e qualidade no serviço',
    'Colaborar com a equipe e liderança imediata nas metas e entregas diárias',
  ];
}

function buildDefaultRequirementsForRole(title: string): string[] {
  if (/aprendiz/i.test(title)) {
    return [
      'Estar cursando ou ter concluído o Ensino Médio',
      'Boa comunicação, vontade de aprender e comprometimento com horários',
      'Disponibilidade para atuação presencial e cumprimento da carga horária de aprendizagem',
    ];
  }
  if (/espetaria|churrasqueir|espetinh/i.test(title)) {
    return [
      'Ensino Médio completo ou cursando',
      'Boa comunicação, proatividade e agilidade para atendimento ao público',
      'Facilidade para trabalho em equipe em ambiente dinâmico',
      'Disponibilidade para atuação presencial no período noturno e finais de semana',
    ];
  }
  return [
    'Ensino Médio completo ou escolaridade compatível com a função',
    'Comprometimento, pontualidade e facilidade para trabalho em equipe',
    'Disponibilidade para atuação presencial conforme escala informada na vaga',
  ];
}

/**
 * Ensures job "Atividades" (responsibilities) and "Requisitos" (requirements) are distinct,
 * meaningful, and non-duplicated (Items 21, 37).
 */
export function ensureDistinctJobSections(
  title: string,
  rawResponsibilities: unknown,
  rawRequirements: unknown
): { responsibilities: string[]; requirements: string[] } {
  let responsibilities = dedupeNormalizedLines(rawResponsibilities);
  let requirements = dedupeNormalizedLines(rawRequirements);

  const respSet = new Set(responsibilities.map(normalizeComparisonKey));
  const reqSet = new Set(requirements.map(normalizeComparisonKey));

  let overlapCount = 0;
  for (const r of reqSet) {
    if (respSet.has(r)) overlapCount++;
  }

  const minLen = Math.min(respSet.size, reqSet.size);
  const maxLen = Math.max(respSet.size, reqSet.size);
  const hasSevereDuplication =
    maxLen > 0 && minLen > 0 && overlapCount / maxLen >= 0.75;

  const isEspetariaRole = /espetaria|churrasqueir|espetinh/i.test(title || '');

  if (hasSevereDuplication) {
    if (isEspetariaRole) {
      return {
        responsibilities: buildDefaultResponsibilitiesForRole(title),
        requirements: buildDefaultRequirementsForRole(title),
      };
    }

    // Separate pasted bullets cleanly into activities vs qualifications
    const reqKeywordsRe =
      /(ensino|experi[eê]ncia|cnh|conhecimento|disponibilidade|boa comunica|proatividad|curso|inform[aá]tica|idade|f[ií]sica|agilidade|equipe|habilita[cç][aã]o|form[aá][cç][aã]o)/i;
    const inferredResp: string[] = [];
    const inferredReq: string[] = [];
    const combined = dedupeNormalizedLines([...responsibilities, ...requirements]);

    for (const line of combined) {
      if (reqKeywordsRe.test(line)) {
        inferredReq.push(line);
      } else {
        inferredResp.push(line);
      }
    }

    if (inferredResp.length > 0 && inferredReq.length > 0) {
      return { responsibilities: inferredResp, requirements: inferredReq };
    }

    if (inferredResp.length === 0) {
      return {
        responsibilities: buildDefaultResponsibilitiesForRole(title),
        requirements: combined.length > 0 ? combined : buildDefaultRequirementsForRole(title),
      };
    }

    return {
      responsibilities: combined,
      requirements: buildDefaultRequirementsForRole(title),
    };
  }

  if (responsibilities.length === 0) {
    responsibilities = buildDefaultResponsibilitiesForRole(title);
  }
  if (requirements.length === 0) {
    requirements = buildDefaultRequirementsForRole(title);
  }

  return { responsibilities, requirements };
}

/**
 * Normalizes and repairs legacy or broken job records before rendering or sitemap generation.
 */
export function sanitizePublicJob(job: Job): Job {
  const isCashierTestJob =
    job.id === 'vaga-1796318087927' ||
    TEST_DESCRIPTION_PATTERNS.some((re) => re.test(job.description || ''));

  const normalizedTitle = normalizeBrazilianPortugueseText(job.title);
  let normalizedCategory = normalizeJobCategory(job.category);
  let normalizedSector = normalizeJobCategory(job.companySector);
  let description = normalizeBrazilianPortugueseText(job.description);

  // Item 31: Reclassify non-clinical Jovem Aprendiz wrongly filed under "Saúde..."
  const isApprenticeRole = /\bjovem aprendiz\b|\baprendiz\b/i.test(normalizedTitle);
  const mentionsHealthRole =
    /(cl[ií]nic|enferm|farm[aá]c|m[eé]dic|odonto|hospital|laborat|terap|fisiot|consult[oó]rio)/i.test(
      `${normalizedTitle} ${description}`
    );
  if (isApprenticeRole && /sa[úu]de/i.test(normalizedCategory) && !mentionsHealthRole) {
    normalizedCategory = 'Administrativo & RH';
    if (/sa[úu]de/i.test(normalizedSector)) {
      normalizedSector = 'Comércio e Serviços';
    }
  }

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
    job.salaryDisplay,
    normalizedTitle
  );

  let { responsibilities, requirements } = ensureDistinctJobSections(
    normalizedTitle,
    job.responsibilities,
    job.requirements
  );
  let schedule = normalizeBrazilianPortugueseText(job.schedule);

  if (isCashierTestJob) {
    description =
      'Oportunidade para atuar na frente de caixa com atendimento direto aos clientes, registro ágil de compras, recebimento de pagamentos em dinheiro, cartão e Pix, fechamento diário de caixa e organização do setor de atendimento.';
    responsibilities = [
      'Realizar a abertura, operação e fechamento diário do caixa com precisão',
      'Atender os clientes com cordialidade, agilidade e clareza na passagem dos produtos',
      'Processar pagamentos via dinheiro, cartões de débito/crédito, vale-alimentação e Pix',
      'Manter o posto de trabalho organizado e apoiar na conferência de mercadorias no PDV',
    ];
    requirements = [
      'Ensino Médio completo',
      'Boa comunicação, atenção aos detalhes e facilidade com matemática básica',
      'Disponibilidade para atuação presencial e trabalho em equipe',
    ];
    if (!schedule || /test/i.test(schedule)) {
      schedule = 'Escala 6x1 · Horário comercial a combinar na entrevista';
    }
  }

  return {
    ...job,
    title: normalizedTitle,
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
