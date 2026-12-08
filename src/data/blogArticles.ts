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
  'Para Empresas',
];

export const BLOG_ARTICLES: BlogArticle[] = [
  {
    slug: 'como-fazer-curriculo-campeao-olimpia',
    title: 'Como montar um currículo completo que chama atenção dos recrutadores em Olímpia e região',
    excerpt:
      'Guia passo a passo atualizado para estruturar dados de contato, objetivo profissional, experiências, competências, cursos e diferenciais locais sem cometer erros que eliminam sua candidatura na triagem.',
    category: 'Currículo',
    publishedAt: '2026-03-10',
    updatedAt: '2026-12-08',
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
    publishedAt: '2026-03-14',
    updatedAt: '2026-12-08',
    readingTime: '8 min de leitura',
    author: 'Equipe Editorial RH Olímpia',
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
    publishedAt: '2026-03-19',
    updatedAt: '2026-12-08',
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
    publishedAt: '2026-03-23',
    updatedAt: '2026-12-08',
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
    publishedAt: '2026-03-27',
    updatedAt: '2026-12-08',
    readingTime: '8 min de leitura',
    author: 'Equipe Editorial RH Olímpia',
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
    publishedAt: '2026-03-31',
    updatedAt: '2026-12-08',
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
    publishedAt: '2026-04-06',
    updatedAt: '2026-12-08',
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
    publishedAt: '2026-04-12',
    updatedAt: '2026-12-08',
    readingTime: '9 min de leitura',
    author: 'Equipe Editorial RH Olímpia',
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
    publishedAt: '2026-04-18',
    updatedAt: '2026-12-08',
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
    publishedAt: '2026-04-24',
    updatedAt: '2026-12-08',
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
    publishedAt: '2026-04-28',
    updatedAt: '2026-12-08',
    readingTime: '10 min de leitura',
    author: 'Equipe Editorial RH Olímpia',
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
    publishedAt: '2026-05-04',
    updatedAt: '2026-12-08',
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
    publishedAt: '2026-05-10',
    updatedAt: '2026-12-08',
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
    publishedAt: '2026-05-16',
    updatedAt: '2026-12-08',
    readingTime: '8 min de leitura',
    author: 'Equipe Editorial RH Olímpia',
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
    publishedAt: '2026-05-22',
    updatedAt: '2026-12-08',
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
    publishedAt: '2026-05-28',
    updatedAt: '2026-12-08',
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
    publishedAt: '2026-06-03',
    updatedAt: '2026-12-08',
    readingTime: '9 min de leitura',
    author: 'Equipe Editorial RH Olímpia',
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
    publishedAt: '2026-06-10',
    updatedAt: '2026-12-08',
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

const BUILTIN_ARTICLE_CUTOFF_ISO = '2026-12-08T18:16:00.000Z';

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
    const isLegacyPreRewriteOverride =
      Boolean(existingBase) &&
      cloud.published !== false &&
      (!cloud.hasFaqField ||
        (Boolean(cloud.cloudUpdatedAt) && cloud.cloudUpdatedAt! < BUILTIN_ARTICLE_CUTOFF_ISO));

    if (isLegacyPreRewriteOverride) {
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
