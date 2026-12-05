import type {
  ApplicationStatus,
  ContractType,
  CourseItem,
  DeliveryChannelStatus,
  EducationItem,
  EmployerResumeControl,
  EmployerResumeStage,
  ExperienceItem,
  JobCategory,
  JobStatus,
  ResumeRecord,
  WorkModality,
} from '../types';

export const CITY_OPTIONS = [
  'Todas',
  'Olímpia',
  'Barretos',
  'Bebedouro',
  'Catanduva',
  'Guaraci',
  'Guaíra',
  'Monte Alto',
  'Monte Azul Paulista',
  'Pirangi',
  'Santa Adélia',
  'São José do Rio Preto',
  'Severínia',
  'Taquaritinga',
  'Viradouro',
] as const;

export const CATEGORY_OPTIONS: readonly ('Todas' | JobCategory)[] = [
  'Todas',
  'Frente de Caixa',
  'Reposição & Mercearia',
  'Açougue & Peixaria',
  'Padaria & Confeitaria',
  'Hortifrúti & FLV',
  'Logística & CD',
  'Administrativo & RH',
  'Liderança & Gerência',
  'Tecnologia & Manutenção',
];

export const CONTRACT_OPTIONS: readonly ('Todos' | ContractType)[] = [
  'Todos',
  'CLT',
  'Temporário',
  'Estágio',
  'PJ',
  'Jovem Aprendiz',
];

export const MODALITY_OPTIONS: readonly ('Todas' | WorkModality)[] = [
  'Todas',
  'Presencial',
  'Híbrido',
  'Remoto',
];

export const EMPLOYER_STAGE_OPTIONS: readonly EmployerResumeStage[] = [
  'Novo',
  'Pré-selecionado',
  'Em entrevista',
  'Banco de reserva',
  'Contratado',
  'Descartado',
];

export const EDUCATION_LEVEL_OPTIONS = [
  'Ensino Fundamental incompleto',
  'Ensino Fundamental completo',
  'Ensino Médio incompleto',
  'Ensino Médio completo',
  'Curso Técnico',
  'Ensino Superior incompleto',
  'Ensino Superior completo',
  'Pós-graduação / MBA',
] as const;

export const EXPERIENCE_LEVEL_OPTIONS = [
  'Primeiro emprego / Jovem Aprendiz',
  'Júnior (até 2 anos)',
  'Pleno (2 a 5 anos)',
  'Sênior (acima de 5 anos)',
  'Liderança / Encarregado / Gerente',
] as const;

export const AVAILABILITY_OPTIONS = [
  'Imediata',
  'Período da Manhã',
  'Período da Tarde',
  'Período da Noite / Fechamento',
  'Escala 6x1 (finais de semana e feriados)',
  'Horário comercial',
  'A combinar',
] as const;

export const TRANSPORT_OPTIONS = [
  'Transporte público',
  'Veículo próprio (moto/carro)',
  'Bicicleta / A pé',
  'A combinar',
] as const;

export function formatRelativeDate(isoDate: string): string {
  const created = new Date(isoDate).getTime();
  const now = Date.now();
  const diffDays = Math.max(0, Math.floor((now - created) / (1000 * 60 * 60 * 24)));

  if (diffDays === 0) return 'Publicada hoje';
  if (diffDays === 1) return 'Publicada há 1 dia';
  return `Publicada há ${diffDays} dias`;
}

export function formatShortDate(isoDate: string): string {
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function formatDateTimePtBr(isoDate: string): string {
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return 'Agora';
  return d.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getChannelStatusMeta(status: DeliveryChannelStatus): {
  label: string;
  textClass: string;
} {
  switch (status) {
    case 'enviado':
      return { label: 'Enviado', textClass: 'text-emerald-700 font-semibold' };
    case 'falha':
      return { label: 'Falha no envio', textClass: 'text-rose-700 font-semibold' };
    case 'desativado':
      return { label: 'Desativado', textClass: 'text-slate-400 font-medium' };
    case 'pendente':
    default:
      return { label: 'Aguardando provedor', textClass: 'text-amber-700 font-semibold' };
  }
}

export function getApplicationStatusMeta(status: ApplicationStatus): {
  label: string;
  textClass: string;
} {
  switch (status) {
    case 'Selecionado':
      return { label: 'Selecionado', textClass: 'text-emerald-700 font-semibold' };
    case 'Entrevista':
      return { label: 'Entrevista agendada', textClass: 'text-blue-800 font-semibold' };
    case 'Em análise':
      return { label: 'Em análise pelo RH', textClass: 'text-amber-700 font-medium' };
    case 'Não selecionado':
      return { label: 'Não selecionado', textClass: 'text-slate-500 font-medium' };
    case 'Recebido':
    default:
      return { label: 'Currículo recebido', textClass: 'text-slate-700 font-medium' };
  }
}

export function getJobStatusMeta(status: JobStatus): {
  label: string;
  textClass: string;
  cardClass: string;
  rowClass: string;
} {
  switch (status) {
    case 'Ativa':
      return {
        label: 'Em aberto',
        textClass: 'text-emerald-700 font-semibold',
        cardClass:
          'bg-emerald-50/25 border-emerald-200 border-t-2 border-t-emerald-600 hover:border-emerald-300',
        rowClass: 'bg-emerald-50/20 hover:bg-emerald-50/40',
      };
    case 'Pausada':
      return {
        label: 'Pausada',
        textClass: 'text-amber-700 font-semibold',
        cardClass:
          'bg-amber-50/25 border-amber-200 border-t-2 border-t-amber-500 hover:border-amber-300',
        rowClass: 'bg-amber-50/20 hover:bg-amber-50/40',
      };
    case 'Preenchida':
      return {
        label: 'Preenchida',
        textClass: 'text-indigo-700 font-semibold',
        cardClass:
          'bg-indigo-50/25 border-indigo-200 border-t-2 border-t-indigo-600 hover:border-indigo-300',
        rowClass: 'bg-indigo-50/20 hover:bg-indigo-50/40',
      };
    case 'Encerrada':
      return {
        label: 'Concluída',
        textClass: 'text-rose-700 font-semibold',
        cardClass:
          'bg-rose-50/25 border-rose-200 border-t-2 border-t-rose-600 hover:border-rose-300',
        rowClass: 'bg-rose-50/20 hover:bg-rose-50/40',
      };
  }
}

export function computeResumeCompleteness(r: {
  fullName: string;
  email: string;
  phone: string;
  birthDate?: string;
  neighborhood?: string;
  desiredRole: string;
  educationLevel?: string;
  summary: string;
  skills: string[];
  experiences: ExperienceItem[];
  education: EducationItem[];
  courses?: CourseItem[];
}): number {
  let score = 0;
  if ((r.fullName || '').trim()) score += 10;
  if ((r.email || '').trim() && (r.phone || '').trim()) score += 10;
  if ((r.birthDate || '').trim() || (r.neighborhood || '').trim()) score += 5;
  if ((r.desiredRole || '').trim()) score += 15;
  if ((r.educationLevel || '').trim()) score += 10;
  if ((r.summary || '').trim().length >= 20) score += 15;
  if ((r.skills || []).length >= 2) score += 15;
  if ((r.experiences || []).some((e) => e.role.trim() && e.company.trim())) score += 10;
  if (
    (r.education || []).some((ed) => ed.course.trim()) ||
    (r.courses || []).some((c) => c.name.trim())
  ) {
    score += 10;
  }
  return Math.min(100, score);
}

export function getResumeCompletenessMeta(percent: number): {
  label: string;
  textClass: string;
  barClass: string;
  trackClass: string;
  surfaceClass: string;
} {
  if (percent >= 80) {
    return {
      label: percent === 100 ? 'Completo' : 'Ótimo preenchimento',
      textClass: 'text-emerald-700',
      barClass: 'bg-emerald-600',
      trackClass: 'bg-emerald-100',
      surfaceClass: 'bg-emerald-50/60 border-emerald-200',
    };
  }
  if (percent >= 40) {
    return {
      label: 'Preenchimento parcial',
      textClass: 'text-amber-700',
      barClass: 'bg-amber-500',
      trackClass: 'bg-amber-100',
      surfaceClass: 'bg-amber-50/60 border-amber-200',
    };
  }
  return {
    label: 'Preenchimento inicial',
    textClass: 'text-red-700',
    barClass: 'bg-red-600',
    trackClass: 'bg-red-100',
    surfaceClass: 'bg-red-50/60 border-red-200',
  };
}

export function getEmployerStageMeta(stage: EmployerResumeStage): {
  label: string;
  textClass: string;
} {
  switch (stage) {
    case 'Contratado':
      return { label: 'Contratado', textClass: 'text-emerald-700 font-semibold' };
    case 'Em entrevista':
      return { label: 'Em entrevista', textClass: 'text-blue-800 font-semibold' };
    case 'Pré-selecionado':
      return { label: 'Pré-selecionado', textClass: 'text-indigo-700 font-semibold' };
    case 'Banco de reserva':
      return { label: 'Banco de reserva', textClass: 'text-amber-700 font-medium' };
    case 'Descartado':
      return { label: 'Descartado', textClass: 'text-slate-500 font-medium' };
    case 'Novo':
    default:
      return { label: 'Novo no banco', textClass: 'text-slate-700 font-medium' };
  }
}

export function isMobileDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile/i.test(
    navigator.userAgent
  );
}

export function formatWhatsAppHref(phone: string, message?: string): string | null {
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 10) return null;
  const normalized = digits.startsWith('55') ? digits : `55${digits}`;
  const params = new URLSearchParams({ phone: normalized });
  if (message && message.trim()) {
    params.set('text', message.trim());
  }
  const baseUrl = isMobileDevice()
    ? 'https://api.whatsapp.com/send'
    : 'https://web.whatsapp.com/send';
  return `${baseUrl}?${params.toString()}`;
}

export function exportResumesToCsv(
  resumes: ResumeRecord[],
  controlsByResumeId: Map<string, EmployerResumeControl>,
  filenamePrefix = 'curriculos-iquegami-supermercados'
): void {
  const escapeCsv = (val: string) => `"${(val || '').replace(/"/g, '""')}"`;
  const headers = [
    'Nome Completo',
    'Data de Nascimento',
    'Cargo Desejado',
    'Setores de Interesse',
    'Nível de Experiência',
    'Escolaridade',
    'Loja / Unidade Preferida',
    'Pretensão Salarial',
    'Cidade',
    'Bairro',
    'Endereço',
    'Telefone',
    'Tel. Recado',
    'E-mail',
    'CNH',
    'Locomoção',
    'Disponibilidade',
    'PCD',
    'Competências',
    'Etapa da Empresa',
    'Favorito',
    'Observações RH',
  ];

  const rows = resumes.map((r) => {
    const ctrl = controlsByResumeId.get(r.id);
    return [
      r.fullName,
      r.birthDate ?? '',
      r.desiredRole || r.label,
      (r.desiredDepartments ?? []).join('; '),
      r.experienceLevel || '',
      r.educationLevel ?? '',
      r.preferredStoreUnit ?? '',
      r.salaryExpectation ?? '',
      r.city,
      r.neighborhood,
      r.address ?? '',
      r.phone,
      r.secondaryPhone ?? '',
      r.email,
      r.hasDriversLicense,
      r.hasOwnTransport ?? '',
      r.availability,
      r.isPcd ? `Sim${r.pcdDetails ? ` (${r.pcdDetails})` : ''}` : 'Não',
      r.skills.join('; '),
      ctrl?.stage ?? 'Novo',
      ctrl?.favorite ? 'Sim' : 'Não',
      ctrl?.note ?? '',
    ]
      .map(escapeCsv)
      .join(',');
  });

  const csvContent = '\uFEFF' + [headers.map(escapeCsv).join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `${filenamePrefix}-${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
