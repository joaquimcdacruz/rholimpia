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
    readingTime: '8 min de leitura',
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
        heading: '1. Títulos objetivos e localização exata multiplicam candidaturas qualificadas',
        paragraphs: [
          'Muitas empresas perdem ótimos profissionais porque publicam a vaga com códigos internos como "Assistente II", "Colaborador Geral" ou "Analista Pleno" sem especificar a área. Candidatos pesquisam no Google e no mural do portal pelo nome real do cargo.',
          'Prefira títulos claros e diretos, como "Auxiliar Administrativo — Faturamento", "Operador de Caixa — Supermercado" ou "Recepcionista de Hotel — Turno Tarde". Informe também cidade e bairro de atuação no formulário do portal para que o candidato avalie a viabilidade de deslocamento antes mesmo de se inscrever.',
        ],
        bullets: [
          'Evite termos vagos como "Vaga urgente venha conferir" no título — isso reduz a confiança e prejudica buscas orgânicas.',
          'Se a empresa atuar em mais de uma loja ou unidade em Olímpia ou cidades vizinhas, selecione a unidade correta ou especifique no texto.',
        ],
      },
      {
        heading: '2. Separe requisitos obrigatórios de diferenciais desejáveis',
        paragraphs: [
          'Quando o anúncio mistura exigências eliminatórias com conhecimentos que seriam apenas um bônus, acontecem dois problemas opostos: candidatos muito bons deixam de se aplicar por não terem um item secundário, ou candidatos sem o básico se inscrevem lotando a caixa de entrada.',
          'Divida claramente em dois blocos: "O que é indispensável" (ex.: CNH B definitiva, disponibilidade para escala 6x1, Ensino Médio completo) e "Diferenciais que valorizamos" (ex.: experiência em hotelaria, noções de Excel, residência próxima ao centro).',
        ],
        bullets: [
          'Descreva de 4 a 6 atividades reais da rotina diária para alinhar expectativas e evitar pedidos de demissão na primeira semana.',
          'Informe com clareza se a vaga aceita pessoas sem experiência prévia ou em busca do primeiro emprego.',
        ],
      },
      {
        heading: '3. Transparência sobre faixa salarial, jornada e benefícios reduz faltas',
        paragraphs: [
          'Anúncios sem horário de trabalho definido e sem menção a benefícios geram alto volume de perguntas repetidas e desmarques de última hora na entrevista quando o candidato descobre a escala real.',
          'Sempre que possível, informe a faixa salarial exata (ou piso da categoria) junto com benefícios como vale-alimentação, vale-transporte, comissões, convênio médico, refeição no local ou bonificações por metas. Transparência atrai profissionais realmente comprometidos com as condições da vaga.',
        ],
      },
      {
        heading: '4. Agilidade na triagem e comunicação respeitosa pelo painel',
        paragraphs: [
          'No mercado regional, bons profissionais costumam estar participando de 2 ou 3 seleções ao mesmo tempo. Empresas que analisam os currículos recebidos nos primeiros 2 a 3 dias e agendam conversa rápida pelo WhatsApp fecham contratações muito mais rápido.',
          'Pelo Painel da Empresa no RH Olímpia, você visualiza todos os candidatos ordenados por vaga, movimenta cada perfil entre as etapas do funil (Novo, Em análise, Entrevista, Contratado ou Não selecionado), registra observações internas da equipe e envia convites pelo WhatsApp mantendo um histórico organizado.',
        ],
        bullets: [
          'Mantenha o status das vagas sempre atualizado: pause ou encerre a vaga assim que a contratação for concluída para evitar frustração dos candidatos.',
          'Complete a página pública da sua empresa com logotipo, foto de capa, ramo de atuação e breve descrição — perfis completos passam muito mais credibilidade.',
          'Dê retorno aos candidatos entrevistados mesmo em caso de negativa; isso fortalece a marca empregadora da sua empresa na cidade.',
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
