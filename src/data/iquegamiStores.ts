export interface IquegamiStore {
  number: number;
  name: string;
  city: string;
  address: string;
  neighborhood: string;
  cep: string;
}

export const PORTAL_BRAND = {
  name: 'RH Olímpia',
  legalName: 'RH Olímpia — Portal de Empresas & Oportunidades',
  slogan: 'Conectando empresas e talentos em Olímpia e região',
  website: 'https://rholimpia.com.br',
  contactEmail: 'contato@rholimpia.com.br',
  logoPath: '/assets/aistudio/Logo_RH_Portal_Ol_mpia_em_Azul_e_Teal_a2d57807.png',
  iconPath: '/assets/aistudio/Logo_RH_Portal_Ol_mpia_em_Azul_e_Teal_a2d57807.png',
};

export const IQUEGAMI_BRAND = {
  name: 'Iquegami Supermercados',
  legalName: 'Supermercado Iquegami Ltda.',
  cnpj: '01.915.625/0001-46',
  contactEmail: 'joaquimcarlosdacruz@gmail.com',
  slogan: 'Tudo aqui é feito para você!',
  foundedYear: 1965,
  employeesCount: '2.700+',
  storesCount: 23,
  citiesCount: 12,
  website: 'https://iquegami.com.br/',
  careersUrl: 'https://iquegami.com.br/trabalhe-conosco/',
  seniorPortalUrl:
    'https://platform.senior.com.br/hcmrs/hcm/curriculo/?tenant=iquegamicombr&tenantdomain=iquegami.com.br#!/login/register',
  logoPath: '/assets/aistudio/logo-rodape_03368b76.png',
  heroIllustrationPath: '/assets/aistudio/20240327133829_c56cb409.jpg',
};

export const PORTAL_REGIONAL_CITIES = [
  'Olímpia',
  'Severínia',
  'Guaraci',
  'Cajobi',
  'Bebedouro',
  'Barretos',
  'Catanduva',
  'São José do Rio Preto',
] as const;

export const PORTAL_REGIONAL_CITIES_COUNT = PORTAL_REGIONAL_CITIES.length;

export const KNOWN_COMPANY_DESCRIPTIONS: Record<string, string> = {
  'rh olímpia':
    'Hub oficial de recrutamento e seleção de Olímpia e região, conectando talentos locais a vagas operacionais, comerciais, administrativas e de serviços junto a empresas parceiras do noroeste paulista.',
  'iquegami supermercados':
    'Rede supermercadista fundada em Olímpia em 1965, com 23 lojas distribuídas em 12 cidades do interior paulista e mais de 2.700 colaboradores nas áreas de frente de caixa, perecíveis, logística e gestão.',
  'supermercados iquegami':
    'Rede supermercadista fundada em Olímpia em 1965, com 23 lojas distribuídas em 12 cidades do interior paulista e mais de 2.700 colaboradores nas áreas de frente de caixa, perecíveis, logística e gestão.',
  'tropicalia terra e mar':
    'Restaurante gastronômico em Olímpia especializado em culinária contemporânea de carnes e frutos do mar, com equipe estruturada de cozinha, salão, atendimento e bar.',
};

export function resolveCompanyDescription(companyName: string, rawDescription?: string | null): string {
  const trimmed = String(rawDescription || '').trim();
  const isGeneric =
    !trimmed ||
    trimmed.toLowerCase() === 'empresa cadastrada no portal rh olímpia.' ||
    trimmed.toLowerCase() === 'empresa cadastrada no portal rh olímpia';

  if (!isGeneric) return trimmed;

  const normalized = companyName.trim().toLowerCase();
  for (const [key, richDesc] of Object.entries(KNOWN_COMPANY_DESCRIPTIONS)) {
    if (normalized === key || normalized.includes(key)) {
      return richDesc;
    }
  }
  return trimmed || 'Empresa ativa no Portal RH Olímpia contratando profissionais da região.';
}

export function getCompanyLogo(companyName: string): string | null {
  const normalized = companyName.trim().toLowerCase();
  if (normalized.includes('iquegami')) {
    return IQUEGAMI_BRAND.logoPath;
  }
  return null;
}

export const IQUEGAMI_STORES: IquegamiStore[] = [
  {
    number: 1,
    name: 'Loja 1 — Olímpia',
    city: 'Olímpia',
    address: 'Av. Dep. Waldemar Lopes Ferraz, nº 305',
    neighborhood: 'Patrimônio de São João Batista',
    cep: '15400-021',
  },
  {
    number: 2,
    name: 'Loja 2 — Guaraci',
    city: 'Guaraci',
    address: 'Rua José Correia da Silva, nº 701',
    neighborhood: 'Centro',
    cep: '15420-000',
  },
  {
    number: 3,
    name: 'Loja 3 — Bebedouro',
    city: 'Bebedouro',
    address: 'Av. São Francisco, nº 105',
    neighborhood: 'Vila Cícero de Carvalho',
    cep: '14702-080',
  },
  {
    number: 4,
    name: 'Loja 4 — Olímpia',
    city: 'Olímpia',
    address: 'Av. Manoel Zanin, nº 500',
    neighborhood: 'Jardim Santa Efigênia',
    cep: '15405-010',
  },
  {
    number: 5,
    name: 'Loja 5 — Monte Azul Paulista',
    city: 'Monte Azul Paulista',
    address: 'Rua São João, nº 50',
    neighborhood: 'Centro',
    cep: '14730-000',
  },
  {
    number: 6,
    name: 'Loja 6 — Severínia',
    city: 'Severínia',
    address: 'Rua Profª. Nair de Almeida, nº 988',
    neighborhood: 'Centro',
    cep: '14735-000',
  },
  {
    number: 7,
    name: 'Loja 7 — Bebedouro',
    city: 'Bebedouro',
    address: 'Rua Carlos Bray, nº 591',
    neighborhood: 'Residencial Centenário',
    cep: '14711-446',
  },
  {
    number: 8,
    name: 'Loja 8 — Olímpia',
    city: 'Olímpia',
    address: 'Rua Francisco Luciano Zanetti, nº 44',
    neighborhood: 'Residencial Harmonia',
    cep: '15407-702',
  },
  {
    number: 9,
    name: 'Loja 9 — Monte Azul Paulista',
    city: 'Monte Azul Paulista',
    address: 'Rua Abel Joaquim Conceição, nº 40',
    neighborhood: 'Centro',
    cep: '14730-000',
  },
  {
    number: 10,
    name: 'Loja 10 — Catanduva',
    city: 'Catanduva',
    address: 'Av. São Vicente de Paulo, nº 460',
    neighborhood: 'Parque Iracema',
    cep: '15809-145',
  },
  {
    number: 11,
    name: 'Loja 11 — Santa Adélia',
    city: 'Santa Adélia',
    address: 'Rua Ruy Barbosa, nº 401',
    neighborhood: 'Centro',
    cep: '15950-000',
  },
  {
    number: 12,
    name: 'Loja 12 — Catanduva',
    city: 'Catanduva',
    address: 'Rua 24 de Fevereiro, nº 911',
    neighborhood: 'Centro',
    cep: '15801-200',
  },
  {
    number: 13,
    name: 'Loja 13 — Taquaritinga',
    city: 'Taquaritinga',
    address: 'Rua Domingos Calderazzo, nº 150',
    neighborhood: 'Centro',
    cep: '15902-104',
  },
  {
    number: 14,
    name: 'Loja 14 — Bebedouro',
    city: 'Bebedouro',
    address: 'Rua Dr. Brandão Veras, nº 2009',
    neighborhood: 'Jardim Esplanada',
    cep: '14700-765',
  },
  {
    number: 15,
    name: 'Loja 15 — Olímpia',
    city: 'Olímpia',
    address: 'Av. Harry Giannecchini, nº 266',
    neighborhood: 'Jardim Toledo',
    cep: '15400-403',
  },
  {
    number: 16,
    name: 'Loja 16 — Olímpia',
    city: 'Olímpia',
    address: 'Rua David de Oliveira, nº 955',
    neighborhood: 'Patrimônio de São João Batista',
    cep: '15400-083',
  },
  {
    number: 17,
    name: 'Loja 17 — Olímpia',
    city: 'Olímpia',
    address: 'Rua Doutor Otávio Lopez Ferraz, nº 464',
    neighborhood: 'Bairro São José',
    cep: '15400-142',
  },
  {
    number: 18,
    name: 'Loja 18 — Pirangi',
    city: 'Pirangi',
    address: 'Av. da Saudade, nº 777',
    neighborhood: 'Centro',
    cep: '15820-009',
  },
  {
    number: 19,
    name: 'Loja 19 — Guaíra',
    city: 'Guaíra',
    address: 'Avenida 21, nº 827',
    neighborhood: 'Centro',
    cep: '14790-000',
  },
  {
    number: 20,
    name: 'Loja 20 — Catanduva',
    city: 'Catanduva',
    address: 'Rua XV de Novembro, nº 545',
    neighborhood: 'São Francisco',
    cep: '15806-060',
  },
  {
    number: 21,
    name: 'Loja 21 — Monte Alto',
    city: 'Monte Alto',
    address: 'Rua Dr. Raul da Rocha Medeiros, nº 1692',
    neighborhood: 'Centro',
    cep: '15910-000',
  },
  {
    number: 22,
    name: 'Loja 22 — Bebedouro',
    city: 'Bebedouro',
    address: 'Alameda Guarujá, nº 100',
    neighborhood: 'Jardim Cláudia',
    cep: '14708-190',
  },
  {
    number: 23,
    name: 'Loja 23 — Viradouro',
    city: 'Viradouro',
    address: 'Rua Gabriel Custódio, nº 362',
    neighborhood: 'Centro',
    cep: '14740-000',
  },
];
