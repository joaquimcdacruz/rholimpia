export type ContractType =
  | 'CLT'
  | 'Temporário'
  | 'Estágio'
  | 'PJ'
  | 'Jovem Aprendiz';

export type WorkModality = 'Presencial' | 'Híbrido' | 'Remoto';

export type JobStatus = 'Ativa' | 'Pausada' | 'Preenchida' | 'Encerrada';

export type JobPlanTier = 'Gratuito' | 'Destaque 15d' | 'Patrocinado 30d';

export type ApplicationStatus =
  | 'Recebido'
  | 'Em análise'
  | 'Entrevista'
  | 'Selecionado'
  | 'Não selecionado';

export type PresetJobCategory =
  | 'Frente de Caixa'
  | 'Reposição & Mercearia'
  | 'Açougue & Peixaria'
  | 'Padaria & Confeitaria'
  | 'Hortifrúti & FLV'
  | 'Logística & CD'
  | 'Administrativo & RH'
  | 'Liderança & Gerência'
  | 'Tecnologia & Manutenção';

export type JobCategory = PresetJobCategory | (string & {});

export interface Job {
  id: string;
  title: string;
  company: string;
  companySector: string;
  companyVerified: boolean;
  employerId?: string;
  companyLogoUrl?: string;
  companyProfilePhotoUrl?: string;
  createdByUid?: string;
  hiringCompany?: string;
  isThirdPartyAnnouncement?: boolean;
  vacanciesCount?: number;
  city: string;
  neighborhood: string;
  category: JobCategory;
  contractType: ContractType;
  modality: WorkModality;
  schedule: string;
  salaryMin: number | null;
  salaryMax: number | null;
  salaryDisplay: string;
  benefits: string[];
  description: string;
  requirements: string[];
  responsibilities: string[];
  screeningQuestions?: string[];
  status: JobStatus;
  featured: boolean;
  planTier: JobPlanTier;
  createdAt: string;
  expiresAt: string;
  applicantsCount: number;
  viewsCount: number;
  sourceUrl?: string;
  sourceKey?: string;
}

export interface ScreeningAnswer {
  question: string;
  answer: string;
}

export interface InterviewDetails {
  date: string;
  time: string;
  location: string;
  notes?: string;
}

export interface JobUpdatePayload {
  title: string;
  companySector: string;
  hiringCompany?: string;
  isThirdPartyAnnouncement?: boolean;
  vacanciesCount?: number;
  expiresAt?: string;
  city: string;
  neighborhood: string;
  category: JobCategory;
  contractType: ContractType;
  modality: WorkModality;
  schedule: string;
  salaryMin: number | null;
  salaryMax: number | null;
  salaryDisplay: string;
  benefits: string[];
  description: string;
  requirements: string[];
  responsibilities: string[];
  screeningQuestions?: string[];
  planTier: JobPlanTier;
  status: JobStatus;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  period: string;
  description: string;
}

export interface EducationItem {
  id: string;
  course: string;
  institution: string;
  year: string;
  status?: string;
}

export interface CourseItem {
  id: string;
  name: string;
  institution: string;
  hours: string;
  year: string;
}

export interface LanguageItem {
  id: string;
  language: string;
  level: string;
}

export type ResumeVisibility = 'Público' | 'Privado';
export type ResumeReviewStatus = 'Disponível' | 'Em processo' | 'Contratado';
export type EmployerResumeStage =
  | 'Novo'
  | 'Pré-selecionado'
  | 'Em entrevista'
  | 'Banco de reserva'
  | 'Contratado'
  | 'Descartado';

export interface CandidateProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  city: string;
  neighborhood: string;
  desiredRole: string;
  experienceLevel: string;
  summary: string;
  skills: string[];
  experiences: ExperienceItem[];
  education: EducationItem[];
  availability: string;
  hasDriversLicense: string;
  savedJobIds?: string[];
  alertActive?: boolean;
  alertCategories?: JobCategory[];
  notifyEmail?: boolean;
  notifyWhatsapp?: boolean;
  updatedAt: string;
}

export interface ResumeRecord {
  id: string;
  candidateId: string;
  label: string;
  fullName: string;
  photoUrl?: string;
  email: string;
  phone: string;
  secondaryPhone?: string;
  birthDate?: string;
  zipCode?: string;
  address?: string;
  city: string;
  neighborhood: string;
  desiredRole: string;
  desiredDepartments?: JobCategory[];
  preferredStoreUnit?: string;
  experienceLevel: string;
  salaryExpectation?: string;
  educationLevel?: string;
  summary: string;
  skills: string[];
  experiences: ExperienceItem[];
  education: EducationItem[];
  courses?: CourseItem[];
  languages?: LanguageItem[];
  availability: string;
  hasDriversLicense: string;
  hasOwnTransport?: string;
  isPcd?: boolean;
  pcdDetails?: string;
  workedAtIquegamiBefore?: boolean;
  referralInfo?: string;
  linkedinOrPortfolio?: string;
  additionalNotes?: string;
  visibility: ResumeVisibility;
  reviewStatus: ResumeReviewStatus;
  isDefault: boolean;
  updatedAt: string;
}

export interface ResumeSnapshot {
  label?: string;
  fullName?: string;
  photoUrl?: string;
  email?: string;
  phone?: string;
  secondaryPhone?: string;
  birthDate?: string;
  zipCode?: string;
  address?: string;
  city?: string;
  neighborhood?: string;
  desiredRole?: string;
  desiredDepartments?: JobCategory[];
  preferredStoreUnit?: string;
  experienceLevel?: string;
  salaryExpectation?: string;
  educationLevel?: string;
  summary?: string;
  skills?: string[];
  experiences?: ExperienceItem[];
  education?: EducationItem[];
  courses?: CourseItem[];
  languages?: LanguageItem[];
  availability?: string;
  hasDriversLicense?: string;
  hasOwnTransport?: string;
  isPcd?: boolean;
  pcdDetails?: string;
  workedAtIquegamiBefore?: boolean;
  referralInfo?: string;
  linkedinOrPortfolio?: string;
  additionalNotes?: string;
  updatedAt?: string;
}

export interface EmployerResumeControl {
  id: string;
  employerId: string;
  employerOwnerUid?: string;
  resumeId: string;
  applicationId?: string;
  stage: EmployerResumeStage;
  note: string;
  favorite: boolean;
  linkedJobId?: string;
  updatedAt: string;
}

export interface EmployerStore {
  id: string;
  name: string;
  city: string;
  neighborhood: string;
  address: string;
  cep?: string;
  phone?: string;
}

export interface EmployerAccount {
  id: string;
  companyName: string;
  cnpj: string;
  sector: string;
  city: string;
  neighborhood: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  description: string;
  logoUrl?: string;
  profilePhotoUrl?: string;
  bannerUrl?: string;
  slug?: string;
  accentColor?: string;
  stores?: EmployerStore[];
  verified: boolean;
  updatedAt: string;
  createdByUid?: string;
}

export interface PublicCompany {
  id: string;
  companyName: string;
  sector: string;
  city: string;
  neighborhood: string;
  description: string;
  logoUrl?: string;
  profilePhotoUrl?: string;
  bannerUrl?: string;
  slug?: string;
  accentColor?: string;
  stores?: EmployerStore[];
  verified: boolean;
  ownerUid: string;
  updatedAt: string;
}

export interface Application {
  id: string;
  jobId: string;
  jobOwnerUid?: string;
  jobTitle: string;
  companyName: string;
  candidateName: string;
  candidateEmail: string;
  candidatePhone: string;
  candidateCity: string;
  desiredRole: string;
  summary: string;
  skills: string[];
  coverNote: string;
  resumeId?: string;
  sourceApplicationId?: string;
  resumeSnapshot?: ResumeSnapshot;
  status: ApplicationStatus;
  recruiterNote: string;
  screeningAnswers?: ScreeningAnswer[];
  interviewDetails?: InterviewDetails;
  appliedAt: string;
  updatedAt: string;
  ownerUid?: string;
}

export interface CompanySummary {
  name: string;
  sector: string;
  city: string;
  verified: boolean;
  openJobsCount: number;
  totalApplicants: number;
  categories: JobCategory[];
  logoUrl?: string;
  profilePhotoUrl?: string;
}

export interface EmployerStats {
  activeJobs: number;
  pausedJobs: number;
  totalViews: number;
  totalApplications: number;
  interviewsScheduled: number;
  hiredCount: number;
}

export type NotificationEventType =
  | 'application_created'
  | 'application_status'
  | 'resume_stage'
  | 'resume_invited'
  | 'resume_updated'
  | 'job_created'
  | 'job_status'
  | 'system_test'
  | 'admin_announcement';

export type DeliveryChannelStatus = 'enviado' | 'pendente' | 'falha' | 'desativado';

export interface NotificationRecord {
  id: string;
  recipientRole: 'candidate' | 'rh';
  recipientUid: string;
  recipientName: string;
  recipientEmail: string;
  recipientPhone: string;
  actorUid: string;
  eventType: NotificationEventType;
  title: string;
  message: string;
  relatedJobId?: string;
  relatedApplicationId?: string;
  relatedResumeId?: string;
  read: boolean;
  emailStatus: DeliveryChannelStatus;
  whatsappStatus: DeliveryChannelStatus;
  deliveryDetail?: string;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationChannelStatusInfo {
  emailConfigured: boolean;
  whatsappConfigured: boolean;
  emailProvider: 'resend' | 'smtp' | 'none';
  whatsappProvider: 'meta' | 'twilio' | 'webhook' | 'none';
  rhEmailConfigured: boolean;
  rhWhatsappConfigured: boolean;
}

