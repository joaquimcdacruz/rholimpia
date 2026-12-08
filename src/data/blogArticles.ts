export interface BlogSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export type BlogCategory =
  | 'Currículo'
  | 'Mercado Regional'
  | 'Entrevistas'
  | 'Primeiro Emprego'
  | 'Direitos e Contratos'
  | 'Para Empresas';

export interface BlogArticle {
  slug: string;
  title: string;
  excerpt: string;
  category: BlogCategory;
  publishedAt: string;
  updatedAt: string;
  readingTime: string;
  author: string;
  keywords: string[];
  sections: BlogSection[];
  published?: boolean;
  isCloudSaved?: boolean;
}

export const BLOG_CATEGORIES: BlogCategory[] = [
  'Currículo',
  'Mercado Regional',
  'Entrevistas',
  'Primeiro Emprego',
  'Direitos e Contratos',
  'Para Empresas',
];

export const BLOG_ARTICLES: BlogArticle[] = [
  {
    slug: 'como-fazer-curriculo-campeao-olimpia',
    title: 'Como montar um currículo completo que chama atenção dos recrutadores em Olímpia e região',
    excerpt:
      'Veja o passo a passo prático para estruturar objetivo profissional, experiências, competências e dados de contato sem erros que eliminam sua candidatura logo na triagem.',
    category: 'Currículo',
    publishedAt: '2026-03-10',
    updatedAt: '2026-04-02',
    readingTime: '6 min de leitura',
    author: 'Equipe Editorial RH Olímpia',
    keywords: [
      'como fazer currículo',
      'currículo Olímpia',
      'modelo de currículo',
      'dicas de emprego',
    ],
    sections: [
      {
        heading: '1. Comece com dados atualizados e um objetivo claro',
        paragraphs: [
          'Na triagem inicial, o recrutador dedica poucos segundos para identificar quem é o candidato, onde ele mora e qual função procura. Um telefone com WhatsApp ativo, e-mail profissional e bairro/cidade corretos evitam que boas oportunidades sejam perdidas por falha de contato.',
          'Substitua frases genéricas como "à disposição da empresa" por um objetivo direto, indicando o cargo ou a área pretendida — por exemplo: "Atendente de Loja / Operador de Caixa" ou "Auxiliar Administrativo".',
        ],
        bullets: [
          'Confira se o número de WhatsApp tem DDD e está atualizado.',
          'Informe cidade e disponibilidade de horário ou deslocamento.',
          'Se tiver CNH ou condução própria, destaque de forma objetiva — muitas empresas da região valorizam esse detalhe.',
        ],
      },
      {
        heading: '2. Resumo profissional que mostra resultado e postura',
        paragraphs: [
          'Logo abaixo dos dados pessoais, escreva de 3 a 4 linhas resumindo sua trajetória ou seus principais pontos fortes. Quem já atuou no comércio, hotelaria, parques aquáticos ou indústria local pode citar anos de experiência, atendimento ao público, cumprimento de metas ou domínio de sistemas.',
          'Se estiver buscando recolocação em uma nova área, valorize habilidades transferíveis como organização, comunicação clara, pontualidade e facilidade para trabalhar em equipe.',
        ],
      },
      {
        heading: '3. Descreva suas experiências com clareza cronológica',
        paragraphs: [
          'Liste sempre da experiência mais recente para a mais antiga, informando nome da empresa, cargo ocupado, período (mês/ano de entrada e saída) e as principais atividades realizadas no dia a dia.',
          'Evite textos longos em bloco único. Pequenas frases objetivas mostrando o que você fazia tornam a leitura muito mais rápida tanto na tela do RH quanto no currículo impresso.',
        ],
      },
      {
        heading: '4. Revise antes de enviar ou imprimir',
        paragraphs: [
          'Erros de ortografia, campos em branco e informações desatualizadas passam impressão de descuido. No Meu Currículo do RH Olímpia, você pode acompanhar a barra de preenchimento, atualizar dados a qualquer hora pelo celular ou computador e gerar a versão pronta para impressão em PDF.',
        ],
      },
    ],
  },
  {
    slug: 'mercado-de-trabalho-olimpia-turismo-comercio-servicos',
    title: 'Mercado de trabalho em Olímpia e região: setores que mais contratam e tendências locais',
    excerpt:
      'Entenda como turismo, hotelaria, supermercados, varejo, saúde e logística impulsionam contratações em Olímpia, Severínia, Guaraci, Bebedouro, Barretos, Catanduva e Rio Preto.',
    category: 'Mercado Regional',
    publishedAt: '2026-03-14',
    updatedAt: '2026-04-02',
    readingTime: '5 min de leitura',
    author: 'Equipe Editorial RH Olímpia',
    keywords: [
      'empregos em Olímpia',
      'mercado de trabalho Olímpia',
      'vagas turismo hotelaria Olímpia',
      'vagas comércio Olímpia',
    ],
    sections: [
      {
        heading: 'Turismo, resorts e gastronomia em expansão contínua',
        paragraphs: [
          'Reconhecida nacionalmente pelo turismo de águas termais e parques aquáticos, Olímpia mantém demanda constante ao longo de todo o ano para profissionais de recepção, camareiras, cozinha, garçons, recreação, manutenção predial e atendimento ao visitante.',
          'Nos períodos de alta temporada, férias escolares e feriados prolongados, hotéis, pousadas, restaurantes e prestadores de serviços ampliam os processos seletivos com contratações efetivas e temporárias.',
        ],
      },
      {
        heading: 'Varejo alimentar, supermercados e comércio local',
        paragraphs: [
          'Redes supermercadistas e lojas tradicionais da cidade concentram grande volume de oportunidades operacionais e de liderança: operadores de caixa, repositores, açougueiros, padeiros, fiscais de loja, estoquistas e supervisores.',
          'Além do conhecimento técnico de cada setor, empresas varejistas buscam perfil acolhedor no atendimento ao cliente e facilidade para atuar em escalas comerciais.',
        ],
      },
      {
        heading: 'Integração regional entre cidades vizinhas',
        paragraphs: [
          'Muitos profissionais residem em cidades próximas — como Severínia, Guaraci, Cajobi, Bebedouro, Barretos, Catanduva e São José do Rio Preto — e trabalham na região. No mural do RH Olímpia, filtrar por cidade e modalidade ajuda tanto quem busca vaga perto de casa quanto quem aceita deslocamento intermunicipal.',
        ],
        bullets: [
          'Áreas administrativas e financeiras: faturamento, RH, compras e recepção clínica.',
          'Logística e agronegócio regional: motoristas CNH C/D/E, conferentes e auxiliares de produção.',
          'Serviços técnicos: eletricistas, mecânicos de refrigeração, TI e manutenção industrial.',
        ],
      },
    ],
  },
  {
    slug: 'guia-entrevista-de-emprego-presencial-e-online',
    title: 'Guia completo para entrevista de emprego: como se preparar e responder com segurança',
    excerpt:
      'Checklist prático para mandar bem desde a confirmação pelo WhatsApp até a conversa com o gestor, seja presencialmente na empresa ou por videochamada.',
    category: 'Entrevistas',
    publishedAt: '2026-03-19',
    updatedAt: '2026-04-02',
    readingTime: '6 min de leitura',
    author: 'Equipe Editorial RH Olímpia',
    keywords: [
      'entrevista de emprego',
      'perguntas de entrevista',
      'dicas de entrevista',
      'processo seletivo',
    ],
    sections: [
      {
        heading: 'Antes da entrevista: pesquise a empresa e confirme horário',
        paragraphs: [
          'Quando o RH chamar pelo WhatsApp ou telefone, responda com educação confirmando data, horário e endereço. Separe alguns minutos na véspera para conhecer o ramo de atuação da empresa, os principais produtos ou serviços e os requisitos descritos na vaga.',
          'Para entrevistas presenciais, planeje o trajeto para chegar com 10 a 15 minutos de antecedência. Em entrevistas online, teste câmera, microfone e conexão em um ambiente silencioso e bem iluminado.',
        ],
      },
      {
        heading: 'Perguntas frequentes e como responder com objetividade',
        paragraphs: [
          'A pergunta "Fale sobre você" não pede sua história de vida inteira: conecte suas experiências anteriores, cursos e qualidades aos desafios da vaga aberta.',
          'Quando perguntarem sobre pontos a melhorar, demonstre autoconhecimento citando algo real que você já está trabalhando para evoluir (por exemplo, aprofundar planilhas ou aprimorar a oratória).',
        ],
        bullets: [
          'Leve um exemplo concreto de problema que você ajudou a resolver no trabalho anterior.',
          'Evite falar mal de antigos empregadores ou colegas.',
          'Prepare uma pergunta inteligente para o final, como sobre a rotina da equipe ou os primeiros desafios do cargo.',
        ],
      },
      {
        heading: 'Postura profissional e acompanhamento após a conversa',
        paragraphs: [
          'Mantenha o celular no modo silencioso durante o atendimento, olhe com naturalidade para o entrevistador e seja transparente sobre disponibilidade de horários e pretensão salarial quando solicitado. Ao final, agradeça a oportunidade e acompanhe as atualizações pelo seu painel no portal.',
        ],
      },
    ],
  },
  {
    slug: 'jovem-aprendiz-e-primeiro-emprego-interior-paulista',
    title: 'Primeiro emprego e Jovem Aprendiz: como ingressar no mercado sem experiência prévia',
    excerpt:
      'Descubra o que colocar no currículo quando você ainda não teve registro em carteira e quais habilidades fazem diferença nas seleções de entrada.',
    category: 'Primeiro Emprego',
    publishedAt: '2026-03-23',
    updatedAt: '2026-04-02',
    readingTime: '5 min de leitura',
    author: 'Equipe Editorial RH Olímpia',
    keywords: [
      'jovem aprendiz Olímpia',
      'primeiro emprego',
      'estágio interior SP',
      'currículo sem experiência',
    ],
    sections: [
      {
        heading: 'Sem experiência formal não significa sem vivência',
        paragraphs: [
          'Empresas que abrem vagas de Jovem Aprendiz, estágio ou auxiliar júnior sabem que o candidato está dando os primeiros passos na carreira. Em vez de deixar o currículo vazio, valorize escolaridade em andamento ou concluída, cursos gratuitos de informática, atendimento ao cliente, trabalho voluntário ou participação em projetos escolares.',
        ],
      },
      {
        heading: 'Competências mais observadas em quem está começando',
        paragraphs: [
          'Na ausência de cargos anteriores, os avaliadores prestam atenção especial em comprometimento, vontade de aprender, pontualidade e facilidade com ferramentas digitais básicas (pacote Office, planilhas, comunicação escrita correta e organização).',
        ],
        bullets: [
          'Mantenha seu perfil completo com escola, turno em que estuda e disponibilidade no contraturno.',
          'Ative o filtro de contrato "Jovem Aprendiz" ou "Estágio" no mural de vagas do RH Olímpia.',
          'Use um e-mail com nome e sobrenome legíveis para transmitir seriedade desde o primeiro contato.',
        ],
      },
    ],
  },
  {
    slug: 'clt-pj-estagio-temporario-diferencas-contratos',
    title: 'CLT, Estágio, Jovem Aprendiz, Temporário e PJ: entenda as diferenças antes de se candidatar',
    excerpt:
      'Conheça as regras básicas, benefícios e características de cada regime de contratação exibido nos anúncios do RH Olímpia para escolher com mais consciência.',
    category: 'Direitos e Contratos',
    publishedAt: '2026-03-27',
    updatedAt: '2026-04-02',
    readingTime: '5 min de leitura',
    author: 'Equipe Editorial RH Olímpia',
    keywords: [
      'diferença CLT e PJ',
      'contrato temporário',
      'estágio remunerado',
      'regimes de contratação',
    ],
    sections: [
      {
        heading: 'CLT (Consolidação das Leis do Trabalho)',
        paragraphs: [
          'É o regime tradicional com registro em carteira assinada. Garante direitos como férias remuneradas acrescidas de um terço, 13º salário, FGTS, contribuição ao INSS, aviso prévio e eventuais benefícios oferecidos pela empresa (vale-alimentação, vale-transporte, convênio médico).',
        ],
      },
      {
        heading: 'Temporário, Estágio e Jovem Aprendiz',
        paragraphs: [
          'Vagas temporárias atendem picos sazonais ou substituições com prazo definido, mantendo proteção previdenciária e proporcionalidade de direitos — e muitas vezes resultam em efetivação conforme o desempenho.',
          'Já o Estágio (Lei nº 11.788/2008) vincula-se ao estudante regularmente matriculado com carga horária compatível com os estudos, enquanto o Jovem Aprendiz combina formação teórica e prática para jovens entre 14 e 24 anos.',
        ],
      },
      {
        heading: 'Prestação de Serviços (PJ)',
        paragraphs: [
          'Na contratação como Pessoa Jurídica (PJ), o profissional atua de forma autônoma emitindo nota fiscal por meio de CNPJ próprio (como MEI ou empresa constituída), com acordo comercial sobre escopo de entrega e honorários.',
        ],
      },
    ],
  },
  {
    slug: 'boas-praticas-anuncio-vagas-recrutamento-regional',
    title: 'Guia para empresas de Olímpia e região: como estruturar vagas claras e acelerar contratações',
    excerpt:
      'Dicas práticas para gestores de RH redigirem descrições objetivas, reduzirem candidaturas fora do perfil e organizarem o funil de triagem com agilidade.',
    category: 'Para Empresas',
    publishedAt: '2026-03-31',
    updatedAt: '2026-04-02',
    readingTime: '5 min de leitura',
    author: 'Equipe Editorial RH Olímpia',
    keywords: [
      'anunciar vagas em Olímpia',
      'recrutamento e seleção',
      'descrição de vaga',
      'gestão de currículos',
    ],
    sections: [
      {
        heading: 'Títulos diretos atraem candidatos aderentes',
        paragraphs: [
          'Evite títulos internos ou códigos que ninguém busca. Preferir "Assistente Administrativo – Faturamento" em vez de apenas "Assistente II" melhora a visibilidade da vaga nos buscadores e faz com que profissionais realmente compatíveis se candidatem.',
        ],
      },
      {
        heading: 'Separe requisitos indispensáveis de diferenciais',
        paragraphs: [
          'Quando uma vaga mistura exigências obrigatórias com conhecimentos desejáveis, bons candidatos acabam desistindo. Deixe claro o que é essencial (como CNH B ou disponibilidade para turnos) e o que conta como bônus.',
          'Sempre que possível, informe faixa salarial ou "a combinar" com transparência sobre benefícios, cidade, bairro e modelo de trabalho (presencial, híbrido ou remoto).',
        ],
        bullets: [
          'Responda candidatos na triagem pelo painel de controle para manter boa reputação empregadora.',
          'Mantenha os status das vagas atualizados (Ativa, Pausada ou Encerrada) evitando candidaturas em posições já preenchidas.',
          'Centralize convites e agendamentos de entrevista por WhatsApp diretamente a partir do perfil salvo.',
        ],
      },
    ],
  },
];

export function slugifyBlogTitle(input: string): string {
  const clean = input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 110);
  return clean.length >= 2 ? clean : `artigo-${Date.now()}`;
}

export function mergeBlogArticles(
  cloudArticles: BlogArticle[],
  includeDrafts = false
): BlogArticle[] {
  const bySlug = new Map<string, BlogArticle>();

  for (const base of BLOG_ARTICLES) {
    bySlug.set(base.slug.toLowerCase(), {
      ...base,
      published: true,
      isCloudSaved: false,
    });
  }

  for (const cloud of cloudArticles) {
    bySlug.set(cloud.slug.toLowerCase(), {
      ...cloud,
      published: cloud.published !== false,
      isCloudSaved: true,
    });
  }

  const all = Array.from(bySlug.values()).sort((a, b) =>
    (b.publishedAt || b.updatedAt).localeCompare(a.publishedAt || a.updatedAt)
  );

  return includeDrafts ? all : all.filter((a) => a.published !== false);
}

export function findBlogArticleBySlug(
  slug: string | null | undefined,
  articles: BlogArticle[] = BLOG_ARTICLES
): BlogArticle | null {
  if (!slug) return null;
  const clean = slug.trim().toLowerCase();
  return articles.find((a) => a.slug.toLowerCase() === clean) ?? null;
}
