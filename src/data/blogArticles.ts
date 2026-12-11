export interface BlogSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface BlogFaqItem {
  question: string;
  answer: string;
}

export type BlogCategory =
  | 'Currículo'
  | 'Mercado Regional'
  | 'Entrevistas'
  | 'Primeiro Emprego'
  | 'Direitos e Contratos'
  | 'Leis Trabalhistas'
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
  coverImage?: string;
  keywords: string[];
  sections: BlogSection[];
  faq?: BlogFaqItem[];
  published?: boolean;
  isCloudSaved?: boolean;
  cloudUpdatedAt?: string;
  hasFaqField?: boolean;
}

export const BLOG_CATEGORIES: BlogCategory[] = [
  'Currículo',
  'Mercado Regional',
  'Entrevistas',
  'Primeiro Emprego',
  'Direitos e Contratos',
  'Leis Trabalhistas',
  'Para Empresas',
];

export const BLOG_COVER_BY_CATEGORY: Record<BlogCategory, string> = {
  'Currículo': '/src/assets/images/blog_curriculo_preparo_1796925032414.jpg',
  'Mercado Regional': '/src/assets/images/blog_mercado_olimpia_1796925032452.jpg',
  'Entrevistas': '/src/assets/images/blog_entrevista_emprego_1796925033385.jpg',
  'Primeiro Emprego': '/src/assets/images/blog_qualificacao_digital_1796925034285.jpg',
  'Direitos e Contratos': '/src/assets/images/blog_leis_trabalhistas_1796925033470.jpg',
  'Leis Trabalhistas': '/src/assets/images/blog_leis_trabalhistas_1796925033470.jpg',
  'Para Empresas': '/src/assets/images/blog_gestao_rh_1796925033285.jpg',
};

const BLOG_CATEGORY_COVER_POOL: Record<BlogCategory, string[]> = {
  'Currículo': [
    '/src/assets/images/blog_curriculo_preparo_1796925032414.jpg',
    '/src/assets/images/blog_qualificacao_digital_1796925034285.jpg',
  ],
  'Mercado Regional': [
    '/src/assets/images/blog_mercado_olimpia_1796925032452.jpg',
    '/src/assets/images/sector_hospitality_resort_1796153001984.jpg',
    '/src/assets/images/sector_commerce_retail_1796153001936.jpg',
  ],
  'Entrevistas': [
    '/src/assets/images/blog_entrevista_emprego_1796925033385.jpg',
    '/src/assets/images/blog_curriculo_preparo_1796925032414.jpg',
  ],
  'Primeiro Emprego': [
    '/src/assets/images/blog_qualificacao_digital_1796925034285.jpg',
    '/src/assets/images/blog_entrevista_emprego_1796925033385.jpg',
  ],
  'Direitos e Contratos': [
    '/src/assets/images/blog_leis_trabalhistas_1796925033470.jpg',
    '/src/assets/images/blog_gestao_rh_1796925033285.jpg',
  ],
  'Leis Trabalhistas': [
    '/src/assets/images/blog_leis_trabalhistas_1796925033470.jpg',
    '/src/assets/images/blog_mercado_olimpia_1796925032452.jpg',
  ],
  'Para Empresas': [
    '/src/assets/images/blog_gestao_rh_1796925033285.jpg',
    '/src/assets/images/sector_agro_industry_1796153002602.jpg',
  ],
};

export const BLOG_COVER_PRESETS: Array<{ label: string; url: string }> = [
  { label: 'Mercado Regional', url: '/src/assets/images/blog_mercado_olimpia_1796925032452.jpg' },
  { label: 'Currículo', url: '/src/assets/images/blog_curriculo_preparo_1796925032414.jpg' },
  { label: 'Entrevistas', url: '/src/assets/images/blog_entrevista_emprego_1796925033385.jpg' },
  { label: 'Primeiro Emprego', url: '/src/assets/images/blog_qualificacao_digital_1796925034285.jpg' },
  { label: 'Leis Trabalhistas', url: '/src/assets/images/blog_leis_trabalhistas_1796925033470.jpg' },
  { label: 'Gestão e RH', url: '/src/assets/images/blog_gestao_rh_1796925033285.jpg' },
  { label: 'Turismo e Hotelaria', url: '/src/assets/images/sector_hospitality_resort_1796153001984.jpg' },
  { label: 'Comércio e Varejo', url: '/src/assets/images/sector_commerce_retail_1796153001936.jpg' },
  { label: 'Agroindústria', url: '/src/assets/images/sector_agro_industry_1796153002602.jpg' },
];

export function isSafeBlogCoverImageUrl(raw: unknown): boolean {
  const trimmed = String(raw || '').trim();
  if (!trimmed || trimmed.length > 260000) return false;
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://') || trimmed.startsWith('/')) {
    return true;
  }
  return /^data:image\/(png|jpeg|jpg|webp|gif);base64,[a-z0-9+/=\s]+$/i.test(trimmed);
}

export function resolveBlogCoverImage(
  category: BlogCategory,
  slug?: string,
  explicitCover?: string
): string {
  const trimmed = String(explicitCover || '').trim();
  if (isSafeBlogCoverImageUrl(trimmed)) {
    return trimmed;
  }
  const pool = BLOG_CATEGORY_COVER_POOL[category];
  if (pool && pool.length > 0 && slug) {
    let hash = 0;
    for (let i = 0; i < slug.length; i++) {
      hash = (hash * 31 + slug.charCodeAt(i)) >>> 0;
    }
    return pool[hash % pool.length];
  }
  return BLOG_COVER_BY_CATEGORY[category] || '/src/assets/images/blog_mercado_olimpia_1796925032452.jpg';
}

export const BLOG_ARTICLES: BlogArticle[] = [
  {
    slug: 'como-fazer-curriculo-campeao-olimpia',
    title: 'Como montar um currículo completo que chama atenção dos recrutadores em Olímpia e região',
    excerpt:
      'Guia passo a passo atualizado para estruturar dados de contato, objetivo profissional, experiências, competências, cursos e diferenciais locais sem cometer erros que eliminam sua candidatura na triagem.',
    category: 'Currículo',
    publishedAt: '2026-04-10',
    updatedAt: '2026-04-10',
    readingTime: '9 min de leitura',
    author: 'Equipe Editorial RH Olímpia',
    keywords: [
      'como fazer currículo',
      'currículo Olímpia',
      'modelo de currículo',
      'dicas de emprego Olímpia',
      'currículo grátis PDF',
      'triagem de currículos',
    ],
    sections: [
      {
        heading: '1. Cabeçalho e dados de contato que evitam perda de convite',
        paragraphs: [
          'Na triagem inicial, o recrutador ou sistema de seleção dedica entre 8 e 15 segundos para identificar quem é o candidato, onde ele mora e qual função procura. Em cidades do interior como Olímpia, Severínia, Guaraci, Cajobi e Bebedouro, um dos motivos mais comuns para perda de entrevista é telefone desatualizado, número sem WhatsApp ativo ou ausência da cidade de residência.',
          'Coloque apenas as informações realmente úteis para contato rápido e logístico: nome completo em destaque, cidade e bairro (ex.: Jardim Paulista — Olímpia/SP), telefone principal com DDD e WhatsApp verificado, um e-mail profissional com seu nome e sobrenome e, quando fizer sentido para a função, categoria de CNH ou disponibilidade de condução própria.',
          'Não é necessário incluir número de CPF, RG, título de eleitor, nome dos pais ou foto 3x4 no currículo padrão. Além de proteger seus dados pessoais conforme a LGPD, um cabeçalho limpo deixa o documento mais leve e foca a atenção do RH na sua qualificação.',
        ],
        bullets: [
          'Confirme se o número de WhatsApp informado aceita mensagens de desconhecidos e tem recado profissional.',
          'Informe bairro e cidade corretamente — muitas vagas em resorts, comércios e indústrias consideram rotas de transporte ou vale-transporte.',
          'Se possuir CNH A, B, C, D ou E ou veículo próprio, mencione de forma discreta no cabeçalho.',
          'Evite e-mails informais ou antigos com apelidos; crie um endereço simples como nome.sobrenome@gmail.com.',
        ],
      },
      {
        heading: '2. Objetivo profissional direto ao cargo desejado',
        paragraphs: [
          'Frases vagas como "À disposição da empresa" ou "Busco uma oportunidade para crescer profissionalmente" não ajudam o recrutador a encaixar você em uma vaga aberta. Quando chegam dezenas de currículos para processos simultâneos, quem especifica a função sai na frente.',
          'Escreva uma linha clara com o nome do cargo ou área de atuação compatível com a vaga anunciada. Se você tiver experiência em mais de uma frente — algo muito comum no comércio e na hotelaria local — cite funções próximas ou adapte uma versão do currículo para cada processo seletivo.',
        ],
        bullets: [
          'Exemplo administrativo: "Objetivo: Auxiliar Administrativo, Faturamento ou Recepção Clínica".',
          'Exemplo turismo e hotelaria: "Objetivo: Recepcionista de Hotel, Camareira ou Atendimento ao Hóspede".',
          'Exemplo comércio e logística: "Objetivo: Operador de Caixa, Repositor de Supermercado ou Conferente de Estoque".',
          'Exemplo primeiro emprego: "Objetivo: Jovem Aprendiz ou Auxiliar de Atendimento ao Cliente".',
        ],
      },
      {
        heading: '3. Resumo profissional: como condensar seus resultados em 4 linhas',
        paragraphs: [
          'Logo abaixo do objetivo, inclua um parágrafo curto apresentando seu tempo de atuação, os principais ambientes em que já trabalhou e suas competências práticas. Quem já atuou em hotéis, parques aquáticos, supermercados, clínicas ou escritórios da região pode destacar domínio de sistemas, atendimento em alta demanda ou cumprimento de metas.',
          'Se estiver mudando de área — por exemplo, saindo de vendas para funções administrativas ou de serviços gerais para logística —, conecte habilidades transferíveis como organização de rotinas, controle de estoque, comunicação clara, pontualidade e trabalho em equipe.',
        ],
        bullets: [
          'Cite sistemas ou ferramentas reais que domina (Excel, ERP, PDV/caixa, emissor de nota fiscal, WhatsApp Business).',
          'Inclua diferenciais práticos como disponibilidade para escala 6x1, turnos noturnos, feriados ou trabalho aos finais de semana quando aplicável.',
          'Evite adjetivos vazios em excesso ("dinâmico, proativo, perfeccionista"); prefira fatos concretos ("3 anos de experiência com atendimento em hotelaria de grande porte").',
        ],
      },
      {
        heading: '4. Experiências profissionais com ordem cronológica e ações concretas',
        paragraphs: [
          'Liste sempre da experiência mais recente para a mais antiga. Para cada empresa, informe nome do empregador, cidade, cargo ocupado, mês/ano de entrada e saída (ou "Atual") e de 3 a 5 tópicos curtos explicando o que você executava no dia a dia.',
          'Em vez de escrever apenas "Atendimento ao cliente", detalhe: "Atendimento presencial e via WhatsApp, conferência de documentos de check-in, lançamento de pedidos no sistema e fechamento diário de caixa". Esse nível de detalhe mostra domínio técnico e responde automaticamente às dúvidas da triagem.',
          'Teve experiências informais, trabalhos temporários de temporada, estágios ou atuação como autônomo/MEI? Elas contam muito na região, principalmente quando envolvem temporadas turísticas de julho, dezembro e janeiro. Descreva-as com clareza indicando que foi atuação temporária ou prestação de serviço.',
        ],
        bullets: [
          'Use verbos de ação no início dos tópicos: organizei, operei, conferi, atendi, reduzi, implantei.',
          'Nunca minta sobre datas ou funções — divergências são facilmente identificadas na entrevista ou na conferência da carteira digital.',
          'Para quem tem mais de 10 anos de carreira, concentre detalhes nas últimas 3 ou 4 empresas e resuma cargos muito antigos em uma linha.',
        ],
      },
      {
        heading: '5. Formação, cursos rápidos e qualificações complementares',
        paragraphs: [
          'Informe seu nível de escolaridade (Ensino Médio completo/em andamento, Técnico ou Superior) com instituição e ano de conclusão ou previsão de término. Em seguida, liste apenas cursos relevantes para o cargo pretendido.',
          'Cursos presenciais ou online do SENAC, SENAI, SEBRAE, ETEC e plataformas gratuitas reconhecidas — como Informática Básica, Excel, Atendimento ao Cliente, Manipulação de Alimentos, Boas Práticas em Hotelaria, Operador de Empilhadeira ou Primeiros Socorros — têm ótimo peso nas empresas de Olímpia e região.',
        ],
        bullets: [
          'Inclua ano e carga horária aproximada dos cursos principais.',
          'Se possuir certificações obrigatórias da função (NR-10, NR-35, MOPP, curso de empilhadeira, carteira de manipulador de alimentos), coloque em destaque.',
          'Informe nível real de idiomas (ex.: Inglês básico para recepção turística, Espanhol intermediário) sem exageros.',
        ],
      },
      {
        heading: '6. Formatação limpa, revisão ortográfica e geração em PDF',
        paragraphs: [
          'Um bom currículo deve caber em 1 ou 2 páginas com fonte legível (tamanho 10,5 a 12), espaçamento equilibrado e sem blocos gigantes de texto corrido. Fontes muito decorativas, fundos escuros ou gráficos de barras inventando porcentagens de habilidades costumam atrapalhar a leitura automática e impressões em preto e branco.',
          'No Meu Currículo do portal RH Olímpia, você preenche cada bloco guiado com barra de conclusão em tempo real, atualiza seus dados pelo celular sempre que concluir um curso ou mudar de telefone e pode imprimir ou salvar em PDF com diagramação limpa pronta para entrega digital ou presencial.',
        ],
      },
    ],
    faq: [
      {
        question: 'Preciso colocar foto no currículo para vagas em Olímpia?',
        answer:
          'Não é obrigatório e, na maioria dos processos seletivos modernos, recomenda-se enviar o currículo sem foto, a menos que a própria empresa solicite explicitamente na descrição da vaga. Quando usada, deve ser uma imagem nítida, com fundo neutro e postura profissional.',
      },
      {
        question: 'Devo incluir número de CPF, RG ou CNH no currículo?',
        answer:
          'Nunca coloque CPF, RG, título de eleitor ou endereço residencial completo com número de casa no currículo enviado em mural público ou por mensagem. Informe apenas cidade e bairro. Para a CNH, basta indicar a categoria (ex.: CNH B) caso seja útil ou exigida pela vaga — os documentos completos só devem ser entregues após a contratação.',
      },
      {
        question: 'Qual é o tamanho ideal do currículo?',
        answer:
          'Para quem está no início de carreira ou tem até 5 anos de experiência, 1 página bem organizada é o ideal. Profissionais com trajetória mais longa ou muitos cursos técnicos específicos podem usar até 2 páginas, desde que todas as informações tenham relação direta com a vaga.',
      },
      {
        question: 'Posso colocar trabalhos temporários ou de alta temporada no currículo?',
        answer:
          'Sim. Em Olímpia, vagas sazonais em parques aquáticos, hotéis, pousadas, restaurantes e eventos são experiências muito valorizadas porque mostram capacidade de adaptação rápida e ritmo intenso de atendimento. Basta indicar o período exato e mencionar que foi contratação temporária ou extra.',
      },
      {
        question: 'É melhor enviar currículo em PDF ou Word (.docx)?',
        answer:
          'Dê sempre preferência ao PDF quando enviar por e-mail ou WhatsApp, pois ele mantém exatamente o alinhamento, as fontes e a diagramação tanto no computador quanto no celular do recrutador. Ao se candidatar diretamente pelo portal RH Olímpia, seu currículo digital estruturado já chega padronizado para a empresa.',
      },
      {
        question: 'Devo colocar pretensão salarial no currículo?',
        answer:
          'Só informe pretensão salarial se o anúncio da vaga pedir expressamente. Quando precisar informar, pesquise a média praticada na cidade para a função e utilize uma faixa realista ou indique disponibilidade para negociação conforme pacote de benefícios.',
      },
    ],
  },
  {
    slug: 'mercado-de-trabalho-olimpia-turismo-comercio-servicos',
    title: 'Mercado de trabalho em Olímpia e região: setores que mais contratam e tendências locais',
    excerpt:
      'Mapeamento completo das oportunidades em turismo, hotelaria, parques aquáticos, supermercados, varejo, saúde, construção civil, agronegócio e logística entre Olímpia e cidades vizinhas.',
    category: 'Mercado Regional',
    publishedAt: '2026-04-20',
    updatedAt: '2026-04-20',
    readingTime: '8 min de leitura',
    author: 'Consultoria de Carreira RH Olímpia',
    keywords: [
      'empregos em Olímpia',
      'mercado de trabalho Olímpia',
      'vagas turismo hotelaria Olímpia',
      'vagas comércio Olímpia',
      'trabalho região de Rio Preto',
      'setores que contratam Olímpia',
    ],
    sections: [
      {
        heading: '1. Turismo, resorts, parques aquáticos e gastronomia',
        paragraphs: [
          'Reconhecida nacionalmente como um dos principais polos de turismo termal e entretenimento familiar do Brasil, Olímpia mantém demanda contínua por mão de obra qualificada e operacional em hotéis, resorts de multipropriedade, pousadas, parques temáticos e gastronomia.',
          'Além das funções de linha de frente — como recepção bilíngue ou de atendimento, camareiras, mensageiros, recreadores, salva-vidas, garçons, cozinheiros e auxiliares de cozinha —, o ecossistema turístico gera forte procura por áreas de suporte: compras, estoque de alimentos e bebidas, governança, reservas, atendimento comercial, marketing e manutenção predial.',
          'Nos meses de janeiro, fevereiro, julho, feriados prolongados e dezembro, há grande abertura de vagas temporárias com possibilidade real de efetivação para quem se destaca em assiduidade, hospitalidade e agilidade.',
        ],
        bullets: [
          'Diferenciais valorizados: experiência prévia com atendimento ao público, disponibilidade para escala 6x1 e trabalho em finais de semana/feriados.',
          'Qualificações úteis: cursos de boas práticas na manipulação de alimentos, informática para sistemas hoteleiros (PMS) e noções de inglês ou espanhol.',
        ],
      },
      {
        heading: '2. Varejo alimentar, supermercados e comércio tradicional',
        paragraphs: [
          'Com o crescimento populacional e o fluxo constante de turistas, supermercados, atacarejos, farmácias, lojas de vestuário, materiais de construção e concessionárias concentram grande parte das contratações mensais da cidade.',
          'As oportunidades abrangem tanto cargos operacionais de entrada — operador de caixa, repositor, empacotador, balconista de padaria, auxiliar de açougue e fiscal de prevenção de perdas — quanto posições especializadas e de gestão, como açougueiro profissional, padeiro, gerente de loja, comprador e vendedor comissionado.',
        ],
        bullets: [
          'Competências decisivas no varejo: simpatia no atendimento, cuidado com organização e validade de mercadorias e atenção no fechamento de caixa.',
          'No comércio de rua e shoppings locais, habilidades em vendas consultivas e atendimento pelo WhatsApp aumentam bastante os ganhos com comissões.',
        ],
      },
      {
        heading: '3. Saúde, clínicas, serviços administrativos e corporativos',
        paragraphs: [
          'A expansão de clínicas médicas, odontológicas, laboratórios, escritórios contábeis, imobiliárias e empresas de tecnologia ligadas ao turismo e ao setor imobiliário impulsiona vagas administrativas qualificadas em Olímpia.',
          'Cargos como recepcionista clínica, auxiliar de faturamento, assistente financeiro, analista de departamento pessoal, auxiliar de RH, suporte de TI e consultor imobiliário exigem boa redação, domínio de planilhas, organização de agendas e postura ética no atendimento ao cliente.',
        ],
      },
      {
        heading: '4. Indústria, agronegócio, construção civil e logística regional',
        paragraphs: [
          'A localização estratégica de Olímpia conecta o município diretamente a Severínia, Guaraci, Cajobi, Bebedouro, Barretos, Catanduva e São José do Rio Preto. Esse corredor movimenta usinas, agroindústrias, transportadoras, armazéns, obras residenciais e empreendimentos hoteleiros.',
          'Profissionais técnicos e operacionais têm alta empregabilidade na região: motoristas com CNH C/D/E, operadores de máquinas agrícolas e empilhadeiras, eletricistas prediais e industriais, mecânicos de refrigeração, soldadores, técnicos de segurança do trabalho, pedreiros, pintores e auxiliares de produção.',
        ],
        bullets: [
          'Em cidades vizinhas, muitas empresas oferecem fretado ou auxílio-combustível — vale conferir a seção de benefícios de cada anúncio.',
          'Manter cursos de normas regulamentadoras (NRs) e CNH em dia reduz muito o tempo de recolocação nos setores industrial e logístico.',
        ],
      },
      {
        heading: '5. Como acompanhar novas vagas e sair na frente na região',
        paragraphs: [
          'Processos seletivos no comércio e nos serviços costumam ser rápidos: muitas empresas iniciam as entrevistas nos primeiros 3 a 5 dias após a publicação do anúncio. Candidatar-se logo no início com o currículo completo aumenta muito suas chances de ser chamado.',
          'No portal RH Olímpia, você pode filtrar vagas por cidade, categoria, contrato e faixa salarial, salvar oportunidades para revisar com calma e acompanhar o status das suas candidaturas em tempo real pela Área do Candidato.',
        ],
      },
    ],
    faq: [
      {
        question: 'Quais meses têm mais contratações em Olímpia?',
        answer:
          'Embora haja vagas abertas durante todo o ano, os picos de contratação no turismo, hotelaria e comércio ocorrem entre maio e junho (para férias de julho) e entre outubro e dezembro (para alta temporada de verão e fim de ano). Já os setores administrativo, industrial e agronegócio costumam contratar com força no primeiro trimestre e entre março e agosto.',
      },
      {
        question: 'Moro em Severínia, Guaraci ou Cajobi. Consigo vaga em Olímpia?',
        answer:
          'Sim. É muito comum profissionais de cidades vizinhas trabalharem em Olímpia, especialmente em resorts, parques, supermercados e prestadoras de serviços. Informe sempre sua cidade atual, disponibilidade de horário e se possui transporte próprio ou depende de ônibus intermunicipal.',
      },
      {
        question: 'Quais áreas têm mais vagas sem exigir ensino superior?',
        answer:
          'Atendimento e vendas, reposição e caixa de supermercados, camareira e governança, auxiliar de cozinha e garçom, auxiliar de produção, portaria, limpeza, entregas e auxiliar de logística concentram grande volume de vagas exigindo Ensino Fundamental ou Médio completo.',
      },
      {
        question: 'O turismo exige falar outro idioma?',
        answer:
          'Na grande maioria das funções operacionais em hotéis e parques o português claro e cordial já atende perfeitamente. Conhecimentos básicos de inglês ou espanhol são um diferencial importante sobretudo para recepção hoteleira, reservas e atendimento VIP.',
      },
      {
        question: 'Como saber se uma vaga no portal aceita candidatos de outras cidades?',
        answer:
          'Verifique no anúncio os campos de cidade, modalidade (Presencial, Híbrido ou Remoto), turno e benefícios como auxílio-transporte ou fretado. Caso tenha disponibilidade para deslocamento diário, destaque essa informação logo no resumo do seu currículo.',
      },
    ],
  },
  {
    slug: 'guia-entrevista-de-emprego-presencial-e-online',
    title: 'Guia completo para entrevista de emprego: como se preparar e responder com segurança',
    excerpt:
      'Manual prático do convite pelo WhatsApp até o pós-entrevista: como pesquisar a empresa, responder às perguntas mais difíceis, se portar presencialmente ou por vídeo e evitar gafes eliminatórias.',
    category: 'Entrevistas',
    publishedAt: '2026-04-30',
    updatedAt: '2026-04-30',
    readingTime: '9 min de leitura',
    author: 'Equipe Editorial RH Olímpia',
    keywords: [
      'entrevista de emprego',
      'perguntas de entrevista',
      'dicas de entrevista',
      'processo seletivo Olímpia',
      'entrevista online',
      'como se comportar na entrevista',
    ],
    sections: [
      {
        heading: '1. Da confirmação pelo WhatsApp à pesquisa sobre a empresa',
        paragraphs: [
          'Sua avaliação começa antes mesmo da conversa presencial ou por vídeo: assim que o recrutador entrar em contato pelo WhatsApp, telefone ou e-mail, responda com cordialidade, ortografia clara e objetividade confirmando dia, horário e endereço.',
          'Separe de 15 a 30 minutos na véspera para pesquisar o perfil da empresa aqui no portal RH Olímpia e nas redes sociais oficiais. Entender o ramo de atuação, o público atendido e os requisitos listados no anúncio permite adaptar seus exemplos ao que o gestor realmente precisa resolver.',
        ],
        bullets: [
          'Salve o endereço exato e calcule o tempo de deslocamento considerando trânsito ou horários de ônibus.',
          'Releia a descrição da vaga e liste 3 experiências ou habilidades suas que combinam diretamente com os requisitos.',
          'Em caso de imprevisto grave que impeça o comparecimento, avise o recrutador com a maior antecedência possível.',
        ],
      },
      {
        heading: '2. Preparação para entrevista presencial vs. entrevista por vídeo',
        paragraphs: [
          'Na entrevista presencial, chegue entre 10 e 15 minutos antes do horário agendado — chegar muito cedo (40 minutos antes) pode atrapalhar a agenda do setor, e chegar atrasado passa má impressão logo no início. Escolha roupas limpas, discretas e adequadas ao ambiente da empresa (comércio/administrativo pede visual social casual; vagas operacionais aceitam jeans limpo e camisa neutra sem exageros).',
          'Nas entrevistas online (Google Meet, Zoom ou WhatsApp Vídeo), o cuidado técnico é parte da postura profissional: posicione a câmera na altura dos olhos, escolha um local silencioso, evite contraluz (ficar de costas para uma janela clara) e teste microfone e internet 15 minutos antes.',
        ],
        bullets: [
          'Coloque o celular no modo silencioso antes de entrar na sala ou iniciar a chamada.',
          'Leve uma cópia impressa do seu currículo e uma caneta em entrevistas presenciais.',
          'Mantenha postura atenta, olhe com naturalidade para o entrevistador e evite interromper perguntas.',
        ],
      },
      {
        heading: '3. Como responder às perguntas mais comuns com o método STAR',
        paragraphs: [
          'Muitos candidatos travam quando precisam falar de si ou relatar problemas resolvidos. Uma técnica simples e muito eficiente para organizar respostas é o método STAR: explique brevemente a Situação, a Tarefa sob sua responsabilidade, a Ação que você tomou e o Resultado alcançado.',
          'Para a clássica abertura "Fale um pouco sobre você", conte em até 2 minutos sua trajetória profissional focada no cargo da vaga: onde atuou recentemente, quais atividades dominava e o que motiva seu interesse nesta oportunidade.',
          'Quando perguntarem sobre defeitos ou pontos de melhoria, evite clichês como "sou perfeccionista demais". Escolha uma habilidade real em evolução — como organizar melhor o tempo com planilhas ou melhorar a desenvoltura para falar em público — e mostre o que você já está fazendo para desenvolvê-la.',
        ],
        bullets: [
          '"Por que saiu do último emprego?" — Seja honesto e objetivo, sem atacar ex-chefes ou colegas (ex.: encerramento de contrato, mudança de turno ou busca por crescimento).',
          '"Qual sua pretensão salarial?" — Se o valor não estiver no anúncio, responda com uma faixa coerente com o mercado regional ou confirme alinhamento à política da vaga.',
          '"Por que devemos contratar você?" — Conecte sua experiência prática, disponibilidade e comprometimento às necessidades diárias do cargo.',
        ],
      },
      {
        heading: '4. Boas perguntas para fazer ao recrutador no final',
        paragraphs: [
          'Quando o entrevistador pergunta "Você tem alguma dúvida?", responder apenas "Não, tudo certo" pode parecer desinteresse. Fazer uma ou duas perguntas bem pensadas demonstra atenção, maturidade profissional e interesse genuíno pela rotina do trabalho.',
        ],
        bullets: [
          '"Como costuma ser um dia típico de trabalho nessa função?"',
          '"Quais serão os principais desafios nos primeiros 90 dias de contratação?"',
          '"Qual é a previsão de retorno sobre as próximas etapas do processo seletivo?"',
        ],
      },
      {
        heading: '5. Erros que mais eliminam candidatos e o que fazer depois',
        paragraphs: [
          'Falar mal de antigos empregadores, dar respostas monossilábicas ("sim", "não", "tanto faz"), esconder indisponibilidade real de horário que depois inviabiliza a escala ou mentir sobre conhecimentos técnicos estão entre as causas mais rápidas de reprovação.',
          'Após a entrevista, envie uma breve mensagem de agradecimento caso o contato tenha ocorrido pelo WhatsApp ou e-mail do RH, mantenha o celular acessível para eventuais testes práticos e acompanhe as atualizações pela sua Área do Candidato.',
        ],
      },
    ],
    faq: [
      {
        question: 'Com quantos minutos de antecedência devo chegar à entrevista presencial?',
        answer:
          'O ideal é chegar entre 10 e 15 minutos antes do horário marcado. Isso garante tempo para passar pela portaria, se acalmar e preencher eventual ficha cadastral sem atrasar ou pressionar a rotina de quem vai entrevistar você.',
      },
      {
        question: 'Como responder por que saí do último emprego se fui demitido?',
        answer:
          'Responda com transparência, equilíbrio e sem ressentimento. Explique de forma breve se houve reestruturação, corte de custos, encerramento de temporada ou falta de alinhamento com o perfil esperado naquele momento, destacando o que você aprendeu com a experiência.',
      },
      {
        question: 'Qual roupa devo vestir para uma entrevista de emprego em Olímpia?',
        answer:
          'Adapte ao segmento da empresa, sempre priorizando limpeza e discrição. Para escritórios, clínicas e atendimento hoteleiro, camisa ou blusa social/casual alinhada e calça discreta funcionam muito bem. Para vagas operacionais, logística ou produção, calça jeans sem rasgos, camiseta lisa e calçado fechado são adequados.',
      },
      {
        question: 'Posso perguntar sobre salário e benefícios na primeira entrevista?',
        answer:
          'Sim, desde que no momento oportuno — geralmente na segunda metade da conversa ou quando o próprio recrutador abrir espaço para dúvidas ou falar da proposta da vaga. Faça a pergunta de forma educada após demonstrar interesse e compreensão sobre as responsabilidades do cargo.',
      },
      {
        question: 'Quanto tempo devo esperar por um retorno após a entrevista?',
        answer:
          'Os prazos variam de 2 dias a 2 semanas conforme o porte da empresa e o número de entrevistados. Se o prazo combinado pelo recrutador já tiver passado, você pode enviar uma mensagem educada reforçando seu interesse e perguntando se há atualização sobre o processo.',
      },
    ],
  },
  {
    slug: 'jovem-aprendiz-e-primeiro-emprego-interior-paulista',
    title: 'Primeiro emprego e Jovem Aprendiz: como ingressar no mercado sem experiência prévia',
    excerpt:
      'Descubra passo a passo como montar um currículo convincente sem carteira assinada, entender as regras do Jovem Aprendiz e do Estágio e se destacar nas seleções iniciais da região.',
    category: 'Primeiro Emprego',
    publishedAt: '2026-05-10',
    updatedAt: '2026-05-10',
    readingTime: '8 min de leitura',
    author: 'Equipe Editorial RH Olímpia',
    keywords: [
      'jovem aprendiz Olímpia',
      'primeiro emprego',
      'estágio interior SP',
      'currículo sem experiência',
      'vagas para jovens Olímpia',
      'lei da aprendizagem',
    ],
    sections: [
      {
        heading: '1. Como preencher o currículo quando você ainda não trabalhou com registro',
        paragraphs: [
          'Quem nunca teve emprego formal costuma achar que não tem nada para colocar no currículo, mas isso não é verdade. Empresas que divulgam vagas de Jovem Aprendiz, estágio ou auxiliar júnior já esperam candidatos sem experiência anterior na carteira — o que elas procuram é potencial, iniciativa e base escolar ou técnica.',
          'Substitua a seção de experiências formais por vivências concretas: escolaridade detalhada (série/ano, escola e turno em que estuda), cursos gratuitos presenciais ou online, trabalhos voluntários, participação em feiras escolares, grêmios, esportes em equipe ou apoio ocasional em negócios da família.',
        ],
        bullets: [
          'Informe sempre o turno em que estuda (manhã, tarde ou noite) para o RH saber sua disponibilidade imediata no contraturno.',
          'Cite ferramentas digitais que você já usa com facilidade: Word, Excel básico, Google Docs, apresentação de slides e atendimento digital.',
          'Destaque atividades extracurriculares que demonstrem responsabilidade, como organização de eventos escolares ou monitoria.',
        ],
      },
      {
        heading: '2. Diferença entre Jovem Aprendiz, Estágio e Primeiro Emprego CLT',
        paragraphs: [
          'Entender cada modalidade evita candidaturas em vagas para as quais você não atende aos critérios legais. O programa Jovem Aprendiz (Lei nº 10.097/2000) é voltado para jovens de 14 a 24 anos (sem limite máximo para pessoas com deficiência), com carteira assinada, jornada reduzida de 4 a 6 horas e curso teórico obrigatório em instituição parceira (como SENAI, SENAC ou CIEE).',
          'O Estágio (Lei nº 11.788/2008) exige matrícula ativa e frequência regular no Ensino Médio, Técnico ou Superior compatível com a vaga, com bolsa-auxílio, auxílio-transporte e recesso remunerado. Já as vagas de Primeiro Emprego CLT (como atendente júnior, empacotador, auxiliar de loja ou recepcionista) seguem a jornada padrão para quem tem a partir de 16 ou 18 anos conforme a função.',
        ],
        bullets: [
          'Menores de 18 anos não podem trabalhar em horário noturno (após as 22h) nem em atividades perigosas ou insalubres.',
          'No Jovem Aprendiz, você recebe salário proporcional às horas, FGTS (2%), férias coincidentes com as escolares e vale-transporte.',
          'Use os filtros do mural de vagas do RH Olímpia para buscar diretamente por "Jovem Aprendiz" ou "Estágio".',
        ],
      },
      {
        heading: '3. Documentos básicos que vale deixar separados desde já',
        paragraphs: [
          'Muitas vagas iniciais contratam com rapidez para início imediato. Quem já deixa os documentos regulares e digitalizados no celular ganha agilidade na hora da aprovação.',
        ],
        bullets: [
          'CPF e RG atualizados e em bom estado de conservação.',
          'Carteira de Trabalho Digital (aplicativo oficial no celular ligado ao Gov.br).',
          'Declaração de matrícula ou histórico escolar atualizado fornecido pela secretaria da escola ou faculdade.',
          'Comprovante de residência atualizado e título de eleitor (para maiores de 18 anos) ou certificado de reservista (homens no ano em que completam 18 anos).',
        ],
      },
      {
        heading: '4. Comportamentos que mais impressionam em entrevistas de entrada',
        paragraphs: [
          'Como os concorrentes também têm pouca ou nenhuma experiência profissional, a seleção costuma decidir pela postura durante a entrevista ou dinâmica em grupo.',
          'Demonstrar educação ao cumprimentar, responder com clareza sem depender de pais ou acompanhantes falando por você, mostrar curiosidade saudável sobre o funcionamento da empresa e provar compromisso com horários colocam você muito à frente da média.',
        ],
        bullets: [
          'Evite levar acompanhantes para dentro da sala de entrevista — se for menor e precisar ir acompanhado até o local, peça que aguardem na recepção.',
          'Revise a escrita ao responder mensagens de WhatsApp da empresa: evite gírias, abreviações excessivas ("vc", "blz", "pq") e áudios longos sem necessidade.',
          'Mostre vontade genuína de aprender o trabalho desde as tarefas simples até rotinas mais complexas.',
        ],
      },
    ],
    faq: [
      {
        question: 'Com quantos anos posso começar a trabalhar como Jovem Aprendiz?',
        answer:
          'A legislação brasileira permite o ingresso no programa Jovem Aprendiz a partir dos 14 anos até os 24 anos incompletos, desde que o jovem esteja matriculado no Ensino Fundamental ou Médio (ou já tenha concluído o Ensino Médio). Para pessoas com deficiência (PcD), não há idade máxima.',
      },
      {
        question: 'Qual é o salário e a carga horária de um Jovem Aprendiz?',
        answer:
          'A jornada costuma ser de 4 a 6 horas diárias (no máximo 6 horas para quem ainda não concluiu o Ensino Fundamental), sempre compatível com o horário escolar. A remuneração é calculada com base no salário-mínimo/hora ou piso da categoria proporcional às horas trabalhadas (incluindo os dias de curso teórico), além de vale-transporte, 13º salário, férias e FGTS.',
      },
      {
        question: 'Posso trabalhar sem ter experiência nenhuma no currículo?',
        answer:
          'Sim. Vagas de Jovem Aprendiz, estágio e cargos operacionais ou de atendimento júnior em supermercados, lojas, hotéis e escritórios frequentemente aceitam candidatos sem experiência anterior, avaliando escolaridade, cursos livres, comunicação e interesse em aprender.',
      },
      {
        question: 'Quais cursos gratuitos ajudam a conseguir o primeiro emprego mais rápido?',
        answer:
          'Cursos básicos de Informática (Word, Excel e digitação), Atendimento ao Cliente, Rotinas Administrativas, Comunicação Empresarial e Boas Práticas no Comércio/Turismo (disponíveis gratuitamente pelo SENAC, SENAI, SEBRAE e escolas técnicas da região) aumentam muito as chances de ser chamado para entrevistas.',
      },
      {
        question: 'Preciso ter Carteira de Trabalho física para me candidatar?',
        answer:
          'Não. Hoje a Carteira de Trabalho é digital (CTPS Digital), vinculada automaticamente ao seu CPF pelo aplicativo do Governo Federal. Basta baixar o app oficial e conferir seus dados antes de participar das seleções.',
      },
    ],
  },
  {
    slug: 'clt-pj-estagio-temporario-diferencas-contratos',
    title: 'CLT, Estágio, Jovem Aprendiz, Temporário e PJ: entenda as diferenças antes de se candidatar',
    excerpt:
      'Compare direitos trabalhistas, benefícios, carga horária, emissão de nota fiscal e regras legais de cada modelo de contratação exibido no portal RH Olímpia antes de aceitar uma proposta.',
    category: 'Direitos e Contratos',
    publishedAt: '2026-05-20',
    updatedAt: '2026-05-20',
    readingTime: '8 min de leitura',
    author: 'Consultoria de Carreira RH Olímpia',
    keywords: [
      'diferença CLT e PJ',
      'contrato temporário',
      'estágio remunerado',
      'regimes de contratação',
      'direitos CLT',
      'trabalho temporário lei',
    ],
    sections: [
      {
        heading: '1. CLT (Consolidação das Leis do Trabalho) e contrato de experiência',
        paragraphs: [
          'É o modelo mais tradicional de emprego formal no Brasil, com registro na Carteira de Trabalho Digital desde o primeiro dia. Na maioria das empresas, os primeiros 45 ou 90 dias funcionam como contrato de experiência (podendo ser prorrogado uma única vez até completar o limite total de 90 dias).',
          'Durante todo o vínculo CLT — inclusive no período de experiência — o trabalhador tem garantidos direitos como salário mensal mínimo ou piso sindical, férias anuais acrescidas de 1/3, 13º salário proporcional, depósitos mensais de 8% no FGTS, contribuição ao INSS, seguro-desemprego (conforme tempo trabalhado), aviso prévio e adicionais quando aplicáveis (hora extra, noturno, insalubridade ou periculosidade).',
        ],
        bullets: [
          'Vale-transporte é direito previsto em lei quando o trabalhador utiliza transporte coletivo (com desconto máximo de até 6% do salário-base).',
          'Benefícios como vale-alimentação, vale-refeição, plano de saúde e convênio farmácia variam conforme convenção coletiva ou política de cada empresa.',
          'A jornada padrão integral costuma ser de até 44 horas semanais (ex.: 8h diárias de segunda a sexta e 4h aos sábados, ou escalas 6x1 / 12x36 autorizadas).',
        ],
      },
      {
        heading: '2. Trabalho Temporário (Lei nº 6.019/1974)',
        paragraphs: [
          'Muito utilizado em Olímpia e região em períodos de férias escolares, festas de fim de ano, colheitas ou substituição de colaboradores afastados, o contrato temporário pode durar até 180 dias (prorrogáveis por mais 90 dias em casos específicos) e costuma ser intermediado por agência autorizada ou diretamente conforme o enquadramento legal.',
          'Mesmo com prazo determinado, o trabalhador temporário tem registro formal e recebe remuneração equivalente aos empregados da mesma função, férias proporcionais + 1/3, 13º proporcional, FGTS, INSS e horas extras. Na prática local, bom desempenho no temporário é uma das portas mais rápidas para efetivação em CLT.',
        ],
      },
      {
        heading: '3. Estágio (Lei nº 11.788/2008) e Jovem Aprendiz',
        paragraphs: [
          'Embora ambos sejam voltados a quem está estudando ou começando, suas regras são bem diferentes. O Estágio não gera vínculo empregatício CLT: exige termo de compromisso assinado entre estudante, empresa e escola/faculdade, jornada limitada a até 6 horas diárias (30h semanais) para ensino médio, técnico ou superior, bolsa-auxílio (no estágio não obrigatório), auxílio-transporte e recesso remunerado de 30 dias a cada 12 meses.',
          'Já o Jovem Aprendiz tem registro em carteira como contrato de aprendizagem especial (até 2 anos de duração), vinculação obrigatória a um programa de formação profissional, FGTS de 2% e direito a 13º salário e férias.',
        ],
      },
      {
        heading: '4. Prestação de Serviços como Pessoa Jurídica (PJ / MEI)',
        paragraphs: [
          'Na contratação como PJ, não há relação de emprego CLT: você atua como empresa prestadora de serviços (usando CNPJ próprio, como MEI — respeitando as atividades permitidas e teto anual — ou ME), assina um contrato comercial de prestação de serviços, emite nota fiscal pelos valores combinados e arque com seus próprios tributos, previdência e férias.',
          'Por não haver FGTS, 13º salário, férias pagas pelo contratante ou seguro-desemprego, o valor mensal negociado em contratos PJ precisa compensar esses custos e impostos — geralmente recomenda-se avaliar se o valor bruto cobre ao menos 30% a 40% acima de um salário CLT equivalente, além de verificar autonomia de horários e regras claras de entrega.',
        ],
        bullets: [
          'Nunca assine contrato PJ sem ler prazos de pagamento, multas rescisórias, obrigações fiscais e escopo exato dos serviços.',
          'Se houver subordinação direta idêntica à de empregado CLT, cumprimento rígido de ponto e exclusividade forçada sem autonomia, fique atento às implicações legais antes de aceitar.',
        ],
      },
      {
        heading: '5. Checklist antes de aceitar uma proposta de emprego',
        paragraphs: [
          'Antes de assinar qualquer documento ou pedir demissão de outro trabalho, esclareça todos os pontos objetivos com o RH ou gestor responsável pela vaga.',
        ],
        bullets: [
          'Confirme o tipo de contrato (CLT efetivo, experiência, temporário, estágio, aprendiz ou PJ), salário bruto/líquido e dia de pagamento.',
          'Verifique a jornada exata (horário de entrada, intervalo de almoço, sábados, domingos ou feriados) e escala adotada.',
          'Pergunte claramente quais descontos existem em folha (vale-transporte, vale-alimentação, plano de saúde) e a partir de quando valem os benefícios.',
        ],
      },
    ],
    faq: [
      {
        question: 'No contrato de experiência CLT eu já tenho carteira assinada e recebo FGTS?',
        answer:
          'Sim. A empresa deve registrar sua Carteira de Trabalho Digital desde o primeiro dia do contrato de experiência, recolher INSS e FGTS mensalmente e pagar proporcional de 13º salário e férias caso ocorra encerramento ao final ou antes do prazo.',
      },
      {
        question: 'Qual a diferença principal entre contrato temporário e contrato de experiência?',
        answer:
          'O contrato de experiência dura no máximo 90 dias e já nasce como fase inicial de um contrato CLT por prazo indeterminado. O contrato temporário (Lei nº 6.019/1974) serve para picos de demanda sazonais ou substituições transitórias, podendo durar até 180 dias (+90 de prorrogação), sem multa de 40% do FGTS no encerramento previsto.',
      },
      {
        question: 'Posso ser contratado como PJ usando MEI para qualquer profissão?',
        answer:
          'Não. O MEI possui uma lista oficial de atividades permitidas (CNAEs) — diversas profissões regulamentadas (como médicos, advogados, engenheiros, contadores ou psicólogos) não podem se enquadrar como MEI, exigindo outro formato societário como SLU ou LTDA. Além disso, o PJ pressupõe autonomia de prestação de serviço, não relação disfarçada de emprego subordinado.',
      },
      {
        question: 'Estagiário tem direito a férias e 13º salário?',
        answer:
          'Estagiário não recebe 13º salário nem FGTS porque não é regido pela CLT. Contudo, a Lei do Estágio garante direito a um período de recesso de 30 dias a cada 12 meses de estágio (ou proporcional ao tempo trabalhado), que deve ser remunerado sempre que o estagiário receber bolsa-auxílio.',
      },
      {
        question: 'Se eu pedir demissão durante o contrato de experiência, preciso cumprir aviso prévio?',
        answer:
          'Em regra não há aviso prévio tradicional de 30 dias no contrato de experiência, mas se houver cláusula assecuratória ou dependendo do modelo acordado, o desligamento antecipado sem justa causa pelo empregado pode gerar desconto indenizatório de até metade dos dias restantes do contrato, caso a empresa comprove prejuízo ou conforme previsão contratual.',
      },
    ],
  },
  {
    slug: 'boas-praticas-anuncio-vagas-recrutamento-regional',
    title: 'Guia para empresas de Olímpia e região: como estruturar vagas claras e acelerar contratações',
    excerpt:
      'Boas práticas para gestores, comerciantes e equipes de RH redigirem anúncios completos, atraírem candidatos alinhados, reduzirem faltas em entrevistas e organizarem a triagem no portal.',
    category: 'Para Empresas',
    publishedAt: '2026-05-30',
    updatedAt: '2026-05-30',
    readingTime: '9 min de leitura',
    author: 'Equipe Editorial RH Olímpia',
    keywords: [
      'anunciar vagas em Olímpia',
      'recrutamento e seleção',
      'descrição de vaga',
      'gestão de currículos',
      'contratar funcionários Olímpia',
      'reduzir turnover',
    ],
    sections: [
      {
        heading: '1. Use títulos diretos, pesquisáveis e com localização exata',
        paragraphs: [
          'O título é o primeiro filtro da vaga e o principal fator para que ela seja encontrada tanto dentro do mural do RH Olímpia quanto nas pesquisas do Google. Muitas empresas perdem ótimos profissionais porque publicam cargos com códigos internos como "Auxiliar II", "Operador Nível A" ou "Talento Comercial".',
          'Prefira títulos claros com o nome real da função, área e nível de senioridade quando necessário — por exemplo: "Assistente Administrativo — Faturamento", "Recepcionista de Hotel — Turno Noturno" ou "Técnico de Manutenção Industrial". Informe também cidade, bairro e unidade de trabalho para que o candidato avalie o deslocamento antes de se inscrever.',
        ],
        bullets: [
          'Evite termos genéricos ou chamativos demais no título (como "Vaga urgente venha conferir") — eles reduzem a confiança e prejudicam as buscas.',
          'Indique quando a vaga for para Estágio, Jovem Aprendiz, Júnior, Pleno ou Liderança para evitar candidaturas desalinhadas.',
          'Se a empresa tiver mais de uma loja ou filial em Olímpia e região, selecione a unidade correta no cadastro.',
        ],
      },
      {
        heading: '2. Apresente a empresa e descreva a rotina real do cargo',
        paragraphs: [
          'Em mercados regionais como Olímpia, Severínia, Guaraci, Cajobi e Bebedouro, os candidatos valorizam conhecer o ambiente onde vão trabalhar e entender exatamente como será o dia a dia antes de enviar o currículo. Um breve parágrafo contextualizando o ramo da empresa e o objetivo da área aumenta o interesse de perfis qualificados.',
          'Em seguida, liste de 4 a 6 atividades concretas da rotina diária. Em vez de frases vagas como "auxiliar nas rotinas do setor", especifique ações reais: "emitir notas fiscais, conferir pedidos de compra, atender clientes no balcão/WhatsApp e alimentar planilhas de controle".',
        ],
        bullets: [
          'Deixe explícito se há atendimento direto ao público, trabalho em equipe ou operação de equipamentos/sistemas.',
          'Alinhar a rotina real no anúncio evita desistências na entrevista e pedidos de demissão na primeira semana.',
        ],
      },
      {
        heading: '3. Separe requisitos indispensáveis de diferenciais desejáveis',
        paragraphs: [
          'Um dos erros mais comuns em anúncios de emprego é misturar exigências obrigatórias com conhecimentos desejáveis. Quando a lista parece uma "carta de desejos" inalcançável, excelentes candidatos deixam de se candidatar, enquanto perfis sem o básico continuam enviando currículos.',
          'Divida claramente em dois blocos: "Requisitos obrigatórios" (o que realmente impede a contratação, como CNH B definitiva, Ensino Médio completo ou disponibilidade para escala 6x1) e "Diferenciais que valorizamos" (como experiência em hotelaria, noções de Excel ou residência próxima).',
        ],
        bullets: [
          'Informe sempre se a oportunidade aceita profissionais em busca do primeiro emprego ou sem experiência prévia.',
          'Evite exigir anos de experiência ou cursos complexos para funções operacionais simples com treinamento interno.',
        ],
      },
      {
        heading: '4. Transparência sobre faixa salarial, jornada e benefícios reduz faltas',
        paragraphs: [
          'Anúncios sem definição de horário de trabalho, escala e pacote de benefícios geram alto volume de dúvidas repetidas no WhatsApp e faltas de última hora na entrevista quando o candidato descobre a condição real.',
          'Sempre que possível, informe o salário ou faixa salarial (ou indique claramente "A combinar" com piso da categoria) junto aos benefícios praticados: vale-alimentação, vale-transporte, refeição no local, comissões, convênio médico ou prêmios por metas.',
        ],
      },
      {
        heading: '5. Agilidade na triagem, retorno respeitoso e checklist antes de publicar',
        paragraphs: [
          'No mercado local, bons profissionais costumam participar de vários processos ao mesmo tempo. Empresas que analisam os currículos recebidos nos primeiros dias pelo Painel da Empresa do RH Olímpia — movimentando candidatos entre Novo, Em análise, Entrevista e Contratado — fecham vagas muito mais rápido.',
          'Antes de colocar seu anúncio no ar, faça uma revisão rápida garantindo que todos os pontos essenciais estejam claros para o candidato.',
        ],
        bullets: [
          '1. O título descreve exatamente o cargo que o profissional procura no mercado?',
          '2. As atividades do dia a dia estão explicadas em linguagem simples e objetiva?',
          '3. Os requisitos obrigatórios estão separados dos diferenciais desejáveis?',
          '4. O horário, a escala, a cidade/bairro e os benefícios estão claros?',
          '5. Há um responsável definido para acompanhar as candidaturas e pausar/encerrar a vaga assim que preencher?',
        ],
      },
    ],
    faq: [
      {
        question: 'Anunciar vagas de emprego no portal RH Olímpia tem algum custo para a empresa?',
        answer:
          'Não. O portal oferece cadastro de empresa e publicação no plano gratuito para divulgação direta de oportunidades em Olímpia e região, com recebimento estruturado de currículos no painel corporativo. Também há opções de destaque quando a empresa precisa de exposição extra no topo das buscas.',
      },
      {
        question: 'Posso publicar uma vaga mantendo o nome da empresa confidencial?',
        answer:
          'Sim. Durante o cadastro ou edição da vaga no painel da empresa, basta marcar a opção de publicação confidencial quando houver substituição sensível ou processo seletivo sigiloso, exibindo apenas o setor e a cidade ao público até a etapa de entrevista.',
      },
      {
        question: 'Como evitar candidatos fora do perfil ao anunciar uma vaga?',
        answer:
          'Use um título específico para o cargo, informe corretamente cidade, modalidade, horário de trabalho e tipo de contrato, e separe em listas distintas os requisitos obrigatórios (como CNH específica, escolaridade ou curso técnico) dos diferenciais desejáveis.',
      },
      {
        question: 'Quanto tempo uma vaga fica ativa e indexada no portal e no Google?',
        answer:
          'Assim que publicada como Ativa, a vaga ganha uma URL própria com dados estruturados (JobPosting) e entra automaticamente no sitemap do portal para indexação no Google, permanecendo ativa até a data de validade escolhida ou até você pausar ou encerrar a posição no painel.',
      },
      {
        question: 'Consigo gerenciar mais de uma loja ou filial na mesma conta empresarial?',
        answer:
          'Sim. Na área corporativa do portal você pode cadastrar as filiais ou lojas da sua empresa e selecionar em qual unidade cada vaga está aberta, facilitando a seleção por bairro ou cidade.',
      },
    ],
  },
  // --- Currículo (2º e 3º artigos) ---
  {
    slug: 'erros-no-curriculo-que-eliminam-candidatos-olimpia',
    title: '7 erros silenciosos no currículo que fazem você perder vagas em Olímpia (e como corrigir cada um)',
    excerpt:
      'Descubra por que currículos com boa experiência acabam descartados em segundos na triagem e veja ajustes práticos para multiplicar seus convites para entrevista na região.',
    category: 'Currículo',
    publishedAt: '2026-06-10',
    updatedAt: '2026-06-10',
    readingTime: '8 min de leitura',
    author: 'Equipe Editorial RH Olímpia',
    keywords: [
      'erros no currículo',
      'por que não sou chamado para entrevista',
      'melhorar currículo Olímpia',
      'triagem RH',
      'dicas de currículo',
    ],
    sections: [
      {
        heading: '1. Enviar o mesmo currículo genérico para vagas totalmente diferentes',
        paragraphs: [
          'Um dos motivos mais frequentes de descarte silencioso acontece quando o candidato se inscreve em vagas de áreas distintas — por exemplo, auxiliar administrativo, motorista e vendedor — usando exatamente o mesmo objetivo e o mesmo resumo profissional.',
          'Recrutadores precisam identificar em poucos segundos se o candidato realmente quer aquela função ou se está disparando candidaturas sem critério. Sempre adapte o título do objetivo e destaque primeiro as experiências mais ligadas ao cargo anunciado.',
        ],
        bullets: [
          'Se tiver experiência em duas áreas fortes, mantenha o foco principal alinhado à vaga escolhida.',
          'Leia os requisitos obrigatórios do anúncio e certifique-se de que essas palavras aparecem no seu perfil.',
        ],
      },
      {
        heading: '2. Dados de contato quebrados ou falta de cidade e disponibilidade',
        paragraphs: [
          'Parece básico, mas dezenas de seleções atrasam porque o candidato trocou de chip, digitou um número errado no DDD, bloqueou mensagens de desconhecidos no WhatsApp ou esqueceu de informar em qual cidade mora.',
          'Para empresas de Olímpia que também avaliam moradores de Severínia, Guaraci, Cajobi ou Bebedouro, não informar a cidade e a facilidade de deslocamento gera dúvida imediata sobre horários de turno e custo de transporte.',
        ],
        bullets: [
          'Teste seu número pedindo para um amigo ligar e enviar mensagem.',
          'Informe cidade, bairro e se possui CNH ou condução própria quando aplicável.',
        ],
      },
      {
        heading: '3. Experiências vagas sem explicar o que você realmente fazia',
        paragraphs: [
          'Escrever apenas o nome da empresa e o cargo — por exemplo, "Supermercado X — Auxiliar Geral (2023 a 2025)" — diz muito pouco para quem está contratando. "Auxiliar geral" pode significar reposição de mercadorias, conferência de notas, limpeza, estoque ou carga e descarga.',
          'Descreva de 3 a 4 rotinas objetivas em cada emprego anterior. Isso mostra domínio prático de ferramentas, sistemas e atendimento ao público.',
        ],
      },
      {
        heading: '4. Datas confusas, buracos sem explicação e erros de português',
        paragraphs: [
          'Datas invertidas, anos faltando ou erros simples de digitação ("espiriência", "auxilar", "atendemento") transmitem falta de atenção — especialmente em cargos administrativos, recepção, faturamento e vendas.',
          'Se você ficou um período sem registro formal porque atuou como autônomo, fez bicos, estudou ou cuidou de familiares, registre a atuação autônoma ou curso realizado nesse intervalo de forma honesta e organizada.',
        ],
      },
      {
        heading: '5. Excesso de dados pessoais sensíveis, arquivos pesados ou fotos inadequadas',
        paragraphs: [
          'Colocar número de CPF, RG, título de eleitor, nome completo dos pais e endereço com número da residência expõe seus dados sem necessidade antes mesmo da contratação.',
          'Também evite enviar currículos fotografados com a câmera do celular sobre a mesa ou arquivos de imagem soltos no WhatsApp: utilize o currículo digital estruturado do RH Olímpia ou gere o PDF limpo para impressão.',
        ],
      },
    ],
    faq: [
      {
        question: 'Por que envio vários currículos e nenhuma empresa me chama?',
        answer:
          'Na maioria das vezes o problema está na combinação de três fatores: currículo genérico sem objetivo claro para a vaga, descrição muito curta das experiências anteriores (sem palavras-chave da função) ou telefone/WhatsApp incorreto e sem verificação recente.',
      },
      {
        question: 'Posso mandar foto da folha impressa do currículo pelo WhatsApp?',
        answer:
          'Evite ao máximo. Fotos costumam ficar tortas, escuras ou borradas na tela do recrutador e passam sensação de improviso. Prefira enviar o currículo em arquivo PDF ou candidatar-se diretamente com seu perfil preenchido no portal RH Olímpia.',
      },
      {
        question: 'Ter muitos empregos curtos no currículo prejudica na seleção?',
        answer:
          'Passagens curtas podem chamar atenção, mas têm explicação legítima quando foram contratos temporários de alta temporada, coberturas de férias ou experiências de aprendizado. Indique entre parênteses quando o contrato tiver sido temporário ou sazonal.',
      },
      {
        question: 'Preciso colocar o motivo da saída de cada emprego no currículo?',
        answer:
          'Não. O currículo deve focar nas suas competências e realizações. O motivo de desligamento só deve ser explicado de forma breve e equilibrada caso o recrutador pergunte durante a entrevista.',
      },
      {
        question: 'Colocar pretensão salarial errada pode me eliminar antes da entrevista?',
        answer:
          'Sim. Se o anúncio não pediu pretensão salarial, não é necessário informar no documento. Se pedir, pesquise antes o piso e a média regional da função para não colocar valores muito fora da realidade da vaga.',
      },
    ],
  },
  {
    slug: 'como-adaptar-curriculo-por-area-turismo-comercio-administrativo',
    title: 'Como adaptar seu currículo para vagas de hotelaria, supermercados, vendas e administrativo em Olímpia',
    excerpt:
      'Veja modelos práticos de objetivo, resumo profissional e competências-chave para personalizar seu currículo conforme os quatro segmentos que mais abrem vagas na região.',
    category: 'Currículo',
    publishedAt: '2026-06-20',
    updatedAt: '2026-06-20',
    readingTime: '9 min de leitura',
    author: 'Consultoria de Carreira RH Olímpia',
    keywords: [
      'currículo hotelaria Olímpia',
      'currículo operador de caixa',
      'currículo auxiliar administrativo',
      'currículo vendedor',
      'adaptar currículo para vaga',
    ],
    sections: [
      {
        heading: '1. Por que pequenas adaptações dobram as chances na triagem',
        paragraphs: [
          'Quem já trabalhou no comércio ou em serviços de Olímpia costuma reunir habilidades que servem para diferentes setores. Porém, o recrutador de um resort olha para detalhes diferentes do gerente de um supermercado ou da dona de um escritório contábil.',
          'Em vez de reescrever tudo do zero, basta ajustar o objetivo profissional, as 3 linhas do resumo e a ordem dos tópicos de experiência para evidenciar exatamente o que aquela vaga prioriza.',
        ],
      },
      {
        heading: '2. Currículo para Hotelaria, Resorts e Parques Aquáticos',
        paragraphs: [
          'Nesse setor, hospitalidade, pontualidade, energia para lidar com famílias e turistas e flexibilidade de escala são tão importantes quanto a técnica. Cite claramente disponibilidade para escala 6x1, feriados e finais de semana.',
        ],
        bullets: [
          'Recepção e Reservas: destaque sistemas hoteleiros (PMS), check-in/check-out, conferência de diárias, atendimento bilíngue básico e resolução cordial de imprevistos.',
          'Governança e Camareira: enfatize agilidade na arrumação de apartamentos, padronização, controle de enxoval e atenção aos detalhes de higiene.',
          'Alimentos e Bebidas (A&B): inclua cursos de manipulação de alimentos, atendimento em salão, montagem de buffet e trabalho sob alto fluxo em temporadas.',
        ],
      },
      {
        heading: '3. Currículo para Supermercados, Varejo e Atendimento em Lojas',
        paragraphs: [
          'Supermercados, farmácias e lojas de rua buscam pessoas ágeis, honestas, simpáticas no trato diário e organizadas com estoque e metas. Se você operou frente de caixa ou bateu metas de venda, transforme isso em informação visível.',
        ],
        bullets: [
          'Operador de Caixa: informe experiência com abertura e fechamento de caixa, maquininhas de cartão, PIX, conferência de troco e empacotamento.',
          'Repositor e Estoquista: cite controle de validade (PVPS), organização de gôndolas, recebimento de mercadorias e conferência de notas fiscais.',
          'Vendedor(a): destaque atendimento consultivo presencial e por WhatsApp, pós-venda, organização de vitrine e atingimento de metas mensais.',
        ],
      },
      {
        heading: '4. Currículo para Auxiliar Administrativo, Financeiro e Clínicas',
        paragraphs: [
          'Para vagas de escritório, imobiliárias, clínicas médicas e contabilidades, organização documental, domínio digital e comunicação escrita impecável são os pontos centrais da seleção.',
        ],
        bullets: [
          'Ferramentas valorizadas: Excel (tabelas, fórmulas básicas e controle de planilhas), Word, Google Workspace, sistemas ERP e emissão de notas fiscais.',
          'Rotinas para destacar: contas a pagar e receber, conciliação bancária, controle de agendas, atendimento telefônico, arquivo digital e apoio ao departamento pessoal.',
          'Revise cada linha duas vezes para garantir zero erros de ortografia e acentuação.',
        ],
      },
      {
        heading: '5. Como manter um currículo versátil e atualizado no portal',
        paragraphs: [
          'No Meu Currículo do RH Olímpia, mantenha suas competências técnicas, cursos e CNH sempre preenchidos no cadastro principal. Sempre que atualizar uma experiência ou concluir uma nova qualificação, todas as empresas que avaliarem seu perfil enxergarão a versão mais recente.',
        ],
      },
    ],
    faq: [
      {
        question: 'Posso usar o mesmo currículo para hotelaria e supermercado?',
        answer:
          'Pode usar a mesma base de experiências, mas o ideal é ajustar o objetivo e o resumo profissional destacando atendimento ao público, escala de trabalho e agilidade conforme o cargo específico da vaga.',
      },
      {
        question: 'O que colocar no currículo de vendedor sem parecer exagerado?',
        answer:
          'Descreva os tipos de produtos que já vendeu (ex.: vestuário, calçados, móveis, atendimento em balcão), se fazia cobrança/crediário, atendimento pelo WhatsApp e se costumava cumprir metas de vendas e fidelização de clientes.',
      },
      {
        question: 'Para vaga administrativa é obrigatório ter Excel avançado?',
        answer:
          'Na maioria das vagas de auxiliar administrativo e recepção em Olímpia, conhecimento intermediário sólido — saber organizar planilhas, aplicar filtros, somar e usar fórmulas básicas — já resolve 90% das rotinas. Informe sempre seu nível real sem exageros.',
      },
      {
        question: 'Experiência como autônomo ou vendedor de catálogo ajuda no currículo?',
        answer:
          'Sim. Vendas diretas, atendimento por encomenda, entrega ou prestação de serviços mostram proatividade, negociação, controle financeiro próprio e relacionamento com clientes, sendo muito bem-vindas em seleções comerciais.',
      },
      {
        question: 'Vale colocar referências profissionais no currículo?',
        answer:
          'Não é necessário listar nomes e telefones de ex-chefes direto no currículo, a menos que o anúncio peça. Basta informar "Referências disponíveis mediante solicitação" caso tenha autorização de antigos gestores.',
      },
    ],
  },
  // --- Mercado Regional (2º e 3º artigos) ---
  {
    slug: 'carreiras-em-hotelaria-resorts-e-parques-aquaticos-olimpia',
    title: 'Carreiras em hotelaria, resorts e parques aquáticos em Olímpia: cargos, escalas e como crescer no setor',
    excerpt:
      'Entenda como funcionam os departamentos de resorts e parques temáticos de Olímpia, quais são as vagas com mais demanda, as escalas praticadas e os caminhos para chegar a cargos de liderança.',
    category: 'Mercado Regional',
    publishedAt: '2026-06-30',
    updatedAt: '2026-06-30',
    readingTime: '9 min de leitura',
    author: 'Equipe Editorial RH Olímpia',
    keywords: [
      'vagas resorts Olímpia',
      'emprego parques aquáticos Olímpia',
      'hotelaria Olímpia vagas',
      'camareira recepcionista Olímpia',
      'trabalhar com turismo Olímpia',
    ],
    sections: [
      {
        heading: '1. A estrutura de áreas dentro de um grande resort ou parque',
        paragraphs: [
          'Quem olha de fora muitas vezes imagina que o turismo de Olímpia contrata apenas recepcionistas e salva-vidas. Na prática, um resort ou parque aquático de médio e grande porte funciona como uma pequena cidade com mais de dez departamentos funcionando todos os dias.',
          'Compreender essas frentes ajuda você a identificar onde seu perfil se encaixa melhor — seja na linha de frente com o hóspede, nos bastidores operacionais ou nos escritórios internos de gestão.',
        ],
        bullets: [
          'Hospedagem e Atendimento: recepção, reservas, mensageria, concierge, central de relacionamento e auditoria noturna.',
          'Governança e Zeladoria: camareiras, auxiliares de limpeza, rouparia, lavanderia e supervisão de andares.',
          'Alimentos e Bebidas (A&B): cozinheiros, auxiliares de cozinha, copeiros, garçons, barmen, cumins e estoquistas.',
          'Lazer, Operações e Manutenção: recreadores, monitores de atrações, salva-vidas, eletricistas, encanadores, pintores, técnicos de piscina e jardinagem.',
          'Administrativo e Comercial: RH, departamento pessoal, compras, financeiro, TI, marketing e consultores de vendas/multipropriedade.',
        ],
      },
      {
        heading: '2. Entendendo escalas, horários e benefícios no setor turístico',
        paragraphs: [
          'O turismo tem seu maior movimento justamente quando outros setores descansam: finais de semana, feriados prolongados e férias escolares. Por isso, grande parte das funções operacionais adota escala 6x1 (com uma folga semanal fixa ou rotativa e ao menos um domingo de folga conforme legislação e acordo coletivo) ou escala 12x36 em portaria, segurança e recepção noturna.',
          'Em contrapartida, muitos empreendimentos oferecem benefícios atrativos como refeição no refeitório interno, cesta básica ou vale-alimentação, vale-transporte, convênio médico/odontológico e prêmios por produtividade ou taxa de ocupação.',
        ],
      },
      {
        heading: '3. Como começar sem experiência e crescer dentro da hotelaria',
        paragraphs: [
          'O setor hoteleiro é um dos que mais promovem profissionais internamente na região. Auxiliares de limpeza ou lavanderia frequentemente migram para camareiras ou governança; cumins e copeiros evoluem para garçons e líderes de salão; atendentes sazonais de férias são efetivados logo após a temporada.',
          'Assiduidade, postura calma mesmo em dias de check-in lotado, sorriso genuíno no atendimento e iniciativa para ajudar colegas de turno são observados de perto pelos gerentes de departamento.',
        ],
        bullets: [
          'Faça cursos rápidos ligados à área que deseja: manipulação de alimentos, excelência no atendimento ao turista ou brigada de incêndio/primeiros socorros.',
          'Aprenda vocabulário básico de atendimento em espanhol e inglês se quiser disputar vagas em recepção ou reservas.',
        ],
      },
      {
        heading: '4. Vagas temporárias de alta temporada como porta de entrada',
        paragraphs: [
          'Nos meses que antecedem julho e o verão (dezembro a fevereiro), hotéis e parques ampliam equipes rapidamente. Se você está buscando recolocação, aceitar um contrato temporário bem estruturado pode gerar experiência comprovada no currículo e abrir caminho direto para efetivação quando surgem vagas fixas.',
        ],
      },
    ],
    faq: [
      {
        question: 'Preciso ter experiência anterior em hotel para trabalhar em resort em Olímpia?',
        answer:
          'Não necessariamente. Funções iniciais como auxiliar de limpeza, copeiro, cumin, monitor de atrações, recreação e auxiliar de lavanderia costumam oferecer treinamento interno para candidatos com boa disposição, educação e compromisso com horários.',
      },
      {
        question: 'Quem trabalha na escala 6x1 tem direito a folga aos domingos?',
        answer:
          'Sim. A legislação trabalhista e as convenções coletivas asseguram que a folga semanal coincida periodicamente com o domingo (observando regras específicas de comércio e turismo) e garantem pagamento ou folga compensatória em feriados trabalhados.',
      },
      {
        question: 'Quais certificações são exigidas para salva-vidas ou monitores de parque aquático?',
        answer:
          'Vagas de guarda-vidas/salva-vidas exigem curso específico de salvamento aquático, primeiros socorros e boa aptidão física em natação. Já monitores de atrações costumam receber treinamento técnico e de segurança operacional diretamente na empresa antes de assumir o posto.',
      },
      {
        question: 'O setor de hotelaria paga adicionais para trabalho noturno?',
        answer:
          'Sim. Quem trabalha entre 22h e 5h (como recepcionista auditor noturno, vigilante, portaria ou manutenção noturna) recebe adicional noturno previsto na CLT e redução ficta da hora noturna.',
      },
      {
        question: 'Como encontrar vagas abertas em hotéis e parques pelo portal?',
        answer:
          'Acesse a aba Vagas do RH Olímpia e filtre pela categoria "Turismo, Hotelaria & Lazer" ou "Gastronomia & Eventos", ou visite a página das empresas contratantes na seção Empresas para acompanhar todas as oportunidades ativas.',
      },
    ],
  },
  {
    slug: 'vagas-administrativas-logistica-e-industria-norte-paulista',
    title: 'Oportunidades em logística, agroindústria e área administrativa entre Olímpia, Bebedouro, Barretos e Rio Preto',
    excerpt:
      'Além do turismo: conheça os cargos que mais crescem fora da hotelaria na microrregião — da logística e agronegócio ao setor técnico, saúde e escritórios corporativos.',
    category: 'Mercado Regional',
    publishedAt: '2026-07-08',
    updatedAt: '2026-07-08',
    readingTime: '8 min de leitura',
    author: 'Equipe Editorial RH Olímpia',
    keywords: [
      'vagas logística Olímpia Bebedouro',
      'emprego indústria agroindústria região',
      'vagas administrativas Olímpia',
      'motorista CNH D E região',
      'empregos Barretos Catanduva Rio Preto',
    ],
    sections: [
      {
        heading: '1. Um polo regional que vai muito além do setor turístico',
        paragraphs: [
          'Embora o turismo seja a vitrine mais conhecida de Olímpia, a economia do norte e noroeste paulista sustenta um mercado forte e constante em agronegócio, logística rodoviária, agroindústria sucroalcooleira e citrícola, metalurgia, construção civil e prestação de serviços corporativos.',
          'Profissionais que ampliam sua busca para o eixo Olímpia – Severínia – Guaraci – Cajobi – Bebedouro – Barretos – Catanduva – São José do Rio Preto encontram grande variedade de vagas em horário comercial (segunda a sexta ou segunda a sábado), muitas vezes com fretado ou auxílio-combustível.',
        ],
      },
      {
        heading: '2. Logística, transportes e centros de distribuição',
        paragraphs: [
          'O escoamento agrícola, o comércio eletrônico e o abastecimento de redes supermercadistas mantêm alta procura por profissionais de transporte e armazenagem durante o ano todo.',
        ],
        bullets: [
          'Motoristas profissionais (CNH C, D e E): entregas regionais, caminhões truck, carretas e transporte de passageiros/fretados (cursos como MOPP e transporte coletivo agregam valor).',
          'Operação de armazém: conferente de carga, operador de empilhadeira com NR-11, separador de pedidos e auxiliar de expedição.',
          'Gestão logística: assistente de faturamento de transportes, controlador de frota, emissão de CT-e/MDF-e e roteirização.',
        ],
      },
      {
        heading: '3. Indústria, usinas, manutenção técnica e construção civil',
        paragraphs: [
          'A carência de mão de obra técnica qualificada faz com que profissionais com cursos do SENAI ou experiência prática comprovada recebam propostas rapidamente na região.',
          'Eletricistas industriais e prediais (NR-10), mecânicos de manutenção e refrigeração, soldadores, caldeireiros, operadores de máquinas agrícolas, técnicos em segurança do trabalho (TST), mestres de obras e técnicos em TI figuram entre os perfis mais disputados.',
        ],
      },
      {
        heading: '4. Áreas administrativas, saúde, educação e serviços B2B',
        paragraphs: [
          'O crescimento urbano gera expansão contínua de clínicas médicas e odontológicas, laboratórios, escritórios de contabilidade e advocacia, imobiliárias, cooperativas de crédito e prestadoras de tecnologia.',
          'Nessas empresas, destacam-se candidatos com boa comunicação escrita, organização financeira, domínio de planilhas e conhecimento de rotinas de RH/DP, contas a pagar, faturamento de convênios e atendimento consultivo.',
        ],
      },
      {
        heading: '5. Como usar os filtros regionais do RH Olímpia a seu favor',
        paragraphs: [
          'Ao navegar pelo mural de vagas, utilize os filtros de Cidade, Categoria e Modalidade (Presencial, Híbrido ou Remoto). Mesmo morando em Olímpia, vale acompanhar posições em Bebedouro, Barretos, Severínia ou Rio Preto que ofereçam transporte corporativo ou trabalho híbrido.',
        ],
      },
    ],
    faq: [
      {
        question: 'Quais cursos técnicos têm maior empregabilidade na região de Olímpia?',
        answer:
          'Técnico em Eletrotécnica, Mecânica, Refrigeração e Climatização, Segurança do Trabalho, Logística, Administração, Enfermagem e Informática/TI estão entre os que oferecem retorno mais rápido na região.',
      },
      {
        question: 'Motoristas da região precisam de quais cursos para conseguir vaga mais rápido?',
        answer:
          'Além da CNH na categoria exigida (C, D ou E) com a observação EAR ("Exerce Atividade Remunerada") atualizada, certificações como MOPP (Movimentação de Produtos Perigosos), Direção Defensiva e Transporte Coletivo ou Cargas Indivisíveis abrem muitas portas.',
      },
      {
        question: 'Empresas de cidades vizinhas oferecem transporte para moradores de Olímpia?',
        answer:
          'Muitas usinas, indústrias e grandes distribuidoras da região oferecem ônibus fretado com rotas passando por Olímpia e cidades vizinhas ou ajuda de custo para deslocamento. Confira sempre a seção de benefícios no anúncio da vaga.',
      },
      {
        question: 'Há vagas em horário comercial de segunda a sexta em Olímpia?',
        answer:
          'Sim. Escritórios contábeis, imobiliárias, financeiras, áreas administrativas de construtoras, clínicas, setores corporativos de hotéis e empresas de serviços operam predominantemente de segunda a sexta ou com expediente reduzido aos sábados.',
      },
      {
        question: 'Ter CNH B ajuda mesmo em vagas que não são de motorista?',
        answer:
          'Sim. Em cargos como vendedor externo, técnico de manutenção, auxiliar administrativo, comprador e supervisor regional, a CNH B é frequentemente vista como diferencial para visitas, entregas rápidas ou reuniões externas.',
      },
    ],
  },
  // --- Entrevistas (2º e 3º artigos) ---
  {
    slug: 'como-responder-perguntas-dificeis-em-entrevista-de-emprego',
    title: 'Como responder às 10 perguntas mais difíceis em entrevistas de emprego sem travar',
    excerpt:
      'Exemplos comentados e roteiros práticos para responder com segurança sobre defeitos, saída do último emprego, pretensão salarial, lacunas no currículo e metas profissionais.',
    category: 'Entrevistas',
    publishedAt: '2026-07-16',
    updatedAt: '2026-07-16',
    readingTime: '10 min de leitura',
    author: 'Consultoria de Carreira RH Olímpia',
    keywords: [
      'perguntas difíceis entrevista',
      'quais são seus defeitos entrevista',
      'fale sobre você resposta',
      'pretensão salarial entrevista',
      'dicas entrevista emprego',
    ],
    sections: [
      {
        heading: '1. "Fale sobre você" e "Por que você quer trabalhar aqui?"',
        paragraphs: [
          'Essas duas perguntas abrem quase todas as entrevistas e servem para medir clareza de comunicação e preparo prévio. Para "Fale sobre você", faça um resumo de 90 segundos em ordem lógica: sua formação/área atual, suas principais experiências relacionadas à vaga e por que está buscando esse novo passo.',
          'Em "Por que você quer trabalhar aqui?", mostre que pesquisou a empresa: mencione a reputação dela na cidade, o ramo de atuação ou algo que admira no atendimento ou nos projetos da companhia — nunca responda apenas "porque preciso pagar contas".',
        ],
      },
      {
        heading: '2. "Quais são seus pontos fortes e seus pontos a melhorar?"',
        paragraphs: [
          'Ao citar pontos fortes, escolha duas ou três qualidades ligadas diretamente ao cargo (ex.: paciência com público difícil, rapidez no caixa, organização de planilhas) e dê um exemplo curto de quando aplicou isso.',
          'Nos pontos a melhorar, fuja de respostas ensaiadas como "sou perfeccionista" ou "trabalho demais". Cite uma limitação real que não inviabilize a função — por exemplo, "estou aprimorando minhas fórmulas de Excel" ou "antes eu centralizava tarefas e agora uso checklists com a equipe" — destacando a ação que já está tomando para evoluir.',
        ],
      },
      {
        heading: '3. "Por que você saiu do último emprego?" e lacunas de tempo',
        paragraphs: [
          'A regra de ouro é manter serenidade e respeito. Mesmo que você tenha tido desentendimentos na empresa anterior, criticar ex-chefes ou colegas faz o recrutador pensar que você fará o mesmo no próximo emprego.',
          'Se pediu demissão, explique que buscava novos desafios, melhor compatibilidade de horário com estudos ou crescimento profissional. Se foi desligado ou ficou meses sem trabalho formal, explique com honestidade (redução de quadro, fim de contrato sazonal, cuidados familiares ou atuação autônoma enquanto buscava recolocação).',
        ],
      },
      {
        heading: '4. "Conte sobre um problema difícil que você resolveu" e trabalho sob pressão',
        paragraphs: [
          'Aqui o entrevistador quer ver postura prática em vez de teoria. Utilize um caso real do seu trabalho anterior, estudo ou atendimento: descreva qual era a situação tensa (ex.: fila grande no feriado, erro em pedido de cliente ou falta de colega), o que você fez para acalmar e resolver, e qual foi o desfecho positivo.',
        ],
        bullets: [
          'Para vagas no comércio e turismo: mostre empatia, calma sob pressão e foco em solução sem discutir com o cliente.',
          'Para vagas administrativas: destaque conferência dupla de dados, organização de prazos e comunicação preventiva com o gestor.',
        ],
      },
      {
        heading: '5. "Qual é a sua pretensão salarial?" e "Onde você se vê em 3 anos?"',
        paragraphs: [
          'Antes da entrevista, pesquise o piso ou média salarial da função na região de Olímpia. Se o salário não foi divulgado no anúncio, responda de maneira aberta e segura: "Pelo que pesquisei do mercado regional para essa função, trabalho com a faixa entre R$ X e R$ Y, mas estou aberto a avaliar a proposta completa considerando benefícios e plano de carreira".',
          'Sobre o futuro ("Onde se vê em 2 ou 3 anos?"), demonstre vontade de dominar bem a função atual, contribuir para os resultados da equipe e conquistar responsabilidades maiores dentro da empresa.',
        ],
      },
    ],
    faq: [
      {
        question: 'Como responder "Qual é o seu maior defeito" sem me prejudicar?',
        answer:
          'Escolha uma habilidade secundária real que você já está melhorando (por exemplo, timidez inicial ao falar em reuniões, ou querer fazer várias tarefas sem anotar em lista) e explique exatamente o hábito que criou para corrigir isso no dia a dia.',
      },
      {
        question: 'O que responder quando perguntam por que devo contratar você em vez de outro candidato?',
        answer:
          'Não critique outros candidatos que você nem conhece. Resuma seus três maiores trunfos para aquela vaga: sua experiência prática ou cursos na área, sua facilidade de adaptação à rotina/escala e seu comprometimento em entregar resultado com consistência.',
      },
      {
        question: 'É errado dizer que saí do emprego porque ganhava pouco?',
        answer:
          'Em vez de dizer apenas "ganhava mal", reformule de modo profissional: explique que buscava uma oportunidade com maior escopo de atuação, aprendizado e valorização compatível com suas entregas.',
      },
      {
        question: 'Se eu não souber fazer uma das ferramentas pedidas na entrevista, devo mentir?',
        answer:
          'Nunca minta sobre conhecimentos práticos (como Excel, direção de empilhadeira, sistema ERP ou idioma), pois testes técnicos revelam isso rapidamente. Diga a verdade mostrando disposição: "Ainda não utilizei esse sistema específico, mas domino rotinas parecidas em outro software e aprendo com facilidade".',
      },
      {
        question: 'O que falar se fiquei mais de um ano fora do mercado de trabalho?',
        answer:
          'Explique de forma transparente e objetiva — como dedicação a um projeto familiar, estudos, saúde já resolvida ou trabalhos informais — e reforce que nesse período buscou se atualizar e está com disponibilidade total para retornar à rotina.',
      },
    ],
  },
  {
    slug: 'dinamica-de-grupo-e-teste-pratico-como-se-destacar',
    title: 'Dinâmica de grupo, prova prática e entrevista com o gestor: o que as empresas avaliam em cada etapa',
    excerpt:
      'Saiba como funciona cada fase dos processos seletivos mais comuns na região — da triagem por WhatsApp às dinâmicas em grupo e testes práticos de atendimento, caixa ou computador.',
    category: 'Entrevistas',
    publishedAt: '2026-07-24',
    updatedAt: '2026-07-24',
    readingTime: '8 min de leitura',
    author: 'Equipe Editorial RH Olímpia',
    keywords: [
      'dinâmica de grupo entrevista',
      'teste prático seleção',
      'etapas processo seletivo',
      'entrevista com gestor',
      'como passar em dinâmica',
    ],
    sections: [
      {
        heading: '1. Etapa 1: Triagem inicial e conversa rápida por WhatsApp ou telefone',
        paragraphs: [
          'Muitas empresas da região fazem um contato rápido de triagem antes de agendar a entrevista presencial. Nessa conversa, confirmam bairro de residência, disponibilidade de turno/escala, CNH (quando exigida) e expectativa salarial.',
          'Responda sem demora excessiva, evite áudios longos em ambientes barulhentos e confirme se você leu os detalhes da vaga. Esse cuidado simples evita que sua candidatura seja pulada por falta de resposta.',
        ],
      },
      {
        heading: '2. Etapa 2: Dinâmica de grupo — colaboração vence competição',
        paragraphs: [
          'Muito utilizada em seleções de resorts, parques aquáticos, redes varejistas e programas de Jovem Aprendiz com vários candidatos simultâneos, a dinâmica de grupo observa como você interage sob pressão e em equipe.',
          'Um erro clássico é achar que vence quem fala mais alto ou tenta mandar em todo mundo. Os avaliadores buscam equilíbrio: candidatos que contribuem com boas ideias, escutam os colegas com respeito, incentivam quem está mais quieto e ajudam o grupo a cumprir a tarefa dentro do tempo.',
        ],
        bullets: [
          'Apresentação pessoal de 1 minuto: fale nome, bairro, experiência ou objetivo e um interesse genuíno sem enrolação.',
          'Controle o relógio do grupo de forma colaborativa durante a atividade.',
          'Nunca interrompa bruscamente ou ridicularize a opinião de outro participante.',
        ],
      },
      {
        heading: '3. Etapa 3: Testes práticos por função (como se preparar)',
        paragraphs: [
          'Antes de fechar a contratação, muitas empresas aplicam um teste prático de 15 a 40 minutos para comprovar na prática o que está escrito no currículo.',
        ],
        bullets: [
          'Administrativo e Financeiro: digitação ágil, redação de e-mail comercial, montagem rápida de tabela no Excel (SOMA, SE, filtros) e conferência de documentos.',
          'Vendas e Atendimento: simulação de abordagem a um cliente indeciso ou contorno de reclamação sem perder a cordialidade.',
          'Caixa e Estoque: troco rápido, cálculos básicos de porcentagem/desconto, leitura de código e organização lógica de produtos.',
          'Operação e Transporte: teste de direção prático com instrutor, operação segura de empilhadeira ou execução de pequena tarefa técnica.',
        ],
      },
      {
        heading: '4. Etapa 4: Entrevista final com o gestor da área',
        paragraphs: [
          'Quando você chega à entrevista com o gerente da loja, supervisor do setor ou dono da empresa, já foi aprovado nos critérios básicos pelo RH. Agora o foco é o encaixe na equipe e no ritmo diário do trabalho.',
          'Demonstre interesse real pelos resultados do setor, faça perguntas inteligentes sobre metas e rotina e alinhe com total transparência horários, transporte e data de início.',
        ],
      },
    ],
    faq: [
      {
        question: 'Sou tímido. Como me sair bem em uma dinâmica de grupo?',
        answer:
          'Você não precisa ser a pessoa mais extrovertida da sala. Foque em ouvir atentamente o enunciado, fazer uma apresentação objetiva e contribuir com uma ou duas ideias práticas relevantes durante a tarefa em equipe — assertividade tranquila vale muito mais do que falar sem parar.',
      },
      {
        question: 'O que reprova mais rápido em testes práticos de atendimento ou vendas?',
        answer:
          'Postura fechada, impaciência, não fazer perguntas para entender o que o cliente simulado procura ou tentar empurrar um produto sem ouvir a necessidade do consumidor.',
      },
      {
        question: 'As empresas costumam cobrar teste de português ou matemática básica?',
        answer:
          'Sim, principalmente em vagas de caixa, faturamento, recepção, estoque e primeiro emprego. Revisar cálculos simples de porcentagem, regra de três, troco e ortografia básica ajuda bastante a passar tranquilo.',
      },
      {
        question: 'Devo levar documentos originais já no dia da dinâmica ou entrevista?',
        answer:
          'Leve apenas seu RG/CPF (para identificação na portaria) e uma cópia impressa do currículo. Só entregue cópias de documentos admissionais completos quando receber a confirmação oficial de aprovação ou solicitação do exame admissional.',
      },
      {
        question: 'Se eu não passar em uma seleção, posso me candidatar novamente na mesma empresa depois?',
        answer:
          'Sim, na maioria das empresas não há restrição. Aproveite eventuais aprendizados, faça um curso complementar ou atualize seu currículo e continue acompanhando futuras vagas daquela companhia no portal.',
      },
    ],
  },
  // --- Primeiro Emprego (2º e 3º artigos) ---
  {
    slug: 'cursos-gratuitos-e-qualificacoes-para-conseguir-emprego-olimpia',
    title: 'Cursos gratuitos e qualificações rápidas que realmente pesam no currículo em Olímpia e região',
    excerpt:
      'Conheça os cursos livres e técnicos gratuitos mais valorizados pelos recrutadores locais — de informática e atendimento a hotelaria, vendas e segurança — para turbinar seu currículo.',
    category: 'Primeiro Emprego',
    publishedAt: '2026-08-02',
    updatedAt: '2026-08-02',
    readingTime: '8 min de leitura',
    author: 'Equipe Editorial RH Olímpia',
    keywords: [
      'cursos gratuitos Olímpia',
      'cursos para primeiro emprego',
      'qualificação profissional interior SP',
      'SENAC SENAI SEBRAE gratuitos',
      'melhorar currículo sem experiência',
    ],
    sections: [
      {
        heading: '1. Por que cursos rápidos fazem tanta diferença para quem está começando',
        paragraphs: [
          'Quando dois candidatos jovens não têm experiência anterior em carteira, o recrutador compara outros sinais de dedicação: quem aproveitou o tempo livre para estudar informática, atendimento ou rotinas administrativas sai imediatamente na frente.',
          'Não é preciso esperar anos por uma faculdade para melhorar suas chances. Certificados de 10 a 60 horas em instituições reconhecidas já demonstram iniciativa e preparo prático para começar bem.',
        ],
      },
      {
        heading: '2. Áreas de qualificação mais valorizadas em Olímpia e cidades vizinhas',
        paragraphs: [
          'Escolha cursos alinhados às vagas que mais abrem na nossa microrregião em vez de acumular certificados aleatórios sem conexão com o mercado local.',
        ],
        bullets: [
          'Informática e Pacote Office: Word, Excel básico/intermediário, e-mail corporativo e digitação ágil — indispensáveis para recepção, escritório e estoque.',
          'Atendimento ao Cliente, Vendas e Varejo: técnicas de abordagem, comunicação cordial, operação de caixa e vendas via WhatsApp.',
          'Hotelaria, Turismo e Gastronomia: hospitalidade, boas práticas na manipulação de alimentos, camareira/governança e noções de inglês ou espanhol para recepção.',
          'Indústria, Logística e Segurança: introdução à logística, leitura e interpretação de desenhos, mecânica básica e conhecimentos sobre normas regulamentadoras.',
        ],
      },
      {
        heading: '3. Onde encontrar cursos gratuitos confiáveis (presenciais e online)',
        paragraphs: [
          'Diversas instituições oficiais e escolas técnicas mantêm portais gratuitos com certificado válido em todo o país e turmas presenciais na região.',
        ],
        bullets: [
          'SENAI e SENAC (portais EAD gratuitos e bolsas presenciais do Programa Senac de Gratuidade).',
          'SEBRAE (trilhas online gratuitas de atendimento, vendas, marketing digital e finanças).',
          'ETECs e Fatecs (cursos técnicos públicos gratuitos via vestibulinho na região).',
          'Escola Virtual Fundação Bradesco e Escola Virtual Gov.br (cursos curtos de Office, comunicação escrita e organização).',
          'Programas municipais de qualificação em parceria com o Posto de Atendimento ao Trabalhador (PAT) e Fundo Social.',
        ],
      },
      {
        heading: '4. Como apresentar esses cursos corretamente no seu currículo',
        paragraphs: [
          'Inclua o nome exato do curso, a instituição emissora, a carga horária e o ano de conclusão (ou "Em andamento"). Coloque primeiro os cursos ligados à vaga pretendida.',
          'Mais importante do que o PDF do certificado é saber explicar na entrevista o que você aprendeu na prática — por exemplo, montar uma planilha de controle de estoque ou atender um cliente insatisfeito com educação.',
        ],
      },
    ],
    faq: [
      {
        question: 'Cursos gratuitos online com certificado realmente têm valor para as empresas?',
        answer:
          'Sim, desde que venham de instituições sérias e reconhecidas (como SENAC, SENAI, SEBRAE, Fundação Bradesco, Escola Virtual Gov.br ou universidades públicas) e que você realmente domine o conteúdo aprendido caso seja testado.',
      },
      {
        question: 'Quantos cursos devo colocar no currículo de primeiro emprego?',
        answer:
          'Entre 3 e 6 cursos bem escolhidos e alinhados ao cargo pretendido são mais eficientes do que uma lista gigante de 20 certificados desconexos. Qualidade e foco valem mais do que quantidade.',
      },
      {
        question: 'Qual o melhor curso rápido para quem quer trabalhar em lojas, restaurantes ou hotéis de Olímpia?',
        answer:
          'Combine um curso de Excelência no Atendimento ao Cliente com Informática Básica (ou Boas Práticas na Manipulação de Alimentos, caso mire cozinha, lanchonetes e supermercados).',
      },
      {
        question: 'Posso colocar um curso que ainda estou fazendo no currículo?',
        answer:
          'Sim! Basta escrever o nome do curso, a instituição e indicar entre parênteses "(Em andamento — previsão de conclusão em mês/ano)". Isso mostra ao recrutador que você está se qualificando ativamente.',
      },
      {
        question: 'Preciso entregar os diplomas impressos junto com o currículo?',
        answer:
          'Não. Apenas liste os cursos no currículo. Cópias dos certificados só devem ser apresentadas caso a empresa solicite na fase de entrevista ou admissão.',
      },
    ],
  },
  {
    slug: 'como-se-preparar-para-primeira-entrevista-e-manter-o-emprego',
    title: 'Da primeira entrevista aos primeiros 90 dias: como conquistar e manter seu primeiro emprego',
    excerpt:
      'Guia prático para quem vai enfrentar o primeiro processo seletivo da vida e quer superar o período de experiência de 90 dias com boa avaliação, postura profissional e chance de efetivação.',
    category: 'Primeiro Emprego',
    publishedAt: '2026-08-10',
    updatedAt: '2026-08-10',
    readingTime: '8 min de leitura',
    author: 'Consultoria de Carreira RH Olímpia',
    keywords: [
      'primeira entrevista de emprego',
      'como passar no período de experiência',
      'dicas primeiro emprego',
      'postura profissional jovem',
      'primeiros 90 dias no trabalho',
    ],
    sections: [
      {
        heading: '1. Vencendo o nervosismo antes da primeira entrevista',
        paragraphs: [
          'Sentir frio na barriga antes da primeira entrevista de emprego é completamente normal — até profissionais experientes sentem isso. Os recrutadores entendem o nervosismo inicial e não esperam perfeição técnica, mas observam educação, clareza e interesse verdadeiro pela vaga.',
          'Treinar em voz alta diante do espelho ou com um familiar por 10 minutos, contando quem você é, o que estuda e por que quer aprender aquela profissão, reduz drasticamente a chance de dar branco na hora.',
        ],
        bullets: [
          'Durma bem na noite anterior e saia de casa com folga para evitar correria.',
          'Vista roupas limpas e discretas — evite bonés, chinelos, regatas esportivas ou excesso de perfume.',
          'Responda às perguntas com frases completas em vez de apenas "sim" ou "não".',
        ],
      },
      {
        heading: '2. Os 5 hábitos que garantem aprovação no período de experiência (45/90 dias)',
        paragraphs: [
          'Conseguir a vaga é o primeiro passo; passar pelos primeiros 90 dias de experiência e conquistar a confiança do gestor e dos colegas consolida seu início de carreira.',
        ],
        bullets: [
          'Pontualidade absoluta: chegue alguns minutos antes para trocar uniforme ou organizar seu posto antes do início do expediente.',
          'Anote tudo na primeira semana: leve um bloquinho para registrar senhas de sistema, horários de rotina e instruções, evitando perguntar a mesma coisa cinco vezes.',
          'Uso consciente do celular: durante o horário de trabalho, mantenha o aparelho guardado ou silencioso, usando apenas nos intervalos combinados ou emergências.',
          'Pergunte antes de errar: quando tiver dúvida sobre um procedimento, confirme com seu líder em vez de improvisar e gerar retrabalho.',
          'Espírito de equipe: cumpra suas tarefas com capricho e ajude colegas quando finalizar sua parte sem esperar que mandem o tempo todo.',
        ],
      },
      {
        heading: '3. Lidando bem com feedbacks e correções no começo',
        paragraphs: [
          'Errar faz parte do aprendizado no primeiro emprego. O que diferencia quem permanece na empresa é como reage quando recebe uma orientação ou correção do supervisor.',
          'Ouça com atenção sem ficar na defensiva, agradeça a dica, ajuste o modo de fazer imediatamente e mostre evolução na semana seguinte. Essa maturidade é extremamente valorizada pelos gestores locais.',
        ],
      },
      {
        heading: '4. Conciliando trabalho e estudos sem perder o rendimento',
        paragraphs: [
          'Se você estuda no Ensino Médio, técnico ou faculdade, organize sua semana com disciplina desde o primeiro mês. Deixe uniforme e material escolar separados na noite anterior, cuide da alimentação e respeite seus horários de descanso.',
          'Caso tenha provas importantes ou semanas acadêmicas, converse com seu gestor com antecedência para alinhar eventuais ajustes previstos em lei (como redução de jornada em dias de prova no estágio).',
        ],
      },
    ],
    faq: [
      {
        question: 'É normal ficar nervoso e gaguejar um pouco na primeira entrevista?',
        answer:
          'Totalmente normal. Se perceber que travou, respire fundo por dois segundos e peça educadamente: "Posso organizar meu raciocínio e responder novamente?". Os entrevistadores respeitam muito quem demonstra sinceridade e calma para se recompor.',
      },
      {
        question: 'Posso levar minha mãe ou meu pai junto comigo na entrevista de emprego?',
        answer:
          'Se você for menor de idade e precisar de acompanhante no trajeto, tudo bem ir junto até a entrada da empresa, mas quem entra na sala, conversa com o RH e entrega os documentos deve ser exclusivamente você.',
      },
      {
        question: 'O que acontece se eu cometer um erro na primeira semana de trabalho?',
        answer:
          'Erros pequenos de adaptação são esperados em qualquer começo. Avise seu supervisor rapidamente, assuma a responsabilidade sem culpar terceiros, aprenda o jeito correto de resolver e anote para não repetir.',
      },
      {
        question: 'Posso pedir atestado ou declaração quando precisar faltar para fazer prova na escola?',
        answer:
          'No caso de Estágio (Lei nº 11.788/2008), o estudante tem direito legal à redução de carga horária pela metade nos períodos de avaliação escolar, desde que apresente o calendário acadêmico com antecedência. No Jovem Aprendiz e CLT, alinhe sempre previamente com o RH e apresente declarações oficiais da instituição.',
      },
      {
        question: 'Quando devo pedir um feedback para saber como estou indo na experiência?',
        answer:
          'Por volta dos 30 dias de trabalho, você pode pedir uma conversa rápida de 5 minutos ao seu supervisor perguntando: "Queria saber como está avaliando meu desempenho até aqui e em que pontos posso melhorar para contribuir ainda mais". Isso mostra maturidade rara no início de carreira.',
      },
    ],
  },
  // --- Direitos e Contratos (2º e 3º artigos) ---
  {
    slug: 'escala-6x1-12x36-hora-extra-e-adicional-noturno-direitos',
    title: 'Escala 6x1, 12x36, folgas, horas extras e adicional noturno: entenda seus direitos no trabalho',
    excerpt:
      'Explicação clara sobre as jornadas e escalas mais comuns em Olímpia e região — comércio, supermercados, resorts, portaria e saúde — e como funcionam descanso, banco de horas e adicionais.',
    category: 'Direitos e Contratos',
    publishedAt: '2026-08-18',
    updatedAt: '2026-08-18',
    readingTime: '9 min de leitura',
    author: 'Equipe Editorial RH Olímpia',
    keywords: [
      'escala 6x1 direitos',
      'escala 12x36 como funciona',
      'hora extra adicional noturno',
      'folga domingo comércio',
      'banco de horas CLT',
    ],
    sections: [
      {
        heading: '1. Jornada padrão de 44 horas semanais e intervalos obrigatórios',
        paragraphs: [
          'A Constituição Federal e a CLT estabelecem como limite padrão 8 horas diárias e 44 horas semanais de trabalho (ou 220 horas mensais para cálculo salarial). Dentro desse limite, existem diferentes formas de organizar os dias da semana conforme a necessidade da empresa.',
          'Em jornadas acima de 6 horas diárias, é obrigatório um intervalo mínimo de 1 hora (podendo ser reduzido até 30 minutos apenas mediante acordo/convenção coletiva) e máximo de 2 horas para refeição e descanso. Para jornadas entre 4 e 6 horas, o intervalo obrigatório é de 15 minutos. Além disso, entre o fim de um expediente e o início do próximo deve haver no mínimo 11 horas seguidas de descanso (intervalo interjornada).',
        ],
      },
      {
        heading: '2. Escala 6x1: muito comum no comércio, supermercados e turismo',
        paragraphs: [
          'Na escala 6x1, o colaborador trabalha 6 dias seguidos e folga 1 dia na semana, respeitando o teto de 44 horas semanais (por exemplo, 7h20 por dia de trabalho). Como a folga pode cair em dias úteis, muitas dúvidas surgem sobre os domingos.',
          'Pela legislação e convenções coletivas do comércio e turismo, a folga semanal (DSR — Descanso Semanal Remunerado) deve coincidir periodicamente com o domingo: para mulheres no comércio aplica-se frequentemente a escala de pelo menos um domingo de folga a cada quinzena (conforme entendimento vigente e normas do comércio), e para todos os trabalhadores do varejo existem regras de revezamento dominical e pagamento dobrado ou folga compensatória em feriados trabalhados.',
        ],
      },
      {
        heading: '3. Escala 12x36: portaria, vigilância, saúde e recepção noturna',
        paragraphs: [
          'Muito presente em hospitais, clínicas, condomínios e recepções de hotéis de Olímpia, a escala 12x36 combina 12 horas consecutivas de trabalho seguidas por 36 horas ininterruptas de descanso.',
          'A Reforma Trabalhista passou a permitir a adoção da 12x36 mediante acordo individual escrito, convenção coletiva ou acordo coletivo, com a remuneração mensal já englobando os descansos semanais e feriados (salvo previsão mais benéfica em convenção coletiva da categoria). Quando houver trabalho noturno, o adicional noturno continua devido normalmente.',
        ],
      },
      {
        heading: '4. Hora extra, banco de horas e adicional noturno',
        paragraphs: [
          'Horas trabalhadas além da jornada contratada configuram hora extra — limitada por lei em regra a até 2 horas extras por dia — e devem ser pagas com acréscimo mínimo de 50% em dias normais (ou 100% em domingos/feriados não compensados), salvo quando houver acordo válido de banco de horas para compensação em folgas.',
          'No banco de horas por acordo individual escrito, a compensação deve ocorrer em até 6 meses; por acordo ou convenção coletiva, em até 1 ano. Já o adicional noturno urbano incide sobre o trabalho realizado entre 22h e 5h, com acréscimo de no mínimo 20% sobre a hora normal e redução da hora noturna para 52 minutos e 30 segundos.',
        ],
        bullets: [
          'Confira sempre seu espelho de ponto e contracheque (holerite) mensalmente.',
          'Anote seus horários reais caso trabalhe em empresa com menos de 20 funcionários sem registro eletrônico, para conferência justa.',
        ],
      },
    ],
    faq: [
      {
        question: 'O horário de almoço conta dentro das 8 horas de trabalho?',
        answer:
          'Não. O intervalo intrajornada (almoço/jantar de 1h ou mais) não é computado na jornada de trabalho. Por exemplo, quem entra às 8h com 1h de almoço e sai às 17h cumpriu 8 horas efetivas de trabalho.',
      },
      {
        question: 'Se eu trabalhar no feriado na escala 6x1, recebo em dobro?',
        answer:
          'Sim, na escala 6x1 o trabalho em feriado civil ou religioso deve ser pago em dobro (adicional de 100%) OU compensado com folga adicional em outro dia, conforme as regras da empresa e da convenção coletiva da categoria.',
      },
      {
        question: 'Banco de horas pode descontar do meu salário se eu ficar devendo horas?',
        answer:
          'Se o contrato terminar por demissão sem justa causa ou o prazo do banco expirar, horas positivas devem ser pagas como extras com adicional. Já eventuais horas negativas só podem ser descontadas conforme regras estritas do acordo coletivo ou caso o desligamento ocorra por pedido do empregado.',
      },
      {
        question: 'Quem trabalha das 18h às 02h recebe adicional noturno sobre todas as horas?',
        answer:
          'Não sobre todas: recebe adicional noturno especificamente sobre as horas trabalhadas a partir das 22h (das 22h às 02h, neste exemplo), além da prorrogação quando o expediente ultrapassa integralmente as 5h da manhã.',
      },
      {
        question: 'Onde posso consultar as regras específicas da minha profissão na cidade?',
        answer:
          'Você pode consultar a Convenção Coletiva de Trabalho (CCT) do sindicato da sua categoria na região (como comerciários, hoteleiros, metalúrgicos ou transporte), que define pisos salariais, vale-alimentação e regras locais de folgas.',
      },
    ],
  },
  {
    slug: 'aviso-previo-ferias-rescisao-e-seguro-desemprego-guia-pratico',
    title: 'Férias, 13º salário, aviso prévio, rescisão e seguro-desemprego: guia prático para o trabalhador',
    excerpt:
      'Entenda como funcionam os cálculos e prazos de pagamento de férias, 13º salário, aviso prévio trabalhado ou indenizado, verbas rescisórias e requisitos do seguro-desemprego.',
    category: 'Direitos e Contratos',
    publishedAt: '2026-08-25',
    updatedAt: '2026-08-25',
    readingTime: '9 min de leitura',
    author: 'Equipe Editorial RH Olímpia',
    keywords: [
      'férias CLT direitos',
      'aviso prévio trabalhado e indenizado',
      'verbas rescisórias prazo',
      'seguro desemprego requisitos',
      '13º salário parcelas',
    ],
    sections: [
      {
        heading: '1. Férias anuais, abono pecuniário e prazo de pagamento',
        paragraphs: [
          'A cada 12 meses de trabalho na mesma empresa (período aquisitivo), o trabalhador CLT adquire direito a 30 dias de férias remuneradas, que devem ser concedidas nos 12 meses seguintes. Desde a Reforma Trabalhista, com concordância do empregado, as férias podem ser divididas em até 3 períodos (um deles com pelo menos 14 dias corridos e os outros dois com no mínimo 5 dias corridos cada).',
          'O pagamento das férias — salário do período acrescido de 1/3 constitucional — deve ser depositado até 2 dias antes do início do descanso. Além disso, o trabalhador pode optar por converter até 1/3 dos dias (10 dias) em dinheiro ("vender férias"), solicitando até 15 dias antes do término do período aquisitivo.',
        ],
      },
      {
        heading: '2. 13º salário: prazos legais e descontos aplicáveis',
        paragraphs: [
          'Todo empregado com carteira assinada que trabalhou ao menos 15 dias no mês recebe 1/12 do salário por mês trabalhado a título de 13º salário. A primeira parcela (metade do valor bruto, sem descontos) deve ser paga até 30 de novembro, e a segunda parcela (com descontos de INSS e eventual IRRF) até 20 de dezembro.',
        ],
      },
      {
        heading: '3. Aviso prévio trabalhado, indenizado e pedido de demissão',
        paragraphs: [
          'Quando há demissão sem justa causa por iniciativa da empresa após o período de experiência, o aviso prévio mínimo é de 30 dias, acrescido de 3 dias por ano completo trabalhado na mesma empresa (até o limite de 90 dias). No aviso prévio trabalhado por iniciativa do empregador, o colaborador tem direito a escolher entre reduzir 2 horas diárias da jornada ou faltar os últimos 7 dias corridos sem desconto.',
          'Se a demissão for imediata (aviso prévio indenizado), a empresa paga esses dias na rescisão. Já quando é o empregado quem pede demissão, o aviso prévio é de 30 dias (sem os 3 dias extras por ano), e caso o trabalhador opte por sair imediatamente sem cumprir, a empresa pode descontar o valor equivalente a um mês na rescisão.',
        ],
      },
      {
        heading: '4. Prazo de pagamento da rescisão e modalidades de desligamento',
        paragraphs: [
          'Independentemente do motivo da saída ou de o aviso prévio ter sido trabalhado ou indenizado, a empresa tem o prazo legal de até 10 dias corridos contados do término do contrato para quitar todas as verbas rescisórias e entregar os documentos de baixa e guias de saque/seguro quando devidos.',
        ],
        bullets: [
          'Demissão sem justa causa: saldo de salário, aviso prévio, férias vencidas e proporcionais + 1/3, 13º proporcional, saque do FGTS + multa de 40% e guias de Seguro-Desemprego.',
          'Pedido de demissão: saldo de salário, férias vencidas e proporcionais + 1/3, 13º proporcional (sem saque imediato do FGTS, multa de 40% ou seguro-desemprego).',
          'Acordo entre empregado e empresa (Art. 484-A da CLT): metade do aviso prévio indenizado, multa de 20% do FGTS, saque de até 80% do saldo do FGTS e demais verbas integrais (sem direito ao seguro-desemprego).',
        ],
      },
      {
        heading: '5. Regras principais para solicitar o Seguro-Desemprego',
        paragraphs: [
          'Tem direito ao Seguro-Desemprego quem foi dispensado sem justa causa (ou rescisão indireta), não possui outra fonte de renda própria suficiente para sustento e cumpre o tempo mínimo de trabalho nos últimos meses anteriores à dispensa: 12 meses na 1ª solicitação, 9 meses na 2ª solicitação e 6 meses a partir da 3ª solicitação.',
          'O pedido pode ser feito online diretamente pelo aplicativo Carteira de Trabalho Digital ou portal Gov.br entre o 7º e o 120º dia após a demissão.',
        ],
      },
    ],
    faq: [
      {
        question: 'Se eu tiver faltas injustificadas no ano, perco dias de férias?',
        answer:
          'Sim. Até 5 faltas injustificadas no período de 12 meses não reduzem as férias (você mantém os 30 dias). De 6 a 14 faltas cai para 24 dias; de 15 a 23 faltas cai para 18 dias; de 24 a 32 faltas cai para 12 dias; acima de 32 faltas injustificadas perde-se o direito ao período.',
      },
      {
        question: 'Quando peço demissão recebo férias proporcionais e 13º proporcional?',
        answer:
          'Sim. Mesmo pedindo demissão (inclusive antes de completar 1 ano de empresa), você tem direito garantido a receber o saldo dos dias trabalhados, 13º salário proporcional e férias vencidas/proporcionais acrescidas de 1/3 constitucional.',
      },
      {
        question: 'Em quanto tempo a empresa deve pagar minha rescisão?',
        answer:
          'O prazo unificado na CLT é de até 10 dias corridos após o último dia efetivo de trabalho (ou data do desligamento no aviso indenizado). Caso atrase injustificadamente, a lei prevê multa em favor do empregado no valor de um salário.',
      },
      {
        question: 'No acordo trabalhista (demissão consensual) tenho direito ao Seguro-Desemprego?',
        answer:
          'Não. A modalidade de acordo entre empresa e empregado permite sacar até 80% do FGTS com multa de 20%, mas não dá acesso ao Seguro-Desemprego.',
      },
      {
        question: 'Posso usar a Carteira de Trabalho Digital para dar entrada no Seguro-Desemprego?',
        answer:
          'Sim. Basta acessar o aplicativo Carteira de Trabalho Digital com sua conta Gov.br, informar o número do requerimento gerado pelo empregador e acompanhar as parcelas diretamente pelo celular.',
      },
    ],
  },
  // --- Para Empresas (2º e 3º artigos) ---
  {
    slug: 'como-fazer-triagem-de-curriculos-e-conduzir-entrevistas-eficazes',
    title: 'Como conduzir triagem de currículos e entrevistas estruturadas para contratar certo na primeira tentativa',
    excerpt:
      'Método prático para empresários, gerentes de loja e analistas de RH avaliarem currículos sem perder tempo, aplicarem perguntas baseadas em comportamento e escolherem o candidato ideal.',
    category: 'Para Empresas',
    publishedAt: '2026-09-03',
    updatedAt: '2026-09-03',
    readingTime: '9 min de leitura',
    author: 'Consultoria de Carreira RH Olímpia',
    keywords: [
      'triagem de currículos empresa',
      'como entrevistar candidatos',
      'roteiro de entrevista RH',
      'recrutamento eficaz Olímpia',
      'contratar funcionário certo',
    ],
    sections: [
      {
        heading: '1. Defina 3 critérios eliminatórios e 3 desejáveis antes de abrir o funil',
        paragraphs: [
          'Muitas contratações dão errado não por falta de candidatos bons, mas porque quem entrevista avalia cada pessoa por critérios diferentes no improviso. Antes de iniciar a triagem no Painel da Empresa do RH Olímpia, escreva em três linhas o perfil exato de quem resolve a dor da vaga.',
          'Separe o que realmente impede a contratação (ex.: disponibilidade para turno da noite, CNH B ou morar na região) do que pode ser treinado nos primeiros 30 dias (como o sistema específico usado pela sua loja ou hotel).',
        ],
      },
      {
        heading: '2. Triagem rápida e pré-entrevista por WhatsApp',
        paragraphs: [
          'Ao receber 20 ou 40 currículos no portal, filtre primeiro pelos requisitos objetivos e convoque de 5 a 8 melhores perfis para uma checagem rápida de 3 minutos antes de marcar horário presencial.',
          'Confirme disponibilidade real de escala/finais de semana, distância/transporte e alinhamento salarial antes da entrevista presencial. Esse filtro prévio elimina grande parte das faltas e das entrevistas perdidas por incompatibilidade básica.',
        ],
        bullets: [
          'Use as etapas do funil no Painel do RH Olímpia (Novo, Em análise, Entrevista, Contratado) para não perder nenhum contato bom.',
          'Anote observações rápidas no controle interno da vaga sempre que conversar com um candidato.',
        ],
      },
      {
        heading: '3. Roteiro de entrevista estruturada: pergunte pelo passado real, não por hipóteses',
        paragraphs: [
          'Perguntas genéricas como "Você trabalha bem em equipe?" sempre recebem resposta "Sim". Para descobrir como o candidato realmente age no dia a dia, peça exemplos concretos de situações já vividas.',
          'Aplique as mesmas 5 ou 6 perguntas principais a todos os finalistas para conseguir comparar objetivamente quem se destacou.',
        ],
        bullets: [
          '"Conte uma situação em que precisou atender um cliente muito irritado. O que você fez?"',
          '"Descreva um dia de movimento muito intenso no último trabalho. Como organizou suas prioridades?"',
          '"Qual tarefa você dominava melhor e o que levou mais tempo para aprender?"',
          '"Você já recebeu uma crítica ou orientação difícil de um supervisor? Como reagiu?"',
        ],
      },
      {
        heading: '4. Teste prático curto e checagem de referências com ética',
        paragraphs: [
          'Para cargos operacionais, vendas ou administrativos, um microteste de 15 minutos durante a etapa final (como conferir um caixa simulado, montar uma planilha básica ou simular um atendimento) evita surpresas após o registro em carteira.',
          'Antes de fechar a proposta, peça permissão ao candidato para confirmar referências profissionais com ex-gestores quando o cargo envolver alta confiança financeira ou liderança.',
        ],
      },
    ],
    faq: [
      {
        question: 'Quantos candidatos devo entrevistar para preencher uma vaga com segurança?',
        answer:
          'Para a maioria das vagas comerciais, operacionais e administrativas em Olímpia, triar bem o funil e entrevistar de 3 a 5 candidatos altamente aderentes já oferece uma comparação excelente sem sobrecarregar a agenda do gestor.',
      },
      {
        question: 'Como lidar com candidatos que faltam à entrevista marcada sem avisar?',
        answer:
          'Reduza esse índice enviando uma confirmação educada no WhatsApp na manhã anterior (ou 2 horas antes), informando claramente o endereço/ponto de referência e alinhando salário e horário já na pré-triagem.',
      },
      {
        question: 'Posso avaliar candidatos que ainda não têm experiência no meu segmento específico?',
        answer:
          'Sim. Muitas vezes contratar alguém com ótima postura, assiduidade e experiência de atendimento em outro ramo — e treinar os processos internos da sua empresa nos primeiros 15 dias — gera colaboradores mais fiéis do que buscar apenas currículos idênticos.',
      },
      {
        question: 'Por que dar retorno aos candidatos reprovados é importante para a empresa?',
        answer:
          'Em cidades de porte médio como Olímpia, o candidato de hoje também é cliente da sua loja ou indica conhecidos para futuras vagas. Uma mensagem educada agradecendo a participação preserva o respeito pela sua marca empregadora.',
      },
      {
        question: 'Como o Painel da Empresa do RH Olímpia ajuda a organizar a seleção?',
        answer:
          'Você recebe os currículos estruturados em um só lugar, pode alterar o status de cada candidato por etapa, registrar anotações da equipe e iniciar o convite pelo WhatsApp em um clique sem depender de papéis perdidos no balcão.',
      },
    ],
  },
  {
    slug: 'como-reduzir-rotatividade-e-reter-talentos-em-olimpia',
    title: 'Como reduzir a rotatividade (turnover) e reter bons profissionais no comércio, turismo e serviços de Olímpia',
    excerpt:
      'Entenda por que funcionários bons pedem demissão nos primeiros 90 dias e aplique ações simples de integração, escala clara, feedback e reconhecimento para estabilizar sua equipe.',
    category: 'Para Empresas',
    publishedAt: '2026-09-10',
    updatedAt: '2026-09-10',
    readingTime: '8 min de leitura',
    author: 'Equipe Editorial RH Olímpia',
    keywords: [
      'reduzir turnover empresa',
      'reter funcionários comércio turismo',
      'onboarding novos colaboradores',
      'gestão de pessoas Olímpia',
      'evitar rotatividade equipe',
    ],
    sections: [
      {
        heading: '1. O custo oculto de perder um funcionário antes de 90 dias',
        paragraphs: [
          'Quando um colaborador sai logo nos primeiros meses, a empresa não perde apenas tempo de anúncio e exames admissionais: perde produtividade da equipe sobrecarregada, qualidade no atendimento ao cliente e horas que o gerente gastou ensinando a rotina do zero.',
          'Na grande maioria dos casos em Olímpia e região, saídas precoces acontecem por dois motivos evitáveis: frustração de expectativas sobre horários/rotina (não explicados direito na contratação) ou falta total de acompanhamento na primeira semana.',
        ],
      },
      {
        heading: '2. Integração simples (Onboarding) nos primeiros 7 dias',
        paragraphs: [
          'Jogar o novato direto no balcão ou no atendimento de fim de semana sem apresentar a equipe nem explicar o básico gera ansiedade e erros evitáveis. Um plano simples de integração não custa nada e muda completamente a retenção.',
        ],
        bullets: [
          'Prepare antes da chegada: uniforme, crachá, senha de sistema, armário e um colega padrinho para tirar dúvidas rápidas na primeira semana.',
          'Explique claramente metas, regras de intervalo, uso de celular e a quem recorrer em imprevistos.',
          'Faça uma conversa curta no 7º dia e outra no 30º dia para perguntar se algo ficou confuso e corrigir rotas cedo.',
        ],
      },
      {
        heading: '3. Previsibilidade de escalas e clareza na liderança',
        paragraphs: [
          'Em setores que trabalham aos finais de semana — como turismo, bares, restaurantes e supermercados —, mudar folgas de última hora constantemente é uma das maiores fontes de desgaste e pedidos de demissão.',
          'Publicar a escala mensal ou quinzenal com antecedência permite que o funcionário organize família, médicos e estudos, aumentando muito o compromisso dele com a empresa.',
        ],
      },
      {
        heading: '4. Reconhecimento acessível para pequenas e médias empresas',
        paragraphs: [
          'Reter talentos não depende apenas de salários gigantes. Ambiente respeitoso (sem humilhações públicas), pagamento rigorosamente em dia, comissões ou bônus claros por metas alcançáveis, folga no aniversário e feedback positivo quando alguém atende bem um cliente criam lealdade real.',
          'Sempre que surgir uma vaga de liderança ou salário maior na empresa, avalie primeiro quem já veste a camisa internamente antes de buscar fora.',
        ],
      },
    ],
    faq: [
      {
        question: 'Qual é o momento mais crítico em que novos funcionários costumam pedir demissão?',
        answer:
          'Os primeiros 15 a 45 dias concentram a maior parte dos desligamentos precoces, geralmente quando o colaborador percebe que o horário real, o ritmo de cobrança ou a falta de treinamento não correspondem ao que foi combinado na entrevista.',
      },
      {
        question: 'Como uma empresa pequena de Olímpia consegue competir com grandes redes na retenção?',
        answer:
          'Pequenas e médias empresas têm uma vantagem enorme: proximidade humana. Liderança respeitosa, comunicação direta, flexibilidade combinada em situações pontuais, reconhecimento genuíno e plano claro de comissões ou evolução criam forte vínculo com a equipe.',
      },
      {
        question: 'Entrevista de desligamento ajuda mesmo quando o funcionário já pediu para sair?',
        answer:
          'Sim. Perguntar educadamente ao colaborador o que motivou a saída e o que ele melhoraria no ambiente de trabalho revela problemas invisíveis de escala, liderança ou treinamento que ajudam a evitar as próximas perdas.',
      },
      {
        question: 'Divulgar benefícios e escala real no anúncio ajuda a diminuir a rotatividade?',
        answer:
          'Ajuda muito. Quando o candidato se inscreve sabendo exatamente horário, exigência física, ambiente e faixa salarial, chegam pessoas verdadeiramente dispostas àquela rotina, elevando o tempo de permanência na vaga.',
      },
      {
        question: 'Vale oferecer plano de crescimento para cargos operacionais?',
        answer:
          'Sim. Mostrar que um auxiliar pode virar operador pleno, líder de turno, subgerente ou migrar para o administrativo quando houver desempenho e qualificação motiva os melhores profissionais a permanecer na empresa.',
      },
    ],
  },
  {
    slug: 'palavras-chave-curriculo-filtros-ats-olimpia',
    title: 'Palavras-chave no currículo: como passar pelos filtros e triagens automáticas das empresas em Olímpia',
    excerpt:
      'Entenda como os recrutadores e sistemas de seleção filtram currículos por termos técnicos, habilidades e ferramentas, e como incluir as palavras certas para seu perfil ser encontrado rapidamente.',
    category: 'Currículo',
    publishedAt: '2026-09-17',
    updatedAt: '2026-09-17',
    readingTime: '7 min de leitura',
    author: 'Equipe Editorial RH Olímpia',
    keywords: [
      'palavras-chave currículo',
      'filtros de currículo Olímpia',
      'triagem automática ATS',
      'habilidades currículo',
      'como passar na triagem de vagas',
      'termos técnicos currículo',
    ],
    sections: [
      {
        heading: '1. O que são palavras-chave e por que os recrutadores buscam termos específicos',
        paragraphs: [
          'Quando uma rede hoteleira, supermercado ou indústria de Olímpia abre uma vaga e recebe centenas de candidaturas, a equipe de RH precisa de filtros para identificar rapidamente quem possui os requisitos mínimos. Palavras-chave são substantivos, verbos e siglas que definem funções, softwares, rotinas e certificados exigidos para o cargo.',
          'Se a vaga pede "fechamento de caixa, sistema PDV e conciliação de cartões" e no seu currículo consta apenas "trabalhei no comércio", o sistema ou o analista de triagem pode deixar seu perfil de lado simplesmente porque o termo específico não foi encontrado no texto.',
        ],
        bullets: [
          'Analise a descrição da vaga anunciada e destaque as expressões que se repetem com frequência.',
          'Inclua termos técnicos específicos do seu segmento (ex.: conferência de nota fiscal, inventário, boas práticas alimentares).',
          'Evite sinônimos rebuscados que ninguém pesquisa; use a nomenclatura adotada no dia a dia da profissão.',
        ],
      },
      {
        heading: '2. Onde posicionar as palavras-chave no documento sem poluir a leitura',
        paragraphs: [
          'As palavras-chave devem aparecer de forma natural em três seções estratégicas do currículo: no resumo profissional, na lista de competências técnicas e nas descrições de atividades das experiências anteriores.',
          'Nunca tente criar uma lista solta de palavras desconexas no rodapé ou esconder termos em letras brancas — recrutadores experientes e ferramentas modernas detectam essa prática e desclassificam o candidato por tentativa de manipulação.',
        ],
        bullets: [
          'No resumo: "Profissional com 4 anos de experiência em atendimento ao cliente, controle de estoque e reposição em supermercados de Olímpia."',
          'Nas competências: liste ferramentas reais (ex.: Pacote Office, Excel Básico, Sistema Totvs, Máquinas de Cartão, ERP).',
          'Nas experiências: utilize verbos de ação vinculados aos resultados (ex.: "Operação de caixa registradora e atendimento a mais de 120 clientes diários").',
        ],
      },
      {
        heading: '3. Exemplos práticos de palavras-chave por segmento em Olímpia e região',
        paragraphs: [
          'Cada setor econômico da nossa microrregião valoriza termos distintos. No turismo e hotelaria, palavras ligadas à hospitalidade e idiomas contam pontos; no comércio e varejo, atendimento ágil e matemática básica; na indústria e logística, segurança e conferência.',
          'Adaptar essas palavras de acordo com a vaga desejada aumenta em até quatro vezes as chances de o seu currículo ser lido com atenção na primeira triagem.',
        ],
        bullets: [
          'Hotelaria e Resorts: check-in, check-out, governança, camareira, atendimento bilíngue, recreação, manipulação de alimentos.',
          'Comércio e Varejo: operador de caixa, repositor, precificação, inventário rotativo, vendas consultivas, pós-venda, fidelização.',
          'Administrativo e Financeiro: contas a pagar e receber, faturamento, emissão de NFe, Excel intermediário, rotinas de departamento pessoal.',
          'Logística e Indústria: expedição, conferência de carga, separação de pedidos (picking), paletização, NR-11, empilhadeira.',
        ],
      },
    ],
    faq: [
      {
        question: 'Colocar muitas palavras-chave pode prejudicar meu currículo?',
        answer:
          'Apenas se elas forem forçadas ou se você não tiver o conhecimento real. Use palavras que você consiga justificar com tranquilidade na entrevista.',
      },
      {
        question: 'O portal RH Olímpia utiliza filtros por palavras-chave?',
        answer:
          'Sim. As empresas que contratam pelo portal pesquisam candidatos por cargo desejado, habilidades cadastradas, cidade e cursos concluídos.',
      },
    ],
  },
  {
    slug: 'curriculo-profissionais-acima-40-50-anos-olimpia',
    title: 'Currículo para profissionais com mais de 40 e 50 anos: valorizando maturidade, estabilidade e resultados',
    excerpt:
      'Estratégias práticas para estruturar histórico de carreira, atualizar termos tecnológicos e destacar comprometimento e inteligência emocional em processos seletivos da região.',
    category: 'Currículo',
    publishedAt: '2026-09-21',
    updatedAt: '2026-09-21',
    readingTime: '8 min de leitura',
    author: 'Consultoria de Carreira RH Olímpia',
    keywords: [
      'currículo acima de 40 anos',
      'emprego 50 mais Olímpia',
      'recolocação profissional maturidade',
      'experiência no currículo',
      'vagas comércio interior',
      'estabilidade profissional',
    ],
    sections: [
      {
        heading: '1. O valor da maturidade profissional no mercado de trabalho regional',
        paragraphs: [
          'Empresas de Olímpia, Barretos, Bebedouro e cidades vizinhas valorizam cada vez mais profissionais maduros por atributos que costumam faltar em equipes inexperientes: pontualidade rigorosa, inteligência emocional para lidar com clientes difíceis, responsabilidade com horários e baixa rotatividade.',
          'Em setores como hotelaria, comércio, recepção clínica e logística, o perfil sênior traz estabilidade às equipes. O desafio de quem tem mais de 40 ou 50 anos não é a falta de capacidade, mas saber apresentar seu histórico sem parecer desatualizado.',
        ],
        bullets: [
          'Destaque sua facilidade para resolver conflitos e manter a calma sob pressão de atendimento.',
          'Mostre histórico de fidelidade e estabilidade em empregos anteriores, um ponto muito valorizado por gestores locais.',
          'Evite frases que transmitam apego excessivo a métodos antigos; demonstre abertura e curiosidade para aprender.',
        ],
      },
      {
        heading: '2. Como resumir uma trajetória longa sem sobrecarregar as páginas',
        paragraphs: [
          'Quem trabalhou 20 ou 30 anos não deve transformar o currículo em um livro de memórias. Um documento profissional moderno deve ter no máximo duas páginas, focando nas experiências dos últimos 10 a 15 anos ou naquelas diretamente conectadas com a vaga atual.',
          'Experiências muito antigas de funções que não têm mais relação com o cargo desejado podem ser agrupadas em um único tópico sumarizado ou omitidas sem prejuízo.',
        ],
        bullets: [
          'Concentre o detalhamento nas três ou quatro últimas empresas onde você construiu resultados palpáveis.',
          'Se teve empresa própria ou atuou como autônomo, liste esse período como gestão comercial ou prestação de serviços.',
          'Remova datas de conclusão de cursos do ensino médio ou certificações que deixaram de existir há mais de duas décadas.',
        ],
      },
      {
        heading: '3. Demonstre familiaridade com ferramentas digitais e rotinas modernas',
        paragraphs: [
          'Um dos maiores preconceitos velados na triagem de profissionais maduros é a suposição de que eles têm aversão à tecnologia. Derrube esse mito logo na primeira leitura incluindo habilidades cotidianas como WhatsApp Business, planilhas eletrônicas, e-mail corporativo e sistemas de gestão.',
          'Fazer cursos rápidos e gratuitos em plataformas online do Senac, Sebrae ou Fundação Bradesco demonstra proatividade contínua e atualização com as exigências contemporâneas.',
        ],
        bullets: [
          'Mencione softwares e aplicativos que você utiliza no dia a dia com segurança.',
          'Adicione cursos recentes realizados nos últimos 12 a 24 meses.',
          'Mantenha seu currículo digital sempre atualizado em plataformas como o portal RH Olímpia.',
        ],
      },
    ],
    faq: [
      {
        question: 'Devo colocar minha data de nascimento ou idade no currículo?',
        answer:
          'Pelas boas práticas de contratação e diretrizes anti-discriminação, não é obrigatório informar idade nem data de nascimento. Deixe que suas competências falem primeiro.',
      },
      {
        question: 'Empresas de Olímpia contratam pessoas acima de 50 anos?',
        answer:
          'Sim. Resorts, supermercados, lojas tradicionais e empresas de serviços contratam frequentemente profissionais maduros pelo alto comprometimento e postura ética.',
      },
    ],
  },
  {
    slug: 'carta-apresentacao-mensagem-whatsapp-candidatura',
    title: 'Carta de apresentação e mensagem de WhatsApp para candidatura: modelos prontos que abrem portas',
    excerpt:
      'O que escrever ao enviar seu currículo por WhatsApp, e-mail ou formulário para o RH, transmitindo profissionalismo e educação sem parecer informal demais.',
    category: 'Currículo',
    publishedAt: '2026-09-25',
    updatedAt: '2026-09-25',
    readingTime: '7 min de leitura',
    author: 'Equipe Editorial RH Olímpia',
    keywords: [
      'mensagem candidatura whatsapp',
      'carta de apresentação modelo',
      'texto para enviar currículo',
      'como falar com recrutador whatsapp',
      'apresentação profissional',
      'mensagem primeiro contato RH',
    ],
    sections: [
      {
        heading: '1. O erro de enviar o currículo sem nenhuma mensagem de contexto',
        paragraphs: [
          'Enviar um arquivo em PDF no WhatsApp do recrutador com apenas "segue currículo" ou, pior, encaminhar o arquivo sem nenhuma palavra, transmite desinteresse e falta de traquejo profissional. O recrutador recebe dezenas de mensagens diárias e precisa saber quem é você e para qual vaga você está se apresentando.',
          'Uma mensagem inicial educada, objetiva e bem redigida funciona como um aperto de mão virtual e aumenta significativamente a probabilidade de o seu documento ser aberto com atenção.',
        ],
        bullets: [
          'Nunca envie apenas o arquivo solto ou áudios longos na primeira interação.',
          'Identifique-se com nome, sobrenome e a vaga específica que despertou seu interesse.',
          'Revise a ortografia e a pontuação antes de pressionar enviar.',
        ],
      },
      {
        heading: '2. Modelos prontos de mensagem de apresentação para WhatsApp',
        paragraphs: [
          'A mensagem no WhatsApp precisa ser direta, clara e não deve ultrapassar dois ou três parágrafos curtos. Use um tom cordial e profissional, adequado ao ambiente corporativo.',
          'Adapte o modelo abaixo com os seus dados reais antes de enviar ao contato de RH indicado no anúncio.',
        ],
        bullets: [
          'Modelo para vaga aberta: "Olá! Tudo bem? Me chamo [Seu Nome], resido em Olímpia e gostaria de me candidatar à vaga de [Nome da Vaga] anunciada no portal RH Olímpia. Tenho experiência em [Área/Atividade] e segue em anexo meu currículo atualizado. Agradeço a atenção e estou à disposição para conversar!"',
          'Modelo para banco de talentos: "Olá, equipe de RH! Meu nome é [Seu Nome], moro no bairro [Seu Bairro] em Olímpia e gostaria de deixar meu currículo à disposição para futuras oportunidades na área de [Sua Área]. Segue meu documento em anexo. Muito obrigado!"',
          'Modelo primeiro emprego: "Olá! Sou [Seu Nome], tenho 18 anos, resido em Olímpia e procuro minha primeira oportunidade como Jovem Aprendiz ou Auxiliar de Atendimento. Segue meu currículo com minhas qualificações e cursos. Desde já, agradeço pela oportunidade!"',
        ],
      },
      {
        heading: '3. Cuidados essenciais ao se comunicar com recrutadores',
        paragraphs: [
          'Lembre-se de que a foto de perfil do seu WhatsApp é o primeiro contato visual do recrutador com você. Utilize uma imagem nítida, com boa iluminação e semblante profissional, evitando fotos em trajes de banho, bebidas ou memes.',
          'Respeite o horário comercial: evite enviar mensagens de candidatura após as 19h ou durante os fins de semana, a menos que a empresa tenha plantão divulgado expressamente.',
        ],
        bullets: [
          'Configure seu WhatsApp com foto de perfil e recado profissionais.',
          'Envie o currículo em formato PDF com nome limpo (ex.: Curriculo-Mariana-Silva.pdf).',
          'Aguarde o retorno com paciência; não cobre respostas a cada poucas horas.',
        ],
      },
    ],
    faq: [
      {
        question: 'Posso mandar áudio no WhatsApp ao me candidatar?',
        answer:
          'Não é recomendável. No primeiro contato, envie sempre mensagem de texto clara para que o recrutador possa ler rapidamente sem precisar colocar fones de ouvido.',
      },
      {
        question: 'É necessário enviar carta de apresentação impressa?',
        answer:
          'Hoje quase todas as empresas preferem mensagens digitais curtas. A carta longa em papel só é usada em casos muito específicos ou quando solicitada expressamente.',
      },
    ],
  },
  {
    slug: 'trabalho-temporario-alta-temporada-olimpia-turismo',
    title: 'Trabalho temporário na alta temporada de Olímpia: como se planejar para feriados, férias e virar efetivo',
    excerpt:
      'O ciclo de contratações do turismo olímpiense nos períodos de julho, dezembro e janeiro: funções mais buscadas, rotinas de trabalho e o que fazer para garantir contratação definitiva.',
    category: 'Mercado Regional',
    publishedAt: '2026-09-29',
    updatedAt: '2026-09-29',
    readingTime: '9 min de leitura',
    author: 'Equipe Editorial RH Olímpia',
    keywords: [
      'trabalho temporário Olímpia',
      'alta temporada turismo Olímpia',
      'vagas temporárias resorts',
      'efetivação temporário',
      'emprego férias Olímpia',
      'hotelaria e parques aquáticos',
    ],
    sections: [
      {
        heading: '1. O calendário das contratações temporárias em Olímpia',
        paragraphs: [
          'Olímpia é um dos maiores polos turísticos do Brasil e recebe mais de 4 milhões de turistas ao ano. Essa vocação gera dois grandes picos anuais de contratações temporárias: a temporada de inverno (junho e julho) e o superpico de verão (novembro a fevereiro), além dos feriados nacionais prolongados.',
          'Os processos seletivos para a alta temporada começam de 30 a 60 dias antes dos períodos de pico. Quem aguarda as férias escolares começarem para procurar emprego geralmente encontra as vagas de resorts e parques já preenchidas.',
        ],
        bullets: [
          'Temporada de Inverno (Julho): envie seu currículo entre o início de maio e meados de junho.',
          'Temporada de Verão (Dezembro/Janeiro): processos seletivos aceleram em outubro e início de novembro.',
          'Feriados de Carnaval, Páscoa e 12 de Outubro: demandam equipes de reforço contratadas com 2 a 3 semanas de antecedência.',
        ],
      },
      {
        heading: '2. Quais são os cargos temporários com maior volume de vagas',
        paragraphs: [
          'Durante a alta temporada, a hotelaria e a gastronomia absorvem centenas de trabalhadores temporários. São funções com forte interação humana, exigência de pontualidade e ritmo acelerado de trabalho.',
          'Muitas vagas não exigem experiência profunda, sendo portas de entrada excelentes para quem deseja ingressar no mercado de trabalho e obter registro na carteira de trabalho.',
        ],
        bullets: [
          'Hotelaria: camareira, auxiliar de limpeza, garçom, cumim, recepcionista e recreador infantil.',
          'Parques e Atrações: atendente de bilheteria, operador de atrações, salva-vidas com certificação e monitores de fluxo.',
          'Alimentação: atendente de lanchonete, chapeiro, auxiliar de cozinha e estoquista de alimentos e bebidas.',
          'Comércio local: balconista de conveniência, operador de caixa e repositor em supermercados centrais.',
        ],
      },
      {
        heading: '3. A fórmula comprovada para ser efetivado após a temporada',
        paragraphs: [
          'Cerca de 25% a 40% dos colaboradores temporários que demonstram alta dedicação, pontualidade britânica e facilidade para trabalhar em equipe são convidados a permanecer como efetivos ao término do contrato.',
          'Os gestores de resorts e restaurantes observam principalmente a postura nos dias mais cheios: quem mantém o sorriso no rosto, ajuda os colegas sem esperar ordem e nunca falta nos dias críticos se destaca naturalmente.',
        ],
        bullets: [
          'Seja pontual em todos os turnos, especialmente nos fins de semana e feriados com casa cheia.',
          'Trate o turista com carinho e gentileza — avaliações positivas de hóspedes com seu nome pesam muito na efetivação.',
          'Avise seu líder no último mês do contrato sobre seu interesse em continuar na empresa como colaborador efetivo.',
        ],
      },
    ],
    faq: [
      {
        question: 'O trabalho temporário dá direito a benefícios e registro?',
        answer:
          'Sim. O contrato de trabalho temporário regido pela Lei 6.019/74 garante registro em carteira, remuneração equivalente à dos efetivos, FGTS, repouso semanal e adicionais devidos.',
      },
      {
        question: 'Moradores de cidades vizinhas como Severínia e Cajobi podem se candidatar?',
        answer:
          'Com certeza. Vários empreendimentos hoteleiros e parques de Olímpia oferecem transporte fretado ou auxílio-transporte para colaboradores de cidades do entorno.',
      },
    ],
  },
  {
    slug: 'vagas-comercio-supermercados-olimpia-severinia-cajobi',
    title: 'Oportunidades no comércio e supermercados em Olímpia, Severínia e Cajobi: rotinas, setores e vagas',
    excerpt:
      'Guia sobre o mercado varejista da microrregião: vagas em frente de caixa, reposição, padaria, açougue, depósito e atendimento, com dicas de recrutamento local.',
    category: 'Mercado Regional',
    publishedAt: '2026-10-03',
    updatedAt: '2026-10-03',
    readingTime: '8 min de leitura',
    author: 'Consultoria de Carreira RH Olímpia',
    keywords: [
      'vagas supermercado Olímpia',
      'comércio Severínia empregos',
      'trabalhar em supermercado Cajobi',
      'repositor operador caixa',
      'varejo regional',
      'supermercados interior SP',
    ],
    sections: [
      {
        heading: '1. O peso do varejo supermercadista e do comércio na geração de empregos',
        paragraphs: [
          'Além do turismo, o setor de comércio e supermercados é o maior empregador contínuo da região de Olímpia, Severínia, Cajobi e Guaraci. Redes de supermercados e hipermercados mantêm operações de grande porte com centenas de postos de trabalho que não dependem da sazonalidade turística.',
          'O setor oferece oportunidades constantes tanto para primeiro emprego quanto para profissionais experientes, com planos de carreira claros que permitem a um empacotador ou repositor ascender a encarregado, líder de setor ou gerente.',
        ],
        bullets: [
          'Empregos estáveis ao longo de todo o ano, com carteira assinada e cesta de benefícios.',
          'Possibilidade de trabalhar perto de casa em lojas de bairro ou unidades centrais.',
          'Oportunidades para diferentes níveis de escolaridade e faixas etárias.',
        ],
      },
      {
        heading: '2. Setores internos e o que é exigido em cada função',
        paragraphs: [
          'Um supermercado moderno abriga dezenas de especialidades diferentes. Conhecer as atribuições de cada setor ajuda você a direcionar seu currículo para onde tem mais afinidade.',
          'Se você tem perfil comunicativo e ágil, a frente de caixa e o balcão de frios são ideais; se prefere organização física, a reposição e o depósito são excelentes caminhos.',
        ],
        bullets: [
          'Frente de Caixa: operador(a) de caixa, fiscal de caixa e empacotador — foco em simpatia, agilidade e exatidão nas contas.',
          'Mercearia e Reposição: repositor de gôndola e promotor — organização visual, conferência de validade e controle de perdas.',
          'Perecíveis: açougueiro, desossador, padeiro, confeiteiro e atendente de padaria — higiene rigorosa e manuseio seguro.',
          'Logística e Retaguarda: conferente, estoquista e auxiliar de depósito — conferência de notas fiscais e recebimento de mercadorias.',
        ],
      },
      {
        heading: '3. Dicas práticas para se candidatar às redes da região',
        paragraphs: [
          'Para concorrer a vagas no varejo local, mantenha seu currículo cadastrado no portal RH Olímpia e verifique periodicamente as aberturas de lojas ou ampliações de turnos.',
          'Durante a entrevista com o encarregado ou gerente de loja, destaque sua disposição para trabalhar em escala 6x1 (inclusive aos sábados, domingos e feriados alternados), pois a flexibilidade de horário é um dos critérios eliminatórios mais importantes do setor.',
        ],
        bullets: [
          'Esteja preparado para responder sobre sua disponibilidade para turnos da manhã ou da tarde/noite.',
          'Demonstre facilidade para trabalhar em equipe e atender clientes com cordialidade.',
          'Cursos básicos de atendimento e informática agregam valor imediato à sua ficha.',
        ],
      },
    ],
    faq: [
      {
        question: 'É muito difícil crescer de cargo dentro de um supermercado?',
        answer:
          'Pelo contrário: o varejo alimentar é um dos setores que mais promove colaboradores internamente. Quem tem assiduidade, responsabilidade e proatividade costuma ser promovido em menos de um ano.',
      },
      {
        question: 'Preciso ter experiência prévia para ser repositor ou caixa?',
        answer:
          'Não obrigatoriamente. A maioria das grandes redes treina o funcionário no próprio sistema da loja durante o período de experiência.',
      },
    ],
  },
  {
    slug: 'trabalho-remoto-home-office-morando-em-olimpia',
    title: 'Trabalho remoto morando em Olímpia: como encontrar vagas de home office e híbridas na região e grandes capitais',
    excerpt:
      'Como profissionais de Olímpia e cidades vizinhas podem trabalhar à distância em áreas de atendimento, tecnologia, vendas e finanças para empresas de todo o Brasil.',
    category: 'Mercado Regional',
    publishedAt: '2026-10-07',
    updatedAt: '2026-10-07',
    readingTime: '8 min de leitura',
    author: 'Equipe Editorial RH Olímpia',
    keywords: [
      'home office Olímpia',
      'trabalho remoto interior SP',
      'vagas remotas atendimento',
      'tecnologia remoto Olímpia',
      'teletrabalho',
      'vagas híbridas interior',
    ],
    sections: [
      {
        heading: '1. O crescimento do trabalho à distância no interior paulista',
        paragraphs: [
          'A consolidação da internet de fibra óptica de alta velocidade em Olímpia, Severínia e região permitiu que centenas de profissionais locais prestem serviços remotos para empresas sediadas em São Paulo, Campinas, Curitiba ou até no exterior, usufruindo da qualidade de vida e do custo menor do interior.',
          'O trabalho remoto não se restringe a programadores de software: áreas como atendimento ao cliente (SAC/helpdesk), suporte técnico, vendas internas (inside sales), redação, contabilidade e design contratam colaboradores em regime 100% home office.',
        ],
        bullets: [
          'Qualidade de vida com ganhos financeiros alinhados a polos maiores.',
          'Economia de tempo e custos com transporte diário.',
          'Necessidade de autodisciplina e espaço reservado para concentração.',
        ],
      },
      {
        heading: '2. Equipamentos mínimos e preparação do ambiente de trabalho',
        paragraphs: [
          'Para conquistar uma vaga remota, a empresa contratante exigirá que você comprove condições técnicas para exercer suas funções sem interrupções constantes.',
          'Muitas empresas fornecem computador corporativo e headset, mas exigem conexão de internet estável e um local silencioso para realização de chamadas e reuniões virtuais.',
        ],
        bullets: [
          'Conexão de internet fibra óptica com pelo menos 100 Mbps e boa taxa de upload.',
          'Mesa e cadeira ergonômica que permitam trabalhar de forma confortável por 8 horas diárias.',
          'Ambiente fechado sem ruídos domésticos durante o horário de expediente.',
          'Familiaridade básica com ferramentas de comunicação como Google Meet, Zoom, Slack e Microsoft Teams.',
        ],
      },
      {
        heading: '3. Onde buscar e como adaptar o currículo para vagas remotas',
        paragraphs: [
          'Ao se candidatar a vagas remotas, evidencie competências comportamentais essenciais para o trabalho sem supervisão física direta: organização pessoal, comunicação escrita clara, autonomia e pontualidade na entrega de prazos.',
          'No portal RH Olímpia e em redes profissionais, filtre vagas marcadas como "Remoto" ou "Híbrido" e mencione no cabeçalho sua disponibilidade imediata para teletrabalho.',
        ],
        bullets: [
          'Adicione no objetivo: "Disponível para trabalho 100% remoto ou híbrido na região".',
          'Cite experiências em que você gerenciou prazos por conta própria ou atendeu clientes por canais digitais.',
          'Participe de entrevistas em vídeo com câmera ligada, boa iluminação frontal e pontualidade absoluta.',
        ],
      },
    ],
    faq: [
      {
        question: 'Trabalhador em home office tem os mesmos direitos da CLT?',
        answer:
          'Sim. A legislação trabalhista brasileira (artigo 75 da CLT) assegura os mesmos direitos fundamentais aos empregados em teletrabalho, incluindo férias, 13º salário e FGTS.',
      },
      {
        question: 'A empresa é obrigada a fornecer o computador?',
        answer:
          'Isso depende do contrato de trabalho firmado entre as partes. Quando a empresa não fornece os equipamentos, ela geralmente paga uma ajuda de custo mensal para compensar despesas de internet e luz.',
      },
    ],
  },
  {
    slug: 'como-falar-pretensao-salarial-beneficios-entrevista',
    title: 'Como falar sobre pretensão salarial e benefícios na entrevista de emprego sem medo de errar',
    excerpt:
      'Aprenda a pesquisar a faixa salarial média da região, responder quando o recrutador pergunta quanto você quer ganhar e avaliar o pacote total de benefícios oferecidos.',
    category: 'Entrevistas',
    publishedAt: '2026-10-11',
    updatedAt: '2026-10-11',
    readingTime: '8 min de leitura',
    author: 'Equipe Editorial RH Olímpia',
    keywords: [
      'pretensão salarial entrevista',
      'como negociar salário',
      'benefícios CLT interior',
      'quanto pedir de salário',
      'perguntas entrevista RH',
      'pesquisa salarial Olímpia',
    ],
    sections: [
      {
        heading: '1. Por que os recrutadores perguntam sobre pretensão salarial',
        paragraphs: [
          'A pergunta "Qual é a sua pretensão salarial?" não é uma armadilha para desqualificar você imediatamente, mas uma checagem de alinhamento financeiro. Toda empresa tem uma tabela orçamentária pré-aprovada para cada vaga; o objetivo do RH é checar se o que você espera receber é compatível com a faixa daquela função.',
          'Responder "Qualquer valor está bom" demonstra insegurança e desvaloriza sua qualificação. Da mesma forma, chutar um número muito acima da média local sem justificativa pode fechar portas antes do teste prático.',
        ],
        bullets: [
          'Pesquise pisos salariais da categoria comercial ou hoteleira da região de Olímpia e Barretos antes da entrevista.',
          'Calcule o custo de deslocamento, alimentação e despesas essenciais para saber seu piso mínimo aceitável.',
          'Trabalhe sempre com uma faixa salarial (ex.: entre R$ 1.800 e R$ 2.200) em vez de cravar um valor rígido.',
        ],
      },
      {
        heading: '2. Três formas inteligentes de responder durante a conversa',
        paragraphs: [
          'A melhor estratégia ao responder sobre salário é conectar o valor pretendido às suas competências reais e demonstrar flexibilidade para avaliar o pacote completo de benefícios.',
          'Você também pode devolver a pergunta educadamente para entender a proposta da empresa antes de fechar um número definitivo.',
        ],
        bullets: [
          'Opção com faixa salarial: "Com base na minha experiência na área e no mercado local, minha pretensão está na faixa de R$ 2.000 a R$ 2.400, mas estou totalmente aberto(a) a entender a proposta da empresa e os benefícios oferecidos."',
          'Opção devolvedora elegante: "Gostaria de entender melhor a complexidade da rotina e o pacote de benefícios da vaga. Vocês já têm uma faixa salarial planejada para esse cargo?"',
          'Opção primeiro emprego / transição: "Como estou ingressando na área, meu foco principal é aprender e me desenvolver. Busco remuneração alinhada ao piso da função praticado pela empresa."',
        ],
      },
      {
        heading: '3. Avalie o pacote de benefícios: salário não é tudo',
        paragraphs: [
          'Muitas vezes, uma vaga com salário nominal ligeiramente menor oferece vantagens financeiras indiretas que superam outra proposta: vale-alimentação generoso, plano de saúde e odontológico, transporte gratuito, premiação por metas ou refeição completa no local.',
          'Coloque na ponta do lápis quanto você economizará por mês com esses benefícios antes de recusar uma proposta por conta do salário bruto.',
        ],
        bullets: [
          'Refeição no local pode significar uma economia real de R$ 400 a R$ 600 por mês no seu orçamento.',
          'Convênio médico e odontológico familiar evita despesas emergenciais significativas.',
          'Considere também a distância da sua casa e o tempo economizado no trajeto diário.',
        ],
      },
    ],
    faq: [
      {
        question: 'Posso negociar salário no período de experiência?',
        answer:
          'Dificilmente. O salário do período de experiência é aquele acordado no contrato. O momento mais adequado para negociar aumentos é após 6 meses a 1 ano de trabalho, comprovando resultados consistentes.',
      },
      {
        question: 'O que fazer se o valor oferecido for menor que meu emprego anterior?',
        answer:
          'Avalie se a nova empresa oferece plano de carreira mais acelerado, ambiente de trabalho melhor ou benefícios superiores que compensem a diferença temporária.',
      },
    ],
  },
  {
    slug: 'linguagem-corporal-postura-entrevista-emprego',
    title: 'Linguagem corporal e postura na entrevista: o que o recrutador percebe antes de você falar a primeira frase',
    excerpt:
      'Contato visual, aperto de mão, tom de voz, posição das mãos e expressão facial: pequenos detalhes de postura que geram confiança imediata no avaliador.',
    category: 'Entrevistas',
    publishedAt: '2026-10-15',
    updatedAt: '2026-10-15',
    readingTime: '7 min de leitura',
    author: 'Consultoria de Carreira RH Olímpia',
    keywords: [
      'linguagem corporal entrevista',
      'postura entrevista de emprego',
      'confiança no recrutamento',
      'como se portar entrevista',
      'dicas de entrevista presencial',
      'comunicação não verbal RH',
    ],
    sections: [
      {
        heading: '1. O poder da comunicação não verbal nos primeiros segundos',
        paragraphs: [
          'Estudos clássicos de psicologia comportamental mostram que mais da metade da impressão inicial transmitida em uma interação humana provém de sinais não verbais: postura corporal, expressão do rosto e contato visual. Em processos seletivos para o atendimento, recepção e vendas, essa percepção é decisiva.',
          'Mesmo antes de responder à primeira pergunta, o modo como você caminha até a sala de entrevistas, senta-se na cadeira e cumprimenta os presentes comunica se você está seguro, interessado ou desanimado.',
        ],
        bullets: [
          'Chegue à empresa com postura ereta e cabeça erguida desde a portaria ou recepção.',
          'Cumprimente o recepcionista e os demais candidatos com educação e um sorriso cordial.',
          'Desligue o celular ou coloque no silencioso antes de ser chamado para a entrevista.',
        ],
      },
      {
        heading: '2. Como manter contato visual e postura sem parecer artificial',
        paragraphs: [
          'Evitar o olhar do entrevistador olhando para o chão ou para os cantos da sala passa a sensação de timidez excessiva ou falta de transparência. Por outro lado, encarar fixamente sem piscar pode parecer agressivo. O equilíbrio ideal é manter o contato visual natural na maior parte do tempo em que você estiver ouvindo e respondendo.',
          'Ao sentar-se, evite cruzar os braços com força ou afundar na cadeira de forma desleixada. Mantenha as costas retas apoiadas no encosto e as mãos repousadas suavemente sobre as pernas ou sobre a mesa.',
        ],
        bullets: [
          'Mantenha contato visual sereno, acenando levemente com a cabeça para indicar que está compreendendo o que o recrutador fala.',
          'Evite balançar as pernas sem parar ou mexer compulsivamente em canetas, anéis ou cabelos.',
          'Gesticule com moderação para enfatizar pontos importantes, mantendo as palmas das mãos abertas.',
        ],
      },
      {
        heading: '3. Tom de voz, respiração e controle da ansiedade',
        paragraphs: [
          'Sentir nervosismo antes de uma entrevista é perfeitamente natural e esperado pelo recrutador. O segredo para não deixar o nervosismo dominar é focar na respiração diafragmática antes de entrar na sala e falar pausadamente.',
          'Falar muito rápido e em tom baixo transmite afobação; responder de forma clara, em volume médio e com pausas breves demonstra reflexão e maturidade emocional.',
        ],
        bullets: [
          'Faça três respirações profundas inspirando pelo nariz e soltando o ar devagar pela boca antes de ser chamado.',
          'Se não entender uma pergunta, diga com tranquilidade: "Você poderia repetir, por favor?" em vez de adivinhar.',
          'Finalize a entrevista com um aperto de mão firme (ou cumprimento cortês) e um agradecimento sincero pelo tempo dedicado.',
        ],
      },
    ],
    faq: [
      {
        question: 'E se eu for uma pessoa extremamente tímida?',
        answer:
          'Não há problema em ser tímido. Os recrutadores valorizam pessoas compenetradas e atentas. Foque em ouvir com atenção e responder com sinceridade; a simpatia natural supera a timidez.',
      },
      {
        question: 'A postura em entrevistas online por vídeo precisa ser a mesma?',
        answer:
          'Sim. Em chamadas de vídeo, olhe para a lente da câmera (e não para a tela) quando estiver falando, mantenha a postura ereta e cuide para que o enquadramento mostre seu rosto e ombros com boa luz.',
      },
    ],
  },
  {
    slug: 'o-que-perguntar-ao-recrutador-final-entrevista',
    title: 'O que perguntar ao recrutador no final da entrevista: 7 perguntas estratégicas que causam excelente impressão',
    excerpt:
      'Quando o entrevistador diz "Você tem alguma dúvida?", ficar em silêncio é perder oportunidade. Conheça perguntas inteligentes que mostram interesse genuíno e visão profissional.',
    category: 'Entrevistas',
    publishedAt: '2026-10-19',
    updatedAt: '2026-10-19',
    readingTime: '7 min de leitura',
    author: 'Equipe Editorial RH Olímpia',
    keywords: [
      'perguntas para fazer ao recrutador',
      'final da entrevista dúvidas',
      'como se destacar entrevista',
      'interesse na vaga',
      'perguntas inteligentes RH',
      'técnicas de entrevista',
    ],
    sections: [
      {
        heading: '1. O final da entrevista como oportunidade de ouro para se destacar',
        paragraphs: [
          'Quase todas as entrevistas estruturadas terminam com o recrutador abrindo espaço para o candidato: "Tem alguma dúvida sobre a vaga ou sobre a empresa?". Muitos respondem apressadamente: "Não, acho que você já explicou tudo". Essa resposta encerra o contato de maneira morna e desperdiça uma chance valiosa.',
          'Fazer uma ou duas perguntas bem formuladas demonstra que você não está apenas buscando qualquer emprego desesperadamente, mas sim interessado em entender o ambiente de trabalho e contribuir com resultados concretos.',
        ],
        bullets: [
          'Demonstra pensamento crítico, preparação e interesse autêntico pela rotina da empresa.',
          'Permite que você descubra detalhes cruciais sobre a cultura da equipe antes de aceitar a vaga.',
          'Deixa uma última lembrança positiva e memorável na mente do recrutador.',
        ],
      },
      {
        heading: '2. As 7 perguntas mais inteligentes para fazer ao entrevistador',
        paragraphs: [
          'Escolha duas ou três perguntas da lista abaixo que façam sentido para a função e o porte da empresa contratante.',
          'Preste atenção genuína na resposta do recrutador e agradeça a clareza da explicação.',
        ],
        bullets: [
          '1. "Como é o dia a dia típico dessa função e quais são as principais prioridades do setor nos primeiros 90 dias?"',
          '2. "Quais competências ou atitudes diferenciam os colaboradores mais bem-sucedidos nessa equipe?"',
          '3. "Essa vaga é de abertura de novo posto por expansão ou de substituição?"',
          '4. "Como a empresa costuma apoiar o treinamento e o desenvolvimento contínuo dos funcionários?"',
          '5. "Quais são os maiores desafios que quem assumir essa vaga precisará superar no início?"',
          '6. "Como a equipe de trabalho está estruturada e a quem essa função responde diretamente?"',
          '7. "Quais são os próximos passos do processo seletivo e qual é a previsão para retorno aos candidatos?"',
        ],
      },
      {
        heading: '3. Quais perguntas você NUNCA deve fazer nesse momento',
        paragraphs: [
          'Embora perguntar seja altamente positivo, existem temas que devem ser evitados na primeira rodada de entrevistas, a menos que o recrutador tenha puxado o assunto antes.',
          'Perguntas que transmitam pressa para folgar, sair mais cedo ou insinuações de descompromisso devem ser rigorosamente evitadas.',
        ],
        bullets: [
          'Evite perguntar: "Quanto tempo demora para eu tirar férias?" ou "Se eu precisar faltar vocês descontam?".',
          'Evite focar exclusivamente em tolerância para atrasos ou uso liberado de redes sociais no expediente.',
          'Não pergunte coisas óbvias que estão no próprio site da empresa (ex.: "O que é que essa empresa vende mesmo?").',
        ],
      },
    ],
    faq: [
      {
        question: 'Posso levar as perguntas anotadas em um caderno pequeno?',
        answer:
          'Sim! Ter um bloco de notas discreto e limpo com duas ou três dúvidas anotadas transmite organização, capricho e alto grau de profissionalismo.',
      },
      {
        question: 'E se o recrutador realmente já tiver explicado todos esses pontos?',
        answer:
          'Diga com simpatia: "Minhas dúvidas principais sobre a rotina e as prioridades já foram muito bem explicadas por você ao longo da conversa. Minha única dúvida final é sobre a previsão para os próximos passos do processo".',
      },
    ],
  },
  {
    slug: 'curriculo-sem-experiencia-projetos-voluntariado',
    title: 'Como valorizar trabalhos voluntários, cursos livres e projetos escolares no currículo para o primeiro emprego',
    excerpt:
      'Descubra como transformar gincanas escolares, trabalhos na comunidade, organização de eventos e pequenas iniciativas em provas reais de responsabilidade e liderança.',
    category: 'Primeiro Emprego',
    publishedAt: '2026-10-23',
    updatedAt: '2026-10-23',
    readingTime: '7 min de leitura',
    author: 'Equipe Editorial RH Olímpia',
    keywords: [
      'currículo sem experiência',
      'voluntariado no currículo',
      'primeiro emprego jovem',
      'habilidades para primeiro emprego',
      'projetos escolares',
      'Jovem Aprendiz currículo',
    ],
    sections: [
      {
        heading: '1. O mito da folha em branco: você tem mais experiência do que imagina',
        paragraphs: [
          'O maior obstáculo de quem busca o primeiro emprego aos 16, 18 ou 20 anos é a crença de que, por nunca ter trabalhado com carteira assinada, o currículo deve ficar vazio. Recrutadores que contratam para vagas de entrada e programas de aprendizagem sabem disso e não esperam histórico corporativo longo.',
          'O que o avaliador busca são indícios de responsabilidade, energia, pontualidade e convivência em grupo. Toda atividade em que você assumiu compromissos com outras pessoas conta como prova comportamental.',
        ],
        bullets: [
          'Trabalhos em feiras de ciências, grêmios estudantis ou comissões de formatura demonstram organização e liderança.',
          'Apoio em eventos da paróquia, centros comunitários ou ONGs locais comprova espírito solidário e facilidade de lidar com público.',
          'Ajuda no comércio da família ou venda de doces e artesanato demonstra iniciativa comercial e contato com dinheiro.',
        ],
      },
      {
        heading: '2. Como descrever atividades extracurriculares de forma profissional',
        paragraphs: [
          'Em vez de apenas listar o nome da escola ou do projeto, use a mesma estrutura de uma experiência profissional: indique o período, a instituição ou grupo e duas a três linhas explicando sua contribuição.',
          'Foque no que você realizou e nas habilidades desenvolvidas, como controle de prazos, trabalho em equipe e comunicação com pessoas diferentes.',
        ],
        bullets: [
          'Exemplo escolar: "Monitoria de Matemática — E.E. Capitão Narciso Bertolino (2025): auxílio a colegas do 9º ano em reforço escolar, com melhora no rendimento da turma."',
          'Exemplo comunitário: "Voluntário na Ação Solidária de Natal — Olímpia/SP (2024-2025): recepção de doações, conferência de mantimentos e organização de cestas básicas."',
          'Exemplo esportivo/cultural: "Capitão do time de vôlei escolar: liderança de equipe, disciplina com treinos diários e resolução de conflitos em quadra."',
        ],
      },
      {
        heading: '3. A importância dos cursos livres e certificados digitais gratuitos',
        paragraphs: [
          'Fazer cursos livres online em plataformas conceituadas como Senac, Sebrae, Fundação Bradesco ou Escola do Trabalhador 4.0 mostra aos selecionadores que você não ficou parado esperando o emprego cair do céu.',
          'Priorize formações rápidas em atendimento ao cliente, redação profissional, noções de secretariado e informática prática (Word e Excel básico).',
        ],
        bullets: [
          'Insira o nome exato do curso, a instituição certificadora, o ano de conclusão e a carga horária em horas.',
          'Mencione certificados digitais que você possa apresentar caso solicitado na entrevista.',
          'Conecte o aprendizado dos cursos à vaga que você está disputando.',
        ],
      },
    ],
    faq: [
      {
        question: 'Devo inventar experiências informais para encher o currículo?',
        answer:
          'Nunca invente dados. Os recrutadores fazem perguntas específicas na entrevista e percebem contradições rapidamente. A honestidade sobre suas primeiras iniciativas tem muito mais valor.',
      },
      {
        question: 'Quantos cursos livres devo colocar no máximo?',
        answer:
          'Selecione entre 3 e 5 cursos que tenham ligação direta com o cargo pretendido. Uma lista muito extensa de temas desconexos dispersa a atenção do avaliador.',
      },
    ],
  },
  {
    slug: 'comportamento-postura-primeiro-emprego-etiqueta-profissional',
    title: 'Postura, pontualidade e convivência no primeiro emprego: guia de etiqueta profissional para iniciantes',
    excerpt:
      'Como usar o celular com moderação, respeitar hierarquias, pedir ajuda quando errar e construir uma reputação sólida logo no início da sua carreira no mercado formal.',
    category: 'Primeiro Emprego',
    publishedAt: '2026-10-27',
    updatedAt: '2026-10-27',
    readingTime: '8 min de leitura',
    author: 'Consultoria de Carreira RH Olímpia',
    keywords: [
      'etiqueta profissional primeiro emprego',
      'postura no trabalho',
      'como agir no primeiro emprego',
      'convivência corporativa',
      'dicas para jovens profissionais',
      'primeiro emprego sucesso',
    ],
    sections: [
      {
        heading: '1. O choque da transição da escola para o ambiente corporativo',
        paragraphs: [
          'Conquistar o primeiro emprego é uma vitória enorme, mas os primeiros 30 dias exigem rápida adaptação. Enquanto na escola atrasos e conversas paralelas são tolerados com advertências leves, em uma empresa cada colaborador faz parte de uma engrenagem que depende do seu cumprimento de horários e metas.',
          'Entender o código de conduta do ambiente de trabalho evita demissões precoces no período de experiência e estabelece as bases para promoções futuras.',
        ],
        bullets: [
          'Chegue de 10 a 15 minutos antes do início do expediente para trocar de roupa, bater o ponto e se preparar com calma.',
          'Trate todos os colegas com respeito, desde a equipe de limpeza até a diretoria da empresa.',
          'Observe as regras de vestimenta (dress code) e use o uniforme sempre limpo e bem passado.',
        ],
      },
      {
        heading: '2. O uso inteligente e moderado do celular durante o expediente',
        paragraphs: [
          'O uso indevido de smartphones é a principal causa de advertências e demissões de jovens colaboradores em comércios, hotéis e indústrias de Olímpia. Ficar conferindo redes sociais, mandando mensagens no WhatsApp ou tirando fotos em áreas operacionais é inaceitável durante o horário de trabalho.',
          'Mantenha o aparelho guardado no armário ou na bolsa no modo silencioso e utilize-o exclusivamente nos intervalos de descanso e almoço, a menos que o aparelho seja uma ferramenta de trabalho autorizada pela chefia.',
        ],
        bullets: [
          'Nunca atenda chamadas particulares ou grave vídeos em áreas de atendimento a clientes ou cozinhas industriais.',
          'Avise seus familiares sobre seus horários de expediente e passe o telefone fixo da empresa apenas para emergências reais.',
          'Se precisar resolver uma emergência pessoal urgente, peça licença prévia ao seu supervisor imediato.',
        ],
      },
      {
        heading: '3. Como lidar com erros e pedir ajuda com humildade e iniciativa',
        paragraphs: [
          'Ninguém espera que um jovem em início de carreira saiba fazer tudo perfeitamente no primeiro mês. O erro é tolerado e esperado; o que não é tolerado é esconder o erro ou fingir que sabe executar uma tarefa sem ter certeza.',
          'Se você tiver dúvida sobre como operar um equipamento, preencher uma planilha ou atender a uma solicitação fora do padrão, pergunte ao colega mais experiente ou ao seu líder. Fazer perguntas inteligentes demonstra maturidade e previne prejuízos.',
        ],
        bullets: [
          'Tenha sempre um bloquinho de notas no bolso para anotar orientações de rotina e não precisar perguntar a mesma coisa várias vezes.',
          'Se errar em alguma tarefa, comunique seu líder imediatamente e apresente uma proposta de correção.',
          'Agradeça os feedbacks recebidos sem ficar na defensiva ou levar as correções para o lado pessoal.',
        ],
      },
    ],
    faq: [
      {
        question: 'Posso levar fones de ouvido para ouvir música enquanto trabalho?',
        answer:
          'Apenas se a política interna da empresa autorizar expressamente. Em funções de atendimento, comércio e áreas operacionais com máquinas, fones são proibidos por motivos de segurança e atenção ao cliente.',
      },
      {
        question: 'Como lidar com fofocas e panelinhas no trabalho?',
        answer:
          'Mantenha postura neutra e profissional. Ouça com discrição, não repasse boatos e foque na entrega das suas tarefas. Quem se mantém longe de intrigas constrói reputação de confiança.',
      },
    ],
  },
  {
    slug: 'estagio-ensino-medio-tecnico-olimpia-regiao',
    title: 'Estágio para Ensino Médio e cursos técnicos em Olímpia e região: como funciona e onde encontrar vagas',
    excerpt:
      'Direitos da Lei do Estágio (bolsa-auxílio, carga horária de 4h ou 6h, recesso remunerado) e como conciliar a sala de aula com a rotina de aprendizagem prática nas empresas.',
    category: 'Primeiro Emprego',
    publishedAt: '2026-10-31',
    updatedAt: '2026-10-31',
    readingTime: '8 min de leitura',
    author: 'Equipe Editorial RH Olímpia',
    keywords: [
      'estágio ensino médio Olímpia',
      'vagas estágio técnico',
      'lei do estágio direitos',
      'bolsa estágio interior',
      'primeiro emprego estudante',
      'estágio não obrigatório',
    ],
    sections: [
      {
        heading: '1. O que diz a Lei do Estágio (Lei 11.788/2008)',
        paragraphs: [
          'O estágio não é um contrato de trabalho comum da CLT, mas um ato educativo supervisionado que visa preparar o estudante para a vida profissional. Podem estagiar alunos regularmente matriculados no Ensino Médio regular, no Ensino Técnico (como os oferecidos por Etecs e Senac) e no Ensino Superior.',
          'A legislação estabelece limites claros para que o estágio não prejudique o rendimento escolar, com jornadas reduzidas e acompanhamento obrigatório da instituição de ensino.',
        ],
        bullets: [
          'Carga horária máxima de 4 horas diárias (20h semanais) para alunos de educação especial ou anos finais do fundamental.',
          'Carga horária máxima de 6 horas diárias (30h semanais) para estudantes de Ensino Médio e cursos técnicos.',
          'Redução da carga horária pela metade nos dias de avaliações e provas escolares previamente informados.',
        ],
      },
      {
        heading: '2. Direitos garantidos ao estagiário remunerado',
        paragraphs: [
          'No estágio não obrigatório (aquele que você busca por conta própria para ganhar remuneração e experiência), a empresa é obrigada a pagar bolsa-auxílio mensal e auxílio-transporte.',
          'Além disso, o estagiário tem direito a seguro de acidentes pessoais custeado pela empresa e recesso remunerado (férias de 30 dias proporcionais) a cada 12 meses estagiados.',
        ],
        bullets: [
          'Bolsa-auxílio mensal de valor acordado entre estudante e empresa.',
          'Auxílio-transporte para cobrir o deslocamento entre casa, escola e local de estágio.',
          'Recesso remunerado de 30 dias após 1 ano ou proporcional ao período estagiado.',
          'Duração máxima de até 2 anos de estágio na mesma empresa (exceto para pessoas com deficiência).',
        ],
      },
      {
        heading: '3. Onde surgem as oportunidades em Olímpia e cidades próximas',
        paragraphs: [
          'Na microrregião de Olímpia, empresas de serviços, escritórios contábeis, redes de farmácias, clínicas médicas e departamentos administrativos de resorts contratam estagiários de Ensino Médio e cursos técnicos em Administração, Contabilidade, Informática e Logística.',
          'Cadastrar seu currículo no portal RH Olímpia com a informação exata da sua escola, série e turno de estudos é o primeiro passo para ser contatado quando as vagas abrirem.',
        ],
        bullets: [
          'Informe claramente no currículo: "Estudante do 2º ano do Ensino Médio — período noturno (disponível para estágio de 6h matutino/vespertino)".',
          'Mantenha contato com a secretaria da sua escola para autorização rápida do Termo de Compromisso de Estágio (TCE).',
          'Estágios técnicos em hotelaria e gastronomia são muito procurados nas épocas de eventos regionais.',
        ],
      },
    ],
    faq: [
      {
        question: 'O estágio assina a carteira de trabalho tradicional?',
        answer:
          'Não. O estágio é formalizado por Termo de Compromisso de Estágio (TCE) assinado pelo estudante, pela empresa e pela escola. O registro é anotado na carteira digital na aba de estágio, sem descontos de INSS.',
      },
      {
        question: 'O estagiário pode ser efetivado antes do fim do curso?',
        answer:
          'Sim. Se a empresa tiver interesse e o estudante completar 18 anos (ou terminar o curso), o contrato de estágio pode ser rescindido amigavelmente para contratação imediata via CLT.',
      },
    ],
  },
  {
    slug: 'periodo-de-experiencia-clt-regras-rescisao',
    title: 'Contrato de experiência na CLT: prazos, prorrogações, direitos e o que acontece nos primeiros 90 dias',
    excerpt:
      'Entenda como funciona o período de prova de até 90 dias (45+45 ou 30+60), quando há multa rescisória e quais direitos o trabalhador tem se for dispensado antes do prazo.',
    category: 'Direitos e Contratos',
    publishedAt: '2026-11-04',
    updatedAt: '2026-11-04',
    readingTime: '8 min de leitura',
    author: 'Equipe Editorial RH Olímpia',
    keywords: [
      'contrato de experiência CLT',
      'período de experiência 90 dias',
      'rescisão contrato experiência',
      'direitos trabalhistas experiência',
      'demissão no período de prova',
      'multa rescisória experiência',
    ],
    sections: [
      {
        heading: '1. O que é o contrato de experiência e qual o prazo máximo legal',
        paragraphs: [
          'O contrato de experiência é uma modalidade especial de contrato por prazo determinado prevista no artigo 443 da CLT. Sua finalidade principal é permitir que empresa e colaborador avaliem mutuamente a adaptação à função, ao ambiente de trabalho e à cultura organizacional antes de firmar um vínculo por tempo indeterminado.',
          'Pela lei brasileira, o prazo total do contrato de experiência nunca pode ultrapassar 90 dias corridos, podendo ser prorrogado uma única vez dentro desse limite máximo.',
        ],
        bullets: [
          'Formato mais comum: 45 dias iniciais + prorrogação por mais 45 dias (totalizando 90 dias).',
          'Outro formato usual: 30 dias iniciais + prorrogação por 60 dias.',
          'Se a empresa prorrogar o contrato mais de uma vez ou ultrapassar os 90 dias por um único dia, o contrato converte-se automaticamente em prazo indeterminado.',
        ],
      },
      {
        heading: '2. Direitos garantidos durante o período de experiência',
        paragraphs: [
          'Muitos trabalhadores acreditam erroneamente que durante a experiência têm menos direitos que os demais funcionários. Na realidade, a carteira de trabalho deve ser anotada desde o primeiro dia de trabalho (prazo de até 5 dias úteis) e os benefícios e salários devem ser rigorosamente os mesmos da função.',
          'O empregado tem direito a FGTS mensal depositado pela empresa (8%), contagem de tempo para previdência social, repouso semanal remunerado, adicionais noturno e de insalubridade (quando aplicáveis) e vale-transporte.',
        ],
        bullets: [
          'Anotação obrigatória na Carteira de Trabalho Digital desde o 1º dia útil de atividade.',
          'Depósito regular de 8% de FGTS na conta vinculada da Caixa Econômica.',
          'Direito a atendimento médico e proteção contra acidentes de trabalho com emissão de CAT.',
        ],
      },
      {
        heading: '3. Como funciona a rescisão ao término ou antes do prazo',
        paragraphs: [
          'As verbas rescisórias dependem exclusivamente de como e quando o contrato foi encerrado: se no término natural dos 90 dias ou se de forma antecipada por iniciativa da empresa ou do próprio trabalhador.',
          'Conhecer essas regras evita surpresas na hora de conferir o Termo de Rescisão do Contrato de Trabalho (TRCT).',
        ],
        bullets: [
          'Término natural (no 90º dia): o colaborador recebe saldo de salário, 13º proporcional, férias proporcionais com 1/3 e pode sacar o FGTS depositado (sem multa de 40% e sem aviso prévio).',
          'Demissão antecipada pela empresa sem justa causa: a empresa deve pagar metade dos dias que faltavam para o término (art. 479 da CLT) + 40% de multa do FGTS + liberação de saque + verbas proporcionais.',
          'Pedido de demissão antecipado pelo colaborador: o funcionário pode ter que indenizar a empresa pelos prejuízos causados até o limite de 50% dos dias restantes (art. 480 da CLT).',
        ],
      },
    ],
    faq: [
      {
        question: 'Quem é demitido no fim do contrato de experiência tem direito a seguro-desemprego?',
        answer:
          'Não. O término regular de contrato por prazo determinado não dá direito ao seguro-desemprego, pois o encerramento do vínculo já era previamente conhecido por ambas as partes.',
      },
      {
        question: 'Mulher grávida tem estabilidade no contrato de experiência?',
        answer:
          'Sim. O Supremo Tribunal Federal (STF) e o TST pacificaram o entendimento de que a colaboradora gestante tem direito à estabilidade provisória desde a concepção até 5 meses após o parto, mesmo em contratos de experiência.',
      },
    ],
  },
  {
    slug: 'atestado-medico-faltas-justificadas-licencas-clt',
    title: 'Atestado médico, faltas justificadas e licenças pela CLT: regras, prazos de entrega e validade legal',
    excerpt:
      'Tudo o que você precisa saber sobre entrega de atestados, consultas médicas, declaração de horas, atestado de acompanhante de filhos e faltas legais previstas no artigo 473 da CLT.',
    category: 'Direitos e Contratos',
    publishedAt: '2026-11-08',
    updatedAt: '2026-11-08',
    readingTime: '9 min de leitura',
    author: 'Consultoria de Carreira RH Olímpia',
    keywords: [
      'atestado médico CLT',
      'faltas justificadas trabalho',
      'prazo entrega atestado',
      'atestado de acompanhante filho',
      'artigo 473 CLT faltas permitidas',
      'licença médica abono de falta',
    ],
    sections: [
      {
        heading: '1. O que a lei exige para um atestado médico ser válido',
        paragraphs: [
          'O atestado médico emitido por médico ou cirurgião-dentista com registro ativo no CRM ou CRO é o documento legal que justifica a ausência ao trabalho por incapacidade laboral temporária, obrigando a empresa a abonar a falta e a pagar o dia normalmente.',
          'Pela resolução do Conselho Federal de Medicina (CFM), o atestado deve conter a identificação do paciente, tempo de afastamento necessário por extenso ou algarismo, data, assinatura e carimbo do profissional. A inclusão do código da doença (CID) é opcional e só pode ser feita com consentimento expresso do paciente.',
        ],
        bullets: [
          'A empresa não pode recusar atestado emitido por médico particular, do SUS ou de plano de saúde que cumpra os requisitos do CFM.',
          'A inclusão do CID não é obrigatória para abono; o trabalhador tem direito ao sigilo do seu diagnóstico.',
          'Atestados falsificados configuram falta gravíssima punível com demissão por justa causa e processo criminal.',
        ],
      },
      {
        heading: '2. Prazos de entrega e diferença entre atestado de dias e declaração de horas',
        paragraphs: [
          'Embora a CLT não fixe um prazo único para entrega do atestado, a maioria das convenções coletivas e regimentos internos das empresas estabelece prazo de até 48 horas úteis após o retorno ou envio imediato de foto por WhatsApp.',
          'É fundamental distinguir o atestado médico que determina afastamento por dias da declaração de comparecimento emitida para consultas de rotina. A declaração apenas abona o período exato em que você esteve no consultório e o tempo razoável de deslocamento.',
        ],
        bullets: [
          'Atestado com dias de repouso: abona integralmente os dias indicados no documento com reflexo em descanso semanal remunerado.',
          'Declaração de horas: abona apenas o intervalo do atendimento; o colaborador deve retornar ao trabalho para cumprir o restante da jornada.',
          'Envie sempre uma foto nítida do atestado para o RH ou supervisor no mesmo dia da consulta e guarde a via original física.',
        ],
      },
      {
        heading: '3. Faltas legais previstas no artigo 473 da CLT que não podem ser descontadas',
        paragraphs: [
          'Além de doença pessoal, o artigo 473 da CLT prevê situações especiais em que o trabalhador pode faltar ao serviço sem qualquer desconto salarial ou perda do descanso semanal.',
          'Conhecer esses direitos evita desentendimentos com o departamento de pessoal na ocorrência de imprevistos familiares.',
        ],
        bullets: [
          'Falecimento de cônjuge, pais, filhos, irmãos ou dependente: até 2 dias consecutivos.',
          'Casamento civil (licença-gala): até 3 dias consecutivos.',
          'Nascimento de filho (licença-paternidade): 5 dias consecutivos (ou 20 dias em empresas cidadãs).',
          'Doação voluntária de sangue comprovada: 1 dia a cada 12 meses de trabalho.',
          'Acompanhar esposa grávida em consultas médicas: até 6 consultas durante o período de gestação.',
          'Acompanhar filho de até 6 anos em consulta médica: 1 dia por ano comprovado por atestado.',
        ],
      },
    ],
    faq: [
      {
        question: 'A empresa pode descontar meu DSR se eu tiver atestado médico válido?',
        answer:
          'Não. O atestado médico válido abona tanto o dia da falta quanto o descanso semanal remunerado (DSR). O desconto do DSR só é legal quando a falta não tem justificativa amparada por lei.',
      },
      {
        question: 'O que acontece após 15 dias consecutivos de afastamento médico?',
        answer:
          'A empresa paga a remuneração dos primeiros 15 dias de afastamento. A partir do 16º dia consecutivo, o contrato fica suspenso e o trabalhador deve passar por perícia do INSS para recebimento do auxílio por incapacidade temporária.',
      },
    ],
  },
  {
    slug: 'vale-transporte-alimentacao-beneficios-clt-direitos',
    title: 'Vale-transporte, vale-alimentação e plano de saúde: quais benefícios são obrigatórios por lei e quais dependem da convenção',
    excerpt:
      'Saiba o que a CLT determina sobre o desconto de até 6% do VT, como funcionam o vale-alimentação/refeição pelo PAT e os acordos das convenções coletivas de Olímpia.',
    category: 'Direitos e Contratos',
    publishedAt: '2026-11-12',
    updatedAt: '2026-11-12',
    readingTime: '8 min de leitura',
    author: 'Equipe Editorial RH Olímpia',
    keywords: [
      'vale transporte desconto 6%',
      'vale alimentação obrigatório CLT',
      'benefícios trabalhistas convenção',
      'direitos trabalhador benefícios',
      'alimentação trabalhador PAT',
      'benefícios comércio hotelaria Olímpia',
    ],
    sections: [
      {
        heading: '1. O vale-transporte: o único benefício com obrigatoriedade legal universal',
        paragraphs: [
          'Muitos profissionais acreditam que a empresa é obrigada a fornecer vale-refeição, cesta básica e plano de saúde pela CLT comum. Na verdade, pela lei federal pura, o único benefício universalmente obrigatório para todos os empregados urbanos que utilizam transporte público é o Vale-Transporte (Lei 7.418/1985).',
          'O empregador deve adiantar o valor necessário para o deslocamento casa-trabalho-casa e pode descontar no máximo até 6% do salário básico do colaborador. Se o gasto real de transporte for menor que 6%, desconta-se apenas o valor real gasto.',
        ],
        bullets: [
          'O desconto é de 6% sobre o salário-base, nunca sobre comissões, horas extras ou gratificações.',
          'Se o trabalhador utiliza condução própria ou vai a pé e abre mão formalmente do VT, o desconto de 6% não pode ser efetuado.',
          'Vender ou comercializar o saldo do cartão de vale-transporte é considerado falta grave por quebra de confiança.',
        ],
      },
      {
        heading: '2. Vale-alimentação, vale-refeição e cesta básica: como funcionam',
        paragraphs: [
          'A CLT não obriga o fornecimento de vale-refeição ou cesta básica por padrão. No entanto, na região de Olímpia e no estado de São Paulo, a esmagadora maioria dos trabalhadores recebe esses benefícios porque eles constam como obrigatórios nas Convenções Coletivas de Trabalho (CCT) do Comércio Varejista e da Hotelaria/Gastronomia.',
          'Quando concedido pelo Programa de Alimentação do Trabalhador (PAT) ou em cartão-benefício específico, o valor não tem natureza salarial, ou seja, não incide encargos de INSS e FGTS sobre essa quantia.',
        ],
        bullets: [
          'Verifique a convenção coletiva do seu sindicato de classe para conhecer o valor mínimo do vale-alimentação.',
          'Empresas de hotelaria e restaurantes podem substituir o tíquete pela oferta gratuita de refeição completa e balanceada no refeitório interno.',
          'O vale-alimentação não pode ser pago em dinheiro vivo na folha para não ser tributado como salário.',
        ],
      },
      {
        heading: '3. Plano de saúde e convênios médicos/odontológicos',
        paragraphs: [
          'O plano de saúde é um benefício opcional concedido pelas empresas como diferencial de atração e retenção de talentos. A empresa pode custear 100% da mensalidade ou adotar o modelo de coparticipação, onde o funcionário arca com uma pequena porcentagem quando utiliza consultas e exames.',
          'Ao ser admitido, leia com atenção o termo de adesão ao plano de saúde para verificar se a cobertura se estende aos seus dependentes legais (cônjuge e filhos) e quais são as carências aplicadas.',
        ],
        bullets: [
          'A inclusão no plano de saúde empresarial geralmente não exige cumprimento de carências quando feita nos primeiros 30 dias de admissão.',
          'Em casos de demissão sem justa causa, o trabalhador que contribuía com parte da mensalidade tem direito de manter o plano por período determinado (Lei 9.656/98).',
          'Convênios com farmácias locais com desconto direto em folha são muito populares em Olímpia.',
        ],
      },
    ],
    faq: [
      {
        question: 'A empresa pode cortar o vale-alimentação durante as férias?',
        answer:
          'Isso depende do que está previsto na Convenção Coletiva do seu sindicato. Em muitas categorias do comércio paulista, o benefício é mantido integralmente mesmo durante os 30 dias de férias regulamentares.',
      },
      {
        question: 'Quem mora perto do trabalho pode exigir o pagamento do vale-transporte?',
        answer:
          'Não. O benefício do VT é destinado exclusivamente para custear o deslocamento efetivo em transporte público coletivo entre a residência e o local de trabalho.',
      },
    ],
  },
  {
    slug: 'onboarding-integracao-novos-colaboradores-empresas-olimpia',
    title: 'Onboarding e integração de novos colaboradores: como acolher nos primeiros 15 dias e acelerar resultados',
    excerpt:
      'Roteiro prático para pequenas e médias empresas integrarem funcionários recém-contratados com clareza de funções, apresentação da cultura e redução de ansiedade no início do trabalho.',
    category: 'Para Empresas',
    publishedAt: '2026-11-16',
    updatedAt: '2026-11-16',
    readingTime: '9 min de leitura',
    author: 'Equipe Editorial RH Olímpia',
    keywords: [
      'onboarding novos colaboradores',
      'integração de funcionários',
      'treinamento inicial equipe',
      'acolhimento colaborador empresa',
      'gestão de pessoas interior',
      'retenção de talentos PME',
    ],
    sections: [
      {
        heading: '1. O primeiro dia de trabalho define o tempo de permanência na empresa',
        paragraphs: [
          'Mais de 30% das saídas de colaboradores em empresas do comércio, hotelaria e serviços acontecem nos primeiros 90 dias de contratação. Em quase metade desses casos, o motivo não é incapacidade técnica, mas a sensação de abandono no início: o colaborador chega e ninguém sabe onde ele vai sentar, qual uniforme deve vestir ou quem vai treiná-lo.',
          'Um processo de onboarding (integração) bem planejado transforma a insegurança do novato em entusiasmo, acelerando em até duas vezes a curva de produtividade da contratação.',
        ],
        bullets: [
          'Tenha mesa, uniforme, crachá, acessos a sistemas e materiais prontos antes de o funcionário chegar no primeiro dia.',
          'Apresente o novo colaborador a toda a equipe e designe um colega mais antigo como padrinho/mentor na primeira semana.',
          'Reserve a primeira manhã para apresentar a história da empresa, os valores de atendimento e as regras de convivência.',
        ],
      },
      {
        heading: '2. Cronograma estruturado para as duas primeiras semanas',
        paragraphs: [
          'Despejar todas as informações da empresa em um único dia causa sobrecarga mental e esquecimento. A integração eficaz é gradual e divide teoria, observação prática e execução guiada ao longo dos primeiros 15 dias.',
          'Defina metas simples e claras para cada etapa para que o novo profissional saiba exatamente o que é esperado do seu desempenho inicial.',
        ],
        bullets: [
          'Dia 1: Acolhimento institucional, entrega de documentos, tour pelas dependências e almoço com a equipe.',
          'Dias 2 a 5: Acompanhamento lado a lado com o padrinho do setor, aprendendo rotinas operacionais e manuseio de sistemas.',
          'Semana 2: Execução das primeiras tarefas com autonomia supervisionada e esclarecimento de dúvidas frequentes.',
          'Dia 15: Primeira conversa formal de alinhamento com o gestor para ouvir impressões mútuas e ajustar pontos de melhoria.',
        ],
      },
      {
        heading: '3. A clareza das expectativas evita frustrações mútuas',
        paragraphs: [
          'Muitos desentendimentos entre líderes e novos funcionários decorrem de expectativas implícitas que nunca foram combinadas abertamente. Deixe por escrito quais são as regras sobre pontualidade, intervalos, uso de celular, padrões de atendimento e canais para tirar dúvidas.',
          'Quando as regras são transparentes desde o início, o colaborador se sente seguro e protegido, sabendo como ter sucesso na organização.',
        ],
        bullets: [
          'Disponibilize um manual do colaborador simples (pode ser um folheto impresso de 2 páginas ou PDF no WhatsApp).',
          'Estimule o novo contratado a fazer perguntas sem medo de parecer despreparado.',
          'Comemore o término do período de experiência com um feedback positivo formal.',
        ],
      },
    ],
    faq: [
      {
        question: 'Pequenas empresas com 5 a 10 funcionários precisam fazer onboarding?',
        answer:
          'Com certeza. Em empresas menores o impacto de cada funcionário é ainda maior. Um acolhimento caloroso de 2 horas feito pelo próprio dono da empresa fideliza o colaborador desde o início.',
      },
      {
        question: 'O treinamento inicial deve ser remunerado normalmente?',
        answer:
          'Sim. O período de integração e treinamento já faz parte do contrato de trabalho e da jornada regular de trabalho remunerada.',
      },
    ],
  },
  {
    slug: 'feedback-construtivo-avaliacao-desempenho-equipes',
    title: 'Feedback construtivo e avaliação de desempenho contínua: como alinhar expectativas e motivar equipes',
    excerpt:
      'Metodologias simples para gerentes, supervisores e líderes de equipes no comércio e serviços realizarem conversas de alinhamento com empatia e foco em evolução.',
    category: 'Para Empresas',
    publishedAt: '2026-11-20',
    updatedAt: '2026-11-20',
    readingTime: '8 min de leitura',
    author: 'Consultoria de Carreira RH Olímpia',
    keywords: [
      'feedback construtivo equipe',
      'avaliação de desempenho simples',
      'como dar feedback colaborador',
      'liderança no comércio',
      'gestão de equipes Olímpia',
      'produtividade e motivação',
    ],
    sections: [
      {
        heading: '1. O erro de guardar avaliações apenas para o momento da demissão',
        paragraphs: [
          'Um dos erros mais comuns de liderança em empresas regionais é a falta de comunicação contínua: o gestor nota que o colaborador está cometendo falhas de atendimento ou atrasos, não diz nada por semanas e, repentinamente, demite o funcionário no fim do mês.',
          'O feedback não é bronca ou punição; é uma ferramenta de desenvolvimento mútuo. Quem não sabe onde está errando não tem como corrigir a rota. O colaborador que recebe orientações frequentes sente que a empresa se importa com seu crescimento.',
        ],
        bullets: [
          'Feedback corretivo deve ser dado individualmente em local reservado, nunca na frente de colegas ou clientes.',
          'Elogios e reconhecimentos por bom desempenho devem ser feitos publicamente para inspirar a equipe.',
          'Dê o feedback o mais próximo possível do fato ocorrido, em vez de esperar meses para lembrar de um episódio antigo.',
        ],
      },
      {
        heading: '2. A técnica do Feedback SCI: Situação, Comportamento e Impacto',
        paragraphs: [
          'Para evitar que a conversa pareça um ataque pessoal, utilize a metodologia SCI (Situação, Comportamento e Impacto). Ela ajuda a manter a conversa focada em fatos observáveis em vez de julgamentos abstratos de personalidade.',
          'Em vez de dizer "Você é desatento", estruture a conversa apresentando quando aconteceu, o que foi observado e qual foi a consequência para a loja.',
        ],
        bullets: [
          'Situação (onde e quando): "Ontem, durante o pico de movimento do almoço por volta das 12h30..."',
          'Comportamento (fato observável): "...percebi que você estava mexendo no celular e a fila do balcão ficou com mais de 5 clientes esperando atendimento."',
          'Impacto (consequência real): "...isso gerou reclamações de clientes na recepção e sobrecarregou seu colega de turno."',
          'Plano conjunto de melhoria: "Como podemos nos organizar para que seu aparelho fique guardado nos horários de pico?"',
        ],
      },
      {
        heading: '3. Como transformar conversas periódicas em rotina de alto desempenho',
        paragraphs: [
          'Agende conversas rápidas de 15 minutos com cada colaborador a cada 30 ou 60 dias (reuniões de 1 a 1). Esse momento serve tanto para o líder dar direcionamentos quanto para ouvir sugestões do colaborador sobre processos internos da loja.',
          'Colaboradores ouvidos e respeitados vestem a camisa da empresa, tratam melhor os clientes e reduzem o absenteísmo voluntário.',
        ],
        bullets: [
          'Inicie a conversa perguntando como o colaborador está se sentindo na rotina de trabalho.',
          'Reconheça dois pontos fortes que ele demonstrou no último mês antes de apontar pontos de melhoria.',
          'Defina uma meta simples para ser acompanhada na conversa seguinte.',
        ],
      },
    ],
    faq: [
      {
        question: 'E se o colaborador rejeitar o feedback e ficar com raiva?',
        answer:
          'Mantenha a calma e o tom profissional. Diga que compreende o incômodo inicial, mas reforce os fatos concretos e encerre a conversa convidando-o a refletir até o dia seguinte para retomarem o plano de ação.',
      },
      {
        question: 'Quantas vezes devo orientar antes de aplicar uma advertência formal?',
        answer:
          'Em faltas leves, é recomendável dar pelo menos duas conversas de alinhamento orientativas. Se o comportamento inadequado persistir sem justificativa, aplique a advertência por escrito conforme a CLT.',
      },
    ],
  },
  {
    slug: 'employer-branding-marca-empregadora-empresas-interior',
    title: 'Marca empregadora (Employer Branding) no interior: como atrair os melhores talentos de Olímpia para sua empresa',
    excerpt:
      'Estratégias para pequenas e médias empresas construírem uma boa reputação local, divulgarem seu ambiente de trabalho e competirem com grandes redes na atração de profissionais.',
    category: 'Para Empresas',
    publishedAt: '2026-11-24',
    updatedAt: '2026-11-24',
    readingTime: '9 min de leitura',
    author: 'Equipe Editorial RH Olímpia',
    keywords: [
      'marca empregadora interior',
      'employer branding pequenas empresas',
      'atrair talentos Olímpia',
      'reputação como empresa contratante',
      'recrutamento e seleção eficiente',
      'vagas atrativas interior',
    ],
    sections: [
      {
        heading: '1. O que é Employer Branding e por que ele importa em cidades do interior',
        paragraphs: [
          'Marca empregadora (Employer Branding) é a percepção que os profissionais e a comunidade têm sobre como é trabalhar na sua empresa. Em cidades como Olímpia, Barretos, Bebedouro e Severínia, as notícias correm rápido: quando uma empresa atrasa salários, trata funcionários com rispidez ou não cumpre o que promete, a cidade inteira fica sabendo.',
          'Da mesma forma, empresas que pagam pontualmente em dia, oferecem ambiente limpo e agradável e respeitam horários de folga tornam-se o sonho de consumo dos melhores talentos da região, recebendo currículos qualificados mesmo sem anunciar vagas.',
        ],
        bullets: [
          'Sua reputação como contratante determina se os melhores talentos escolherão sua empresa ou o concorrente da rua de cima.',
          'Salário em dia é a obrigação básica número um para construir respeito no mercado local.',
          'O boca a boca dos próprios colaboradores (atuais e antigos) é o canal de recrutamento mais poderoso.',
        ],
      },
      {
        heading: '2. Como pequenas e médias empresas podem se destacar na atração de talentos',
        paragraphs: [
          'Pequenas empresas muitas vezes acham que não podem competir com grandes redes de resorts ou hipermercados. Isso é um engano: muitos profissionais preferem empresas familiares e de médio porte pela proximidade com a liderança, menor burocracia e flexibilidade no tratamento diário.',
          'Destaque no anúncio de emprego e nas redes sociais o que torna sua empresa um local humano e acolhedor para trabalhar.',
        ],
        bullets: [
          'Mostre fotos reais da equipe comemorando aniversários, metas batidas ou momentos de confraternização.',
          'Crie descrições de vagas transparentes no portal RH Olímpia, informando faixa salarial, escala de folgas e benefícios.',
          'Responda com educação a todos os candidatos que enviam currículo, mesmo aos que não foram selecionados.',
        ],
      },
      {
        heading: '3. Ações de baixo custo e alto impacto para valorizar quem já está na equipe',
        paragraphs: [
          'A melhor estratégia de marca empregadora começa de dentro para fora. Cuidar de quem já veste a camisa da sua empresa custa muito menos do que repor funcionários perdidos a cada três meses.',
          'Pequenas ações de reconhecimento e conforto transformam colaboradores em verdadeiros embaixadores da sua marca na cidade.',
        ],
        bullets: [
          'Mantenha a copa e os banheiros da equipe sempre limpos, arejados e com café fresco disponível.',
          'Celebre os aniversariantes do mês com um bolo simples ou um cartão de parabéns assinado pela gerência.',
          'Institua um dia de folga no aniversário do colaborador (day off de aniversário), uma prática muito apreciada.',
          'Ofereça descontos ou condições especiais em produtos e serviços da própria loja para funcionários e familiares diretos.',
        ],
      },
    ],
    faq: [
      {
        question: 'Responder aos candidatos reprovados melhora a imagem da empresa?',
        answer:
          'Muito. Candidatos que recebem retorno educado continuam falando bem da empresa e viram clientes fiéis. O silêncio do RH é a maior fonte de frustração nos processos seletivos.',
      },
      {
        question: 'Vale a pena criar um perfil institucional no Instagram para mostrar os bastidores?',
        answer:
          'Sim. Compartilhar histórias de colaboradores, bastidores do atendimento e conquistas da equipe gera identificação com a comunidade e atrai novos talentos espontaneamente.',
      },
    ],
  },

  // --- Leis Trabalhistas (Artigos 1, 2 e 3) ---
  {
    slug: 'lei-igualdade-salarial-14611-regras-fiscalizacao-direitos',
    title: 'Lei de Igualdade Salarial (Lei 14.611): transparência remuneratória, relatórios semestrais e critérios legais de promoção',
    excerpt:
      'Entenda como funciona a Lei nº 14.611, as obrigações para empresas com 100 ou mais empregados, os critérios objetivos de equiparação do Artigo 461 da CLT e como o trabalhador pode reivindicar remuneração justa.',
    category: 'Leis Trabalhistas',
    publishedAt: '2026-11-18',
    updatedAt: '2026-11-18',
    readingTime: '10 min de leitura',
    author: 'Equipe Jurídica e Editorial RH Olímpia',
    keywords: [
      'lei de igualdade salarial',
      'lei 14611',
      'equiparação salarial CLT',
      'transparência salarial',
      'leis trabalhistas Olímpia',
      'direitos das mulheres no trabalho',
    ],
    sections: [
      {
        heading: 'O que prevê a Lei nº 14.611 e por que ela marca uma nova era trabalhista',
        paragraphs: [
          'Sancionada para assegurar a igualdade salarial e de critérios remuneratórios entre mulheres e homens na realização de trabalho de igual valor ou no exercício da mesma função, a Lei nº 14.611 instituiu mecanismos concretos de transparência e ampliou substancialmente o rigor das fiscalizações pelo Ministério do Trabalho e Emprego (MTE).',
          'A legislação reforça o Artigo 461 da CLT, deixando claro que disparidades salariais baseadas exclusivamente em gênero, raça, etnia ou idade configuram infração gravíssima sujeita a indenizações judiciais e pesadas sanções administrativas.',
          'Em Olímpia e nas cidades do interior paulista — onde setores como hotelaria, comércio, redes de supermercados e agroindústria contam com equipes expressivas — a transparência salarial tem incentivado a criação de planos formais de cargos e salários para resguardar a segurança jurídica dos empregadores.',
        ],
        bullets: [
          'Trabalho de igual valor: prestado com igual produtividade e perfeição técnica entre pessoas na mesma localidade;',
          'Diferença de tempo na função: não pode ser superior a 2 anos, e a diferença de tempo de serviço na mesma empresa não pode exceder 4 anos;',
          'Incentivo à capacitação: obrigação de instituir programas de capacitação e ascensão profissional para mulheres.',
        ],
      },
      {
        heading: 'Relatório de Transparência Salarial: quem é obrigado a publicar',
        paragraphs: [
          'Empresas privadas com 100 ou mais empregados têm a obrigação legal de preencher declarações e publicar semestralmente o Relatório de Transparência Salarial e de Critérios Remuneratórios em seus sites ou redes sociais oficiais.',
          'Esses relatórios contêm dados anonimizados extraídos do eSocial comparando valores médios de salários contratuais e remunerações complementares (bônus, gratificações e adicionais) por grupos ocupacionais da Classificação Brasileira de Ocupações (CBO).',
          'Quando o relatório aponta desigualdade injustificada, a empresa é notificada a elaborar e executar no prazo de 90 dias um Plano de Ação para Mitigação da Desigualdade Salarial, contando com a participação ativa de entidades sindicais e comissões de empregados.',
        ],
      },
      {
        heading: 'Multas e penalidades aplicadas em caso de descumprimento',
        paragraphs: [
          'A legislação aumentou expressivamente o valor da multa administrativa prevista no Artigo 510 da CLT em caso de discriminação de gênero ou raça: o valor corresponde a 10 vezes o novo salário devido ao empregado discriminado, sendo duplicado em caso de reincidência, além de não afastar a possibilidade de indenização por danos morais.',
          'Para a não disponibilização pública do Relatório de Transparência Salarial, a multa administrativa é de até 3% da folha de pagamento da empresa, limitada a 100 salários mínimos.',
        ],
        bullets: [
          'Multa por discriminação salarial: 10 vezes o valor do salário corrigido (dobrada na reincidência);',
          'Multa por omissão do relatório semestral: até 3% da folha de salários (teto de 100 salários mínimos vigentes);',
          'Danos morais individuais: fixados pelo juiz do trabalho de acordo com a gravidade da ofensa.',
        ],
      },
      {
        heading: 'Como o trabalhador pode reivindicar a equiparação salarial na prática',
        paragraphs: [
          'Caso um trabalhador exerça exatamente a mesma função que um colega, com mesma produtividade e perfeição técnica, na mesma empresa e cidade, mas receba remuneração inferior sem que haja um quadro organizado de carreira homologado, ele tem direito à equiparação salarial.',
          'O primeiro passo recomendado é conversar com o setor de RH ou gestor direto para entender os critérios praticados. Persistindo a recusa infundada, o profissional pode acionar o sindicato da categoria, registrar denúncia anônima na Ouvidoria do MTE ou pleitear judicialmente as diferenças salariais retroativas aos últimos 5 anos de contrato.',
        ],
      },
    ],
    faq: [
      {
        question: 'Empresas menores com menos de 100 funcionários podem praticar salários diferentes para a mesma função?',
        answer:
          'Não. O Artigo 461 da CLT proíbe a discriminação salarial em empresas de qualquer porte. A dispensa da obrigatoriedade do Relatório de Transparência para empresas menores não as isenta de pagar salários iguais para funções idênticas executadas com a mesma qualidade.',
      },
      {
        question: 'Ter plano de cargos e salários isenta a empresa da equiparação salarial?',
        answer:
          'Sim, desde que o plano de cargos e salários preveja critérios alternados de antiguidade e merecimento e seja aplicado de forma impessoal e transparente a todos os colaboradores.',
      },
      {
        question: 'O empregado pode ser demitido por pedir equiparação salarial?',
        answer:
          'A demissão retaliatória por reivindicação de direito legal é considerada abusiva e discriminatória pelos tribunais trabalhistas, podendo gerar direito à reintegração no cargo ou indenização substancial por danos morais.',
      },
    ],
  },
  {
    slug: 'teletrabalho-home-office-leis-trabalhistas-clt-regras-atualizadas',
    title: 'Leis trabalhistas no Home Office e Modelo Híbrido: controle de ponto, ajuda de custo e o que diz a CLT atualizada',
    excerpt:
      'Guia completo com as diretrizes da Lei nº 14.442 e dos Artigos 75-A a 75-F da CLT sobre teletrabalho, horas extras em jornada remota, fornecimento de equipamentos, ergonomia e transição presencial.',
    category: 'Leis Trabalhistas',
    publishedAt: '2026-11-19',
    updatedAt: '2026-11-19',
    readingTime: '9 min de leitura',
    author: 'Equipe Jurídica e Editorial RH Olímpia',
    keywords: [
      'teletrabalho CLT',
      'home office leis trabalhistas',
      'lei 14442',
      'ajuda de custo home office',
      'controle de ponto trabalho remoto',
      'direitos home office',
    ],
    sections: [
      {
        heading: 'Conceito legal de teletrabalho e modelo híbrido pela CLT atualizada',
        paragraphs: [
          'De acordo com o Artigo 75-B da CLT, teletrabalho ou trabalho remoto é a prestação de serviços preponderante ou totalmente fora das dependências do empregador, com a utilização de tecnologias de informação e comunicação que, por sua natureza, não configurem trabalho externo comum.',
          'Um ponto fundamental trazido pela Lei nº 14.442 é que o comparecimento eventual ou periódico às dependências da empresa para reuniões, treinamentos ou dias híbridos fixos não descaracteriza o regime de teletrabalho.',
          'Para profissionais que moram em Olímpia, Barretos, Severínia e Cajobi e prestam serviços remotos para polos como São Paulo, Ribeirão Preto ou Campinas, essa formalização garante clareza sobre jurisdição e regras contratuais aplicáveis.',
        ],
        bullets: [
          'Aditivo contratual obrigatório: a modalidade deve constar expressamente no contrato de trabalho ou em termo aditivo;',
          'Acordo individual: a alteração do presencial para teletrabalho exige mútuo consentimento formal entre as partes;',
          'Retorno ao presencial por iniciativa do empregador: permitido unilateralmente, desde que respeitado o prazo mínimo de transição de 15 dias.',
        ],
      },
      {
        heading: 'Controle de jornada e horas extras: quem tem direito?',
        paragraphs: [
          'A legislação divide os trabalhadores em home office em dois regimes principais no tocante à jornada:',
          '1. Teletrabalho por produção ou tarefa: o profissional não tem horário rígido de trabalho, é avaliado exclusivamente pelas entregas e metas e fica dispensado do controle de ponto (Art. 62, III, da CLT), não tendo direito a horas extras comuns.',
          '2. Teletrabalho por jornada (horário fixo): quando a empresa exige horários determinados de conexão, login, reuniões ou cumprimento de escala diária (por exemplo, das 8h às 17h). Nesses casos, o registro de ponto eletrônico é obrigatório e eventuais horas que excedam o limite contratual devem ser pagas como horas extras ou inseridas em banco de horas devidamente formalizado.',
        ],
      },
      {
        heading: 'Ajuda de custo, energia elétrica, internet e equipamentos ergonômicos',
        paragraphs: [
          'O Artigo 75-D da CLT determina que as disposições relativas à responsabilidade pela aquisição, manutenção ou fornecimento dos equipamentos tecnológicos e da infraestrutura necessária (como notebook, teclado, monitor e cadeira ergonômica), bem como o reembolso de despesas comprovadamente incorridas pelo empregado, devem constar em contrato escrito.',
          'A ajuda de custo mensal paga para compensar gastos extras com luz e internet tem natureza indenizatória, o que significa que não integra a remuneração para fins de FGTS, INSS, férias ou 13º salário, trazendo previsibilidade econômica para ambas as partes.',
        ],
      },
      {
        heading: 'Saúde, ergonomia e acidentes de trabalho em casa',
        paragraphs: [
          'O empregador tem o dever legal de instruir expressamente os empregados quanto às precauções a serem tomadas a fim de evitar doenças ocupacionais e acidentes de trabalho no ambiente doméstico.',
          'O empregado deve assinar um termo de responsabilidade comprometendo-se a seguir as instruções fornecidas pelo setor de segurança e medicina do trabalho (SESMT). Acidentes ocorridos durante o horário de trabalho e em decorrência das atividades laborais em casa também demandam emissão de CAT (Comunicação de Acidente de Trabalho).',
        ],
      },
    ],
    faq: [
      {
        question: 'A empresa pode mandar o funcionário voltar ao trabalho presencial a qualquer momento?',
        answer:
          'Sim, mas a CLT exige notificação prévia por escrito com antecedência mínima de 15 dias corridos e assinatura do respectivo termo aditivo contratual para assegurar tempo hábil de adaptação.',
      },
      {
        question: 'Trabalhador em home office pode usar auxílio-alimentação para pagar outras contas?',
        answer:
          'Não. O auxílio-alimentação e refeição (PAT) é legalmente destinado com exclusividade à aquisição de alimentos e refeições preparadas, sendo vedado o desvio de finalidade ou saque em dinheiro em espécie.',
      },
      {
        question: 'Quem mora em Olímpia e trabalha para empresa de SP capital segue qual convenção coletiva?',
        answer:
          'A Lei 14.442 estabelece que se aplicam as disposições da convenção e do acordo coletivo de trabalho da base territorial do estabelecimento de lotação do empregado (onde seu contrato está formalmente vinculado).',
      },
    ],
  },
  {
    slug: 'lei-cipa-mais-a-14457-prevencao-assedio-moral-e-sexual-trabalho',
    title: 'Lei da CIPA+A (Lei 14.457) e Assédio no Trabalho: canais de denúncia obrigatórios, prevenção e direitos do colaborador',
    excerpt:
      'Saiba como a Lei nº 14.457 reformulou a CIPA para incluir o combate ao assédio sexual e moral, as regras para canais anônimos de denúncia, a rescisão indireta pelo Artigo 483 da CLT e como produzir provas lícitas.',
    category: 'Leis Trabalhistas',
    publishedAt: '2026-11-20',
    updatedAt: '2026-11-20',
    readingTime: '11 min de leitura',
    author: 'Equipe Jurídica e Editorial RH Olímpia',
    keywords: [
      'lei 14457',
      'CIPA+A assédio',
      'assédio moral trabalho CLT',
      'canal de denúncias empresa',
      'rescisão indireta artigo 483',
      'leis trabalhistas atualizadas',
    ],
    sections: [
      {
        heading: 'O que é a CIPA+A e por que ela passou a ser obrigatória em todo o Brasil',
        paragraphs: [
          'Criada pelo Programa Emprega + Mulheres (Lei nº 14.457), a tradicional Comissão Interna de Prevenção de Acidentes passou a se chamar oficialmente CIPA+A (Comissão Interna de Prevenção de Acidentes e de Assédio).',
          'A nova legislação tornou obrigatória a inclusão de temas relacionados à prevenção e ao combate ao assédio sexual e a outras formas de violência nas normas internas da empresa, nos treinamentos periódicos dos colaboradores e nas atribuições formais dos cipeiros.',
          'Em cidades turísticas como Olímpia, com centenas de empreendimentos na área de hospitalidade e comércio com equipes jovens e grande fluxo de pessoas, o fortalecimento de um ambiente corporativo respeitoso tornou-se imperativo ético e legal.',
        ],
        bullets: [
          'Código de conduta explícito: regras claras contra assédio divulgadas amplamente a todo o quadro funcional;',
          'Capacitação anual obrigatória: realização de palestras e treinamentos a cada 12 meses sobre igualdade, respeito e denúncias;',
          'Canal de denúncias independente: mecanismos acessíveis e sigilosos para apuração de relatos de violência e perseguição.',
        ],
      },
      {
        heading: 'Diferença jurídica entre assédio moral e assédio sexual no ambiente de trabalho',
        paragraphs: [
          'Assédio moral caracteriza-se pela exposição reiterada e prolongada do trabalhador a situações humilhantes, constrangedoras, xingamentos, metas inatingíveis propositais, isolamento forçado ou desqualificação pública de sua competência profissional.',
          'Já o assédio sexual no trabalho ocorre quando há conduta de natureza sexual indesejada, seja mediante chantagem (quando a recusa ou aceitação é condicionada à promoção ou manutenção do emprego) ou por intimidação ambiental que torne o ambiente de trabalho hostil e degradante.',
          'Ambas as condutas são repudiadas pelo ordenamento jurídico e geram dever de indenizar por danos morais além de rescisão do contrato.',
        ],
      },
      {
        heading: 'Rescisão indireta (Artigo 483 da CLT): a "justa causa" cometida pelo empregador',
        paragraphs: [
          'Quando a empresa tolera atitudes abusivas de superiores, não investiga denúncias de assédio ou submete o colaborador a rigor excessivo e situações vexatórias, o trabalhador não precisa simplesmente pedir demissão e abrir mão de suas verbas rescisórias.',
          'O Artigo 483 da CLT prevê a chamada rescisão indireta. Por meio dela, o colaborador rescinde o vínculo com direito a receber exatamente as mesmas verbas de uma demissão sem justa causa:',
        ],
        bullets: [
          'Saldo de salário dos dias trabalhados;',
          'Aviso prévio proporcional indenizado;',
          '13º salário e férias vencidas e proporcionais com o terço constitucional;',
          'Multa rescisória de 40% sobre o saldo integral do FGTS;',
          'Liberação de guias para saque do FGTS e solicitação do seguro-desemprego.',
        ],
      },
      {
        heading: 'Como produzir provas lícitas para resguardar seus direitos sem infringir a lei',
        paragraphs: [
          'A jurisprudência trabalhista consolidou que a gravação ambiental feita por um dos interlocutores sem o conhecimento do outro é prova plenamente lícita quando utilizada para a própria defesa em juízo.',
          'Mensagens de texto e áudios de WhatsApp corporativo ou pessoal, capturas de tela com cabeçalho de data e hora, e-mails trocados, testemunhos de colegas de equipe e relatórios médicos ou psicológicos atestando estresse agudo são instrumentos fundamentais para fundamentar a apuração na CIPA+A ou em ação judicial.',
        ],
      },
    ],
    faq: [
      {
        question: 'O canal de denúncias da empresa é obrigado a manter o anonimato de quem denuncia?',
        answer:
          'Sim. A Lei 14.457 exige expressamente que os procedimentos para recebimento e acompanhamento de denúncias assegurem o total anonimato da pessoa denunciante e resguardem o sigilo das apurações internas.',
      },
      {
        question: 'A empresa pode ser punida caso não apure uma denúncia de assédio feita pelo funcionário?',
        answer:
          'Sim. A inércia da empresa em averiguar e coibir condutas abusivas atrai responsabilidade civil objetiva por omissão, acarretando condenação em indenização por danos morais perante a Justiça do Trabalho.',
      },
      {
        question: 'É preciso esperar a sentença da rescisão indireta para parar de trabalhar?',
        answer:
          'O Artigo 483, § 3º, da CLT autoriza expressamente o empregado a pleitear a rescisão indireta do contrato e afastar-se imediatamente do trabalho nos casos de rigor excessivo ou descumprimento de obrigações patronais.',
      },
    ],
  },

  // --- Leis Trabalhistas (Artigos 4, 5 e 6) ---
  {
    slug: 'fgts-digital-e-carteira-de-trabalho-digital-prazos-pagamentos-pix',
    title: 'FGTS Digital e Carteira de Trabalho Digital: novo calendário até dia 20, Pix e direitos do trabalhador',
    excerpt:
      'Tudo o que você precisa saber sobre a modernização do FGTS Digital pela Lei nº 14.438, a mudança da data limite de recolhimento para o dia 20, quitação exclusiva via Pix e como acompanhar seus depósitos no celular.',
    category: 'Leis Trabalhistas',
    publishedAt: '2026-11-21',
    updatedAt: '2026-11-21',
    readingTime: '8 min de leitura',
    author: 'Equipe Jurídica e Editorial RH Olímpia',
    keywords: [
      'FGTS digital',
      'carteira de trabalho digital',
      'prazo recolhimento FGTS dia 20',
      'Pix FGTS digital',
      'leis trabalhistas 2026',
      'direitos do trabalhador CLT',
    ],
    sections: [
      {
        heading: 'O que é o FGTS Digital e o que mudou na rotina das empresas e trabalhadores',
        paragraphs: [
          'O FGTS Digital é uma plataforma integrada desenvolvida pelo Governo Federal e operacionalizada com base nas informações transmitidas pelos empregadores via eSocial, substituindo definitivamente a antiga plataforma da Caixa Econômica Federal (SEFIP/Conectividade Social).',
          'Com a nova sistemática, a geração da guia de recolhimento (GRFGTS) é 100% automatizada e seu pagamento é realizado exclusivamente por meio de Pix (QR Code dinâmico ou chave copia e cola), garantindo a liquidação financeira instantânea.',
          'Em Olímpia e cidades vizinhas como Severínia, Cajobi, Guaraci e Altair, tanto pequenas empresas quanto grandes empreendimentos turísticos ganharam agilidade contábil, enquanto os trabalhadores contam com fiscalização em tempo real.',
        ],
        bullets: [
          'Novo vencimento legal: até o vigésimo dia de cada mês subsequente ao trabalhado (Lei nº 14.438);',
          'Pagamento instantâneo via Pix: compensação imediata nas contas vinculadas do trabalhador sem atrasos bancários;',
          'Acompanhamento transparente: saldo, depósitos mensais de 8% (ou 2% para aprendiz) notificados no app oficial do FGTS.',
        ],
      },
      {
        heading: 'Carteira de Trabalho Digital: prazo de anotação e unificação pelo CPF',
        paragraphs: [
          'A Carteira de Trabalho Digital (CTPS Digital) substituiu totalmente a carteira física de papel para todas as novas admissões. A identificação profissional do trabalhador é feita exclusivamente pelo número de seu CPF.',
          'O empregador tem o prazo legal de até 5 dias úteis a contar do início das atividades para efetuar as anotações admissionais no sistema eSocial, ficando expressamente proibida a retenção da carteira física por mais de 48 horas (quando ainda solicitada para conferência histórica).',
          'Qualquer alteração salarial, promoção, mudança de cargo, gozo de férias ou transferência de filial deve ser informada no eSocial até o dia 15 do mês seguinte ao da ocorrência.',
        ],
      },
      {
        heading: 'O que fazer quando a empresa não deposita o FGTS mensalmente',
        paragraphs: [
          'A falta de recolhimento contínuo do FGTS constitui falta grave do empregador, enquadrada na alínea "d" do Artigo 483 da CLT (não cumprimento das obrigações contratuais).',
          'Se o trabalhador constatar ausência de depósitos no aplicativo do FGTS, ele pode:',
        ],
        bullets: [
          'Verificar com o setor de Recursos Humanos ou contabilidade se houve alguma inconsistência cadastral;',
          'Registrar denúncia anônima perante a fiscalização do trabalho por meio do portal de Inspeção do MTE;',
          'Ingressar com ação judicial de cobrança ou pleitear a rescisão indireta com saque integral de todos os valores devidos com juros e correção monetária.',
        ],
      },
      {
        heading: 'Segurança jurídica para empresas: fim da bitributação e certidões automáticas',
        paragraphs: [
          'Para os empregadores locais, o FGTS Digital acabou com o retrabalho de preenchimento manual de guias e reduziu o risco de inconsistências no Certificado de Regularidade do FGTS (CRF).',
          'A emissão do CRF — indispensável para participar de licitações públicas, obter financiamentos bancários e firmar contratos governamentais — passou a ser atualizada de forma muito mais célere após o pagamento via Pix.',
        ],
      },
    ],
    faq: [
      {
        question: 'O empregado precisa entregar a carteira física azul na hora da contratação?',
        answer:
          'Não. Desde a vigência da Lei de Liberdade Econômica, a contratação é realizada exclusivamente pelo CPF via eSocial. A carteira física deve ser guardada pelo trabalhador apenas como registro de contratos anteriores.',
      },
      {
        question: 'Se o dia 20 cair em sábado, domingo ou feriado bancário, quando vence o FGTS?',
        answer:
          'Diferente de algumas outras obrigações fiscais, quando o dia 20 não for dia útil, o recolhimento do FGTS Digital deve ser antecipado para o dia útil imediatamente anterior.',
      },
      {
        question: 'Jovem Aprendiz tem direito a FGTS com a mesma alíquota?',
        answer:
          'A alíquota de recolhimento do FGTS para contratos de aprendizagem formal (Jovem Aprendiz) é de 2%, enquanto para os demais contratos CLT comuns a alíquota é de 8% sobre a remuneração bruta.',
      },
    ],
  },
  {
    slug: 'demissao-comum-acordo-artigo-484-a-clt-regras-saques-calculos',
    title: 'Demissão em Comum Acordo (Artigo 484-A da CLT): cálculos, multa do FGTS e saque de 80%',
    excerpt:
      'Guia completo sobre a rescisão consensual entre empresa e colaborador: como funcionam a metade do aviso prévio indenizado, a multa de 20% do FGTS, o saque de 80% do saldo e as diferenças em relação ao pedido de demissão.',
    category: 'Leis Trabalhistas',
    publishedAt: '2026-11-22',
    updatedAt: '2026-11-22',
    readingTime: '10 min de leitura',
    author: 'Equipe Jurídica e Editorial RH Olímpia',
    keywords: [
      'artigo 484-A CLT',
      'demissão por acordo',
      'acordo mútuo rescisão',
      'saque 80% FGTS acordo',
      'multa 20% FGTS rescisão',
      'leis trabalhistas rescisão consensual',
    ],
    sections: [
      {
        heading: 'Por que o Artigo 484-A foi criado pela Reforma Trabalhista',
        paragraphs: [
          'Antes da Reforma Trabalhista (Lei nº 13.467), era frequente a prática informal em que o colaborador pedia para ser demitido sem justa causa e prometia devolver por fora a multa de 40% do FGTS ao empregador para conseguir sacar o saldo do fundo e receber o seguro-desemprego.',
          'Essa prática, além de ilegal e configuradora de estelionato contra o FAT (Fundo de Amparo ao Trabalhador), gerava enormes riscos de processo criminal e trabalhista para ambas as partes.',
          'Com a introdução do Artigo 484-A na CLT, a lei criou uma via formal, segura e legal para quando ambas as partes concordam amigavelmente em encerrar a relação de emprego.',
        ],
        bullets: [
          'Transparência e legalidade plena: formalizado por documento escrito assinado por empregado e empresa;',
          'Equilíbrio financeiro: divide os custos rescisórios sem penalizar excessivamente nenhuma das partes;',
          'Celeridade: pagamento das verbas rescisórias no prazo legal de até 10 dias corridos após o término do contrato.',
        ],
      },
      {
        heading: 'Quais verbas são pagas na totalidade e quais são reduzidas pela metade',
        paragraphs: [
          'Na demissão por acordo mútuo, o colaborador tem direito garantido ao pagamento integral das verbas trabalhistas de natureza adquirida, enquanto as verbas de caráter estritamente indenizatório são calculadas pela metade:',
          '1. Verbas pagas na totalidade (100%): saldo de salário dos dias trabalhados no mês da rescisão, 13º salário proporcional e férias vencidas e proporcionais acrescidas do terço constitucional.',
          '2. Verbas reduzidas pela metade (50%): aviso prévio, caso seja indenizado (se o aviso for trabalhado, o cumprimento é integral), e a indenização sobre o saldo do FGTS, que cai de 40% para 20%.',
        ],
      },
      {
        heading: 'Regras para saque do saldo do FGTS e a vedação ao seguro-desemprego',
        paragraphs: [
          'O trabalhador que encerra seu vínculo pelo Artigo 484-A tem direito a movimentar até 80% do saldo total depositado em sua conta vinculada do FGTS referente àquele contrato de trabalho.',
          'Os 20% restantes do saldo permanecem guardados na conta vinculada do FGTS para saque em situações futuras permitidas por lei, tais como compra da casa própria, aposentadoria, doença grave ou término de 3 anos ininterruptos fora do regime da CLT.',
          'ATENÇÃO: A legislação veda expressamente o recebimento das parcelas do seguro-desemprego na demissão por mútuo acordo. Caso a intenção do profissional seja ingressar no programa governamental de amparo, essa modalidade não é aplicável.',
        ],
      },
      {
        heading: 'Quadro comparativo: Dispensa sem Justa Causa vs. Acordo Mútuo vs. Pedido de Demissão',
        paragraphs: [
          'Para tomar uma decisão consciente, o trabalhador e o RH devem comparar com clareza os três modelos mais frequentes no mercado regional:',
        ],
        bullets: [
          'Dispensa sem Justa Causa: Aviso prévio integral, multa de 40% do FGTS, saque de 100% do FGTS e direito ao seguro-desemprego;',
          'Acordo Mútuo (Art. 484-A): Metade do aviso indenizado, multa de 20% do FGTS, saque de 80% do FGTS, sem direito ao seguro-desemprego;',
          'Pedido de Demissão: Sem aviso prévio indenizado (o empregado cumpre ou pode sofrer desconto), sem multa rescisória, saldo do FGTS retido na conta e sem seguro-desemprego.',
        ],
      },
    ],
    faq: [
      {
        question: 'A empresa é obrigada a aceitar o pedido de acordo mútuo feito pelo funcionário?',
        answer:
          'Não. O acordo previsto no Artigo 484-A da CLT é uma manifestação estritamente bilateral de vontade. Nenhuma das partes pode ser forçada a concordar.',
      },
      {
        question: 'Qual o prazo para pagamento das verbas rescisórias no acordo mútuo?',
        answer:
          'O prazo para quitação de todas as verbas rescisórias é de até 10 dias corridos após o término do contrato, conforme regra unificada do Artigo 477, § 6º, da CLT.',
      },
      {
        question: 'No acordo mútuo, o aviso prévio trabalhado também é reduzido pela metade?',
        answer:
          'Não. A redução de 50% prevista em lei aplica-se exclusivamente ao aviso prévio quando este for indenizado. Se as partes optarem pelo cumprimento trabalhado do aviso, a jornada deve ser cumprida integralmente.',
      },
    ],
  },
  {
    slug: 'acidente-trabalho-doenca-ocupacional-burnout-estabilidade-clt',
    title: 'Acidente de Trabalho e Doenças Ocupacionais (incluindo Burnout): emissão de CAT, afastamento e estabilidade de 12 meses',
    excerpt:
      'Entenda o que a CLT e a Lei nº 8.213/91 determinam sobre acidentes de trabalho, LER/DORT, esgotamento profissional (Burnout na CID-11), auxílio acidentário pelo INSS e a garantia de emprego no retorno.',
    category: 'Leis Trabalhistas',
    publishedAt: '2026-11-23',
    updatedAt: '2026-11-23',
    readingTime: '11 min de leitura',
    author: 'Equipe Jurídica e Editorial RH Olímpia',
    keywords: [
      'acidente de trabalho CLT',
      'doença ocupacional estabilidade',
      'burnout doença do trabalho',
      'emissão de CAT prazo',
      'estabilidade 12 meses INSS B91',
      'leis trabalhistas saúde do trabalhador',
    ],
    sections: [
      {
        heading: 'Definição legal de acidente típico, acidente de trajeto e doença ocupacional',
        paragraphs: [
          'A legislação previdenciária e trabalhista brasileira (Artigos 19 a 21 da Lei nº 8.213/91) classifica o acidente de trabalho em três modalidades essenciais que geram idêntica proteção ao trabalhador:',
          '1. Acidente típico: ocorre no exercício do trabalho a serviço da empresa, provocando lesão corporal ou perturbação funcional que cause a morte ou a perda ou redução da capacidade para o trabalho.',
          '2. Doença profissional e do trabalho: desencadeada pelo exercício de atividade peculiar a determinada função ou adquirida em decorrência das condições especiais em que o trabalho é realizado (como LER/DORT ou distúrbios da voz).',
          '3. Acidente de trajeto: ocorrido no percurso da residência para o local de trabalho ou deste para aquela, qualquer que seja o meio de locomoção (incluindo veículo próprio ou transporte coletivo).',
        ],
        bullets: [
          'Emissão obrigatória da CAT: dever incondicional da empresa até o primeiro dia útil seguinte ao do evento;',
          'Primeiros 15 dias: responsabilidade financeira de pagamento do salário custeada pela própria empresa;',
          'A partir do 16º dia: encaminhamento ao INSS para concessão de benefício previdenciário após perícia.',
        ],
      },
      {
        heading: 'A Síndrome de Burnout como doença ocupacional pela CID-11 da OMS',
        paragraphs: [
          'Desde a entrada em vigor da 11ª Revisão da Classificação Internacional de Doenças (CID-11) pela Organização Mundial da Saúde, a Síndrome de Burnout (esgotamento profissional crônico) foi categorizada expressamente como fenômeno ocupacional.',
          'Isso significa que o estresse crônico gerado por assédio moral, cobrança desmedida de metas, jornadas exaustivas e falta de suporte organizacional não é tratado como mero problema emocional individual, mas como patologia decorrente do ambiente de trabalho.',
          'Comprovado o nexo causal técnico perante a perícia médica do INSS ou perícia judicial, o colaborador com Burnout tem direito aos mesmos benefícios e proteções garantidos aos acidentados de trabalho típicos.',
        ],
      },
      {
        heading: 'Estabilidade provisória de 12 meses: regras do Artigo 118 da Lei nº 8.213/91',
        paragraphs: [
          'O segurado que sofreu acidente de trabalho ou foi acometido de doença ocupacional tem garantida, pelo prazo mínimo de 12 meses, a manutenção do seu contrato de trabalho na empresa após a cessação do auxílio por incapacidade temporária acidentário (antigo auxílio-doença acidentário - código B91).',
          'Para que a estabilidade de 1 ano seja reconhecida, a Súmula 378 do Tribunal Superior do Trabalho (TST) exige dois requisitos cumulativos:',
        ],
        bullets: [
          'Afastamento do trabalho superior a 15 dias corridos por motivo de saúde;',
          'Concessão do benefício previdenciário de natureza acidentária (espécie B91) ou constatação judicial de que a enfermidade guarda relação de causa com o trabalho exercido.',
        ],
      },
      {
        heading: 'Obrigatoriedade de recolhimento do FGTS durante o afastamento acidentário',
        paragraphs: [
          'Um dos direitos mais importantes e frequentemente desconhecidos pelos colaboradores é que, durante todo o período em que o trabalhador estiver afastado recebendo o benefício acidentário (B91), o empregador continua legalmente obrigado a recolher mensalmente os 8% do FGTS na conta vinculada do funcionário (Art. 15, § 5º, da Lei 8.036/90).',
          'Essa obrigação não existe nos afastamentos por doença comum sem nexo com o trabalho (código B31), o que torna a correta emissão da CAT e a classificação previdenciária vitais para a saúde financeira do trabalhador.',
        ],
      },
    ],
    faq: [
      {
        question: 'O que o trabalhador pode fazer se a empresa se recusar a emitir a CAT?',
        answer:
          'Se a empresa se recusar a emitir a CAT, o documento pode ser cadastrado diretamente pelo próprio trabalhador, por seus dependentes, pelo sindicato da categoria, pelo médico que fez o atendimento ou por autoridade pública através do sistema eletrônico da Previdência Social.',
      },
      {
        question: 'A empresa pode demitir o funcionário durante o período de estabilidade de 12 meses?',
        answer:
          'Somente por justa causa devidamente comprovada (Artigo 482 da CLT). A demissão sem justa causa durante o período estabilitário é nula, gerando direito à reintegração ao trabalho ou ao pagamento indenizado de todos os salários e reflexos até o fim dos 12 meses.',
      },
      {
        question: 'O empregado em período de experiência tem direito à estabilidade acidentária?',
        answer:
          'Sim. O item III da Súmula 378 do TST garante que o empregado contratado sob contrato por prazo determinado ou de experiência tem direito à estabilidade provisória de 12 meses em caso de acidente de trabalho ou doença ocupacional.',
      },
    ],
  },
  {
    slug: 'nova-lei-escala-5x2-fim-escala-6x1-regras-clt',
    title: 'Escala 5x2 e o Fim da Escala 6x1: o que diz a legislação, projetos de lei e impactos para trabalhadores e empresas',
    excerpt:
      'Entenda o debate sobre a Proposta de Emenda à Constituição (PEC) que prevê a escala 5x2 e o fim da jornada 6x1, como a CLT e os acordos coletivos regulam as folgas semanais e o que muda na rotina de Olímpia e região.',
    category: 'Leis Trabalhistas',
    publishedAt: '2026-11-24',
    updatedAt: '2026-11-24',
    readingTime: '10 min de leitura',
    author: 'Equipe Jurídica e Editorial RH Olímpia',
    keywords: [
      'escala 5x2 nova lei',
      'fim da escala 6x1',
      'PEC escala 5x2',
      'jornada de trabalho CLT',
      'descanso semanal remunerado DSR',
      'leis trabalhistas Olímpia',
      'regras folga CLT',
    ],
    sections: [
      {
        heading: 'O debate nacional sobre a Escala 5x2 e a Proposta de Emenda à Constituição (PEC)',
        paragraphs: [
          'A discussão sobre a escala de trabalho no Brasil ganhou enorme projeção social e política a partir da mobilização popular e da apresentação de Propostas de Emenda à Constituição (PECs) no Congresso Nacional que visam extinguir a tradicional escala 6x1 (seis dias de trabalho para apenas um único dia de descanso semanal).',
          'O objetivo central dessas propostas legislativas é alterar o inciso XIII do Artigo 7º da Constituição Federal de 1988, estabelecendo uma jornada padrão máxima de trabalho de 36 a 40 horas semanais — em substituição ao atual limite de 44 horas — e assegurando a implementação da escala 5x2 (cinco dias de atividade com dois dias consecutivos de descanso) ou até 4x3 em determinados ramos produtivos.',
          'Um ponto inegociável contido nos projetos de lei é o princípio da irredutibilidade salarial: a redução da carga semanal de trabalho não pode vir acompanhada de nenhum tipo de corte salarial ou de benefícios adquiridos pelo empregado.',
        ],
        bullets: [
          'Fim da escala 6x1: garantia de pelo menos 2 dias de descanso semanal para recuperação física e mental;',
          'Redução da jornada máxima semanal: transição do teto de 44 horas para 36 ou 40 horas sem redução de salário;',
          'Qualidade de vida e produtividade: alinhamento com práticas de países desenvolvidos que registraram aumento de engajamento e redução de licenças médicas.',
        ],
      },
      {
        heading: 'Como a Escala 5x2 já funciona hoje pela CLT e pelos Acordos Coletivos',
        paragraphs: [
          'Enquanto a PEC segue o rito de tramitação e votação nas comissões da Câmara dos Deputados e do Senado Federal, a Consolidação das Leis do Trabalho (CLT) já ampara e regulamenta a adoção da escala 5x2 pelas empresas brasileiras mediante acordo individual escrito ou convenção coletiva de trabalho (CCT).',
          'Na legislação em vigor, a empresa e o trabalhador podem acordar a compensação semanal de horários (Artigo 59 da CLT e Art. 7º, XIII da CF). Existem três arranjos principais adotados na prática:',
          '1. Compensação das 44 horas semanais: o colaborador cumpre 8 horas e 48 minutos de segunda a sexta-feira para dispensar o trabalho no sábado, usufruindo de folga contínua no sábado e no domingo.',
          '2. Jornada de 40 horas semanais: o profissional cumpre 8 horas diárias de segunda a sexta-feira, totalizando 40 horas semanais com dois dias integrais de folga.',
          '3. Escala 5x2 em revezamento: aplicável em atividades contínuas (como hotelaria, hospitais e vigilância), onde os dois dias de descanso recaem em dias alternados da semana (por exemplo, folgas em segundas e terças ou terças e quartas), assegurando que ao menos uma folga a cada período máximo legal coincida com o domingo.',
        ],
      },
      {
        heading: 'Impactos e adaptações para empresas e trabalhadores em Olímpia e região',
        paragraphs: [
          'Na microrregião de Olímpia, Barretos, Bebedouro e Severínia, a economia local é fortemente impulsionada pela indústria do turismo (hotéis, resorts, pousadas e parques aquáticos), além de redes varejistas e agroindústrias que operam ininterruptamente nos fins de semana e feriados.',
          'Para o empresariado, a transição para escalas mais benéficas ao descanso exige planejamento logístico apurado:',
        ],
        bullets: [
          'Elaboração de escalas de revezamento inteligentes: divisão do quadro em grupos escalonados para manter o atendimento aos clientes de sexta a domingo sem sobrecarregar ninguém;',
          'Atratividade em processos seletivos: empresas de Olímpia que oferecem escala 5x2 ou folgas duplas recebem até 3 vezes mais currículos qualificados do que concorrentes na escala 6x1;',
          'Redução drástica de afastamentos e turnover: colaboradores que descansam dois dias por semana têm níveis significativamente menores de estresse, ansiedade e pedidos de demissão voluntária.',
        ],
      },
      {
        heading: 'Direitos do empregado na Escala 5x2: horas extras, feriados e convocação em dias de folga',
        paragraphs: [
          'O colaborador contratado para a escala 5x2 conta com proteções específicas na CLT relativas à sua remuneração e jornada:',
          'Se for excepcionalmente convocado para trabalhar no seu dia de folga compensada (como no sábado), esse dia não pode ser considerado jornada comum. As horas trabalhadas devem ser pagas com o adicional de hora extra legal (mínimo de 50% ou percentual superior previsto na convenção sindical) ou ser integralmente compensadas com folga equivalente dentro do mesmo mês.',
          'Já o trabalho prestado em domingos ou feriados não compensados atrai o pagamento em dobro (100%), conforme consagrado pela Lei nº 605/49 e pela Súmula 146 do Tribunal Superior do Trabalho (TST).',
        ],
      },
    ],
    faq: [
      {
        question: 'A escala 5x2 já é uma obrigação legal imediata para todo o comércio?',
        answer:
          'Não imediatamente para todo o comércio. Os projetos de lei e a PEC que extinguem a escala 6x1 estão em discussão no Congresso Nacional. No momento, a escala 5x2 é uma opção legal plenamente autorizada pela CLT e por acordos sindicais, que muitas empresas já adotam voluntariamente para atrair talentos.',
      },
      {
        question: 'Quem passa da escala 6x1 para a 5x2 pode ter seu salário reduzido?',
        answer:
          'Não. O Artigo 7º, inciso VI, da Constituição Federal estabelece o princípio da irredutibilidade salarial. Nenhuma empresa pode reduzir o salário base do colaborador em decorrência da alteração da escala para 5x2.',
      },
      {
        question: 'Empresas que funcionam 7 dias por semana (como hotéis em Olímpia) podem usar a escala 5x2?',
        answer:
          'Sim. Elas organizam a escala 5x2 em formato de revezamento, onde as folgas duplas de cada equipe ocorrem em dias escalonados ao longo da semana, garantindo que o empreendimento funcione todos os dias sem infringir o direito aos dois dias de descanso de cada colaborador.',
      },
      {
        question: 'Se fui contratado em escala 5x2, a empresa pode me transferir para escala 6x1?',
        answer:
          'Não sem o seu consentimento formal e sem que haja previsão em acordo coletivo. O Artigo 468 da CLT proíbe alterações contratuais lesivas ao trabalhador, considerando nula qualquer mudança unilateral que piore suas condições de descanso.',
      },
    ],
  },

  // --- Especial Escala 5x2 (Artigos 1, 2 e 3) ---
  {
    slug: 'como-montar-escala-5x2-comercio-supermercados-revezamento',
    title: 'Como organizar a Escala 5x2 no Comércio e Supermercados: modelos práticos de revezamento e cobertura de fins de semana',
    excerpt:
      'Guia prático para gestores e colaboradores do comércio e supermercados em Olímpia e região: como estruturar folgas duplas em revezamento, cobrir sábados e domingos com turmas alternadas e cumprir a CLT.',
    category: 'Leis Trabalhistas',
    publishedAt: '2026-11-25',
    updatedAt: '2026-11-25',
    readingTime: '10 min de leitura',
    author: 'Equipe Jurídica e Editorial RH Olímpia',
    keywords: [
      'escala 5x2 comércio',
      'escala 5x2 supermercados',
      'revezamento folga 5x2',
      'escala de trabalho varejo',
      'leis trabalhistas Olímpia',
      'regras folgas comércio',
    ],
    sections: [
      {
        heading: 'O desafio da escala 5x2 no comércio varejista e supermercados',
        paragraphs: [
          'No comércio de rua, shopping centers e redes de supermercados em Olímpia e cidades vizinhas (Severínia, Cajobi, Barretos e Bebedouro), o fluxo de clientes atinge seu pico justamente nas noites de sexta-feira, aos sábados e domingos.',
          'Muitos gestores imaginam equivocadamente que adotar a escala 5x2 significaria fechar as portas no fim de semana. Na prática moderna do varejo, a escala 5x2 é operada com maestria por meio de grupos de revezamento escalonados.',
          'Dessa forma, o estabelecimento permanece com atendimento ininterrupto nos 7 dias da semana, enquanto cada colaborador individualmente desfruta de 2 dias de descanso garantidos a cada ciclo de 5 dias trabalhados.',
        ],
        bullets: [
          'Turmas alternadas: divisão da equipe em grupos com dias de folga descentralizados ao longo da semana;',
          'Garantia legal do descanso: respeito ao intervalo interjornada de 11 horas e intervalo intrajornada de refeição;',
          'Previsibilidade para o trabalhador: escala afixada com no mínimo 15 a 30 dias de antecedência para planejamento pessoal.',
        ],
      },
      {
        heading: 'Modelos práticos de revezamento para supermercados e lojas',
        paragraphs: [
          'Para estruturar a escala 5x2 com eficiência no varejo, as empresas costumam dividir suas equipes operacionais em 3 turmas principais:',
          '1. Turma A (Segunda a Sexta): atende a operação diária regular da loja e folga aos sábados e domingos. Indicada para setores administrativos, compras, financeiro e abastecimento de início de semana.',
          '2. Turma B (Terça a Sábado): folga aos domingos e segundas-feiras. Garante força total de atendimento durante o sábado, dia de compras mais movimentado da maioria dos supermercados e lojas de Olímpia.',
          '3. Turma C (Quarta a Domingo): folga às segundas e terças-feiras. Garante cobertura de caixa, reposição, padaria e açougue durante todo o domingo e feriados em que o comércio abre.',
          'A cada mês ou quinzena, pode haver revezamento rotativo entre as turmas B e C para que todos os colaboradores tenham fins de semana completos com a família em períodos equilibrados.',
        ],
      },
      {
        heading: 'Folgas consecutivas ou fracionadas: o que diz a legislação',
        paragraphs: [
          'Embora o modelo ideal e mais benéfico para a saúde do trabalhador seja a concessão de 2 dias consecutivos de descanso (por exemplo, sábado e domingo, ou domingo e segunda), a jurisprudência trabalhista permite que as folgas sejam concedidas em dias alternados (por exemplo, folga na quarta e no domingo), desde que haja concordância em convenção ou acordo coletivo.',
          'Contudo, o descanso semanal remunerado oficial (DSR de 24 horas consecutivas) não pode ser fracionado em períodos inferiores a um dia completo.',
        ],
      },
      {
        heading: 'Afixação da escala e comunicação com a equipe',
        paragraphs: [
          'A Portaria MTP nº 671 e o Artigo 74 da CLT exigem que o quadro de horários e a escala de revezamento sejam afixados em local visível ou disponibilizados eletronicamente com antecedência suficiente.',
          'Mudanças repentinas de escala sem aviso prévio desestabilizam a vida social do colaborador e podem caracterizar abuso de poder diretivo por parte da liderança.',
        ],
      },
    ],
    faq: [
      {
        question: 'Supermercado que abre aos domingos pode colocar todos os funcionários na escala 5x2?',
        answer:
          'Sim, utilizando o sistema de revezamento de turmas escalonadas. O supermercado garante atendimento diário com folgas distribuídas de forma que nenhum colaborador trabalhe mais de 5 dias consecutivos sem seus 2 dias de descanso.',
      },
      {
        question: 'O colaborador pode escolher seus dias fixos de folga na escala 5x2?',
        answer:
          'A definição da escala faz parte do poder diretivo da empresa, mas bons departamentos de RH costumam alinhar preferências familiares e períodos de estudo para promover um clima organizacional positivo.',
      },
      {
        question: 'Se um feriado cair no dia da minha folga semanal na escala 5x2, eu ganho outro dia de folga?',
        answer:
          'Não. Pela regra geral da CLT, se o feriado coincidir com um dia em que o trabalhador já estaria de folga por escala pré-determinada, o descanso é considerado usufruído e não há obrigação legal de folga extra compensatória.',
      },
    ],
  },
  {
    slug: 'escala-5x2-hotelaria-resorts-parques-olimpia-operacao-continua',
    title: 'Escala 5x2 na Hotelaria, Resorts e Parques de Olímpia: mantendo operações 24/7 com qualidade de vida e folgas duplas',
    excerpt:
      'Entenda como os grandes complexos hoteleiros e atrações turísticas de Olímpia podem implementar a escala 5x2 nos setores de governança, recepção, cozinha e lazer sem comprometer a excelência do atendimento.',
    category: 'Leis Trabalhistas',
    publishedAt: '2026-11-26',
    updatedAt: '2026-11-26',
    readingTime: '11 min de leitura',
    author: 'Equipe Jurídica e Editorial RH Olímpia',
    keywords: [
      'escala 5x2 hotelaria',
      'escala 5x2 resorts Olímpia',
      'turismo escala de trabalho',
      'folgas hotelaria 5x2',
      'trabalho 24 horas turismo',
      'leis trabalhistas turismo',
    ],
    sections: [
      {
        heading: 'A realidade 24/7 da indústria hoteleira e do entretenimento em Olímpia',
        paragraphs: [
          'A Estância Turística de Olímpia recebe milhões de visitantes anualmente em seus resorts de águas termais, parques aquáticos temáticos e pousadas charmosas. Diferente de indústrias tradicionais, o turismo vive de portas abertas 24 horas por dia, 365 dias por ano.',
          'Historicamente, o setor utilizou a pesada escala 6x1, que muitas vezes gerava exaustão crônica em camareiras, garçons, recepcionistas e salva-vidas, resultando em alta rotatividade (turnover) no meio da alta temporada de férias.',
          'A introdução inteligente da escala 5x2 nos resorts tem sido uma verdadeira revolução: ao garantir 2 folgas semanais, os empreendimentos reduzem o absenteísmo, fidelizam profissionais qualificados e elevam substancialmente o padrão de acolhimento aos hóspedes.',
        ],
        bullets: [
          'Redução do cansaço físico: trabalhos intensos como limpeza e arrumação de suítes demandam tempo real de recuperação muscular;',
          'Retenção de talentos locais: colaboradores de Olímpia e cidades vizinhas preferem trabalhar em empreendimentos que respeitam o descanso familiar;',
          'Atendimento impecável: funcionários bem descansados são muito mais atenciosos e gentis no contato diário com turistas.',
        ],
      },
      {
        heading: 'Como dividir a escala 5x2 por departamentos hoteleiros',
        paragraphs: [
          'Cada setor do hotel ou parque aquático possui uma dinâmica própria de ocupação, permitindo arranjos sob medida:',
          'Recepção e Concierge: opera em 3 turnos fixos (manhã, tarde e noite). As folgas duplas são distribuídas ao longo de todos os dias da semana, mantendo a equipe completa nos horários de check-in (sextas-feiras) e check-out (domingos à tarde).',
          'Governança e Camareiras: o volume mais intenso de arrumação ocorre nos dias de troca de hóspedes (quintas, sextas, domingos e segundas). A escala 5x2 concentra as folgas duplas nas terças e quartas-feiras, quando a ocupação do resort é naturalmente menor.',
          'Alimentos & Bebidas (Cozinha e Salão): turnos escalonados cobrindo café da manhã, almoço e jantar temático, com escalas volantes garantindo 2 dias livres sem desfalcar os horários de refeição.',
          'Recreação e Salva-Vidas: folgas concentradas no meio da semana (segundas a quintas), mantendo o efetivo completo aos sábados, domingos e feriados ensolarados.',
        ],
      },
      {
        heading: 'Adicional noturno e respeito aos intervalos na hotelaria',
        paragraphs: [
          'Nos turnos noturnos da escala 5x2 (das 22h às 5h do dia seguinte no meio urbano), é obrigatório o cômputo da hora noturna reduzida (52 minutos e 30 segundos) e o pagamento do adicional noturno mínimo de 20% sobre o valor da hora normal.',
          'Além disso, a transição entre o turno de encerramento da jornada e o início da próxima deve respeitar rigidamente o intervalo interjornada de 11 horas consecutivas (Artigo 66 da CLT).',
        ],
      },
      {
        heading: 'Vantagem competitiva para o recrutamento regional em Olímpia',
        paragraphs: [
          'Os novos profissionais que ingressam no mercado de trabalho — especialmente jovens das gerações que valorizam o equilíbrio entre vida profissional e pessoal — buscam empresas que ofereçam jornadas sustentáveis.',
          'Hotéis e restaurantes de Olímpia que divulgam vagas na escala 5x2 no portal RH Olímpia costumam preencher seus processos seletivos em menos da metade do tempo daqueles que ainda operam sob o modelo desgastante de 6 dias trabalhados para 1 de folga.',
        ],
      },
    ],
    faq: [
      {
        question: 'Camareira que trabalha na escala 5x2 pode receber horas extras na alta temporada?',
        answer:
          'Sim. Se a demanda do hotel exigir que ela faça horas excedentes à sua jornada diária contratual de 8h48min ou 8h, essas horas devem ser pagas como hora extra com acréscimo legal ou compensadas via banco de horas formalizado.',
      },
      {
        question: 'É permitido colocar as 2 folgas da escala 5x2 em dias separados no setor de lazer?',
        answer:
          'Sim, desde que autorizado por acordo ou convenção coletiva da hotelaria. Porém, recomenda-se que as folgas sejam contínuas sempre que possível para garantir o descanso profundo e o lazer do colaborador.',
      },
      {
        question: 'O trabalhador noturno da hotelaria na escala 5x2 tem direito a refeição no local?',
        answer:
          'Sim, a maioria das convenções coletivas de turismo e hotelaria da região de Olímpia e Barretos assegura o fornecimento gratuito de alimentação no local para os turnos de trabalho.',
      },
    ],
  },
  {
    slug: 'calculo-horas-escala-5x2-jornada-8h48-compensacao-banco-de-horas',
    title: 'Cálculo de Horas na Escala 5x2: como funciona a jornada de 8h48min, compensação semanal e banco de horas',
    excerpt:
      'Aprenda o cálculo exato da jornada de 8h48min diárias para compensar o sábado, o intervalo de almoço, as regras do banco de horas individual e como evitar passivos trabalhistas.',
    category: 'Leis Trabalhistas',
    publishedAt: '2026-11-27',
    updatedAt: '2026-11-27',
    readingTime: '9 min de leitura',
    author: 'Equipe Jurídica e Editorial RH Olímpia',
    keywords: [
      'cálculo horas escala 5x2',
      'jornada 8h48min',
      'compensação sábado CLT',
      'banco de horas escala 5x2',
      'cálculo horas extras CLT',
      'leis trabalhistas jornada',
    ],
    sections: [
      {
        heading: 'A matemática da jornada de 8h48min diárias na escala 5x2',
        paragraphs: [
          'A Constituição Federal estabelece no Artigo 7º, inciso XIII, o limite padrão de 8 horas diárias e 44 horas semanais de trabalho. Para quem trabalha 6 dias na semana (escala 6x1), essa conta resulta em 7 horas e 20 minutos por dia ou 8 horas de segunda a sexta mais 4 horas no sábado.',
          'Quando a empresa opta pela escala 5x2 com compensação do sábado, as 44 horas semanais são divididas exatamente entre os 5 dias úteis de trabalho (de segunda a sexta-feira):',
          '44 horas ÷ 5 dias = 8,8 horas diárias.',
          'Atenção ao erro comum de conversão: 8,8 horas NÃO são 8 horas e 8 minutos, e sim 8 horas completas mais 0,8 de uma hora. Como 1 hora tem 60 minutos: 0,8 × 60 = 48 minutos. Portanto, a jornada diária compensatória é de exatamente 8 horas e 48 minutos.',
        ],
        bullets: [
          '8 horas e 48 minutos por dia × 5 dias = 44 horas semanais exatas;',
          'Sábado e domingo totalmente livres de trabalho em virtude da compensação diária prévia;',
          'Não há hora extra na jornada de 8h48min porque ela corresponde ao regime de compensação semanal regular acordado.',
        ],
      },
      {
        heading: 'Intervalo de almoço e permanência na empresa',
        paragraphs: [
          'Para qualquer jornada contínua que ultrapasse 6 horas diárias, a CLT (Artigo 71) exige a concessão obrigatória de um intervalo intrajornada para refeição e descanso de, no mínimo, 1 hora e, no máximo, 2 horas.',
          'Esse intervalo de almoço NÃO é remunerado e NÃO conta como tempo de trabalho. Por exemplo:',
          'Se o colaborador inicia sua jornada às 08h00 e faz 1 hora de almoço das 12h00 às 13h00, o término de sua jornada de 8h48min ocorrerá exatamente às 17h48.',
        ],
      },
      {
        heading: 'Banco de horas e prorrogação de jornada na escala 5x2',
        paragraphs: [
          'Caso o colaborador na escala 5x2 precise ultrapassar as 8h48min contratadas em um determinado dia de pico, o Artigo 59 da CLT estabelece que a jornada extraordinária não pode exceder o limite máximo de 2 horas diárias (totalizando no máximo 10h48min de trabalho no dia).',
          'Essas horas extras podem ser tratadas de duas formas:',
          '1. Pagamento em dinheiro: no contracheque do mês, com o acréscimo mínimo legal de 50% (ou percentual maior previsto na convenção coletiva);',
          '2. Compensação em banco de horas: mediante acordo individual escrito com compensação das folgas em até 6 meses, ou acordo coletivo com o sindicato para compensação em até 1 ano.',
        ],
      },
      {
        heading: 'O que o trabalhador deve conferir no espelho de ponto',
        paragraphs: [
          'Todo colaborador que atua sob controle de ponto eletrônico ou manual tem o direito de receber mensalmente o espelho de ponto assinado ou disponibilizado em aplicativo seguro.',
          'É fundamental conferir se os minutos de entrada, almoço e saída estão registrados fielmente (evitando anotações britânicas uniformes, que são proibidas pela Súmula 338 do TST) e se eventuais minutos residuais estão devidamente creditados no banco de horas ou pagos como adicionais.',
        ],
      },
    ],
    faq: [
      {
        question: 'Quem trabalha 8 horas por dia de segunda a sexta cumpre quantas horas semanais?',
        answer:
          'Cumpre exatamente 40 horas semanais. Nesse caso, a empresa adota uma jornada mais benéfica que a constitucional de 44h, sem desconto no salário contratual.',
      },
      {
        question: 'Se a empresa conceder apenas 40 minutos de almoço na jornada de 8h48min, o que acontece?',
        answer:
          'Pelo Artigo 71, § 4º, da CLT, a supressão do intervalo intrajornada obrigatório de 1 hora obriga a empresa a pagar o período suprimido com acréscimo de 50% sobre o valor da hora normal, com natureza indenizatória.',
      },
      {
        question: 'Os 10 minutos de tolerância na entrada e saída valem para a jornada de 8h48min?',
        answer:
          'Sim. O Artigo 58, § 1º, da CLT determina que variações de até 5 minutos no registro de ponto, observado o limite máximo de 10 minutos diários, não são consideradas como atraso nem como hora extra.',
      },
    ],
  },

  // --- Especial Escala 5x2 (Artigos 4 e 5) ---
  {
    slug: 'escala-5x2-vs-6x1-vs-12x36-comparativo-folgas-direitos-saude',
    title: 'Escala 5x2 vs. 6x1 vs. 12x36: comparativo completo de descanso, salários e saúde física e mental',
    excerpt:
      'Compare em detalhes os três modelos de jornada mais comuns no Brasil: volume de folgas anuais, cansaço físico, custos de deslocamento, convivência familiar e qual escala é ideal para cada perfil profissional.',
    category: 'Leis Trabalhistas',
    publishedAt: '2026-11-28',
    updatedAt: '2026-11-28',
    readingTime: '10 min de leitura',
    author: 'Equipe Jurídica e Editorial RH Olímpia',
    keywords: [
      'escala 5x2 vs 6x1',
      'comparativo escalas de trabalho',
      'escala 12x36 CLT',
      'diferença 5x2 e 6x1',
      'qual melhor escala de trabalho',
      'leis trabalhistas escalas',
    ],
    sections: [
      {
        heading: 'Visão geral das principais escalas praticadas no mercado brasileiro',
        paragraphs: [
          'A escolha do regime de jornada de trabalho define não apenas a rotina operacional de uma empresa, mas também a saúde e a qualidade de vida do trabalhador.',
          'Em Olímpia e região, onde convivem setores industriais, redes comerciais, serviços públicos e grandes complexos de hospitalidade turística, três regimes se destacam no cotidiano profissional: a escala 5x2, a tradicional escala 6x1 e o regime especial 12x36 (doze horas de trabalho por trinta e seis horas ininterruptas de descanso).',
          'Compreender as particularidades jurídicas, biológicas e financeiras de cada uma é indispensável para candidatos que analisam propostas de emprego e para gestores de RH que desejam reduzir o turnover.',
        ],
        bullets: [
          'Escala 5x2: cinco dias trabalhados para dois dias de folga (em média 104 dias de folga por ano, sem contar férias e feriados);',
          'Escala 6x1: seis dias de trabalho para apenas um dia de descanso semanal (cerca de 52 folgas anuais);',
          'Escala 12x36: doze horas contínuas de plantão para trinta e seis horas de folga integral (cerca de 182 dias de descanso por ano, com dias de trabalho mais longos e extenuantes).',
        ],
      },
      {
        heading: 'Cansaço biológico, sono e custos de deslocamento urbano',
        paragraphs: [
          'Na escala 6x1, o trabalhador precisa se deslocar até a empresa 6 vezes por semana. Para quem mora nos bairros mais distantes de Olímpia ou reside em municípios vizinhos (como Severínia ou Cajobi), isso significa gastar 12 trajetos semanais de transporte coletivo, combustível e tempo no trânsito.',
          'Na escala 5x2, com apenas 10 trajetos semanais, há uma economia direta de cerca de 17% nos custos e no desgaste diário de locomoção. Além disso, o cérebro e o sistema musculoesquelético contam com 48 horas contínuas para recomposição, reduzindo dramaticamente episódios de insônia crônica e fadiga.',
          'Já a escala 12x36 apresenta a vantagem de folgas intercaladas frequentes, mas o dia de serviço de 12 horas exige alto vigor físico e mental, sendo indicada principalmente para portaria, segurança patrimonial, enfermagem e monitoramento de sistemas.',
        ],
      },
      {
        heading: 'Impacto nos salários, adicionais e benefícios',
        paragraphs: [
          'Um mito comum entre trabalhadores é acreditar que quem trabalha em escala 6x1 ganha mais do que quem atua na escala 5x2. O salário base é fixado por função e tempo de serviço, não pelo número de dias em que o colaborador põe os pés na empresa.',
          'Ambos os modelos podem cumprir o teto de 44 horas semanais com idêntico salário mensal. A diferença reside nos adicionais:',
        ],
        bullets: [
          'Vale-transporte: na escala 5x2, o colaborador recebe VT proporcional aos 5 dias úteis de deslocamento;',
          'Alimentação: quem atua em 5x2 desfruta de 2 refeições diárias completas no descanso de sua própria casa;',
          'Horas extras: na escala 5x2, convocações no 6º dia são pagas como extraordinárias, enquanto na 6x1 esse dia já faz parte da jornada comum ordinária.',
        ],
      },
      {
        heading: 'Qual escala escolher na hora de aceitar uma proposta de emprego?',
        paragraphs: [
          'Se o seu objetivo é manter equilíbrio com a família, ter tempo para cursos profissionalizantes, faculdade ou atividades físicas regulares, a escala 5x2 é comprovadamente superior.',
          'A escala 12x36 atende perfeitamente quem busca dias livres inteiros durante a semana para projetos paralelos ou estudos concentrados.',
          'Por sua vez, a escala 6x1 tem sido cada vez mais questionada por órgãos de saúde ocupacional, sindicatos e pelo Poder Legislativo, apontando para uma tendência clara de obsolescência nos próximos anos.',
        ],
      },
    ],
    faq: [
      {
        question: 'Quem trabalha 12x36 tem direito a folga em feriados?',
        answer:
          'Pelo Artigo 59-A, parágrafo único, da CLT (introduzido pela Reforma Trabalhista), a remuneração mensal pactuada na escala 12x36 já abrange os pagamentos devidos pelo descanso semanal e pelo trabalho prestado em feriados, sem pagamento em dobro automático, salvo disposição contrária em convenção coletiva.',
      },
      {
        question: 'A escala 5x2 cansa mais durante a semana por ter 8h48min de trabalho?',
        answer:
          'Nos primeiros dias de adaptação, os 48 minutos a mais por dia podem parecer um pouco mais longos, mas a esmagadora maioria dos trabalhadores relata que ter dois dias inteiros de descanso no fim de semana compensa amplamente essa pequena diferença diária.',
      },
      {
        question: 'É possível alternar entre escala 5x2 e 12x36 na mesma empresa?',
        answer:
          'Apenas se houver mudança de função ou setor e concordância formal expressa com assinatura de aditivo contratual e amparo na convenção coletiva da categoria profissional.',
      },
    ],
  },
  {
    slug: 'direitos-mulher-folga-domingo-escala-5x2-artigo-386-clt-stf',
    title: 'Escala 5x2 e o Trabalho da Mulher: folgas aos domingos a cada 15 dias pelo Artigo 386 da CLT e decisão do STF',
    excerpt:
      'Entenda a proteção legal conferida pelo Artigo 386 da CLT e confirmada pelo STF no Tema 1046: a cada duas semanas de trabalho no comércio ou serviços, a mulher tem direito irrevogável a folgar no domingo.',
    category: 'Leis Trabalhistas',
    publishedAt: '2026-11-29',
    updatedAt: '2026-11-29',
    readingTime: '10 min de leitura',
    author: 'Equipe Jurídica e Editorial RH Olímpia',
    keywords: [
      'artigo 386 CLT',
      'folga domingo mulher comércio',
      'decisão STF folga quinzenal domingo',
      'direitos da mulher trabalhadora',
      'escala 5x2 mulher',
      'leis trabalhistas mulher',
    ],
    sections: [
      {
        heading: 'O que diz o Artigo 386 da CLT e a validação constitucional pelo STF',
        paragraphs: [
          'O Capítulo da CLT dedicado à proteção do trabalho da mulher estabelece em seu Artigo 386 uma regra categórica e expressa: havendo trabalho aos domingos, será organizada uma escala de revezamento quinzenal que favoreça o repouso dominical das mulheres.',
          'Isso significa que, no setor de comércio varejista, supermercados, shopping centers, restaurantes, pousadas e resorts, as colaboradoras do sexo feminino têm o direito legal de folgar aos domingos no máximo a cada duas semanas (ou seja, pelo menos um domingo de descanso a cada 15 dias corridos).',
          'O Supremo Tribunal Federal (STF) pacificou em julgamento com repercussão geral (Tema 1046) que o Artigo 386 da CLT foi plenamente recepcionado pela Constituição Federal de 1988, reforçando que medidas protetivas compensatórias da desigualdade histórica e da dupla jornada feminina são legítimas e imperativas.',
        ],
        bullets: [
          'Escala quinzenal obrigatória: no máximo um domingo trabalhado para o próximo domingo obrigatoriamente livre;',
          'Inaplicabilidade de regras genéricas: a regra geral que permite descanso a cada 3 semanas no comércio aplica-se aos homens, prevalecendo a regra especial de 15 dias para as mulheres;',
          'Nulidade de cláusula sindical restritiva: acordos coletivos não podem suprimir essa garantia mínima de higiene e saúde pública.',
        ],
      },
      {
        heading: 'Como conciliar o Artigo 386 com a Escala 5x2 no varejo e hotelaria',
        paragraphs: [
          'Ao planejar a escala 5x2 com revezamento de fins de semana para colaboradoras em Olímpia, os gestores de RH devem cruzar dois calendários:',
          '1. A garantia dos 2 dias de folga semanais da escala 5x2 (por exemplo, folga no domingo e na segunda-feira);',
          '2. O monitoramento rigoroso para que o domingo seja obrigatoriamente um dos dias de folga a cada 15 dias corridos.',
          'Caso uma colaboradora trabalhe no domingo da primeira semana (folguando, por exemplo, na terça e na quarta), na segunda semana subsequente sua folga dupla deverá abranger impreterivelmente o domingo.',
        ],
      },
      {
        heading: 'Consequências e multas em caso de descumprimento pelo empregador',
        paragraphs: [
          'A jurisprudência uniforme das Varas do Trabalho da 15ª Região (Campinas/Ribeirão Preto/São José do Rio Preto) condena com frequência empresas que não respeitam a folga dominical quinzenal das mulheres ao pagamento daquele domingo trabalhado com acréscimo de 100% (remuneração em dobro), independentemente de a trabalhadora ter usufruído de folga compensatória em outro dia da semana.',
          'Além disso, a fiscalização do Ministério do Trabalho e Emprego lavra autos de infração administrativa com multas pecuniárias aplicadas por cada trabalhadora prejudicada.',
        ],
      },
      {
        heading: 'Proteção à maternidade e equilíbrio da jornada feminina',
        paragraphs: [
          'Estudos sociológicos e trabalhistas demonstram que as mulheres ainda dedicam, em média, mais do que o dobro de horas semanais a afazeres domésticos e cuidados com filhos e familiares do que os homens.',
          'Garantir a folga dominical quinzenal aliada aos dois dias de descanso semanal da escala 5x2 é um mecanismo vital para evitar o esgotamento físico, preservar os laços familiares e valorizar a presença feminina nos quadros operacionais e de liderança do mercado de Olímpia.',
        ],
      },
    ],
    faq: [
      {
        question: 'A mulher pode assinar um documento abrindo mão da folga de domingo a cada 15 dias?',
        answer:
          'Não. As normas de proteção à saúde e à segurança do trabalho previstas na CLT são de ordem pública e possuem caráter indisponível, sendo juridicamente nulo qualquer termo de renúncia individual.',
      },
      {
        question: 'Se a funcionária folgou no sábado e na segunda, mas trabalhou no domingo por duas semanas seguidas, está irregular?',
        answer:
          'Sim, está completamente irregular perante o Artigo 386 da CLT e a decisão do STF. O domingo deve ser incluído no descanso ao menos uma vez a cada 15 dias.',
      },
      {
        question: 'Essa regra de folga quinzenal no domingo vale para hospitais e enfermagem?',
        answer:
          'A regra se aplica com rigor a todas as atividades em que haja escala em domingos, inclusive no comércio, serviços e hotelaria, sendo excepcionada apenas em regimes especiais expressamente autorizados por lei específica com intervalos superiores (como na escala 12x36).',
      },
    ],
  },

  // --- Novos Artigos por Categoria (Lote 1: Currículo, Mercado Regional, Entrevistas, Primeiro Emprego) ---
  {
    slug: 'curriculo-em-video-pitch-apresentacao-recrutamento',
    title: 'Currículo em Vídeo e Vídeo de Apresentação: como gravar um pitch de 60 segundos que conquista os recrutadores',
    excerpt:
      'Aprenda o passo a passo para gravar um vídeo profissional pelo celular para vagas no comércio, hotelaria e escritórios de Olímpia: roteiro, postura, enquadramento e erros que eliminam.',
    category: 'Currículo',
    publishedAt: '2026-11-30',
    updatedAt: '2026-11-30',
    readingTime: '8 min de leitura',
    author: 'Equipe Editorial RH Olímpia',
    keywords: [
      'currículo em vídeo',
      'vídeo de apresentação processo seletivo',
      'pitch pessoal emprego',
      'como gravar vídeo para vaga',
      'dicas de currículo Olímpia',
    ],
    sections: [
      {
        heading: 'Por que o currículo em vídeo virou tendência nos processos seletivos',
        paragraphs: [
          'Em setores dinâmicos como a hospitalidade, vendas e atendimento de Olímpia e região, a simpatia, a clareza verbal e a energia comunicativa contam tanto quanto a experiência técnica descrita no papel.',
          'Muitas empresas e agências de recrutamento têm solicitado aos candidatos um breve vídeo de 60 a 90 segundos como primeira etapa de triagem. Essa ferramenta permite avaliar postura, desenvoltura, vocabulário e a capacidade de síntese do candidato.',
          'Gravar um bom vídeo não exige equipamentos caros de estúdio: com um smartphone simples, boa iluminação natural e um roteiro bem estruturado, você pode se destacar entre centenas de concorrentes.',
        ],
        bullets: [
          'Duração ideal: entre 45 segundos e 1 minuto e meio (vídeos longos são descartados pelos recrutadores);',
          'Enquadramento: gravação na horizontal ou vertical (conforme orientação da vaga), com corte da cintura para cima;',
          'Áudio nítido: escolha um ambiente silencioso, sem ruídos de trânsito, animais ou conversas paralelas.',
        ],
      },
      {
        heading: 'Roteiro de 4 passos para o seu pitch de apresentação',
        paragraphs: [
          'Para não travar diante da câmera, siga esta estrutura cronometrada:',
          '1. Apresentação inicial (15 segundos): seu nome completo, idade, cidade onde reside (ex: Olímpia ou Severínia) e a vaga ou área de interesse.',
          '2. Formação e experiências de destaque (30 segundos): cite sua principal experiência ou formação relevante. Destaque um resultado concreto ou habilidade em atendimento, vendas, sistemas ou liderança.',
          '3. Habilidades comportamentais e diferenciais (20 segundos): mencione o que faz você trabalhar bem em equipe, sua facilidade em aprender ou disponibilidade de horários.',
          '4. Encerramento positivo (10 segundos): agradeça a oportunidade de participar da seleção e coloque-se à disposição para uma entrevista presencial ou online.',
        ],
      },
      {
        heading: 'Erros fatais que queimam sua candidatura no vídeo',
        paragraphs: [
          'Evite ler textos no papel ou na tela do computador com os olhos correndo de lado a lado; os recrutadores percebem imediatamente a falta de naturalidade.',
          'Cuide da vestimenta: use roupas adequadas ao ambiente de trabalho pretendido (evite regatas, bonés, óculos de sol ou roupas excessivamente informais).',
          'Atenção ao fundo da imagem: garanta uma parede neutra e organizada, sem bagunça visível ou movimentação de familiares ao fundo.',
        ],
      },
    ],
    faq: [
      {
        question: 'Onde devo enviar o vídeo se ele ficar muito pesado para o WhatsApp?',
        answer:
          'Grave na qualidade padrão HD do celular e envie pelo WhatsApp no formato de arquivo ou faça o upload no Google Drive/YouTube (como vídeo não listado) e compartilhe o link direto com o recrutador.',
      },
      {
        question: 'Quem é tímido tem chances no currículo em vídeo?',
        answer:
          'Sim. Os recrutadores não buscam atores ou influenciadores digitais, mas pessoas autênticas, educadas e comprometidas. Treine duas ou três vezes em frente ao espelho antes de apertar o play.',
      },
      {
        question: 'Posso usar filtros das redes sociais no vídeo de apresentação?',
        answer:
          'Não. Filtros com efeitos exagerados, orelhas de animais ou distorções faciais passam imagem pouco profissional. Use a câmera nativa do aparelho sem filtros.',
      },
    ],
  },
  {
    slug: 'transporte-deslocamento-trabalhadores-intermunicipais-olimpia-regiao',
    title: 'Trabalho Intermunicipal na Região de Olímpia: transporte, linhas de ônibus e adaptação entre cidades vizinhas',
    excerpt:
      'Guia prático para quem mora em Severínia, Cajobi, Barretos, Bebedouro ou Altair e trabalha em Olímpia: opções de transporte coletivo, caronas corporativas e direitos do vale-transporte intermunicipal.',
    category: 'Mercado Regional',
    publishedAt: '2026-12-01',
    updatedAt: '2026-12-01',
    readingTime: '9 min de leitura',
    author: 'Consultoria de Carreira RH Olímpia',
    keywords: [
      'trabalho intermunicipal Olímpia',
      'transporte Severínia Olímpia',
      'ônibus Cajobi Barretos Olímpia',
      'vale-transporte intermunicipal CLT',
      'mercado regional noroeste paulista',
    ],
    sections: [
      {
        heading: 'O fluxo diário de profissionais entre os municípios do noroeste paulista',
        paragraphs: [
          'Olímpia consolidou-se como o maior polo gerador de vagas de trabalho no setor de turismo e serviços da região, atraindo diariamente milhares de trabalhadores de cidades circunvizinhas como Severínia, Cajobi, Barretos, Bebedouro, Altair e Guaraci.',
          'Ao mesmo tempo, indústrias alimentícias, frigoríficos e centros de distribuição instalados em Barretos e Bebedouro contratam expressivo número de olimpenses.',
          'Esse intercâmbio de mão de obra torna a gestão do deslocamento intermunicipal um fator decisivo para a pontualidade, a saúde e o sucesso na carreira dos profissionais da nossa região.',
        ],
        bullets: [
          'Linhas regulares de ônibus intermunicipais: horários matutinos e noturnos coordenados com trocas de turno fabris e hoteleiras;',
          'Caronas corporativas e fretamento compartilhado: divisão de despesas de combustível entre colegas de trabalho;',
          'Veículo próprio (moto ou carro): planejamento de custos de manutenção e estacionamento no centro e resorts.',
        ],
      },
      {
        heading: 'O que a CLT determina sobre o vale-transporte intermunicipal',
        paragraphs: [
          'A Lei nº 7.418/85 e o Decreto nº 95.247/87 garantem o benefício do vale-transporte a todo trabalhador formal, independentemente de a viagem ser urbana ou intermunicipal.',
          'A empresa é obrigada a custear a parcela das passagens do transporte coletivo público que exceder o limite legal de 6% do salário básico do empregado.',
          'Importante: o colaborador não pode ser obrigado a arcar com os custos de passagens intermunicipais do próprio bolso quando o transporte coletivo regular estiver disponível entre as cidades de residência e trabalho.',
        ],
      },
      {
        heading: 'Dicas práticas para manter o rendimento sem sofrer com o cansaço do trajeto',
        paragraphs: [
          'O deslocamento diário de ida e volta pode consumir de 1 a 2 horas. Para transformar esse tempo em qualidade de vida, muitos profissionais utilizam o trajeto para descansar, ouvir podcasts de desenvolvimento pessoal ou ler materiais educativos.',
          'Mantenha sempre uma margem de segurança de 15 a 20 minutos nos horários de embarque nos terminais rodoviários regionais, especialmente em dias de chuva ou alta temporada turística na Rodovia Assis Chateaubriand (SP-425).',
        ],
      },
    ],
    faq: [
      {
        question: 'A empresa pode se recusar a contratar quem mora em outra cidade por causa do custo do transporte?',
        answer:
          'A empresa pode avaliar custos logísticos na triagem, mas excluir candidatos unicamente por morarem em municípios vizinhos com transporte regular disponível pode configurar conduta discriminatória na admissão.',
      },
      {
        question: 'Quem vai de moto ou carro próprio pode receber o valor do vale-transporte em dinheiro?',
        answer:
          'A CLT vincula o vale-transporte ao uso do transporte público coletivo. A conversão em auxílio-combustível só é admitida se houver previsão em acordo ou convenção coletiva ou em caso de ausência total de linha regular de transporte coletivo.',
      },
      {
        question: 'O tempo gasto no ônibus intermunicipal conta como hora de trabalho?',
        answer:
          'Não. Desde a Reforma Trabalhista (Artigo 58, § 2º, da CLT), o tempo de deslocamento entre a residência e o local de trabalho (antigas horas in itinere) não é considerado tempo à disposição do empregador.',
      },
    ],
  },
  {
    slug: 'dinamica-de-grupo-processos-seletivos-varejo-hotelaria-olimpia',
    title: 'Dinâmicas de Grupo em Processos Seletivos: como se destacar com naturalidade em vagas de varejo e hotelaria',
    excerpt:
      'Guia prático para vencer a timidez e mostrar liderança colaborativa em dinâmicas coletivas: simulações de atendimento, resolução de problemas em grupo e o que os recrutadores avaliam.',
    category: 'Entrevistas',
    publishedAt: '2026-12-02',
    updatedAt: '2026-12-02',
    readingTime: '10 min de leitura',
    author: 'Equipe Editorial RH Olímpia',
    keywords: [
      'dinâmica de grupo processo seletivo',
      'entrevista coletiva emprego',
      'como se comportar na dinâmica de grupo',
      'vagas hotelaria Olímpia dinâmica',
      'dicas entrevista de emprego',
    ],
    sections: [
      {
        heading: 'Por que empresas realizam dinâmicas coletivas em Olímpia',
        paragraphs: [
          'Em contratações para grandes contingentes de vagas — como inaugurações de lojas, reforço de equipes de parques aquáticos e abertura de temporadas em resorts — as dinâmicas de grupo são a forma mais rápida e realista de observar os candidatos em ação.',
          'Em uma conversa individual, qualquer pessoa pode afirmar que sabe trabalhar sob pressão ou que tem facilidade para lidar com o público. Na dinâmica, o recrutador observa essas habilidades acontecendo ao vivo.',
          'O objetivo não é descobrir quem fala mais alto ou quem assume o controle de forma autoritária, mas identificar quem sabe ouvir, construir soluções cooperativas e manter a calma e a empatia.',
        ],
        bullets: [
          'Comunicação interpessoal: clareza na exposição de ideias sem interromper colegas;',
          'Resiliência e flexibilidade: capacidade de aceitar ideias divergentes e negociar consensos;',
          'Orientação ao cliente: foco constante na solução do problema e na satisfação do usuário final.',
        ],
      },
      {
        heading: 'Os 3 tipos de dinâmicas mais comuns e como se portar em cada uma',
        paragraphs: [
          '1. Apresentação cruzada: os candidatos formam duplas, conversam por 5 minutos e um apresenta a história do outro para a sala. Dica de ouro: anote os pontos fortes do colega e apresente-o com entusiasmo e respeito genuíno.',
          '2. Estudo de caso ou simulação de crise: o grupo recebe um desafio hipotético (ex: um hóspede insatisfeito no check-in do resort ou uma fila enorme no caixa do supermercado). Dica: contribua com ideias práticas, organize o tempo do grupo e ajude os colegas mais calados a opinar.',
          '3. Construção em equipe com recursos limitados: desafios com materiais simples (como montar uma estrutura com palitos e barbante). Dica: participe ativamente do planejamento e da execução sem criticar agressivamente as tentativas alheias.',
        ],
      },
      {
        heading: 'Comportamentos que eliminam candidatos na dinâmica',
        paragraphs: [
          'Monopolizar a palavra e não deixar os demais integrantes do grupo falarem é o erro mais comum de quem confunde liderança com arrogância.',
          'No extremo oposto, a passividade total — ficar quieto o tempo todo sem contribuir com nenhuma ideia — impede que os avaliadores conheçam o seu potencial.',
          'Mantenha o celular desligado ou no modo silencioso dentro da bolsa durante todo o processo seletivo.',
        ],
      },
    ],
    faq: [
      {
        question: 'Quem não é o porta-voz do grupo na apresentação final tem menos chances?',
        answer:
          'Não. Os recrutadores observam todo o processo de construção em equipe. Quem atuou na organização de ideias, controle de tempo e incentivo aos colegas é tão valorizado quanto quem faz a fala final.',
      },
      {
        question: 'Como agir se outro candidato for grosseiro durante a dinâmica?',
        answer:
          'Mantenha a compostura, responda com tom calmo e profissional e redirecione o foco para a resolução da tarefa. Os avaliadores perceberão sua inteligência emocional imediatamente.',
      },
      {
        question: 'O que vestir em uma dinâmica coletiva para hotelaria ou lojas?',
        answer:
          'Opte por roupas sóbrias, alinhadas e confortáveis (calça jeans escura ou sarja, camisa ou blusa lisa de manga e sapato ou tênis limpo e discreto), pois algumas dinâmicas envolvem movimentação na sala.',
      },
    ],
  },
  {
    slug: 'conectar-ensino-medio-mercado-de-trabalho-olimpia-cursos-gratuitos',
    title: 'Do Ensino Médio ao Primeiro Emprego: cursos gratuitos, programas Senac/Sebrae e certificados valorizados em Olímpia',
    excerpt:
      'Guia para estudantes e recém-formados do ensino médio em Olímpia: onde fazer cursos gratuitos com certificado, programas Jovem Aprendiz e as qualificações que mais abrem portas no mercado local.',
    category: 'Primeiro Emprego',
    publishedAt: '2026-12-03',
    updatedAt: '2026-12-03',
    readingTime: '9 min de leitura',
    author: 'Equipe Editorial RH Olímpia',
    keywords: [
      'primeiro emprego ensino médio',
      'cursos gratuitos Olímpia Senac Sebrae',
      'capacitação primeiro emprego',
      'como conseguir emprego saindo da escola',
      'jovem aprendiz Olímpia',
    ],
    sections: [
      {
        heading: 'O desafio da transição da escola para o mercado de trabalho',
        paragraphs: [
          'Concluir o ensino médio é uma vitória importante, mas muitos jovens de Olímpia, Severínia e região sentem-se inseguros ao se depararem com exigências de experiência prévia nos anúncios de vagas.',
          'O segredo para superar essa barreira reside em demonstrar proatividade: recrutadores locais valorizam imensamente jovens que utilizaram seu tempo livre para fazer cursos livres, participar de palestras e conquistar certificados reconhecidos.',
          'Em Olímpia, existem diversas oportunidades gratuitas ou acessíveis de qualificação que colocam o jovem na frente na disputa por vagas de estágio, auxiliar e atendimento.',
        ],
        bullets: [
          'Programa Senac de Gratuidade (PSG): bolsas de estudo de 100% para cursos de formação inicial e continuada em comércio e serviços;',
          'Cursos online gratuitos do Sebrae e Fundação Bradesco: qualificações com certificado rápido em informática, finanças e atendimento;',
          'ETEC e cursos técnicos estaduais: formação técnica integrada com ampla aceitação no polo industrial e sucroalcooleiro regional.',
        ],
      },
      {
        heading: 'As 4 áreas de capacitação mais procuradas pelos empregadores locais',
        paragraphs: [
          '1. Atendimento ao Cliente e Hospitalidade: técnicas de comunicação, etiqueta profissional, empatia e resolução de conflitos, indispensáveis para a rede hoteleira e gastronômica.',
          '2. Pacote Office e Informática Básica: domínio de Excel para planilhas de estoque, Word para documentos e organização de e-mails corporativos.',
          '3. Técnicas de Vendas e Operação de Caixa: noções de fechamento financeiro, recebimento via maquininhas de cartão/Pix e fidelização de clientes.',
          '4. Inglês Básico para Turismo: vocabulário receptivo de cumprimentos, orientações de localização e auxílio a turistas estrangeiros que visitam os parques termais.',
        ],
      },
      {
        heading: 'Como incluir cursos rápidos no currículo sem poluir o documento',
        paragraphs: [
          'No seu currículo, crie uma seção chamada "Cursos Complementares" e liste o nome do curso, a instituição certificadora, a carga horária em horas e o ano de conclusão.',
          'Destaque no resumo inicial que você concluiu o ensino médio com dedicação a capacitações práticas voltadas ao setor de interesse.',
        ],
      },
    ],
    faq: [
      {
        question: 'Cursos feitos pela internet têm a mesma validade que cursos presenciais para o RH?',
        answer:
          'Sim. Para contratações em nível inicial, os recrutadores valorizam o conhecimento adquirido e a iniciativa do jovem em estudar por conta própria, não importando se o curso foi online ou presencial.',
      },
      {
        question: 'Quem já terminou o ensino médio ainda pode se candidatar como Jovem Aprendiz?',
        answer:
          'Sim. A Lei da Aprendizagem contempla jovens entre 14 e 24 anos incompletos que estejam matriculados ou que já tenham concluído o ensino médio.',
      },
      {
        question: 'Onde posso me inscrever para os cursos gratuitos do Senac em Barretos e região?',
        answer:
          'As inscrições do Programa Senac de Gratuidade são feitas diretamente pelo portal oficial do Senac São Paulo, com vagas abertas periodicamente por ordem de inscrição.',
      },
    ],
  },

  // --- Novos Artigos por Categoria (Lote 2: Direitos e Contratos, Leis Trabalhistas, Para Empresas) ---
  {
    slug: 'trabalho-intermitente-clt-regras-convocacao-recusa-direitos',
    title: 'Contrato de Trabalho Intermitente na CLT: regras de convocação com 3 dias de antecedência, recusa e verbas imediatas',
    excerpt:
      'Entenda como funciona o regime intermitente no turismo e eventos de Olímpia: prazo de convocação de 72 horas, liberdade de recusa sem justa causa, quitação imediata de verbas e recibo detalhado.',
    category: 'Direitos e Contratos',
    publishedAt: '2026-12-04',
    updatedAt: '2026-12-04',
    readingTime: '10 min de leitura',
    author: 'Equipe Jurídica e Editorial RH Olímpia',
    keywords: [
      'trabalho intermitente CLT',
      'contrato intermitente turismo',
      'convocação trabalho intermitente',
      'direitos trabalhista intermitente',
      'leis trabalhistas Olímpia',
      'regras intermitente',
    ],
    sections: [
      {
        heading: 'O que caracteriza o contrato de trabalho intermitente na CLT',
        paragraphs: [
          'Introduzido pela Reforma Trabalhista (Artigo 452-A da CLT), o contrato de trabalho intermitente é a modalidade formal em que a prestação de serviços não é contínua, ocorrendo com alternância de períodos de prestação de serviços e de inatividade, determinados em horas, dias ou meses.',
          'Em Olímpia, essa modalidade é amplamente utilizada por buffets, casas de shows, parques aquáticos em feriados prolongados e hotéis para reforço de garçons, monitores de recreação e auxiliares de limpeza.',
          'Diferente do antigo "bico" informal, o trabalhador intermitente tem carteira de trabalho assinada, registro no eSocial e todos os direitos previdenciários e trabalhistas garantidos por lei.',
        ],
        bullets: [
          'Registro em carteira obrigatório: menção expressa ao regime intermitente e ao valor da hora de trabalho (que não pode ser inferior ao salário mínimo por hora);',
          'Período de inatividade: o trabalhador não recebe pelo tempo em que não foi convocado, mas tem total liberdade para prestar serviços a outros empregadores;',
          'Convocação com antecedência mínima de 3 dias corridos: feita por qualquer meio de comunicação eficaz (como WhatsApp ou e-mail corporativo).',
        ],
      },
      {
        heading: 'Direito de recusa sem penalidade e prazo de resposta',
        paragraphs: [
          'Recebida a convocação, o trabalhador tem o prazo de 1 dia útil para responder se aceita ou recusa o chamado. O silêncio presume-se como recusa.',
          'Ponto fundamental: a recusa à convocação NÃO desconstitui a subordinação jurídica e NÃO pode ser considerada como insubordinação ou justa causa. O colaborador tem o direito legal de recusar chamados que coincidam com outros compromissos pessoais ou profissionais.',
          'Contudo, caso qualquer das partes aceite a convocação e descumpra sem justo motivo, a lei prevê multa de 50% da remuneração que seria devida, com compensação em 30 dias.',
        ],
      },
      {
        heading: 'Pagamento imediato ao final de cada período trabalhado',
        paragraphs: [
          'Ao final de cada período de prestação de serviços, o empregador tem o dever legal de efetuar imediatamente o pagamento das seguintes parcelas, com recibo discriminado:',
        ],
        bullets: [
          'Remuneração das horas ou dias trabalhados;',
          'Descanso semanal remunerado (DSR) proporcional;',
          '13º salário proporcional;',
          'Férias proporcionais acrescidas do terço constitucional;',
          'Adicionais legais cabíveis (noturno, insalubridade ou periculosidade).',
        ],
      },
      {
        heading: 'Depósito do FGTS e contribuição previdenciária do intermitente',
        paragraphs: [
          'A empresa é responsável por recolher a contribuição previdenciária (INSS) e o FGTS com base nos valores pagos no período trabalhado e fornecer o comprovante ao colaborador.',
          'A cada 12 meses de contrato, o trabalhador intermitente adquire direito de usufruir, nos 12 meses subsequentes, um mês de férias, período no qual não pode ser convocado pelo mesmo empregador.',
        ],
      },
    ],
    faq: [
      {
        question: 'O trabalhador intermitente pode ter mais de um emprego ao mesmo tempo?',
        answer:
          'Sim. O Artigo 452-A, § 5º, da CLT autoriza expressamente o trabalhador a prestar serviços a outros contratantes durante os períodos de inatividade.',
      },
      {
        question: 'O valor da hora do intermitente pode ser menor que o dos funcionários fixos?',
        answer:
          'Não. O valor da hora de trabalho do intermitente não pode ser inferior ao valor horário do salário mínimo nem inferior ao salário pago aos demais empregados da empresa que exerçam a mesma função.',
      },
      {
        question: 'Quem é contratado como intermitente tem direito a seguro-desemprego em caso de rescisão?',
        answer:
          'A legislação atual não prevê a concessão de seguro-desemprego na rescisão do contrato intermitente, sendo este um dos pontos mais debatidos e que exige atenção do trabalhador.',
      },
    ],
  },
  {
    slug: 'desvio-e-acumulo-de-funcao-clt-diferencas-adicionais-direitos',
    title: 'Desvio e Acúmulo de Função na CLT: diferenças legais, adicionais salariais e o que fazer em caso de abuso',
    excerpt:
      'Saiba quando a atribuição de novas tarefas gera direito a acréscimo de 10% a 40% no salário ou reenquadramento funcional, as regras da CLT e como produzir provas sem atrito.',
    category: 'Leis Trabalhistas',
    publishedAt: '2026-12-05',
    updatedAt: '2026-12-05',
    readingTime: '10 min de leitura',
    author: 'Equipe Jurídica e Editorial RH Olímpia',
    keywords: [
      'desvio de função CLT',
      'acúmulo de função adicional salarial',
      'diferença desvio e acúmulo de função',
      'direitos trabalhistas acúmulo',
      'processo trabalhista desvio',
      'leis trabalhistas',
    ],
    sections: [
      {
        heading: 'Diferença conceitual entre desvio de função e acúmulo de função',
        paragraphs: [
          'No dia a dia das empresas em Olímpia e região, é comum que colaboradores assumam responsabilidades variadas. No entanto, existe uma linha jurídica nítida entre a flexibilidade saudável e a exploração ilegal de mão de obra:',
          '1. Desvio de função: ocorre quando o trabalhador é formalmente contratado para exercer um cargo (ex: estoquista ou recepcionista), mas passa a executar rotineiramente e de forma exclusiva as atribuições de outro cargo superior (ex: comprador ou gerente), sem receber o salário correspondente àquela função de maior valor.',
          '2. Acúmulo de função: ocorre quando o empregado continua exercendo todas as suas atividades habituais do cargo original, mas a empresa passa a exigir, cumulativamente, tarefas substanciais, complexas e desvinculadas pertencentes a outra profissão (ex: motorista de entrega que também atua como mecânico de frota e operador financeiro de cobrança).',
        ],
        bullets: [
          'Desvio: gera direito a diferenças salariais retroativas para equiparar o salário ao da função exercida de fato;',
          'Acúmulo: gera direito a um adicional percentual sobre o salário (geralmente fixado entre 10% e 40% pela jurisprudência ou convenção coletiva);',
          'Tarefas complementares simples: ajudas pontuais e compatíveis com a condição pessoal não configuram acúmulo (Art. 456, parágrafo único, da CLT).',
        ],
      },
      {
        heading: 'O que diz o Artigo 456 da CLT e o jus variandi do empregador',
        paragraphs: [
          'O parágrafo único do Artigo 456 da CLT diz que, à falta de prova ou de cláusula expressa, entende-se que o empregado se obrigou a todo e qualquer serviço compatível com a sua condição pessoal. Isso fundamenta o poder diretivo (jus variandi) da empresa.',
          'Contudo, os Tribunais Regionais do Trabalho (TRTs) pacificaram que esse poder encontra limites éticos e econômicos: o empregador não pode enriquecer sem causa exigindo que uma única pessoa exerça duas profissões distintas pelo salário de uma só.',
        ],
      },
      {
        heading: 'Como comprovar o desvio ou acúmulo de função na prática',
        paragraphs: [
          'Para resguardar seus direitos sem criar atritos desnecessários no ambiente de trabalho, o colaborador deve reunir registros objetivos de sua rotina:',
        ],
        bullets: [
          'Mensagens de e-mail e WhatsApp corporativo contendo ordens explícitas para cumprimento das tarefas extras;',
          'Relatórios de sistemas internos com o login do colaborador autorizando procedimentos exclusivos de cargos superiores;',
          'Ordens de serviço, notas fiscais assinadas ou testemunhos de colegas de equipe que presenciam a rotina diária.',
        ],
      },
      {
        heading: 'Caminhos para resolução: conversa interna, sindicato ou via judicial',
        paragraphs: [
          'O primeiro passo inteligente é solicitar uma reunião com o gestor direto ou com o setor de Recursos Humanos, apresentando a evolução de suas atribuições e pleiteando formalmente uma readequação de cargo ou promoção salarial condizente.',
          'Se a empresa for inflexível e mantiver a sobrecarga abusiva, o colaborador pode acionar o sindicato da categoria para mediação ou buscar a reparação das diferenças salariais perante a Justiça do Trabalho.',
        ],
      },
    ],
    faq: [
      {
        question: 'Operador de caixa que ajuda a limpar o chão no fim do expediente tem direito a acúmulo de função?',
        answer:
          'Se a limpeza for apenas da própria estação de trabalho imediata, a Justiça costuma entender como tarefa complementar acessória. Porém, se a empresa exigir a higienização pesada de todo o estabelecimento e banheiros, afastando a contratação de equipe de limpeza, pode configurar acúmulo indevido.',
      },
      {
        question: 'Qual o percentual médio pago pelo acúmulo de função na Justiça?',
        answer:
          'Não há percentual fixo previsto expressamente na CLT. Os juízes costumam aplicar analogicamente adicionais entre 10% e 40% sobre o salário base, dependendo da gravidade e do tempo dedicado às atribuições acumuladas.',
      },
      {
        question: 'Posso pedir demissão por rescisão indireta se a empresa me obrigar a acumular funções pesadas?',
        answer:
          'Sim. A exigência de serviços alheios ao contrato e superiores às forças do trabalhador autoriza a rescisão indireta pelo Artigo 483, alíneas "a" e "d", da CLT, com direito a todas as verbas rescisórias.',
      },
    ],
  },
  {
    slug: 'retencao-talentos-pos-alta-temporada-olimpia-efetivacao-temporarios',
    title: 'Retenção de Talentos Pós-Temporada em Olímpia: como avaliar e efetivar os melhores profissionais temporários',
    excerpt:
      'Estratégias de gestão de pessoas para resorts, hotéis e lojas de Olímpia aproveitarem a mão de obra temporária já treinada, convertendo os melhores talentos em colaboradores permanentes com menor custo.',
    category: 'Para Empresas',
    publishedAt: '2026-12-06',
    updatedAt: '2026-12-06',
    readingTime: '10 min de leitura',
    author: 'Equipe Editorial RH Olímpia',
    keywords: [
      'efetivação de temporários',
      'retenção de talentos hotelaria',
      'gestão de RH pós-temporada',
      'como efetivar funcionário temporário',
      'RH estratégico Olímpia',
      'boas práticas de contratação',
    ],
    sections: [
      {
        heading: 'O custo oculto de recomeçar o recrutamento do zero a cada temporada',
        paragraphs: [
          'Ao final dos meses de férias escolares de verão e inverno, muitos hotéis, restaurantes e lojas de Olímpia simplesmente encerram os contratos temporários e dispensam profissionais que já assimilaram os processos internos, as regras de segurança e o padrão de excelência da casa.',
          'Meses depois, na temporada seguinte, a empresa gasta novamente tempo, energia e verbas consideráveis para anunciar vagas, selecionar, fazer exames admissionais e treinar novos iniciantes do zero.',
          'Um RH estratégico transforma a alta temporada em uma verdadeira vitrine de talentos: os profissionais temporários com melhor desempenho comportamental e técnico devem ser identificados precocemente para compor o quadro fixo ou formar um banco de talentos prioritário.',
        ],
        bullets: [
          'Curva de aprendizado já superada: o colaborador efetivado já conhece os sistemas da empresa e o perfil dos clientes;',
          'Economia de custos de admissão: redução drástica de gastos com novos anúncios e horas de treinamento inicial;',
          'Clima organizacional positivo: sinaliza para as equipes temporárias que a dedicação e o comprometimento geram oportunidades reais de carreira.',
        ],
      },
      {
        heading: 'Critérios objetivos para avaliação e seleção dos temporários',
        paragraphs: [
          'Para evitar acusações de favoritismo e tomar decisões justas, estabeleça uma matriz simples de avaliação preenchida pelos líderes de setor ao longo do contrato temporário:',
          '1. Assiduidade e pontualidade: cumprimento rigoroso de horários de entrada, pausas e trocas de turno sem faltas injustificadas.',
          '2. Relacionamento interpessoal e espírito de equipe: facilidade em colaborar com colegas, comunicação educada e receptividade a feedbacks.',
          '3. Qualidade da entrega e atenção aos detalhes: cuidado com a limpeza das suítes, rapidez no atendimento de mesas ou precisão no fechamento do caixa.',
          '4. Elogios espontâneos de clientes e hóspedes: menções positivas em pesquisas de satisfação ou plataformas de avaliação online.',
        ],
      },
      {
        heading: 'A transição contratual: como fazer a migração do temporário para o CLT efetivo',
        paragraphs: [
          'Pela Lei do Trabalho Temporário (Lei nº 6.019/74), o contrato temporário pode durar até 180 dias, prorrogáveis por mais 90 dias. Ao decidir pela efetivação, a empresa pode celebrar um contrato de trabalho por prazo indeterminado.',
          'Atenção jurídica: se o colaborador já atuou na mesma função como temporário pela empresa de trabalho temporário, não faz sentido estipular um novo período de experiência de 90 dias, pois a aptidão profissional já foi fartamente testada na prática, evitando questionamentos na Justiça do Trabalho.',
        ],
      },
      {
        heading: 'Manutenção de banco de reservas para quem não pôde ser efetivado de imediato',
        paragraphs: [
          'Mesmo que o orçamento pós-temporada não permita a efetivação imediata de todos os bons profissionais, mantenha uma lista qualificada de "talentos homologados".',
          'Quando surgir uma substituição repentina por demissão ou licença durante a baixa temporada, esses profissionais já conhecem a empresa e podem ser contratados em questão de dias pelo portal RH Olímpia.',
        ],
      },
    ],
    faq: [
      {
        question: 'É obrigatório pagar multa de rescisão ao término do prazo do contrato temporário?',
        answer:
          'Não. O término normal do prazo pré-fixado do contrato de trabalho temporário não gera direito à multa rescisória de 40% do FGTS nem a aviso prévio indenizado.',
      },
      {
        question: 'O colaborador temporário efetivado tem direito a levar suas férias proporcionais para o novo contrato?',
        answer:
          'As verbas rescisórias do contrato temporário (incluindo férias e 13º proporcionais) devem ser quitadas pela empresa de trabalho temporário ao final do contrato original, iniciando-se uma nova contagem no contrato efetivo direto.',
      },
      {
        question: 'Qual a principal vantagem da efetivação de temporários para o comércio de rua de Olímpia?',
        answer:
          'A segurança de contar com um profissional de confiança que já conhece a clientela habitual e a rotina do comércio local, aumentando as vendas e diminuindo falhas no caixa.',
      },
    ],
  },

  // --- Novos Artigos para Cada Categoria (Lote 1: Currículo, Mercado Regional, Entrevistas, Primeiro Emprego) ---
  {
    slug: 'curriculo-com-inteligencia-artificial-chatgpt-dicas-erros',
    title: 'Currículo com Inteligência Artificial: como usar ChatGPT para aprimorar seu texto sem criar clichês genéricos',
    excerpt:
      'Aprenda comandos práticos para melhorar a clareza do resumo profissional e das realizações no currículo usando IA, evitando respostas artificiais que recrutadores descartam na triagem.',
    category: 'Currículo',
    publishedAt: '2026-12-07',
    updatedAt: '2026-12-07',
    readingTime: '9 min de leitura',
    author: 'Consultoria de Carreira RH Olímpia',
    keywords: [
      'currículo com IA',
      'ChatGPT para currículo',
      'resumo profissional inteligência artificial',
      'dicas de currículo Olímpia',
      'como fazer currículo',
    ],
    sections: [
      {
        heading: 'A ascensão da inteligência artificial na elaboração de currículos',
        paragraphs: [
          'Ferramentas de IA generativa tornaram-se aliadas poderosas de quem está em busca de recolocação ou do primeiro emprego em Olímpia e região. No entanto, o uso incorreto tem gerado um efeito colateral preocupante: milhares de currículos idênticos, repletos de adjetivos genéricos como "profissional altamente motivado, dinâmico e focado em sinergias".',
          'Recrutadores experientes identificam imediatamente textos pasteurizados gerados sem supervisão humana. A inteligência artificial não deve inventar quem você é, mas ajudá-lo a organizar, lapidar e quantificar suas experiências reais com objetividade.',
          'Neste guia, você aprenderá a formular comandos (prompts) eficazes que extraem o melhor da tecnologia sem perder a autenticidade e a aderência às vagas locais.',
        ],
        bullets: [
          'Uso inteligente: revisão gramatical, reestruturação de frases longas e sugestão de verbos de ação;',
          'Risco do copia e cola: textos excessivamente rebuscados não combinam com a realidade de vagas operacionais e geram desconfiança na entrevista;',
          'Privacidade de dados: nunca insira documentos pessoais sensíveis (como CPF, RG ou endereço completo) em prompts de IA pública.',
        ],
      },
      {
        heading: '3 prompts práticos para transformar o seu currículo',
        paragraphs: [
          'Copie e adapte os modelos de instrução abaixo para obter sugestões assertivas:',
          '1. Para o Resumo Profissional: "Atuo na área de [ex: recepção de hotel / vendas no comércio] há [X] anos em Olímpia. Minhas maiores qualidades são [pontualidade, atendimento ao cliente, caixa]. Reescreva um resumo profissional de 3 linhas, em tom direto, sem palavras rebuscadas e focado em resultados."',
          '2. Para transformar tarefas em realizações: "Minha função era repor mercadorias no supermercado. Ajude-me a reescrever isso destacando controle de validade, organização de gôndolas e redução de perdas de produtos."',
          '3. Para alinhar com a vaga: "Leia esta descrição da vaga [colar trecho da vaga] e compare com as minhas experiências [colar histórico]. Aponte quais palavras-chave importantes eu esqueci de citar no meu currículo."',
        ],
      },
      {
        heading: 'O que nunca deixar a inteligência artificial fazer por você',
        paragraphs: [
          'Jamais permita que a ferramenta invente softwares que você não domina, idiomas que você não fala ou cursos que não concluiu.',
          'Lembre-se: o currículo garante a chamada para a entrevista, mas é na conversa pessoal que o recrutador testa suas histórias. A incoerência entre o papel e a fala presencial é a causa número um de reprovação imediata.',
        ],
      },
    ],
    faq: [
      {
        question: 'Os recrutadores usam ferramentas para detectar texto feito por IA no currículo?',
        answer:
          'Muitas plataformas de triagem já contam com sinalizadores de IA, mas o maior detector é o próprio olho do selecionador, que percebe clichês artificiais logo nas primeiras linhas.',
      },
      {
        question: 'Posso pedir para a IA criar um currículo do zero se não tenho experiência?',
        answer:
          'Você deve fornecer suas atividades reais (trabalhos voluntários, projetos escolares, cursos). A IA pode ajudar a estruturar essas vivências de forma profissional.',
      },
      {
        question: 'É melhor salvar o currículo final em Word ou em PDF?',
        answer:
          'Sempre em formato PDF padrão, garantindo que a formatação não se desconfigure ao ser aberto no celular ou computador do recrutador.',
      },
    ],
  },
  {
    slug: 'agroindustria-e-usinas-sucroalcooleiras-olimpia-barretos-vagas',
    title: 'Agroindústria e Setor Sucroalcooleiro em Olímpia e Barretos: funções em alta, safra, entressafra e requisitos',
    excerpt:
      'Entenda como funciona a contratação nas usinas de açúcar, etanol, bioenergia e citricultura regional: cargos técnicos, logística, manutenção e como se preparar para o ciclo produtivo.',
    category: 'Mercado Regional',
    publishedAt: '2026-12-08',
    updatedAt: '2026-12-08',
    readingTime: '10 min de leitura',
    author: 'Equipe Editorial RH Olímpia',
    keywords: [
      'usinas Olímpia Barretos vagas',
      'agroindústria noroeste paulista',
      'empregos safra cana açúcar',
      'manutenção industrial usina',
      'mercado regional agronegócio',
    ],
    sections: [
      {
        heading: 'A força do agronegócio e das bioindústrias no noroeste paulista',
        paragraphs: [
          'Embora Olímpia seja amplamente conhecida pelo turismo das águas quentes, a microrregião que abrange Severínia, Cajobi, Guaraci, Barretos e Bebedouro abriga um dos mais pujantes polos agroindustriais do planeta.',
          'Usinas de açúcar, etanol e cogeração de energia elétrica a partir da biomassa da cana, além de processadoras de suco de laranja e frigoríficos, empregam dezenas de milhares de profissionais em regimes formais com estabilidade e pacotes atrativos de benefícios.',
          'Com a mecanização total da colheita e a digitalização do campo, o perfil da mão de obra mudou drasticamente: o mercado busca profissionais técnicos, operadores qualificados de máquinas e especialistas em manutenção industrial.',
        ],
        bullets: [
          'Ciclo da Safra (geralmente de abril a dezembro): pico de produção industrial, moagem contínua e logística pesada de transporte;',
          'Ciclo da Entressafra (janeiro a março): desmontagem, reforma preventiva de caldeiras, moendas, esteiras e manutenção geral da frota;',
          'Benefícios diferenciados: transporte fretado para cidades da comarca, plano de saúde, refeitório industrial e participação nos lucros e resultados (PLR).',
        ],
      },
      {
        heading: 'As 5 funções mais requisitadas pelas usinas da nossa região',
        paragraphs: [
          '1. Mecânico de Manutenção Industrial e Automotiva: profissionais com conhecimento em hidráulica, pneumática, solda e motores a diesel para caminhões e colhedoras.',
          '2. Eletricista e Instrumentista Industrial: responsáveis pela automação de painéis, caldeiras e processos de destilação contínua.',
          '3. Operador de Máquinas Agrícolas (Colhedoras e Tratores): exige CNH categoria C, D ou E e cursos específicos de operação de máquinas computadorizadas com GPS.',
          '4. Auxiliar de Laboratório Industrial e Controle de Qualidade: testes químicos de sacarose (POL), teor alcoólico e pureza da água industrial.',
          '5. Técnico em Segurança do Trabalho: fiscalização rigorosa de normas como NR-12 (máquinas), NR-33 (espaços confinados) e NR-35 (trabalho em altura).',
        ],
      },
      {
        heading: 'Como ingressar no setor mesmo sem experiência prévia',
        paragraphs: [
          'Muitas usinas da região abrem anualmente programas de formação técnica em parceria com o SENAI de Barretos e Sertãozinho, selecionando jovens aprendizes e ajudantes para capacitação interna.',
          'Ter cursos básicos de segurança do trabalho (especialmente NRs) e carteira de habilitação atualizada multiplica suas chances de convocação nos processos seletivos sazonais.',
        ],
      },
    ],
    faq: [
      {
        question: 'Quem trabalha na usina é dispensado na entressafra?',
        answer:
          'Não necessariamente. A grande maioria dos operadores de máquinas e equipes de fábrica é mantida na entressafra para executar a manutenção pesada e reforma dos equipamentos industriais.',
      },
      {
        question: 'As usinas oferecem transporte para quem mora em Severínia ou Cajobi?',
        answer:
          'Sim, a imensa maioria dos grupos sucroenergéticos mantém linhas diárias de ônibus fretados que passam pelos bairros centrais e periféricos de cidades vizinhas.',
      },
      {
        question: 'Qual a escolaridade mínima exigida para operador de colhedora de cana?',
        answer:
          'Geralmente exige-se ensino fundamental completo ou médio, CNH categoria C ou D e certificado de curso de operação de colhedora mecanizada.',
      },
    ],
  },
  {
    slug: 'como-explicar-gap-periodo-sem-trabalhar-entrevista-emprego',
    title: 'Como explicar períodos sem trabalhar (Gaps no Currículo) na entrevista sem constrangimento',
    excerpt:
      'Dicas para justificar pausas na carreira por maternidade, estudos, transição profissional ou cuidados com familiares de forma transparente, transmitindo maturidade e foco no futuro.',
    category: 'Entrevistas',
    publishedAt: '2026-12-08',
    updatedAt: '2026-12-08',
    readingTime: '9 min de leitura',
    author: 'Equipe Editorial RH Olímpia',
    keywords: [
      'gap no currículo entrevista',
      'período sem trabalhar como justificar',
      'pausa na carreira como explicar',
      'perguntas difíceis entrevista',
      'dicas de entrevista de emprego',
    ],
    sections: [
      {
        heading: 'Gaps no currículo são normais e acontecem com os melhores profissionais',
        paragraphs: [
          'Ficar alguns meses ou até anos fora do mercado formal de trabalho é uma realidade comum na vida de qualquer pessoa. Maternidade, cuidados intensivos com pais idosos, dedicação integral aos estudos, tratamentos de saúde ou até o fechamento de uma empresa anterior são situações plenamente compreensíveis.',
          'O problema nunca é o intervalo em si, mas a insegurança ou as tentativas de mentir quando a pergunta inevitável surge: "O que você fez durante esse período em que não consta registro em carteira?".',
          'Recrutadores em Olímpia e região valorizam candidatos transparentes, que explicam o motivo da pausa de forma serena e rapidamente direcionam a conversa para a sua motivação e prontidão atual para voltar a produzir.',
        ],
        bullets: [
          'Nunca invente empresas fantasmas: mentiras sobre vínculos anteriores são facilmente desmentidas na checagem da Carteira Digital;',
          'Seja conciso: explique a razão em 2 ou 3 frases sem entrar em detalhes íntimos desnecessários;',
          'Conecte com o presente: enfatize que a situação que motivou a pausa está 100% resolvida e que sua energia está voltada ao trabalho.',
        ],
      },
      {
        heading: 'Exemplos práticos de respostas para cada situação comum',
        paragraphs: [
          '1. Pausa para maternidade ou cuidados com a família: "Optei por me dedicar aos primeiros anos do meu filho. Durante esse período, mantive-me ativa fazendo cursos online de [X]. Hoje meu filho já está na escola/com suporte familiar e minha disponibilidade de horários é total."',
          '2. Demissão e busca prolongada por emprego: "Após a saída da última empresa, aproveitei os primeiros meses para me qualificar na área de [X] e atuei com vendas autônomas para complementar a renda. Agora estou focado em retomar minha trajetória formal."',
          '3. Pausa para tratamento de saúde pessoal: "Passei por uma questão de saúde que exigiu repouso temporário. O tratamento foi concluído com sucesso, recebi alta médica definitiva e estou com disposição plena para reassumir uma rotina intensa."',
        ],
      },
      {
        heading: 'Destaque o que você aprendeu durante o intervalo',
        paragraphs: [
          'Se durante o período sem registro você realizou bicos, cuidou de finanças domésticas, fez cursos gratuitos ou participou de projetos voluntários em Olímpia, mencione essas vivências como desenvolvimento de resiliência e planejamento.',
          'Isso demonstra ao entrevistador que você é uma pessoa dinâmica, que não se acomoda mesmo diante de adversidades.',
        ],
      },
    ],
    faq: [
      {
        question: 'Devo colocar o motivo do período sem trabalhar escrito no currículo?',
        answer:
          'Não é necessário detalhar no currículo. Deixe para explicar presencialmente na entrevista com tranquilidade e tom positivo.',
      },
      {
        question: 'Trabalho informal (como Uber ou confeitaria caseira) conta como experiência?',
        answer:
          'Sim! Atividades autônomas mostram iniciativa, responsabilidade financeira e atendimento ao público, sendo muito bem vistas por recrutadores.',
      },
      {
        question: 'O que fazer se o entrevistador insistir em perguntas pessoais desconfortáveis?',
        answer:
          'Responda com elegância focando na sua capacidade profissional: "Essa questão familiar foi plenamente solucionada e hoje meu foco absoluto é cumprir com excelência as metas desta vaga."',
      },
    ],
  },
  {
    slug: 'comunicacao-assertiva-ambiente-corporativo-jovens-iniciantes',
    title: 'Comunicação Assertiva para Jovens Iniciantes: como falar com chefes, colegas e clientes com segurança',
    excerpt:
      'Guia de sobrevivência no primeiro emprego: como tirar dúvidas sem medo de errar, etiqueta em mensagens de WhatsApp corporativo, postura em reuniões e como pedir orientações.',
    category: 'Primeiro Emprego',
    publishedAt: '2026-12-09',
    updatedAt: '2026-12-09',
    readingTime: '8 min de leitura',
    author: 'Consultoria de Carreira RH Olímpia',
    keywords: [
      'comunicação assertiva primeiro emprego',
      'etiqueta profissional jovem aprendiz',
      'como falar com o chefe sem medo',
      'postura no primeiro trabalho',
      'dicas primeiro emprego',
    ],
    sections: [
      {
        heading: 'O medo de perguntar e a importância da comunicação no início de carreira',
        paragraphs: [
          'Para quem acaba de ingressar no primeiro emprego ou estágio em Olímpia, o ambiente de trabalho pode parecer intimidador. É muito comum o jovem ter vergonha de fazer perguntas para não parecer despreparado, preferindo tentar adivinhar como a tarefa deve ser feita.',
          'Esse é o erro mais perigoso no início da carreira: errar por falta de alinhamento gera retrabalho para a equipe e prejuízos no atendimento aos clientes. Nenhum gestor espera que um iniciante saiba tudo, mas todos esperam que ele tenha a humildade e a clareza de pedir instruções.',
          'Comunicação assertiva é a capacidade de expressar ideias, dúvidas e necessidades de forma clara, educada e firme, sem ser agressivo e sem se anular pela timidez.',
        ],
        bullets: [
          'Tenha sempre um bloco de anotações: anote o passo a passo das explicações para não precisar perguntar o mesmo procedimento cinco vezes;',
          'Pergunte com foco na solução: em vez de dizer apenas "não sei fazer", diga: "Entendi até esta etapa, você pode me orientar como concluo o restante?";',
          'Assuma pequenos erros imediatamente: avise seu supervisor com rapidez para corrigir o problema antes que ele chegue ao cliente final.',
        ],
      },
      {
        heading: 'Etiqueta no WhatsApp e e-mail corporativo',
        paragraphs: [
          'Muitas empresas utilizam grupos de WhatsApp para alinhamentos rápidos. Nunca confunda o grupo da empresa com o chat dos amigos:',
          '1. Evite gírias excessivas, figurinhas informais e áudios longos de vários minutos.',
          '2. Respeite os horários contratuais e responda com mensagens pontuais confirmando o recebimento das tarefas ("Ciente, vou providenciar").',
          '3. Em e-mails, comece sempre com uma saudação formal ("Bom dia, [Nome]"), seja direto no assunto e encerre com cordialidade ("Atenciosamente, [Seu Nome]").',
        ],
      },
      {
        heading: 'Como lidar com feedbacks e críticas sem levar para o lado pessoal',
        paragraphs: [
          'Quando um líder chamar sua atenção sobre uma tarefa mal executada, respire fundo e ouça até o fim sem interromper para dar desculpas.',
          'Feedback no trabalho não é um ataque à sua pessoa, mas uma bússola para o seu crescimento profissional. Agradeça o toque e pergunte o que pode fazer de diferente na próxima entrega.',
        ],
      },
    ],
    faq: [
      {
        question: 'Posso usar fone de ouvido durante o expediente de trabalho?',
        answer:
          'Apenas se a empresa expressamente autorizar e se a sua função não exigir atendimento direto ao público ou comunicação constante com a equipe.',
      },
      {
        question: 'O que fazer se um colega mais velho for grosseiro ao me ensinar?',
        answer:
          'Mantenha o respeito, foque na tarefa e, se o comportamento for repetitivo e desrespeitoso, converse calmamente com o RH ou com o gestor responsável pelo setor.',
      },
      {
        question: 'Como avisar que vou me atrasar por imprevisto no transporte?',
        answer:
          'Envie uma mensagem educada ao seu supervisor imediato antes do horário de entrada, informando o ocorrido e estimando o horário aproximado de chegada à empresa.',
      },
    ],
  },
  {
    slug: 'equipamentos-de-protecao-individual-epi-direitos-recusa-clt',
    title:
      'EPI no Trabalho: Direitos do Empregado, Deveres da Empresa e Quando Recusar a Atividade por Risco Grave',
    excerpt:
      'A legislação trabalhista garante que todo EPI deve ser fornecido gratuitamente e em perfeito estado. Entenda seus direitos, as obrigações da empresa e quando o trabalhador pode se recusar a operar sem proteção.',
    category: 'Direitos e Contratos',
    publishedAt: '2026-12-09',
    updatedAt: '2026-12-09',
    readingTime: '7 min de leitura',
    author: 'Equipe Editorial RH Olímpia',
    keywords: [
      'EPI CLT direitos',
      'NR 06 equipamento protecao individual',
      'recusa de trabalho risco grave e iminente',
      'quem paga o EPI no trabalho',
      'seguranca do trabalho olimpia e regiao',
    ],
    sections: [
      {
        heading: 'O que diz a Norma Regulamentadora 06 (NR-06) e o Artigo 166 da CLT',
        paragraphs: [
          'O fornecimento de Equipamento de Proteção Individual (EPI) é obrigação inegociável do empregador, expressa tanto no artigo 166 da Consolidação das Leis do Trabalho (CLT) quanto na Norma Regulamentadora nº 06 (NR-06) do Ministério do Trabalho e Emprego.',
          'A empresa é obrigada a fornecer ao empregado, gratuitamente, EPI adequado ao risco, em perfeito estado de conservação e funcionamento, sempre que as medidas de proteção coletiva não forem viáveis ou não oferecerem proteção completa contra os riscos de acidentes e doenças ocupacionais.',
          'Qualquer desconto em holerite referente ao custo do EPI é estritamente ilegal, exceto em situações comprovadas de dolo (quando o colaborador estraga propositalmente o equipamento) e com previsão contratual prévia.',
        ],
        bullets: [
          'Fornecimento 100% gratuito: a empresa não pode cobrar mensalidade, caução ou taxa de reposição por desgaste natural;',
          'Certificado de Aprovação (CA) válido: todo EPI deve obrigatoriamente possuir o número do CA emitido pelo Ministério do Trabalho gravado de forma legível;',
          'Substituição imediata: se o EPI for danificado ou extraviado involuntariamente durante a jornada, o empregador deve substituí-lo sem custo antes do retorno à função.',
        ],
      },
      {
        heading: 'Deveres do trabalhador e o uso obrigatório do equipamento',
        paragraphs: [
          'Assim como a empresa tem o dever de fornecer, fiscalizar e treinar, o empregado tem o dever legal de utilizar o EPI exclusivamente para a finalidade a que se destina.',
          'A recusa injustificada do empregado em usar o EPI fornecido constitui ato faltoso, sujeito a penalidades graduais que começam com advertência verbal e escrita, passam por suspensão disciplinar e podem culminar em demissão por justa causa (art. 158 da CLT).',
          'Portanto, o profissional deve zelar pela conservação do material, comunicar qualquer alteração que o torne impróprio para uso e cumprir rigorosamente as normas internas de segurança da empresa.',
        ],
      },
      {
        heading: 'O Direito de Recusa ao trabalho: quando o trabalhador pode parar a atividade?',
        paragraphs: [
          'O chamado Direito de Recusa está amparado pela NR-01 e pelo princípio fundamental da dignidade humana. Quando o trabalhador constatar uma situação de trabalho que envolva risco grave e iminente à sua vida ou integridade física decorrente da ausência de EPIs ou falhas severas nas proteções coletivas, ele tem o respaldo jurídico para interromper imediatamente a atividade.',
          'Para exercer esse direito com segurança jurídica, o empregado deve comunicar imediatamente o seu supervisor direto, o cipeiro ou o técnico de segurança do trabalho da empresa, relatando os motivos da paralisação.',
          'O colaborador não pode sofrer nenhum tipo de sanção disciplinar, corte salarial ou represália por exercer o direito de recusa de boa-fé até que as condições seguras sejam plenamente restabelecidas.',
        ],
      },
    ],
    faq: [
      {
        question: 'A empresa pode descontar do meu salário se o EPI estragar trabalhando?',
        answer:
          'Não. O desgaste natural decorrente do uso diário na operação é de responsabilidade exclusiva do empregador, que deve fornecer novo equipamento sem custo.',
      },
      {
        question: 'Posso levar o EPI para casa após o expediente?',
        answer:
          'Depende da norma interna da empresa e do tipo de equipamento. Itens de uso pessoal diário (como calçados de segurança ou óculos) podem ser guardados pelo colaborador conforme orientações da CIPA, enquanto equipamentos pesados ou de uso compartilhado devem permanecer nos armários da empresa.',
      },
      {
        question: 'O que fazer se a empresa se recusar a fornecer luvas ou máscaras em área insalubre?',
        answer:
          'Comunique formalmente o departamento de RH, a CIPA ou a delegacia regional do trabalho/sindicato da categoria. Trabalhar sem proteção adequada gera passivo trabalhista de adicional de insalubridade e indenizações.',
      },
    ],
  },
  {
    slug: 'regras-banco-de-horas-acordo-individual-coletivo-limites-clt',
    title:
      'Banco de Horas na CLT: Acordo Individual x Coletivo, Limite Diário e Regras de Pagamento',
    excerpt:
      'O banco de horas é um mecanismo legal para compensar jornadas extraordinárias sem pagamento imediato. Conheça os limites de 2h diárias, prazos de compensação e direitos em caso de rescisão.',
    category: 'Leis Trabalhistas',
    publishedAt: '2026-12-10',
    updatedAt: '2026-12-10',
    readingTime: '7 min de leitura',
    author: 'Equipe Editorial RH Olímpia',
    keywords: [
      'banco de horas CLT regras',
      'acordo individual de compensacao',
      'horas extras compensacao banco de horas',
      'limite horas extras diarias CLT',
      'quitacao de banco de horas rescisao',
    ],
    sections: [
      {
        heading: 'Como funciona o Banco de Horas após a Reforma Trabalhista (Lei 13.467/2017)',
        paragraphs: [
          'O banco de horas é um sistema de compensação que permite à empresa creditar as horas trabalhadas além da jornada normal para que sejam usufruídas como folga ou redução de expediente em outro dia, sem a necessidade de pagamento imediato como hora extra remunerada.',
          'Com a Reforma Trabalhista, o banco de horas passou a poder ser instituído por acordo individual escrito direto entre empregado e empregador, desde que a compensação ocorra no prazo máximo de 6 (seis) meses (art. 59, § 5º da CLT).',
          'Caso o prazo de compensação seja de até 1 (um) ano, a legislação continua exigindo a celebração de Acordo ou Convenção Coletiva de Trabalho com a participação do respectivo sindicato de trabalhadores.',
        ],
        bullets: [
          'Acordo tácito ou individual no mesmo mês: a compensação dentro do próprio mês trabalhado dispensa formalidades complexas;',
          'Acordo individual escrito: validade de até 6 meses para que o saldo de horas seja zerado por meio de folgas compensatórias;',
          'Acordo coletivo com sindicato: prazo estendido de até 1 ano para compensação das horas acumuladas.',
        ],
      },
      {
        heading: 'Limites legais da jornada e o teto de 2 horas extras diárias',
        paragraphs: [
          'Mesmo com o banco de horas implementado, a empresa não pode exigir jornadas ilimitadas. O artigo 59 da CLT estabelece expressamente que a jornada de trabalho só pode ser prorrogada em até 2 (duas) horas suplementares por dia.',
          'Exigir que o colaborador trabalhe 12 ou 14 horas diárias de forma rotineira descaracteriza a validade do acordo de banco de horas perante a Justiça do Trabalho, gerando a condenação da empresa ao pagamento integral de todas as horas excedentes acrescidas do adicional de 50%.',
          'Além disso, o descanso semanal remunerado (DSR) e os intervalos intra e interjornada (mínimo de 11 horas entre uma jornada e outra) continuam sendo de cumprimento obrigatório e inegociável.',
        ],
      },
      {
        heading: 'O que acontece com o saldo positivo ou negativo na rescisão do contrato?',
        paragraphs: [
          'Se o contrato de trabalho for encerrado (seja por pedido de demissão, demissão com ou sem justa causa) e o colaborador tiver saldo positivo no banco de horas, essas horas não podem ser perdidas: a empresa deve pagá-las como horas extras na rescisão, com acréscimo mínimo legal de 50% (ou percentual maior estipulado em convenção coletiva).',
          'Por outro lado, caso o colaborador esteja com saldo negativo de horas (devendo horas à empresa) e seja dispensado sem justa causa, a jurisprudência majoritária entende que a empresa não pode descontar esse débito do acerto rescisório, salvo se houver cláusula expressa no acordo coletivo ou culpa exclusiva do empregado por faltas injustificadas.',
        ],
      },
    ],
    faq: [
      {
        question: 'Tenho direito de escolher em que dias vou folgar para compensar as horas?',
        answer:
          'Em regra, a concessão da folga compensatória depende de alinhamento com a gestão para não prejudicar o fluxo operacional, mas muitas convenções coletivas preveem aviso prévio e concordância mútua entre líder e liderado.',
      },
      {
        question: 'Se passar do prazo de 6 meses sem folga, a empresa é obrigada a me pagar?',
        answer:
          'Sim. Vencido o período pactuado no acordo individual sem a devida compensação, as horas excedentes tornam-se exigíveis e devem ser quitadas na folha de pagamento seguinte com o adicional de horas extras (mínimo de 50%).',
      },
      {
        question: 'Quem trabalha em regime de tempo parcial pode ter banco de horas?',
        answer:
          'A CLT permite prorrogação da jornada em regime parcial apenas até o limite de 6 horas diárias, mediante compensação direta na semana seguinte, sendo vedado o banco de horas de longo prazo.',
      },
    ],
  },
  {
    slug: 'como-reduzir-absenteismo-atestados-equipes-comercio-hotelaria',
    title:
      'Como Reduzir o Absenteísmo e o Excesso de Atestados em Equipes do Comércio e Hotelaria',
    excerpt:
      'Faltas repentinas e atestados em série desestruturam escalas no comércio e na hotelaria de Olímpia. Descubra como líderes e empresários podem agir preventivamente para manter a equipe engajada e saudável.',
    category: 'Para Empresas',
    publishedAt: '2026-12-10',
    updatedAt: '2026-12-10',
    readingTime: '8 min de leitura',
    author: 'Consultoria de Carreira RH Olímpia',
    keywords: [
      'reduzir absenteismo comercio e hotelaria',
      'gestao de atestados medicos empresa',
      'sobrecarga de equipe turnover olimpia',
      'escala de trabalho saudavel comercio',
      'clima organizacional e retencao de talentos',
    ],
    sections: [
      {
        heading: 'O impacto do absenteísmo nas operações intensivas de atendimento',
        paragraphs: [
          'Em cidades turísticas como Olímpia e nas cidades vizinhas do interior paulista, os setores hoteleiro, gastronômico e comercial operam sob constante pressão de público, especialmente nos fins de semana e temporadas de férias escolares.',
          'Quando um recepcionista, garçom, camareira ou estoquista falta sem aviso prévio, a sobrecarga recai imediatamente sobre os colegas de turno. Esse estresse em cadeia eleva o cansaço geral, prejudica o atendimento aos hóspedes e clientes e estimula novos episódios de faltas e atestados.',
          'Tratar o absenteísmo apenas como um problema disciplinar é um erro estratégico. Na imensa maioria dos casos, o excesso de atestados médicos é sintoma de exaustão física, ergonomia deficiente ou desmotivação gerencial.',
        ],
      },
      {
        heading: 'Diagnóstico de causas: separando problemas de saúde, ergonomia e liderança tóxica',
        paragraphs: [
          'Para atacar a raiz do problema, o setor de Recursos Humanos e a diretoria devem analisar métricas detalhadas dos atestados médicos entregues:',
          '1. CID mais frequentes: se há predominância de dores osteomusculares (tendinites, lombalgias), revise o peso de cargas e pausas ergonômicas de camareiras e estoquistas.',
          '2. Concentração setorial: se um determinado departamento ou turno tem o triplo de faltas em relação aos demais, o gargalo costuma estar no estilo de liderança do encarregado ou na cobrança desmedida de metas.',
          '3. Dias críticos: picos de faltas às segundas-feiras ou logo após feriados exigem revisão nos critérios de concessão de folgas e transparência na escala de revezamento.',
        ],
      },
      {
        heading: 'Plano de ação: 4 medidas práticas para reter talentos e estabilizar a operação',
        paragraphs: [
          'Empresas que conseguem reduzir o absenteísmo em mais de 40% adotam um conjunto harmônico de valorização, saúde preventiva e flexibilidade:',
        ],
        bullets: [
          'Publicação antecipada das escalas: divulgue a escala mensal com no mínimo 10 a 15 dias de antecedência para que os colaboradores consigam planejar sua vida familiar e consultas médicas programadas;',
          'Entrevista de retorno ao trabalho (acolhimento): após ausências médicas, o RH ou líder deve conversar com o profissional de forma humanizada, compreendendo se há necessidade de readequação provisória;',
          'Programa de ergonomia e ginástica laboral: pausas ativas de 10 minutos diários em setores de alto esforço reduzem drasticamente afastamentos ortopédicos;',
          'Reconhecimento e bonificação por assiduidade coletiva: premie a equipe inteira que mantiver a operação plena com metas claras e recompensas tangíveis (folgas bônus ou vales extras).',
        ],
      },
    ],
    faq: [
      {
        question: 'A empresa pode recusar um atestado médico emitido por médico particular?',
        answer:
          'Não, desde que o atestado contenha o CRM do médico, assinatura e data válidas. A recusa injustificada é passível de processo trabalhista e danos morais.',
      },
      {
        question: 'É permitido ligar para o colaborador no dia em que ele está de atestado?',
        answer:
          'Não. O período de atestado médico é destinado exclusivamente ao repouso e tratamento da saúde do empregado. Demandar tarefas ou pressionar o colaborador durante a licença configura assédio moral.',
      },
      {
        question: 'Como saber se uma taxa de absenteísmo está alta na hotelaria?',
        answer:
          'Na hotelaria e comércio, taxas de absenteísmo acima de 4% a 5% já indicam um sinal de alerta vermelho, exigindo auditoria imediata de processos internos e clima laboral.',
      },
    ],
  },
  {
    slug: 'como-organizar-curriculo-funcional-para-mudanca-de-area-olimpia',
    title:
      'Como montar um currículo funcional para trocar de área em Olímpia e região',
    excerpt:
      'Vai migrar do comércio ou atendimento para áreas administrativas, logística ou recepção hoteleira? Aprenda a destacar competências transferíveis no currículo sem perder relevância.',
    category: 'Currículo',
    publishedAt: '2026-12-11',
    updatedAt: '2026-12-11',
    readingTime: '6 min de leitura',
    author: 'Equipe Editorial RH Olímpia',
    keywords: [
      'curriculo funcional mudanca de area',
      'competencias transferiveis curriculo',
      'transicao de carreira olimpia sp',
      'como mudar de profissao curriculo',
      'objetivo profissional transicao de area',
    ],
    sections: [
      {
        heading: 'Quando escolher o formato funcional ou híbrido no lugar do cronológico tradicional',
        paragraphs: [
          'O currículo cronológico tradicional coloca o cargo anterior mais recente no topo. Quando você trabalhou anos como operador de caixa, vendedor ou garçom e quer migrar para assistente administrativo, controle de estoque ou recepção bilíngue, esse modelo pode fazer o recrutador descartar seu perfil nos primeiros segundos por achar que falta aderência direta.',
          'Já o currículo híbrido (que combina resumo direcionado e bloco de competências transferíveis antes da lista de empresas anteriores) mostra logo no início o que você já sabe fazer e como isso resolve os problemas da nova vaga.',
        ],
        bullets: [
          'Destaque o cargo desejado de forma clara e única no objetivo profissional;',
          'Agrupe suas habilidades práticas pelo que a nova função exige (ex.: controle de planilhas, atendimento ao público, emissão de notas ou organização de agenda);',
          'Mantenha o histórico de empresas organizado em ordem da mais recente para a mais antiga, sem esconder experiências válidas.',
        ],
      },
      {
        heading: 'Como traduzir experiências antigas para a linguagem da nova vaga',
        paragraphs: [
          'Quase toda função operacional desenvolve competências valorizadas em escritórios, clínicas e hotéis. O segredo está em descrever suas atividades antigas com foco em processo, precisão e relacionamento, em vez de usar apenas o título genérico da função.',
          'Em vez de escrever apenas "Fazia atendimento e caixa", detalhe "Responsável por fechamento diário de caixa sem divergências, conferência de documentos fiscais, atendimento a mais de 80 clientes por turno e organização de estoque para reposição".',
        ],
      },
      {
        heading: 'Cursos curtos e certificações que validam sua transição de carreira',
        paragraphs: [
          'Para reforçar sua intenção real de atuar na nova área em Olímpia e cidades vizinhas, inclua cursos atualizados ligados diretamente ao setor escolhido. Treinamentos de Excel intermediário, rotinas administrativas, sistemas de reserva hoteleira, logística básica ou atendimento humanizado em saúde mostram comprometimento e reduzem a percepção de risco do contratante.',
        ],
      },
    ],
    faq: [
      {
        question: 'Devo apagar empregos antigos que não têm relação com a nova área?',
        answer:
          'Não apague todas as experiências anteriores, pois lacunas longas sem registro geram dúvidas na triagem. Mantenha os últimos 2 ou 3 empregos com descrições enxutas focadas em responsabilidade, pontualidade e competências transferíveis.',
      },
      {
        question: 'Posso mencionar que estou em transição de carreira no resumo?',
        answer:
          'Sim, de forma breve e positiva. Exemplo: "Profissional com 5 anos em atendimento de alta demanda no varejo em transição para rotinas administrativas, com domínio de Excel, conferência de documentos e foco em organização".',
      },
      {
        question: 'Quantas páginas deve ter um currículo de transição de área?',
        answer:
          'O ideal continua sendo 1 a 2 páginas no máximo, priorizando clareza visual e informações relevantes para a vaga atual.',
      },
    ],
  },
  {
    slug: 'setor-servicos-saude-gastronomia-crescimento-olimpia-regiao',
    title:
      'Além do turismo: o avanço de serviços, saúde e gastronomia em Olímpia e região',
    excerpt:
      'O crescimento urbano e o fluxo de visitantes em Olímpia impulsionam vagas contínuas fora dos parques aquáticos. Conheça os segmentos que mais contratam o ano inteiro na microrregião.',
    category: 'Mercado Regional',
    publishedAt: '2026-12-11',
    updatedAt: '2026-12-11',
    readingTime: '7 min de leitura',
    author: 'Núcleo de Pesquisa Regional RH Olímpia',
    keywords: [
      'mercado de trabalho olimpia servicos',
      'vagas saude e gastronomia olimpia',
      'empregos o ano todo olimpia sp',
      'crescimento comercial norte paulista',
      'oportunidades trabalho interior sp',
    ],
    sections: [
      {
        heading: 'O efeito multiplicador da economia de Olímpia sobre serviços e comércio',
        paragraphs: [
          'Embora parques aquáticos e grandes resorts liderem as manchetes, o aumento constante de moradores, estudantes, prestadores e turistas criou uma demanda permanente por infraestrutura urbana em Olímpia e nos municípios vizinhos, como Severínia, Cajobi, Guaraci, Barretos, Bebedouro, Catanduva e São José do Rio Preto.',
          'Diferentemente das contratações estritamente sazonais de alta temporada, clínicas médicas, laboratórios, supermercados, restaurantes temáticos e empresas de manutenção predial mantêm quadros ativos durante os 12 meses do ano.',
        ],
      },
      {
        heading: 'Três segmentos em expansão contínua na microrregião',
        paragraphs: [
          'A análise das publicações recentes no mercado regional mostra crescimento consistente fora da linha de frente turística tradicional:',
        ],
        bullets: [
          'Saúde e bem-estar: clínicas odontológicas, farmácias de manipulação, laboratórios e estética buscam recepcionistas, auxiliares administrativos, técnicos de enfermagem e consultores comerciais;',
          'Gastronomia e alimentação fora do lar: espetarias, padarias artesanais, cafeterias e cozinhas industriais demandam cozinheiros, auxiliares de cozinha, padeiros, atendentes e gerentes de salão;',
          'Manutenção predial e serviços técnicos: eletricistas, técnicos em refrigeração, jardineiros, zeladores e auxiliares de limpeza têm alta empregabilidade em condomínios, pousadas e galpões.',
        ],
      },
      {
        heading: 'Como aproveitar vagas em cidades vizinhas com boa mobilidade regional',
        paragraphs: [
          'Profissionais dispostos a avaliar oportunidades num raio de até 40 km ampliam significativamente as opções de salário e crescimento. Antes de aceitar uma vaga intermunicipal, calcule o valor líquido considerando vale-transporte ou auxílio combustível, horários de fretados e tempo total de deslocamento.',
        ],
      },
    ],
    faq: [
      {
        question: 'Quais setores contratam menos por temporada e mais de forma fixa em Olímpia?',
        answer:
          'Supermercados, farmácias, clínicas médicas, escritórios contábeis, oficinas mecânicas, manutenção predial e alimentação cotidiana oferecem maior estabilidade ao longo do ano todo.',
      },
      {
        question: 'Vale a pena cadastrar currículo para mais de uma cidade no portal?',
        answer:
          'Sim, se você possui transporte próprio ou facilidade de acesso às rodovias da região (como a Assis Chateaubriand ou Armando de Salles Oliveira), ampliar a busca para cidades próximas multiplica suas chances.',
      },
      {
        question: 'Cursos técnicos aumentam mesmo o salário nesses setores?',
        answer:
          'Sim. Funções técnicas em refrigeração, elétrica, panificação profissional, enfermagem e rotinas fiscais costumam oferecer remuneração inicial superior às vagas operacionais sem especialização.',
      },
    ],
  },
  {
    slug: 'perguntas-situacionais-entrevista-emprego-metodo-star-exemplos',
    title:
      'Entrevista por competências e método STAR: como responder perguntas situacionais com segurança',
    excerpt:
      'Recrutadores querem saber como você agiu em situações reais do trabalho. Aprenda o método STAR com exemplos práticos para varejo, hotelaria e escritório.',
    category: 'Entrevistas',
    publishedAt: '2026-12-11',
    updatedAt: '2026-12-11',
    readingTime: '7 min de leitura',
    author: 'Consultoria de Carreira RH Olímpia',
    keywords: [
      'metodo star entrevista de emprego',
      'perguntas situacionais recrutamento',
      'entrevista por competencias exemplos',
      'como responder entrevista sem enrolar',
      'preparacao entrevista olimpia',
    ],
    sections: [
      {
        heading: 'Por que os recrutadores fazem perguntas que começam com "Conte uma vez em que..."',
        paragraphs: [
          'Frases como "Fale sobre um momento em que você resolveu um conflito com cliente" ou "Conte um erro que cometeu no trabalho e como corrigiu" fazem parte da entrevista por competências. O objetivo do recrutador não é ouvir respostas genéricas como "eu sou muito calmo", mas verificar comportamentos concretos já praticados por você.',
          'Candidatos que respondem com histórias curtas, objetivas e verdadeiras transmitem maturidade profissional imediata — mesmo em vagas operacionais ou de primeiro emprego.',
        ],
      },
      {
        heading: 'A estrutura STAR passo a passo em menos de 90 segundos',
        paragraphs: [
          'A sigla STAR organiza seu raciocínio para que você não se perca nem fale demais durante a entrevista:',
        ],
        bullets: [
          'S — Situação: contextualize brevemente onde você estava e qual era o cenário (ex.: sábado de movimento intenso na recepção ou no caixa);',
          'T — Tarefa: explique qual era a sua responsabilidade direta naquele momento (ex.: liberar o check-in ou concluir a troca de mercadoria sem atrasar a fila);',
          'A — Ação: descreva exatamente o que você fez, em primeira pessoa ("eu verifiquei", "eu propus", "eu alinhei com a supervisão");',
          'R — Resultado: finalize com o desfecho positivo concreto (cliente satisfeito, problema solucionado no turno ou processo melhorado).',
        ],
      },
      {
        heading: 'Exemplos prontos adaptados à realidade de Olímpia e região',
        paragraphs: [
          'Exemplo para Atendimento/Hotelaria: "Em um feriado prolongado (S), recebemos uma família cuja reserva apresentava divergência de horário e precisava de solução rápida (T). Mantive a cordialidade, consultei o sistema junto à governança para liberar um quarto equivalente já higienizado e ofereci um suco de cortesia durante os 10 minutos de espera (A). A família elogiou o acolhimento e deixou avaliação máxima na saída (R)."',
          'Exemplo para Estoque/Produção: "Notei que dois produtos próximos do vencimento estavam no fundo da prateleira (S). Como precisávamos evitar perdas (T), reorganizei o expositor seguindo a regra PEPS — primeiro que vence, primeiro que sai — e avisei o encarregado para destaque promocional (A). Reduzimos o descarte daquela semana a zero (R)."',
        ],
      },
    ],
    faq: [
      {
        question: 'E se eu nunca trabalhei e o recrutador fizer uma pergunta situacional?',
        answer:
          'Você pode aplicar o método STAR usando experiências reais de trabalhos em grupo da escola, faculdade, curso técnico, igreja, esporte ou trabalho voluntário. O raciocínio e a atitude valem da mesma forma.',
      },
      {
        question: 'Posso contar uma situação em que o resultado não foi perfeito?',
        answer:
          'Sim, especialmente se a pergunta for sobre erros ou dificuldades. O essencial no "R" (Resultado) é demonstrar o que você aprendeu com o episódio e qual melhoria passou a adotar depois disso.',
      },
      {
        question: 'Quantos exemplos devo preparar antes da entrevista?',
        answer:
          'Tenha de 3 a 4 histórias reais na ponta da língua: uma sobre atendimento sob pressão, uma sobre trabalho em equipe, uma sobre iniciativa para resolver um erro e uma sobre organização de tarefas.',
      },
    ],
  },
  {
    slug: 'como-conquistar-primeira-efetivacao-jovem-aprendiz-ou-estagio',
    title:
      'Da aprendizagem à efetivação CLT: atitudes que garantem sua contratação fixa na empresa',
    excerpt:
      'Começou como Jovem Aprendiz ou estagiário em Olímpia? Veja os comportamentos diários, metas de postura e conversas estratégicas que transformam o contrato temporário em emprego efetivo.',
    category: 'Primeiro Emprego',
    publishedAt: '2026-12-11',
    updatedAt: '2026-12-11',
    readingTime: '6 min de leitura',
    author: 'Equipe Editorial RH Olímpia',
    keywords: [
      'efetivacao jovem aprendiz clt',
      'como ser efetivado no estagio',
      'primeiro emprego olimpia dicas',
      'postura profissional iniciantes',
      'crescimento carreira jovem aprendiz',
    ],
    sections: [
      {
        heading: 'O que os gestores realmente avaliam antes de efetivar um aprendiz ou estagiário',
        paragraphs: [
          'Quando uma vaga efetiva CLT é aberta dentro da empresa, a maioria dos gestores olha primeiro para os jovens aprendizes e estagiários que já conhecem a cultura interna. O custo e o tempo de adaptação de quem já está na casa são muito menores.',
          'Nesse momento, ninguém espera que o iniciante saiba tudo tecnicamente, mas o gestor avalia três pilares decisivos: confiabilidade no horário, disposição para aprender sem reclamar e capacidade de trabalhar bem com os colegas.',
        ],
      },
      {
        heading: 'Cinco hábitos simples que diferenciam quem é efetivado',
        paragraphs: [
          'Pequenas rotinas diárias constroem uma reputação sólida ao longo dos meses de contrato:',
        ],
        bullets: [
          'Anote orientações em um caderno ou bloco de notas: evitar perguntar três vezes o mesmo passo básico passa seriedade imediata;',
          'Comunique erros na hora: esconder falhas gera retrabalho; avisar o líder com transparência mostra responsabilidade;',
          'Entenda a rotina do colega ao lado: quando terminar suas tarefas, pergunte como pode apoiar o setor em atividades autorizadas;',
          'Cuide da assiduidade no curso teórico e no trabalho: faltas injustificadas nas aulas do SENAI/SENAC ou instituição parceira pesam contra a efetivação;',
          'Mantenha o celular guardado durante o expediente, usando-o apenas nos intervalos permitidos pela empresa.',
        ],
      },
      {
        heading: 'Quando e como pedir feedback pensando na contratação efetiva',
        paragraphs: [
          'Não espere a última semana do contrato para descobrir como seu trabalho está sendo avaliado. Por volta da metade do período (ou a cada 90 dias), peça uma conversa rápida de 10 minutos ao seu supervisor: "Gostaria de saber o que estou fazendo bem e em que ponto posso melhorar para continuar contribuindo e buscar uma futura efetivação aqui". Essa iniciativa demonstra interesse genuíno e coloca seu nome no radar do RH.',
        ],
      },
    ],
    faq: [
      {
        question: 'A empresa é obrigada a efetivar o Jovem Aprendiz ao final do contrato?',
        answer:
          'Não há obrigatoriedade legal de efetivação automática após o encerramento do contrato de aprendizagem, mas muitas empresas da região priorizam aprendizes de bom desempenho para vagas efetivas CLT.',
      },
      {
        question: 'Se não houver vaga aberta na área após o término, esse período conta no currículo?',
        answer:
          'Sim. Tanto o Jovem Aprendiz (com registro em Carteira de Trabalho) quanto o estágio formal comprovam experiência prática real, disciplina de horário e vivência empresarial, dando vantagem clara nas próximas entrevistas.',
      },
      {
        question: 'Completar 18 anos no meio do contrato cancela a aprendizagem?',
        answer:
          'Não. A Lei da Aprendizagem abrange jovens de 14 a 24 anos incompletos (sem limite máximo de idade para pessoas com deficiência). Completar 18 anos não interrompe o contrato vigente.',
      },
    ],
  },
  {
    slug: 'contrato-determinado-safra-temporario-diferencas-direitos-clt',
    title:
      'Contrato por prazo determinado, temporário e de safra: diferenças, prazos e direitos',
    excerpt:
      'Entenda quando se aplica cada modalidade de contrato com data para terminar — muito comuns no comércio turístico e na agroindústria regional — e confira os direitos na rescisão.',
    category: 'Direitos e Contratos',
    publishedAt: '2026-12-11',
    updatedAt: '2026-12-11',
    readingTime: '7 min de leitura',
    author: 'Redação Jurídica Trabalhista RH Olímpia',
    keywords: [
      'contrato por prazo determinado clt',
      'trabalho temporario lei 6019',
      'contrato de safra direitos trabalhista',
      'diferenca temporario e experiencia',
      'rescisao contrato prazo determinado',
    ],
    sections: [
      {
        heading: 'Nem todo contrato com data de término segue as mesmas regras',
        paragraphs: [
          'Em regiões com forte movimento sazonal — como a hotelaria de férias em Olímpia e a colheita e moagem de cana-de-açúcar e citros no Norte Paulista — é frequente a contratação com prazo definido. Contudo, os direitos e os prazos mudam bastante conforme a modalidade registrada em carteira.',
        ],
      },
      {
        heading: 'Comparativo prático entre as três modalidades',
        paragraphs: [
          'Confira as características principais previstas na legislação brasileira:',
        ],
        bullets: [
          'Contrato por prazo determinado (Art. 443 da CLT): firmado diretamente pela empresa para serviço transitório ou experiência (máximo de 90 dias na experiência; máximo de 2 anos nos demais casos, com uma única prorrogação permitida);',
          'Trabalho temporário (Lei 6.019/1974): intermediado obrigatoriamente por agência de trabalho temporário autorizada para substituir empregado afastado ou atender demanda complementar extraordinária (prazo de até 180 dias, prorrogável por mais 90 dias);',
          'Contrato de safra (Lei 5.889/1973): modalidade rural vinculada às variações estacionais da atividade agrária (plantio, colheita, moagem). Termina naturalmente quando conclui o ciclo da safra comunicada na admissão.',
        ],
      },
      {
        heading: 'O que você recebe ao final do contrato ou em caso de término antecipado',
        paragraphs: [
          'Em todas as modalidades acima, o trabalhador tem direito a salário integral dos dias trabalhados, 13º salário proporcional, férias proporcionais acrescidas de 1/3 e depósito de FGTS com liberação do saldo no encerramento regular do prazo.',
          'Se o contrato por prazo determinado comum for encerrado antes da data prevista pela empresa sem justa causa, aplica-se a multa do Art. 479 da CLT (indenização correspondente à metade da remuneração que seria devida até o fim do contrato), salvo se houver cláusula assecuratória de direito recíproco de rescisão antecipada (caso em que valem aviso prévio e multa de 40% do FGTS). Já na demissão normal no último dia do prazo combinado, não há aviso prévio nem multa de 40% do FGTS.',
        ],
      },
    ],
    faq: [
      {
        question: 'O trabalhador temporário tem direito a salário igual ao do funcionário efetivo?',
        answer:
          'Sim. A Lei 6.019 garante ao trabalhador temporário remuneração equivalente à percebida pelos empregados da mesma categoria da empresa tomadora, além de mesmas condições de alimentação, atendimento médico e refeitório.',
      },
      {
        question: 'Contrato de safra dá direito a seguro-desemprego?',
        answer:
          'Se o término ocorrer apenas pelo cumprimento normal da safra prevista em contrato determinado, normalmente não se enquadra como dispensa involuntária sem justa causa para fins de seguro-desemprego, exceto em rescisão antecipada imotivada com cumprimento dos meses mínimos de carência legal.',
      },
      {
        question: 'Posso pedir demissão antes do fim do contrato determinado?',
        answer:
          'Sim, mas se o pedido de demissão antecipada gerar prejuízo comprovado ao empregador (Art. 480 da CLT), pode haver desconto proporcional limitado ao teto da indenização correspondente (ou aviso prévio se houver cláusula recíproca).',
      },
    ],
  },
  {
    slug: 'ferias-fracionadas-abono-pecuniario-regras-clt-prazos-pagamento',
    title:
      'Férias na CLT: fracionamento em até 3 períodos, venda de 10 dias e prazo de pagamento',
    excerpt:
      'Tire suas dúvidas sobre como dividir férias em até três períodos, quando é proibido iniciar o descanso, como funciona a venda de até 1/3 e em que data o valor deve cair na conta.',
    category: 'Leis Trabalhistas',
    publishedAt: '2026-12-11',
    updatedAt: '2026-12-11',
    readingTime: '7 min de leitura',
    author: 'Redação Jurídica Trabalhista RH Olímpia',
    keywords: [
      'ferias fracionadas clt regras',
      'vender 10 dias de ferias abono pecuniario',
      'prazo pagamento ferias 2 dias antes',
      'inicio das ferias antes de feriado dsr',
      'ferias vencidas em dobro clt',
    ],
    sections: [
      {
        heading: 'Como funciona a divisão das férias em até 3 períodos',
        paragraphs: [
          'Desde a Reforma Trabalhista (art. 134, § 1º da CLT), mediante concordância do empregado, as férias anuais de 30 dias podem ser usufruídas em até 3 (três) períodos distintos. Isso permite mais flexibilidade tanto para o trabalhador planejar descansos ao longo do ano quanto para o empregador organizar escalas.',
          'Contudo, o fracionamento não pode ser feito de qualquer maneira: um dos períodos não pode ser inferior a 14 dias corridos, e nenhum dos outros períodos pode ter menos de 5 dias corridos.',
        ],
        bullets: [
          'Regra dos 14 + 5 + 5: exemplo válido inclui 15 dias + 10 dias + 5 dias, ou 14 dias + 8 dias + 8 dias;',
          'Início proibido (art. 134, § 3º): é terminantemente proibido iniciar as férias nos dois dias que antecedem feriado ou dia de repouso semanal remunerado (DSR);',
          'Aviso de férias: o colaborador deve ser comunicado por escrito com pelo menos 30 dias de antecedência do início do descanso.',
        ],
      },
      {
        heading: 'Venda de 10 dias (abono pecuniário) e cálculo do pagamento',
        paragraphs: [
          'O empregado tem direito potestativo (uma decisão sua, que a empresa não pode recusar se pedida no prazo) de converter 1/3 (um terço) do período de férias em abono pecuniário — na prática, trabalhar 10 dias e descansar 20 dias, recebendo o valor equivalente aos dias trabalhados acrescido do adicional constitucional de 1/3.',
          'Atenção ao prazo: o pedido de abono pecuniário precisa ser formalizado pelo trabalhador até 15 dias antes do término do período aquisitivo (ou seja, antes de completar 1 ano de vínculo, ou conforme prazo interno mais benéfico). A empresa também não pode obrigar o funcionário a vender férias contra a vontade dele.',
        ],
      },
      {
        heading: 'Prazo de depósito na conta e férias vencidas em dobro',
        paragraphs: [
          'O artigo 145 da CLT determina que a remuneração das férias (salário do período + 1/3 constitucional + eventual abono pecuniário) seja depositada na conta do trabalhador até 2 (dois) dias antes do início do respectivo período de gozo.',
          'Além disso, após completar 12 meses de trabalho (período aquisitivo), a empresa dispõe dos 12 meses seguintes (período concessivo) para conceder o descanso. Caso esse segundo prazo expire sem a concessão das férias, a empresa fica obrigada a pagar a remuneração respectiva em dobro (art. 137 da CLT).',
        ],
      },
    ],
    faq: [
      {
        question: 'Se eu tiver faltas sem justificativa no ano, perco dias de férias?',
        answer:
          'Sim. Conforme o artigo 130 da CLT, até 5 faltas injustificadas mantêm os 30 dias integrais; de 6 a 14 faltas reduzem para 24 dias; de 15 a 23 faltas reduzem para 18 dias; e de 24 a 32 faltas reduzem para 12 dias (acima de 32 faltas injustificadas no período aquisitivo, perde-se o direito às férias).',
      },
      {
        question: 'Posso começar as férias numa sexta-feira se minha folga fixa é sábado e domingo?',
        answer:
          'Não. Sexta-feira está a menos de dois dias do seu repouso semanal remunerado (sábado/domingo), violando o § 3º do art. 134 da CLT. O início deve ocorrer normalmente entre segunda e quarta-feira (desde que não haja feriado na quarta, quinta ou sexta).',
      },
      {
        question: 'Quem trabalha em meio período tem menos dias de férias?',
        answer:
          'Não mais. Após a Reforma Trabalhista, empregados em regime de tempo parcial também têm direito a até 30 dias de férias proporcionais às eventuais faltas injustificadas.',
      },
    ],
  },
  {
    slug: 'checklist-legal-admissao-onboarding-eSocial-primeiro-dia-colaborador',
    title:
      'Checklist completo de admissão sem erros: eSocial, exame admissional e primeiros 30 dias',
    excerpt:
      'Evite multas trabalhistas e desistências logo na primeira semana. Confira o passo a passo obrigatório de admissão no eSocial e integração prática para empresas de Olímpia e região.',
    category: 'Para Empresas',
    publishedAt: '2026-12-11',
    updatedAt: '2026-12-11',
    readingTime: '8 min de leitura',
    author: 'Consultoria de Carreira RH Olímpia',
    keywords: [
      'checklist admissao funcionario esocial',
      'evento s2200 prazo antes inicio',
      'exame admissional antes trabalhar',
      'integracao novos funcionarios onboarding',
      'rotatividade primeiros 30 dias',
    ],
    sections: [
      {
        heading: 'Obrigação nº 1 antes de vestir o uniforme: ASO e envio do evento S-2200 no eSocial',
        paragraphs: [
          'Um dos erros mais caros em pequenas e médias empresas é chamar o novo colaborador para "começar amanhã e depois resolver os papéis com a contabilidade". Pela legislação vigente, o empregado jamais deve iniciar qualquer atividade na empresa sem ter realizado previamente o Exame Médico Admissional (ASO) com parecer de apto para a função.',
          'Além disso, a admissão precisa ser transmitida ao eSocial (evento S-2200 completo ou S-2190 preliminar) até o dia imediatamente anterior ao início efetivo da prestação de serviços (regra D-1). O descumprimento sujeita o empregador a autuações automáticas por registro fora do prazo.',
        ],
        bullets: [
          'Solicite com antecedência CPF, nome completo, data de nascimento, endereço, dados bancários e declaração de dependentes;',
          'Agende e arquive o ASO admissional com data igual ou anterior ao primeiro dia de trabalho;',
          'Recolha a assinatura no termo de opção do Vale-Transporte (e no contrato de experiência antes do início das atividades);',
          'Registre a entrega de uniformes e Equipamentos de Proteção Individual (EPIs) com assinatura datada em ficha própria.',
        ],
      },
      {
        heading: 'Primeiro dia acolhedor reduz desistências precoces',
        paragraphs: [
          'Grande parte da rotatividade em comércios, restaurantes e empresas de serviços acontece ainda nos primeiros 15 dias porque o recém-contratado se sente perdido ou sem saber quem procurar quando surge uma dúvida.',
          'Prepare antecipadamente o local de trabalho, apresente o novo membro para toda a equipe de turno, informe onde ficam vestiário, refeitório e relógio de ponto, e designe um colega experiente como padrinho na primeira semana.',
        ],
      },
      {
        heading: 'Acompanhamento de 15 e 30 dias durante o contrato de experiência',
        paragraphs: [
          'Não espere o 45º ou o 90º dia para dar retorno ao novo colaborador. Programe duas conversas rápidas e objetivas: uma aos 15 dias para checar adaptação à rotina e ergonomia, e outra aos 30 dias para alinhar metas claras de desempenho.',
          'Esse acompanhamento simples reduz drasticamente pedidos de demissão surpresa na experiência e fortalece a confiança mútua desde o início da relação de trabalho.',
        ],
      },
    ],
    faq: [
      {
        question: 'Posso enviar os documentos para a contabilidade na segunda-feira se o funcionário começou no sábado?',
        answer:
          'Não é recomendado e viola o prazo legal. O evento S-2200 (ou registro preliminar S-2190) deve ser transmitido ao eSocial até o dia anterior ao início do trabalho, inclusive para admissões em finais de semana.',
      },
      {
        question: 'Ainda é necessário pedir a Carteira de Trabalho física em papel?',
        answer:
          'Não. A Carteira de Trabalho Digital substitui a física na imensa maioria das contratações, sendo o registro lançado eletronicamente pelo eSocial usando o CPF do trabalhador.',
      },
      {
        question: 'Qual a duração máxima recomendada para o primeiro período do contrato de experiência?',
        answer:
          'O prazo total máximo legal é de 90 dias (podendo ser dividido em até dois períodos, como 45 + 45 dias ou 30 + 60 dias). Sempre entregue uma via assinada ao colaborador na admissão.',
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

const BUILTIN_ARTICLE_CUTOFF_ISO = '2026-12-10T16:00:00.000Z';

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
    const slugKey = cloud.slug.toLowerCase();
    const existingBase = bySlug.get(slugKey);
    const hasCustomCover = isSafeBlogCoverImageUrl(cloud.coverImage);
    const isLegacyPreRewriteOverride =
      Boolean(existingBase) &&
      cloud.published !== false &&
      (!cloud.hasFaqField ||
        (Boolean(cloud.cloudUpdatedAt) && cloud.cloudUpdatedAt! < BUILTIN_ARTICLE_CUTOFF_ISO));

    if (isLegacyPreRewriteOverride) {
      if (hasCustomCover && existingBase) {
        bySlug.set(slugKey, {
          ...existingBase,
          coverImage: String(cloud.coverImage).trim(),
          isCloudSaved: true,
          cloudUpdatedAt: cloud.cloudUpdatedAt,
        });
      }
      continue;
    }

    bySlug.set(slugKey, {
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
