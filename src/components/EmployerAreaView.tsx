import { type RefObject, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  BookOpen,
  Briefcase,
  Building2,
  Camera,
  CheckCheck,
  CheckCircle2,
  Columns3,
  Download,
  Eye,
  EyeOff,
  FileText,
  Globe,
  ImagePlus,
  LayoutGrid,
  List,
  Lock,
  LogIn,
  Mail,
  MapPin,
  MessageCircle,
  Pause,
  Pencil,
  Play,
  PlusCircle,
  Printer,
  RotateCcw,
  Search,
  Send,
  ShieldCheck,
  Star,
  Store,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { BLOG_ARTICLES, type BlogArticle } from '../data/blogArticles';
import { IQUEGAMI_BRAND, IQUEGAMI_STORES, PORTAL_BRAND, getCompanyLogo } from '../data/iquegamiStores';
import { compressImageFile } from '../utils/imageUpload';
import { printSinglePageElement } from '../utils/printSinglePage';
import { AdminBlogManager } from './AdminBlogManager';
import { ShareJobButton } from './ShareJobButton';
import type {
  Application,
  ApplicationStatus,
  CandidateProfile,
  CompanySummary,
  ContractType,
  EmployerAccount,
  EmployerResumeControl,
  EmployerResumeStage,
  EmployerStore,
  EmployerStats,
  Job,
  JobCategory,
  JobPlanTier,
  JobStatus,
  JobUpdatePayload,
  NotificationRecord,
  ResumeRecord,
  WorkModality,
} from '../types';
import {
  CATEGORY_OPTIONS,
  CITY_OPTIONS,
  CONTRACT_OPTIONS,
  EMPLOYER_STAGE_OPTIONS,
  MODALITY_OPTIONS,
  computeResumeCompleteness,
  exportResumesToCsv,
  formatDateTimePtBr,
  formatShortDate,
  formatWhatsAppHref,
  getApplicationStatusMeta,
  getChannelStatusMeta,
  getEmployerStageMeta,
  getJobStatusMeta,
  getResumeCompletenessMeta,
  isMobileDevice,
} from '../utils/formatters';

export type EmployerSubTab =
  | 'curriculos'
  | 'manage'
  | 'post'
  | 'notificacoes'
  | 'perfil'
  | 'blog'
  | 'admin'
  | 'diretorio';

interface EmployerAreaViewProps {
  initialMode: 'manage' | 'post' | 'curriculos' | 'notificacoes' | 'blog';
  activeEmployer: EmployerAccount | null;
  employers: EmployerAccount[];
  companiesDirectory: CompanySummary[];
  jobs: Job[];
  applications: Application[];
  resumes: ResumeRecord[];
  resumeControls: EmployerResumeControl[];
  stats: EmployerStats | null;
  notifications?: NotificationRecord[];
  onMarkNotificationRead?: (id: string) => Promise<void>;
  onMarkAllNotificationsRead?: () => Promise<void>;
  onDeleteNotification?: (id: string) => Promise<void>;
  onSendTestNotification?: (payload: {
    targetRole: 'candidate' | 'rh';
    recipientName: string;
    recipientEmail: string;
    recipientPhone: string;
    title: string;
    message: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  onSendAdminBroadcast?: (payload: {
    audience:
      | 'all_candidates'
      | 'incomplete_resumes'
      | 'specific_candidate'
      | 'all_employers'
      | 'specific_employer';
    targetUid?: string;
    title: string;
    message: string;
  }) => Promise<{ ok: boolean; sentCount?: number; error?: string }>;
  onNotifyApplicant?: (payload: {
    applicationId: string;
    title: string;
    message: string;
    eventType?: 'application_status' | 'resume_stage' | 'resume_invited';
  }) => Promise<{ ok: boolean; error?: string }>;
  onSelectEmployer: (employer: EmployerAccount) => void;
  currentUserUid?: string;
  isSiteAdmin?: boolean;
  onAuthEmployer: (payload: {
    companyName: string;
    cnpj?: string;
    sector?: string;
    city?: string;
    contactName?: string;
    contactEmail: string;
    contactPhone?: string;
    description?: string;
    logoUrl?: string;
    profilePhotoUrl?: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  onUpdateEmployer: (
    id: string,
    patch: Partial<Omit<EmployerAccount, 'id' | 'updatedAt'>>
  ) => Promise<{ ok: boolean; error?: string }>;
  onCreateJob: (payload: {
    title: string;
    company: string;
    companySector: string;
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
    planTier: JobPlanTier;
    employerId?: string;
    companyLogoUrl?: string;
    companyProfilePhotoUrl?: string;
    hiringCompany?: string;
    isThirdPartyAnnouncement?: boolean;
    vacanciesCount?: number;
    expiresAt?: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  onUpdateJob: (jobId: string, payload: JobUpdatePayload) => Promise<{ ok: boolean; error?: string }>;
  onUpdateJobStatus: (jobId: string, status: JobStatus) => Promise<void>;
  onDeleteJob: (jobId: string) => Promise<void>;
  onUpdateApplication: (
    appId: string,
    status: ApplicationStatus,
    recruiterNote: string
  ) => Promise<void>;
  onSaveResumeControl: (
    resumeId: string,
    patch: {
      employerId: string;
      applicationId?: string;
      stage?: EmployerResumeStage;
      note?: string;
      favorite?: boolean;
      linkedJobId?: string;
    }
  ) => Promise<{ ok: boolean; error?: string }>;
  onInviteResumeToJob: (payload: {
    employerId: string;
    resumeId: string;
    jobId: string;
    applicationId?: string;
    resumeData?: ResumeRecord;
    note?: string;
  }) => Promise<{ ok: boolean; alreadyApplied?: boolean; error?: string }>;
  onViewPublicBoard: () => void;
  onFilterByCompanyPublic: (companyName: string) => void;
  onFilterByCityPublic?: (city: string) => void;
  allCandidates?: CandidateProfile[];
  onDeleteCandidate?: (candidateId: string) => Promise<void>;
  onUpdateResumeAdmin?: (
    resumeId: string,
    patch: {
      visibility?: 'Público' | 'Privado';
      reviewStatus?: 'Disponível' | 'Em processo' | 'Contratado';
    }
  ) => Promise<void>;
  onDeleteResumeAdmin?: (resumeId: string) => Promise<void>;
  onDeleteApplicationAdmin?: (appId: string) => Promise<void>;
  onDeleteEmployer?: (id: string) => Promise<void>;
  onDeleteAllEmployers?: () => Promise<void>;
  onMigrateConfidentialJobs?: () => Promise<{ ok: boolean; migratedJobs: number; deletedCompanies: number }>;
  onSendManualWhatsappNotification?: (payload: {
    candidateId: string;
    candidateName: string;
    candidatePhone: string;
    title: string;
    message: string;
    relatedJobId?: string;
    relatedApplicationId?: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  blogArticles?: BlogArticle[];
  blogSyncWarning?: string | null;
  initialBlogEditSlug?: string | null;
  onClearInitialBlogEditSlug?: () => void;
  onSaveBlogPost?: (
    payload: Omit<BlogArticle, 'isCloudSaved'>
  ) => Promise<{ ok: boolean; article?: BlogArticle; error?: string }>;
  onDeleteBlogPost?: (slug: string) => Promise<{ ok: boolean; error?: string }>;
  onPreviewBlogArticle?: (slug: string) => void;
}

const APPLICATION_STATUS_OPTIONS: ApplicationStatus[] = [
  'Recebido',
  'Em análise',
  'Entrevista',
  'Selecionado',
  'Não selecionado',
];

export function EmployerAreaView({
  initialMode,
  activeEmployer,
  employers,
  companiesDirectory,
  jobs,
  applications,
  resumes,
  resumeControls,
  stats,
  notifications = [],
  onMarkNotificationRead,
  onMarkAllNotificationsRead,
  onDeleteNotification,
  onSendTestNotification,
  onSendAdminBroadcast,
  onNotifyApplicant,
  currentUserUid,
  isSiteAdmin = false,
  onSelectEmployer,
  onAuthEmployer,
  onUpdateEmployer,
  onCreateJob,
  onUpdateJob,
  onUpdateJobStatus,
  onDeleteJob,
  onUpdateApplication,
  onSaveResumeControl,
  onInviteResumeToJob,
  onViewPublicBoard,
  onFilterByCompanyPublic,
  onFilterByCityPublic,
  allCandidates = [],
  onDeleteCandidate,
  onUpdateResumeAdmin,
  onDeleteResumeAdmin,
  onDeleteApplicationAdmin,
  onDeleteEmployer,
  onDeleteAllEmployers,
  onMigrateConfidentialJobs,
  onSendManualWhatsappNotification,
  blogArticles = BLOG_ARTICLES,
  blogSyncWarning = null,
  initialBlogEditSlug = null,
  onClearInitialBlogEditSlug,
  onSaveBlogPost,
  onDeleteBlogPost,
  onPreviewBlogArticle,
}: EmployerAreaViewProps) {
  const [subTab, setSubTab] = useState<EmployerSubTab>(initialMode);
  const dossierPrintRef = useRef<HTMLDivElement | null>(null);
  const modalDossierPrintRef = useRef<HTMLDivElement | null>(null);
  const adminModalDossierPrintRef = useRef<HTMLDivElement | null>(null);
  const [showAuthBox, setShowAuthBox] = useState(false);
  const [adminSection, setAdminSection] = useState<
    'empresas' | 'candidatos' | 'curriculos' | 'candidaturas' | 'blog' | 'mensagens'
  >('empresas');
  const [adminSearch, setAdminSearch] = useState('');
  const [adminResumeVisFilter, setAdminResumeVisFilter] = useState<
    'Todos' | 'Público' | 'Privado'
  >('Todos');
  const [confirmDeleteCandidate, setConfirmDeleteCandidate] =
    useState<CandidateProfile | null>(null);
  const [deletingCandidateId, setDeletingCandidateId] = useState<string | null>(null);
  const [confirmDeleteResumeAdmin, setConfirmDeleteResumeAdmin] =
    useState<ResumeRecord | null>(null);
  const [deletingResumeAdminId, setDeletingResumeAdminId] = useState<string | null>(null);
  const [adminInspectedResume, setAdminInspectedResume] = useState<ResumeRecord | null>(null);
  const [confirmDeleteApplicationAdmin, setConfirmDeleteApplicationAdmin] =
    useState<Application | null>(null);
  const [deletingAppAdminId, setDeletingAppAdminId] = useState<string | null>(null);
  const [updatingResumeAdminId, setUpdatingResumeAdminId] = useState<string | null>(null);
  const [togglingVerifyId, setTogglingVerifyId] = useState<string | null>(null);
  const [migratingConfidential, setMigratingConfidential] = useState(false);
  const [migrationStatusText, setMigrationStatusText] = useState<string | null>(null);
  const [scopeFilter, setScopeFilter] = useState<'company' | 'all'>('company');
  const [selectedJobIdForAts, setSelectedJobIdForAts] = useState<string>('all');
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [savingAppId, setSavingAppId] = useState<string | null>(null);
  const [confirmDeleteJob, setConfirmDeleteJob] = useState<Job | null>(null);
  const [deletingJob, setDeletingJob] = useState(false);
  const [editingJob, setEditingJob] = useState<Job | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editCompanySector, setEditCompanySector] = useState('');
  const [editCity, setEditCity] = useState('Olímpia');
  const [editNeighborhood, setEditNeighborhood] = useState('Centro');
  const [editCategory, setEditCategory] = useState<JobCategory>('Frente de Caixa');
  const [editIsCustomCategoryMode, setEditIsCustomCategoryMode] = useState(false);
  const [editCustomCategoryInput, setEditCustomCategoryInput] = useState('');
  const [editContractType, setEditContractType] = useState<ContractType>('CLT');
  const [editModality, setEditModality] = useState<WorkModality>('Presencial');
  const [editSchedule, setEditSchedule] = useState('');
  const [editSalaryDisplay, setEditSalaryDisplay] = useState('');
  const [editHiringCompany, setEditHiringCompany] = useState('');
  const [editIsThirdParty, setEditIsThirdParty] = useState(false);
  const [editVacanciesCount, setEditVacanciesCount] = useState('1');
  const [editExpiresAt, setEditExpiresAt] = useState('');
  const [editStatus, setEditStatus] = useState<JobStatus>('Ativa');
  const [editPlanTier, setEditPlanTier] = useState<JobPlanTier>('Gratuito');
  const [editDescription, setEditDescription] = useState('');
  const [editResponsibilitiesText, setEditResponsibilitiesText] = useState('');
  const [editRequirementsText, setEditRequirementsText] = useState('');
  const [editBenefitsText, setEditBenefitsText] = useState('');
  const [savingEditJob, setSavingEditJob] = useState(false);
  const [editJobFeedback, setEditJobFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [manageJobBanner, setManageJobBanner] = useState<string | null>(null);
  const [confirmDeleteEmployer, setConfirmDeleteEmployer] = useState<EmployerAccount | null>(null);
  const [deletingEmployerId, setDeletingEmployerId] = useState<string | null>(null);
  const [showConfirmDeleteAll, setShowConfirmDeleteAll] = useState(false);
  const [deletingAllEmployers, setDeletingAllEmployers] = useState(false);

  // WhatsApp manual message modal states
  const [whatsappModalOpen, setWhatsappModalOpen] = useState(false);
  const [whatsappTarget, setWhatsappTarget] = useState<{
    candidateId: string;
    candidateName: string;
    candidatePhone: string;
    jobTitle?: string;
    jobId?: string;
    applicationId?: string;
  } | null>(null);
  const [whatsappTemplateType, setWhatsappTemplateType] = useState<
    'entrevista' | 'triagem' | 'teste' | 'proposta' | 'personalizado'
  >('entrevista');
  const [whatsappCustomMessage, setWhatsappCustomMessage] = useState('');

  const getWhatsappTemplateText = (type: string, name: string, jobTitle: string) => {
    const candidateShortName = name.split(' ')[0] || name;
    const vacancy = jobTitle || 'vaga em aberto';
    const companyDisplay = activeEmployer?.companyName || PORTAL_BRAND.name;
    switch (type) {
      case 'entrevista':
        return `Olá ${candidateShortName}, aqui é do RH de ${companyDisplay}. Convidamos você para uma entrevista referente à vaga de ${vacancy}. Por favor, confirme sua disponibilidade e melhor horário.`;
      case 'triagem':
        return `Olá ${candidateShortName}, seu currículo foi pré-selecionado na triagem de ${companyDisplay} para a vaga de ${vacancy}. Entraremos em contato com os próximos passos do processo!`;
      case 'teste':
        return `Olá ${candidateShortName}, convidamos você para realizar um teste prático referente à sua candidatura para ${vacancy} em ${companyDisplay}.`;
      case 'proposta':
        return `Olá ${candidateShortName}, temos uma excelente notícia! Aprovamos seu processo em ${companyDisplay} para a vaga de ${vacancy}. Seguem orientações para contratação.`;
      default:
        return `Olá ${candidateShortName}, aqui é do RH de ${companyDisplay} sobre a vaga de ${vacancy}.`;
    }
  };

  const openWhatsappModal = (cand: {
    candidateId: string;
    candidateName: string;
    candidatePhone: string;
    jobTitle?: string;
    jobId?: string;
    applicationId?: string;
  }) => {
    setWhatsappTarget(cand);
    setWhatsappTemplateType('entrevista');
    setWhatsappCustomMessage(
      getWhatsappTemplateText('entrevista', cand.candidateName, cand.jobTitle || '')
    );
    setWhatsappModalOpen(true);
  };

  const waModalHref = whatsappTarget?.candidatePhone
    ? formatWhatsAppHref(whatsappTarget.candidatePhone, whatsappCustomMessage)
    : null;
  const isMobileWhatsapp = isMobileDevice();


  // Company Resume Control states
  const [resumeViewMode, setResumeViewMode] = useState<'kanban' | 'list'>('kanban');
  const [resSearch, setResSearch] = useState('');
  const [resCity, setResCity] = useState('Todas');
  const [resStageFilter, setResStageFilter] = useState<'Todos' | EmployerResumeStage>('Todos');
  const [resCnhFilter, setResCnhFilter] = useState<'Todas' | 'Com CNH'>('Todas');
  const [resOnlyFavorites, setResOnlyFavorites] = useState(false);
  const [selectedResumeId, setSelectedResumeId] = useState<string>('');
  const [dossierModalOpen, setDossierModalOpen] = useState(false);
  const [draggingResumeId, setDraggingResumeId] = useState<string | null>(null);
  const [dragOverStage, setDragOverStage] = useState<EmployerResumeStage | null>(null);
  const [resumeNoteDraft, setResumeNoteDraft] = useState('');
  const [inviteJobId, setInviteJobId] = useState('');
  const [savingResumeCtrl, setSavingResumeCtrl] = useState(false);
  const [resumeCtrlFeedback, setResumeCtrlFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Managed Jobs display & filter states
  const [jobsViewMode, setJobsViewMode] = useState<'cards' | 'table'>('cards');
  const [manageJobSearch, setManageJobSearch] = useState('');
  const [manageJobStatus, setManageJobStatus] = useState<'Todas' | JobStatus>('Todas');

  // Company Switch / Register Form
  const [authCompanyName, setAuthCompanyName] = useState('');
  const [authCnpj, setAuthCnpj] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authCity, setAuthCity] = useState('Olímpia');
  const [authBusy, setAuthBusy] = useState(false);
  const [authFeedback, setAuthFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Company Profile Editor
  const [profName, setProfName] = useState('');
  const [profCnpj, setProfCnpj] = useState('');
  const [profSector, setProfSector] = useState('');
  const [profCity, setProfCity] = useState('Olímpia');
  const [profNeighborhood, setProfNeighborhood] = useState('');
  const [profContactName, setProfContactName] = useState('');
  const [profContactEmail, setProfContactEmail] = useState('');
  const [profContactPhone, setProfContactPhone] = useState('');
  const [profDesc, setProfDesc] = useState('');
  const [profLogoUrl, setProfLogoUrl] = useState('');
  const [profProfilePhotoUrl, setProfProfilePhotoUrl] = useState('');
  const [uploadingProfImage, setUploadingProfImage] = useState<'logo' | 'profile' | null>(null);
  const [profUploadError, setProfUploadError] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);

  // Company Stores / Units CRUD State
  const [editingStoreId, setEditingStoreId] = useState<string | null>(null);
  const [storeName, setStoreName] = useState('');
  const [storeCity, setStoreCity] = useState('Olímpia');
  const [storeNeighborhood, setStoreNeighborhood] = useState('');
  const [storeAddress, setStoreAddress] = useState('');
  const [storeCep, setStoreCep] = useState('');
  const [storePhone, setStorePhone] = useState('');
  const [savingStore, setSavingStore] = useState(false);
  const [deletingStoreId, setDeletingStoreId] = useState<string | null>(null);
  const [storeFeedback, setStoreFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // New Job Form State
  const [selectedStoreNumber, setSelectedStoreNumber] = useState<string>('');
  const [storeDirectorySearch, setStoreDirectorySearch] = useState('');
  const [title, setTitle] = useState('');
  const [company, setCompany] = useState<string>(activeEmployer?.companyName || PORTAL_BRAND.name);
  const [companySector, setCompanySector] = useState(activeEmployer?.sector || 'Comércio e Serviços');
  const [city, setCity] = useState('Olímpia');
  const [neighborhood, setNeighborhood] = useState('Centro');
  const [category, setCategory] = useState<JobCategory>('Frente de Caixa');
  const [isCustomCategoryMode, setIsCustomCategoryMode] = useState(false);
  const [customCategoryInput, setCustomCategoryInput] = useState('');
  const [customDepartments, setCustomDepartments] = useState<string[]>([]);
  const [contractType, setContractType] = useState<ContractType>('CLT');
  const [modality, setModality] = useState<WorkModality>('Presencial');
  const [schedule, setSchedule] = useState('Escala 6x1 · Horário a combinar');
  const [salaryDisplay, setSalaryDisplay] = useState('');
  const [hiringCompany, setHiringCompany] = useState('');
  const [isThirdPartyAnnouncement, setIsThirdPartyAnnouncement] = useState(false);
  const [vacanciesCount, setVacanciesCount] = useState('1');
  const [expiresAt, setExpiresAt] = useState(() => {
    const dt = new Date();
    dt.setDate(dt.getDate() + 30);
    return dt.toISOString().split('T')[0];
  });
  const [benefitsText, setBenefitsText] = useState(
    'Vale-alimentação, Vale-transporte, Convênio médico e odontológico, Seguro de vida'
  );
  const [description, setDescription] = useState('');
  const [requirementsText, setRequirementsText] = useState('');
  const [responsibilitiesText, setResponsibilitiesText] = useState('');
  const [planTier, setPlanTier] = useState<JobPlanTier>('Gratuito');
  const [posting, setPosting] = useState(false);
  const [postFeedback, setPostFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  // Notifications & Manual WhatsApp State
  const [notifScopeFilter, setNotifScopeFilter] = useState<'all' | 'rh' | 'candidate'>('all');
  const [broadcastAudience, setBroadcastAudience] = useState<
    | 'all_candidates'
    | 'incomplete_resumes'
    | 'specific_candidate'
    | 'all_employers'
    | 'specific_employer'
  >('all_candidates');
  const [broadcastTargetUid, setBroadcastTargetUid] = useState('');
  const [broadcastTitle, setBroadcastTitle] = useState(
    'Complete seu currículo para ter mais chances de contratação'
  );
  const [broadcastMessage, setBroadcastMessage] = useState(
    'Olá! Manter seu currículo completo no Portal RH Olímpia (com experiência, habilidades, escolaridade e telefone atualizado) aumenta muito suas chances de ser chamado para entrevistas pelas empresas da região. Acesse a aba Meu Currículo e complete seus dados agora!'
  );
  const [sendingBroadcast, setSendingBroadcast] = useState(false);
  const [broadcastFeedback, setBroadcastFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const [notifyAppId, setNotifyAppId] = useState('');
  const [notifyAppTitle, setNotifyAppTitle] = useState('Atualização sobre sua candidatura');
  const [notifyAppMessage, setNotifyAppMessage] = useState('');
  const [sendingApplicantNotify, setSendingApplicantNotify] = useState(false);
  const [applicantNotifyFeedback, setApplicantNotifyFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const isIquegamiContext =
    isSiteAdmin || Boolean(activeEmployer?.companyName.toLowerCase().includes('iquegami'));

  useEffect(() => {
    setSubTab(initialMode);
  }, [initialMode]);

  useEffect(() => {
    if (!isSiteAdmin) {
      setScopeFilter('company');
    }
  }, [isSiteAdmin]);

  useEffect(() => {
    if ((subTab === 'admin' || subTab === 'blog') && !isSiteAdmin) {
      setSubTab('curriculos');
    }
  }, [subTab, isSiteAdmin]);

  useEffect(() => {
    if (activeEmployer) {
      setProfName(activeEmployer.companyName);
      setProfCnpj(activeEmployer.cnpj);
      setProfSector(activeEmployer.sector);
      setProfCity(activeEmployer.city);
      setProfNeighborhood(activeEmployer.neighborhood);
      setProfContactName(activeEmployer.contactName);
      setProfContactEmail(activeEmployer.contactEmail);
      setProfContactPhone(activeEmployer.contactPhone);
      setProfDesc(activeEmployer.description);
      setProfLogoUrl(activeEmployer.logoUrl || '');
      setProfProfilePhotoUrl(activeEmployer.profilePhotoUrl || '');

      setCompany(activeEmployer.companyName || PORTAL_BRAND.name);
      setCompanySector(activeEmployer.sector || 'Comércio e Serviços');
      setCity(activeEmployer.city || 'Olímpia');
      setNeighborhood(activeEmployer.neighborhood || 'Centro');
      setStoreCity(activeEmployer.city || 'Olímpia');
      setSelectedJobIdForAts('all');
      setEditingJob(null);
      setManageJobBanner(null);
    }
  }, [activeEmployer]);

  useEffect(() => {
    const map: Record<string, string> = {};
    for (const app of applications) {
      map[app.id] = app.recruiterNote;
    }
    setNoteDrafts(map);
  }, [applications]);

  const isJobOwnedByEmployer = (job: Job, employer: EmployerAccount | null): boolean => {
    if (!employer) return false;
    if (job.employerId) {
      return job.employerId === employer.id;
    }
    const sameCompanyName =
      job.company.trim().toLowerCase() === employer.companyName.trim().toLowerCase();
    if (!sameCompanyName) return false;
    if (job.createdByUid && employer.createdByUid) {
      return job.createdByUid === employer.createdByUid;
    }
    return true;
  };

  const canManageJob = (job: Job): boolean => {
    if (isSiteAdmin) return true;
    if (currentUserUid && job.createdByUid !== currentUserUid) return false;
    if (activeEmployer) return isJobOwnedByEmployer(job, activeEmployer);
    return true;
  };

  const visibleJobs = useMemo(() => {
    if (!isSiteAdmin) {
      return jobs.filter((j) => {
        if (currentUserUid && j.createdByUid !== currentUserUid) return false;
        if (activeEmployer) return isJobOwnedByEmployer(j, activeEmployer);
        return true;
      });
    }
    if (scopeFilter === 'company' && activeEmployer) {
      return jobs.filter((j) => isJobOwnedByEmployer(j, activeEmployer));
    }
    return jobs;
  }, [jobs, scopeFilter, activeEmployer, isSiteAdmin, currentUserUid]);

  const companyScopedApplications = useMemo(() => {
    if (!isSiteAdmin || scopeFilter === 'company') {
      const jobIds = new Set(visibleJobs.map((j) => j.id));
      return applications.filter(
        (a) =>
          jobIds.has(a.jobId) ||
          (!activeEmployer && currentUserUid ? a.jobOwnerUid === currentUserUid : false)
      );
    }
    return applications;
  }, [applications, visibleJobs, scopeFilter, isSiteAdmin, activeEmployer, currentUserUid]);

  const adminCandidateStats = useMemo(() => {
    const resumesByUid = new Map<string, ResumeRecord[]>();
    for (const r of resumes) {
      if (!r.candidateId) continue;
      const list = resumesByUid.get(r.candidateId) ?? [];
      list.push(r);
      resumesByUid.set(r.candidateId, list);
    }
    const candidateMap = new Map<
      string,
      { uid: string; name: string; email: string; resumeCount: number; maxCompleteness: number }
    >();
    for (const c of allCandidates) {
      const candResumes = resumesByUid.get(c.id) ?? [];
      const maxCompleteness =
        candResumes.length === 0
          ? 0
          : Math.max(...candResumes.map((r) => computeResumeCompleteness(r)));
      candidateMap.set(c.id, {
        uid: c.id,
        name: c.fullName || 'Candidato',
        email: c.email,
        resumeCount: candResumes.length,
        maxCompleteness,
      });
    }
    for (const [uid, list] of resumesByUid.entries()) {
      if (candidateMap.has(uid)) continue;
      const maxCompleteness = Math.max(...list.map((r) => computeResumeCompleteness(r)));
      candidateMap.set(uid, {
        uid,
        name: list[0]?.fullName || 'Candidato',
        email: list[0]?.email || '',
        resumeCount: list.length,
        maxCompleteness,
      });
    }
    const list = Array.from(candidateMap.values()).sort((a, b) =>
      a.name.localeCompare(b.name, 'pt-BR')
    );
    const incompleteCount = list.filter((c) => c.maxCompleteness < 80).length;
    return { list, totalCount: list.length, incompleteCount };
  }, [allCandidates, resumes]);

  const receivedResumesData = useMemo(() => {
    const resumeMap = new Map<string, ResumeRecord>();
    const primaryAppByResumeId = new Map<string, Application>();
    const appliedJobsByResumeId = new Map<
      string,
      { jobId: string; jobTitle: string; appliedAt: string; status: ApplicationStatus }[]
    >();
    const resumesById = new Map(resumes.map((r) => [r.id, r]));
    const orderedApps = [...companyScopedApplications].sort((a, b) =>
      b.appliedAt.localeCompare(a.appliedAt)
    );

    for (const app of orderedApps) {
      const key = app.resumeId || (app.ownerUid ? `cand-${app.ownerUid}` : `app-${app.id}`);
      const existingJobs = appliedJobsByResumeId.get(key) ?? [];
      if (!existingJobs.some((j) => j.jobId === app.jobId)) {
        existingJobs.push({
          jobId: app.jobId,
          jobTitle: app.jobTitle,
          appliedAt: app.appliedAt,
          status: app.status,
        });
        appliedJobsByResumeId.set(key, existingJobs);
      }

      if (resumeMap.has(key)) continue;
      primaryAppByResumeId.set(key, app);

      const snap = app.resumeSnapshot;
      const adminFallback =
        isSiteAdmin && app.resumeId ? resumesById.get(app.resumeId) : undefined;

      resumeMap.set(key, {
        id: key,
        candidateId: app.ownerUid || adminFallback?.candidateId || app.id,
        label: snap?.label || adminFallback?.label || app.desiredRole || 'Currículo enviado',
        fullName: snap?.fullName || adminFallback?.fullName || app.candidateName,
        photoUrl: snap?.photoUrl || adminFallback?.photoUrl || '',
        email: snap?.email || adminFallback?.email || app.candidateEmail,
        phone: snap?.phone || adminFallback?.phone || app.candidatePhone,
        secondaryPhone: snap?.secondaryPhone ?? adminFallback?.secondaryPhone,
        birthDate: snap?.birthDate ?? adminFallback?.birthDate,
        zipCode: snap?.zipCode ?? adminFallback?.zipCode,
        address: snap?.address ?? adminFallback?.address,
        city: snap?.city || adminFallback?.city || app.candidateCity || 'Olímpia',
        neighborhood: snap?.neighborhood || adminFallback?.neighborhood || '',
        desiredRole:
          snap?.desiredRole || adminFallback?.desiredRole || app.desiredRole || app.jobTitle,
        desiredDepartments: snap?.desiredDepartments ?? adminFallback?.desiredDepartments,
        preferredStoreUnit: snap?.preferredStoreUnit ?? adminFallback?.preferredStoreUnit,
        experienceLevel:
          snap?.experienceLevel || adminFallback?.experienceLevel || 'A informar',
        salaryExpectation: snap?.salaryExpectation ?? adminFallback?.salaryExpectation,
        educationLevel: snap?.educationLevel ?? adminFallback?.educationLevel,
        summary: snap?.summary || adminFallback?.summary || app.summary || '',
        skills:
          snap?.skills && snap.skills.length > 0
            ? snap.skills
            : adminFallback?.skills?.length
              ? adminFallback.skills
              : app.skills || [],
        experiences:
          snap?.experiences && snap.experiences.length > 0
            ? snap.experiences
            : adminFallback?.experiences ?? [],
        education:
          snap?.education && snap.education.length > 0
            ? snap.education
            : adminFallback?.education ?? [],
        courses:
          snap?.courses && snap.courses.length > 0 ? snap.courses : adminFallback?.courses,
        languages:
          snap?.languages && snap.languages.length > 0
            ? snap.languages
            : adminFallback?.languages,
        availability: snap?.availability || adminFallback?.availability || 'A combinar',
        hasDriversLicense:
          snap?.hasDriversLicense || adminFallback?.hasDriversLicense || 'Não informado',
        hasOwnTransport: snap?.hasOwnTransport ?? adminFallback?.hasOwnTransport,
        isPcd: snap?.isPcd ?? adminFallback?.isPcd,
        pcdDetails: snap?.pcdDetails ?? adminFallback?.pcdDetails,
        workedAtIquegamiBefore:
          snap?.workedAtIquegamiBefore ?? adminFallback?.workedAtIquegamiBefore,
        referralInfo: snap?.referralInfo ?? adminFallback?.referralInfo,
        linkedinOrPortfolio: snap?.linkedinOrPortfolio ?? adminFallback?.linkedinOrPortfolio,
        additionalNotes:
          snap?.additionalNotes || adminFallback?.additionalNotes || app.coverNote || undefined,
        visibility: 'Privado',
        reviewStatus:
          app.status === 'Selecionado'
            ? 'Contratado'
            : app.status === 'Entrevista' || app.status === 'Em análise'
              ? 'Em processo'
              : 'Disponível',
        isDefault: true,
        updatedAt: snap?.updatedAt || adminFallback?.updatedAt || app.appliedAt,
      });
    }

    return {
      list: Array.from(resumeMap.values()),
      primaryAppByResumeId,
      appliedJobsByResumeId,
    };
  }, [companyScopedApplications, resumes, isSiteAdmin]);

  // Companies view ONLY resumes submitted to their own jobs; exclusive site admin can also switch to global portal view
  const employerVisibleResumes = useMemo(() => {
    if (isSiteAdmin && scopeFilter === 'all') {
      return resumes;
    }
    return receivedResumesData.list;
  }, [isSiteAdmin, scopeFilter, resumes, receivedResumesData.list]);

  // Map resumeId -> control for activeEmployer
  const controlsByResumeId = useMemo(() => {
    const map = new Map<string, EmployerResumeControl>();
    if (!activeEmployer) return map;
    for (const c of resumeControls) {
      if (c.employerId === activeEmployer.id) {
        map.set(c.resumeId, c);
      }
    }
    return map;
  }, [resumeControls, activeEmployer]);

  const filteredEmployerResumes = useMemo(() => {
    return employerVisibleResumes.filter((r) => {
      const ctrl = controlsByResumeId.get(r.id);
      const stage: EmployerResumeStage = ctrl?.stage ?? 'Novo';
      if (resCity !== 'Todas' && r.city !== resCity) return false;
      if (resStageFilter !== 'Todos' && stage !== resStageFilter) return false;
      if (resCnhFilter === 'Com CNH' && r.hasDriversLicense === 'Não possui') return false;
      if (resOnlyFavorites && !ctrl?.favorite) return false;
      if (resSearch.trim()) {
        const q = resSearch.trim().toLowerCase();
        const match =
          r.fullName.toLowerCase().includes(q) ||
          r.desiredRole.toLowerCase().includes(q) ||
          r.label.toLowerCase().includes(q) ||
          r.neighborhood.toLowerCase().includes(q) ||
          r.summary.toLowerCase().includes(q) ||
          r.skills.some((s) => s.toLowerCase().includes(q));
        if (!match) return false;
      }
      return true;
    });
  }, [
    employerVisibleResumes,
    controlsByResumeId,
    resCity,
    resStageFilter,
    resCnhFilter,
    resOnlyFavorites,
    resSearch,
  ]);

  useEffect(() => {
    if (
      filteredEmployerResumes.length > 0 &&
      !filteredEmployerResumes.some((r) => r.id === selectedResumeId)
    ) {
      setSelectedResumeId(filteredEmployerResumes[0].id);
    } else if (filteredEmployerResumes.length === 0 && selectedResumeId) {
      setSelectedResumeId('');
    }
  }, [filteredEmployerResumes, selectedResumeId]);

  const activeResume =
    filteredEmployerResumes.find((r) => r.id === selectedResumeId) ??
    filteredEmployerResumes[0] ??
    null;

  const activeResumeControl = activeResume
    ? controlsByResumeId.get(activeResume.id) ?? null
    : null;

  useEffect(() => {
    setResumeNoteDraft(activeResumeControl?.note ?? '');
    setInviteJobId(activeResumeControl?.linkedJobId ?? '');
    setResumeCtrlFeedback(null);
  }, [activeResume?.id, activeResumeControl?.note, activeResumeControl?.linkedJobId]);

  const presetCategories = useMemo(
    () => CATEGORY_OPTIONS.filter((c): c is Exclude<typeof c, 'Todas'> => c !== 'Todas'),
    []
  );

  const customDeptStorageKey = `portal_custom_depts_${activeEmployer?.id || 'global'}`;

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(customDeptStorageKey);
      if (!raw) {
        setCustomDepartments([]);
        return;
      }
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        setCustomDepartments(
          parsed.filter((item): item is string => typeof item === 'string' && item.trim().length >= 2)
        );
      }
    } catch {
      setCustomDepartments([]);
    }
  }, [customDeptStorageKey]);

  const companyCustomCategories = useMemo(() => {
    const presetLower = new Set(presetCategories.map((c) => c.toLowerCase()));
    const seen = new Set<string>();
    const result: string[] = [];

    const addCandidate = (value: string) => {
      const trimmed = value.trim();
      if (trimmed.length < 2) return;
      const lower = trimmed.toLowerCase();
      if (presetLower.has(lower) || seen.has(lower)) return;
      seen.add(lower);
      result.push(trimmed);
    };

    for (const dept of customDepartments) addCandidate(dept);
    for (const job of visibleJobs) addCandidate(job.category);
    return result.sort((a, b) => a.localeCompare(b, 'pt-BR'));
  }, [presetCategories, customDepartments, visibleJobs]);

  const registerCustomDepartment = (rawName: string): string | null => {
    const trimmed = rawName.trim().slice(0, 80);
    if (trimmed.length < 2) return null;
    const allKnown = [...presetCategories, ...companyCustomCategories];
    const existingMatch = allKnown.find((item) => item.toLowerCase() === trimmed.toLowerCase());
    const finalName = existingMatch || trimmed;
    if (!existingMatch) {
      setCustomDepartments((prev) => {
        const next = prev.some((d) => d.toLowerCase() === finalName.toLowerCase())
          ? prev
          : [...prev, finalName];
        try {
          window.localStorage.setItem(customDeptStorageKey, JSON.stringify(next));
        } catch {
          // ignore storage quota errors
        }
        return next;
      });
    }
    return finalName;
  };

  const filteredManageJobs = useMemo(() => {
    return visibleJobs.filter((job) => {
      if (manageJobStatus !== 'Todas' && job.status !== manageJobStatus) return false;
      if (manageJobSearch.trim()) {
        const q = manageJobSearch.trim().toLowerCase();
        const matches =
          job.title.toLowerCase().includes(q) ||
          job.company.toLowerCase().includes(q) ||
          job.city.toLowerCase().includes(q) ||
          job.neighborhood.toLowerCase().includes(q) ||
          job.category.toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });
  }, [visibleJobs, manageJobStatus, manageJobSearch]);

  const jobsById = useMemo(() => {
    const map = new Map<string, Job>();
    for (const j of jobs) map.set(j.id, j);
    return map;
  }, [jobs]);

  const kanbanStagesToShow = useMemo(() => {
    if (resStageFilter !== 'Todos') {
      return EMPLOYER_STAGE_OPTIONS.filter((st) => st === resStageFilter);
    }
    return EMPLOYER_STAGE_OPTIONS;
  }, [resStageFilter]);

  const resumesByStage = useMemo(() => {
    const map = new Map<EmployerResumeStage, ResumeRecord[]>();
    for (const stage of EMPLOYER_STAGE_OPTIONS) {
      map.set(stage, []);
    }
    for (const r of filteredEmployerResumes) {
      const stage = controlsByResumeId.get(r.id)?.stage ?? 'Novo';
      const bucket = map.get(stage) ?? map.get('Novo')!;
      bucket.push(r);
    }
    return map;
  }, [filteredEmployerResumes, controlsByResumeId]);

  const activePortalJobs = useMemo(
    () => visibleJobs.filter((j) => j.status === 'Ativa'),
    [visibleJobs]
  );

  const jobStatusCounts = useMemo(
    () => ({
      all: visibleJobs.length,
      Ativa: visibleJobs.filter((j) => j.status === 'Ativa').length,
      Pausada: visibleJobs.filter((j) => j.status === 'Pausada').length,
      Preenchida: visibleJobs.filter((j) => j.status === 'Preenchida').length,
      Encerrada: visibleJobs.filter((j) => j.status === 'Encerrada').length,
    }),
    [visibleJobs]
  );

  const filteredApplications = useMemo(() => {
    const jobIds = new Set(visibleJobs.map((j) => j.id));
    return applications.filter((a) => {
      if (!isSiteAdmin || scopeFilter === 'company') {
        if (!jobIds.has(a.jobId)) return false;
      }
      if (selectedJobIdForAts !== 'all') return a.jobId === selectedJobIdForAts;
      return true;
    });
  }, [applications, selectedJobIdForAts, scopeFilter, visibleJobs, isSiteAdmin]);

  const companyScopedApplicationsCount = useMemo(() => {
    if (!isSiteAdmin || scopeFilter === 'company') {
      const jobIds = new Set(visibleJobs.map((j) => j.id));
      return applications.filter((a) => jobIds.has(a.jobId)).length;
    }
    return stats?.totalApplications ?? applications.length;
  }, [applications, visibleJobs, scopeFilter, isSiteAdmin, stats?.totalApplications]);

  const favoritesCount = useMemo(() => {
    let count = 0;
    controlsByResumeId.forEach((c) => {
      if (c.favorite) count += 1;
    });
    return count;
  }, [controlsByResumeId]);

  const interviewPipelineCount = useMemo(() => {
    let count = 0;
    controlsByResumeId.forEach((c) => {
      if (c.stage === 'Em entrevista' || c.stage === 'Pré-selecionado') count += 1;
    });
    return count;
  }, [controlsByResumeId]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSiteAdmin && activeEmployer) {
      setAuthFeedback({
        type: 'error',
        text: 'Apenas o administrador geral pode alternar ou cadastrar outras empresas nesta área.',
      });
      return;
    }
    if (!authCompanyName.trim() || !authEmail.trim()) {
      setAuthFeedback({
        type: 'error',
        text: 'Informe o nome da empresa e o e-mail corporativo.',
      });
      return;
    }
    setAuthBusy(true);
    setAuthFeedback(null);
    const res = await onAuthEmployer({
      companyName: authCompanyName.trim(),
      cnpj: authCnpj.trim(),
      contactEmail: authEmail.trim(),
      city: authCity,
    });
    setAuthBusy(false);
    if (res.ok) {
      setShowAuthBox(false);
      setAuthCompanyName('');
      setAuthCnpj('');
      setAuthEmail('');
      setAuthFeedback({ type: 'success', text: 'Empresa cadastrada e selecionada.' });
    } else {
      setAuthFeedback({
        type: 'error',
        text: res.error || 'Não foi possível cadastrar a empresa.',
      });
    }
  };

  const handleProfileImageUpload = async (file: File | undefined, kind: 'logo' | 'profile') => {
    if (!file) return;
    setProfUploadError(null);
    setUploadingProfImage(kind);
    try {
      const result = await compressImageFile(file, {
        maxDimension: kind === 'logo' ? 320 : 480,
        preferPng: kind === 'logo',
      });
      if (!result.ok) {
        setProfUploadError(result.error);
        return;
      }
      if (kind === 'logo') {
        setProfLogoUrl(result.dataUrl);
      } else {
        setProfProfilePhotoUrl(result.dataUrl);
      }
    } catch (err) {
      setProfUploadError(
        err instanceof Error ? err.message : 'Não foi possível processar a imagem enviada.'
      );
    } finally {
      setUploadingProfImage(null);
    }
  };

  const handleSaveCompanyProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeEmployer) return;
    setSavingProfile(true);
    setProfileMsg(null);
    const res = await onUpdateEmployer(activeEmployer.id, {
      companyName: profName,
      cnpj: profCnpj,
      sector: profSector,
      city: profCity,
      neighborhood: profNeighborhood,
      contactName: profContactName,
      contactEmail: profContactEmail,
      contactPhone: profContactPhone,
      description: profDesc,
      logoUrl: profLogoUrl,
      profilePhotoUrl: profProfilePhotoUrl,
    });
    setSavingProfile(false);
    setProfileMsg(
      res.ok ? 'Dados e imagens da empresa atualizados com sucesso.' : res.error || 'Erro ao salvar.'
    );
  };

  const resetStoreForm = () => {
    setEditingStoreId(null);
    setStoreName('');
    setStoreCity(activeEmployer?.city || 'Olímpia');
    setStoreNeighborhood('');
    setStoreAddress('');
    setStoreCep('');
    setStorePhone('');
  };

  const handleEditStore = (store: EmployerStore) => {
    setEditingStoreId(store.id);
    setStoreName(store.name);
    setStoreCity(store.city || activeEmployer?.city || 'Olímpia');
    setStoreNeighborhood(store.neighborhood || '');
    setStoreAddress(store.address || '');
    setStoreCep(store.cep || '');
    setStorePhone(store.phone || '');
    setStoreFeedback(null);
  };

  const handleSaveStore = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeEmployer) return;
    const cleanName = storeName.trim();
    if (cleanName.length < 2) {
      setStoreFeedback({
        type: 'error',
        text: 'Informe o nome ou identificação da loja/unidade (mínimo 2 caracteres).',
      });
      return;
    }

    const currentStores = activeEmployer.stores ?? [];
    if (!editingStoreId && currentStores.length >= 50) {
      setStoreFeedback({
        type: 'error',
        text: 'Limite de 50 lojas cadastradas por empresa atingido.',
      });
      return;
    }

    const nextStore: EmployerStore = {
      id: editingStoreId || `loja-${Date.now()}`,
      name: cleanName,
      city: storeCity || 'Olímpia',
      neighborhood: storeNeighborhood.trim(),
      address: storeAddress.trim(),
      ...(storeCep.trim() ? { cep: storeCep.trim() } : {}),
      ...(storePhone.trim() ? { phone: storePhone.trim() } : {}),
    };

    const nextStores = editingStoreId
      ? currentStores.map((item) => (item.id === editingStoreId ? nextStore : item))
      : [...currentStores, nextStore];

    setSavingStore(true);
    setStoreFeedback(null);
    const res = await onUpdateEmployer(activeEmployer.id, { stores: nextStores });
    setSavingStore(false);
    if (res.ok) {
      setStoreFeedback({
        type: 'success',
        text: editingStoreId
          ? `Unidade "${cleanName}" atualizada com sucesso.`
          : `Unidade "${cleanName}" cadastrada com sucesso.`,
      });
      resetStoreForm();
    } else {
      setStoreFeedback({
        type: 'error',
        text: res.error || 'Não foi possível salvar esta loja/unidade.',
      });
    }
  };

  const handleDeleteStore = async (storeId: string) => {
    if (!activeEmployer) return;
    const nextStores = (activeEmployer.stores ?? []).filter((s) => s.id !== storeId);
    setDeletingStoreId(storeId);
    setStoreFeedback(null);
    const res = await onUpdateEmployer(activeEmployer.id, { stores: nextStores });
    setDeletingStoreId(null);
    if (res.ok) {
      if (editingStoreId === storeId) {
        resetStoreForm();
      }
      setStoreFeedback({ type: 'success', text: 'Loja/unidade removida com sucesso.' });
    } else {
      setStoreFeedback({
        type: 'error',
        text: res.error || 'Não foi possível remover esta loja/unidade.',
      });
    }
  };

  const handleSaveApplication = async (app: Application, newStatus: ApplicationStatus) => {
    setSavingAppId(app.id);
    await onUpdateApplication(app.id, newStatus, noteDrafts[app.id] ?? app.recruiterNote);
    setSavingAppId(null);
  };

  const handleToggleFavoriteResume = async (resumeId: string) => {
    if (!activeEmployer) {
      setShowAuthBox(true);
      setResumeCtrlFeedback({
        type: 'error',
        text: 'Cadastre ou selecione uma empresa acima para favoritar e controlar currículos.',
      });
      return;
    }
    const existing = controlsByResumeId.get(resumeId);
    const primaryApp = receivedResumesData.primaryAppByResumeId.get(resumeId);
    setSavingResumeCtrl(true);
    const res = await onSaveResumeControl(resumeId, {
      employerId: activeEmployer.id,
      applicationId: primaryApp?.id,
      favorite: !(existing?.favorite ?? false),
    });
    setSavingResumeCtrl(false);
    if (!res.ok) {
      setResumeCtrlFeedback({ type: 'error', text: res.error || 'Erro ao favoritar currículo.' });
    }
  };

  const handleChangeResumeStage = async (resumeId: string, stage: EmployerResumeStage) => {
    if (!activeEmployer) {
      setShowAuthBox(true);
      setResumeCtrlFeedback({
        type: 'error',
        text: 'Cadastre ou selecione uma empresa acima para classificar currículos.',
      });
      return;
    }
    const primaryApp = receivedResumesData.primaryAppByResumeId.get(resumeId);
    setSavingResumeCtrl(true);
    setResumeCtrlFeedback(null);
    const res = await onSaveResumeControl(resumeId, {
      employerId: activeEmployer.id,
      applicationId: primaryApp?.id,
      stage,
      note: resumeNoteDraft,
    });
    setSavingResumeCtrl(false);
    setResumeCtrlFeedback(
      res.ok
        ? { type: 'success', text: `Etapa atualizada para "${stage}" em ${activeEmployer.companyName}.` }
        : { type: 'error', text: res.error || 'Erro ao atualizar etapa.' }
    );
  };

  const handleSaveResumeNote = async () => {
    if (!activeEmployer || !activeResume) {
      setShowAuthBox(true);
      setResumeCtrlFeedback({
        type: 'error',
        text: 'Cadastre ou selecione uma empresa acima para registrar observações do RH.',
      });
      return;
    }
    const primaryApp = receivedResumesData.primaryAppByResumeId.get(activeResume.id);
    setSavingResumeCtrl(true);
    setResumeCtrlFeedback(null);
    const res = await onSaveResumeControl(activeResume.id, {
      employerId: activeEmployer.id,
      applicationId: primaryApp?.id,
      note: resumeNoteDraft,
    });
    setSavingResumeCtrl(false);
    setResumeCtrlFeedback(
      res.ok
        ? { type: 'success', text: `Avaliação salva no controle de ${activeEmployer.companyName}.` }
        : { type: 'error', text: res.error || 'Erro ao salvar avaliação.' }
    );
  };

  const handleInviteSelectedResume = async () => {
    if (!activeEmployer || !activeResume) {
      setShowAuthBox(true);
      setResumeCtrlFeedback({
        type: 'error',
        text: 'Cadastre ou selecione uma empresa para vincular o currículo a uma vaga.',
      });
      return;
    }
    if (!inviteJobId) {
      setResumeCtrlFeedback({
        type: 'error',
        text: 'Selecione uma vaga aberta para enviar este candidato à triagem (ATS).',
      });
      return;
    }
    const primaryApp = receivedResumesData.primaryAppByResumeId.get(activeResume.id);
    setSavingResumeCtrl(true);
    setResumeCtrlFeedback(null);
    const res = await onInviteResumeToJob({
      employerId: activeEmployer.id,
      resumeId: activeResume.id,
      jobId: inviteJobId,
      applicationId: primaryApp?.id,
      resumeData: activeResume,
      note: resumeNoteDraft,
    });
    setSavingResumeCtrl(false);
    if (res.ok) {
      setResumeCtrlFeedback({
        type: 'success',
        text: res.alreadyApplied
          ? 'Currículo vinculado à vaga (candidatura já constava na triagem).'
          : 'Currículo pré-selecionado e enviado para a triagem (ATS) da vaga.',
      });
    } else {
      setResumeCtrlFeedback({
        type: 'error',
        text: res.error || 'Não foi possível vincular o currículo.',
      });
    }
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPostFeedback(null);

    let resolvedCategory = String(category || '').trim();
    if (isCustomCategoryMode) {
      const registered = registerCustomDepartment(customCategoryInput);
      if (!registered) {
        setPostFeedback({
          type: 'error',
          message: 'Digite o nome do novo departamento (mínimo 2 caracteres).',
        });
        return;
      }
      resolvedCategory = registered;
      setCategory(registered);
      setIsCustomCategoryMode(false);
      setCustomCategoryInput('');
    } else if (resolvedCategory.length < 2) {
      setPostFeedback({
        type: 'error',
        message: 'Selecione ou cadastre um departamento válido para a vaga.',
      });
      return;
    }

    setPosting(true);

    const benefits = benefitsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const requirements = requirementsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    const responsibilities = responsibilitiesText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const parsedVacancies = Math.max(1, Math.min(200, Number.parseInt(vacanciesCount, 10) || 1));
    const res = await onCreateJob({
      title,
      company,
      companySector,
      city,
      neighborhood,
      category: resolvedCategory,
      contractType,
      modality,
      schedule,
      salaryMin: null,
      salaryMax: null,
      salaryDisplay: salaryDisplay.trim() || 'A combinar',
      benefits,
      description,
      requirements,
      responsibilities,
      planTier,
      employerId: activeEmployer?.id,
      companyLogoUrl: activeEmployer?.logoUrl || undefined,
      companyProfilePhotoUrl: activeEmployer?.profilePhotoUrl || undefined,
      hiringCompany: hiringCompany.trim() || undefined,
      isThirdPartyAnnouncement,
      vacanciesCount: parsedVacancies,
      expiresAt: expiresAt || undefined,
    });

    setPosting(false);
    if (res.ok) {
      setPostFeedback({
        type: 'success',
        message: `Vaga publicada com sucesso para ${hiringCompany.trim() || company || activeEmployer?.companyName || PORTAL_BRAND.name}.`,
      });
      setTitle('');
      setDescription('');
      setRequirementsText('');
      setResponsibilitiesText('');
      setSalaryDisplay('');
      setHiringCompany('');
      setIsThirdPartyAnnouncement(false);
      setVacanciesCount('1');
    } else {
      setPostFeedback({
        type: 'error',
        message: res.error || 'Erro ao publicar vaga.',
      });
    }
  };

  const openEditJobModal = (job: Job) => {
    if (!canManageJob(job)) return;
    setEditTitle(job.title);
    setEditCompanySector(job.companySector || activeEmployer?.sector || 'Comércio e Serviços');
    setEditCity(job.city || 'Olímpia');
    setEditNeighborhood(job.neighborhood || '');
    setEditCategory(job.category || 'Frente de Caixa');
    setEditIsCustomCategoryMode(false);
    setEditCustomCategoryInput('');
    setEditContractType(job.contractType);
    setEditModality(job.modality);
    setEditSchedule(job.schedule || 'Escala 6x1 · Horário a combinar');
    setEditSalaryDisplay(job.salaryDisplay || 'A combinar');
    setEditHiringCompany(job.hiringCompany || '');
    setEditIsThirdParty(Boolean(job.isThirdPartyAnnouncement));
    setEditVacanciesCount(String(job.vacanciesCount ?? 1));
    setEditExpiresAt((job.expiresAt || '').slice(0, 10));
    setEditStatus(job.status);
    setEditPlanTier(job.planTier);
    setEditDescription(job.description || '');
    setEditResponsibilitiesText((job.responsibilities ?? []).join('\n'));
    setEditRequirementsText((job.requirements ?? []).join('\n'));
    setEditBenefitsText((job.benefits ?? []).join(', '));
    setEditJobFeedback(null);
    setEditingJob(job);
  };

  const handleSaveEditJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingJob) return;
    if (!canManageJob(editingJob)) {
      setEditJobFeedback({
        type: 'error',
        message: 'Você só tem permissão para editar vagas cadastradas pela sua empresa.',
      });
      return;
    }

    setEditJobFeedback(null);

    let resolvedCategory = String(editCategory || '').trim();
    if (editIsCustomCategoryMode) {
      const registered = registerCustomDepartment(editCustomCategoryInput);
      if (!registered) {
        setEditJobFeedback({
          type: 'error',
          message: 'Digite o nome do novo departamento (mínimo 2 caracteres).',
        });
        return;
      }
      resolvedCategory = registered;
      setEditCategory(registered);
      setEditIsCustomCategoryMode(false);
      setEditCustomCategoryInput('');
    } else if (resolvedCategory.length < 2) {
      setEditJobFeedback({
        type: 'error',
        message: 'Selecione ou cadastre um departamento válido.',
      });
      return;
    }

    if (editTitle.trim().length < 2) {
      setEditJobFeedback({
        type: 'error',
        message: 'Informe o título da vaga (mínimo 2 caracteres).',
      });
      return;
    }

    if (editDescription.trim().length < 10) {
      setEditJobFeedback({
        type: 'error',
        message: 'Descreva a vaga com pelo menos 10 caracteres.',
      });
      return;
    }

    setSavingEditJob(true);
    const benefits = editBenefitsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const requirements = editRequirementsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    const responsibilities = editResponsibilitiesText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const parsedEditVacancies = Math.max(
      1,
      Math.min(200, Number.parseInt(editVacanciesCount, 10) || 1)
    );
    const res = await onUpdateJob(editingJob.id, {
      title: editTitle.trim(),
      companySector: editCompanySector.trim() || 'Comércio e Serviços',
      city: editCity,
      neighborhood: editNeighborhood.trim() || 'Centro',
      category: resolvedCategory,
      contractType: editContractType,
      modality: editModality,
      schedule: editSchedule.trim() || 'Horário comercial',
      salaryMin: editingJob.salaryMin ?? null,
      salaryMax: editingJob.salaryMax ?? null,
      salaryDisplay: editSalaryDisplay.trim() || 'A combinar',
      benefits,
      description: editDescription.trim(),
      requirements,
      responsibilities,
      planTier: editPlanTier,
      status: editStatus,
      hiringCompany: editHiringCompany.trim(),
      isThirdPartyAnnouncement: editIsThirdParty,
      vacanciesCount: parsedEditVacancies,
      expiresAt: editExpiresAt || undefined,
    });
    setSavingEditJob(false);

    if (res.ok) {
      setManageJobBanner(`Vaga "${editTitle.trim()}" atualizada com sucesso.`);
      setEditingJob(null);
    } else {
      setEditJobFeedback({
        type: 'error',
        message: res.error || 'Não foi possível salvar as alterações da vaga.',
      });
    }
  };

  const unreadRhCount = useMemo(
    () => notifications.filter((n) => n.recipientRole === 'rh' && !n.read).length,
    [notifications]
  );

  const filteredEmployerNotifications = useMemo(() => {
    if (notifScopeFilter === 'all') return notifications;
    return notifications.filter((n) => n.recipientRole === notifScopeFilter);
  }, [notifications, notifScopeFilter]);

  const navItems: {
    id: EmployerSubTab;
    label: string;
    count?: number;
    icon: typeof FileText;
  }[] = [
    {
      id: 'curriculos',
      label:
        isSiteAdmin && scopeFilter === 'all'
          ? 'Banco de Currículos'
          : 'Currículos Recebidos',
      count: employerVisibleResumes.length,
      icon: FileText,
    },
    {
      id: 'manage',
      label: 'Vagas e Triagem (ATS)',
      count: visibleJobs.length,
      icon: Briefcase,
    },
    {
      id: 'post',
      label: 'Publicar Vaga',
      icon: PlusCircle,
    },
    {
      id: 'notificacoes',
      label: 'Notificações',
      count: unreadRhCount,
      icon: Bell,
    },
    {
      id: 'perfil',
      label: 'Perfil e Logo',
      icon: Building2,
    },
    {
      id: 'diretorio',
      label: 'Minhas Lojas / Unidades',
      count:
        (activeEmployer?.stores?.length ?? 0) > 0
          ? activeEmployer!.stores!.length
          : isIquegamiContext
            ? IQUEGAMI_STORES.length
            : 0,
      icon: Store,
    },
    ...(isSiteAdmin
      ? [
          {
            id: 'blog' as const,
            label: 'Blog & Artigos',
            count: blogArticles.length,
            icon: BookOpen,
          },
          {
            id: 'admin' as const,
            label: 'Painel Admin',
            count: employers.length,
            icon: ShieldCheck,
          },
        ]
      : []),
  ];

  const renderResumeDossier = (
    resume: ResumeRecord,
    sheetRef: RefObject<HTMLDivElement | null>
  ) => {
    const ctrl = controlsByResumeId.get(resume.id);
    const primaryApp = receivedResumesData.primaryAppByResumeId.get(resume.id);
    const currentStage: EmployerResumeStage = ctrl?.stage ?? 'Novo';
    const stageMeta = getEmployerStageMeta(currentStage);
    const completeness = computeResumeCompleteness(resume);
    const completenessMeta = getResumeCompletenessMeta(completeness);
    const isFav = Boolean(ctrl?.favorite);
    const defaultWhatsappMessage = getWhatsappTemplateText(
      'entrevista',
      resume.fullName,
      primaryApp?.jobTitle || resume.desiredRole || resume.label
    );
    const whatsappHref = formatWhatsAppHref(resume.phone, defaultWhatsappMessage);

    return (
      <div ref={sheetRef} className="print-resume-sheet space-y-6">
        {/* Candidate Dossier Header */}
        <div className="print-sheet-header pb-5 border-b border-slate-200 flex flex-col gap-4">
          <div className="flex items-start gap-4 w-full min-w-0">
            {resume.photoUrl && (
              <img
                src={resume.photoUrl}
                alt={`Foto de ${resume.fullName}`}
                referrerPolicy="no-referrer"
                className="print-sheet-photo w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border border-slate-200 shrink-0 shadow-xs"
              />
            )}
            <div className="space-y-1 flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <h3 className="print-sheet-title font-display text-xl font-bold text-slate-900">
                  {resume.fullName}
                </h3>
                <span aria-hidden="true" className="text-slate-300 print:hidden">
                  ·
                </span>
                <span className={`text-xs print:hidden ${stageMeta.textClass}`}>{stageMeta.label}</span>
                <span aria-hidden="true" className="text-slate-300 print:hidden">
                  ·
                </span>
                <span
                  className={`font-mono text-xs font-bold tabular-nums print:hidden ${completenessMeta.textClass}`}
                >
                  {completeness}% preenchido
                </span>
              </div>
              <div className="flex items-center gap-2.5 pt-1 max-w-xs print:hidden">
                <div
                  className={`flex-1 h-1.5 ${completenessMeta.trackClass} rounded-full overflow-hidden`}
                >
                  <div
                    className={`h-full ${completenessMeta.barClass}`}
                    style={{ width: `${completeness}%` }}
                  />
                </div>
                <span className={`text-[11px] font-semibold ${completenessMeta.textClass} whitespace-nowrap`}>
                  {completenessMeta.label}
                </span>
              </div>
              <p className="print-sheet-subtitle text-sm font-medium text-blue-800 pt-0.5">
                {resume.desiredRole || resume.label}
                {resume.experienceLevel ? ` · ${resume.experienceLevel}` : ''}
              </p>
              <p className="print-sheet-meta text-xs text-slate-600 pt-1 break-words">
                {resume.address ? `${resume.address}, ` : ''}
                {resume.neighborhood || 'Centro'} — {resume.city}, SP
                {resume.zipCode ? ` · CEP ${resume.zipCode}` : ''}
              </p>
              <p className="print-sheet-meta text-xs text-slate-600 break-words">
                {resume.availability} · {resume.hasDriversLicense}
                {resume.hasOwnTransport ? ` · ${resume.hasOwnTransport}` : ''}
                {resume.salaryExpectation ? ` · Pretensão: ${resume.salaryExpectation}` : ''}
                {resume.isPcd ? ` · PCD${resume.pcdDetails ? ` (${resume.pcdDetails})` : ''}` : ''}
              </p>
              <p className="print-sheet-meta text-xs text-slate-500 font-mono tabular-nums break-words">
                {resume.phone || 'Telefone não informado'}
                {resume.secondaryPhone ? ` / ${resume.secondaryPhone}` : ''} · {resume.email}
                {resume.birthDate ? ` · Nasc.: ${resume.birthDate}` : ''} · Atualizado em{' '}
                {formatShortDate(resume.updatedAt)}
              </p>
              {resume.linkedinOrPortfolio && (
                <p className="print-sheet-meta text-xs text-blue-800 pt-0.5 break-all">
                  {resume.linkedinOrPortfolio}
                </p>
              )}
              {(() => {
                const appliedForCompany =
                  receivedResumesData.appliedJobsByResumeId.get(resume.id) ?? [];
                if (appliedForCompany.length === 0) return null;
                return (
                  <p className="text-xs font-medium text-teal-800 bg-teal-50 border border-teal-200 rounded-md px-2.5 py-1 mt-1.5 inline-block print:hidden">
                    Enviado para:{' '}
                    {appliedForCompany.map((item) => item.jobTitle).join(' · ')}
                  </p>
                );
              })()}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1 print:hidden">
            <button
              type="button"
              disabled={savingResumeCtrl}
              onClick={() => handleToggleFavoriteResume(resume.id)}
              aria-pressed={isFav}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                isFav
                  ? 'border-amber-400 bg-amber-50 text-amber-800'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Star
                className={`w-3.5 h-3.5 ${isFav ? 'fill-amber-500 text-amber-500' : ''}`}
                aria-hidden="true"
              />
              <span>{isFav ? 'Favorito' : 'Favoritar'}</span>
            </button>

            {whatsappHref && (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-lg transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>WhatsApp</span>
              </a>
            )}

            <button
              type="button"
              onClick={() =>
                openWhatsappModal({
                  candidateId: primaryApp?.ownerUid || resume.candidateId,
                  candidateName: resume.fullName,
                  candidatePhone: resume.phone,
                  jobTitle: primaryApp?.jobTitle || resume.desiredRole || resume.label,
                  jobId: primaryApp?.jobId,
                  applicationId: primaryApp?.id,
                })
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors whitespace-nowrap cursor-pointer shadow-sm"
            >
              <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Enviar WhatsApp</span>
            </button>

            {primaryApp && onNotifyApplicant && (
              <button
                type="button"
                onClick={() => {
                  setNotifyAppId(primaryApp.id);
                  setNotifyAppTitle(
                    `Atualização — ${primaryApp.jobTitle} (${activeEmployer?.companyName || primaryApp.companyName})`
                  );
                  setNotifyAppMessage(
                    `Olá ${primaryApp.candidateName.split(' ')[0] || primaryApp.candidateName}, recebemos sua candidatura para a vaga de ${primaryApp.jobTitle} e atualizamos seu processo.`
                  );
                  setApplicantNotifyFeedback(null);
                  setDossierModalOpen(false);
                  setSubTab('notificacoes');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                <Bell className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Notificar</span>
              </button>
            )}

            <a
              href={`mailto:${resume.email}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 rounded-lg transition-colors whitespace-nowrap"
            >
              <Mail className="w-3.5 h-3.5" aria-hidden="true" />
              <span>E-mail</span>
            </a>

            <button
              type="button"
              onClick={() => printSinglePageElement(sheetRef.current)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Imprimir</span>
            </button>
          </div>
        </div>

        {/* Company Resume Control Console */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4 print:hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h4 className="font-display text-sm font-bold text-slate-900">
                Controle do RH sobre este currículo
              </h4>
              <p className="text-xs text-slate-500">
                {activeEmployer
                  ? `Classificação e anotações privadas da empresa ${activeEmployer.companyName}.`
                  : 'Cadastre ou selecione sua empresa para classificar, anotar e convidar candidatos.'}
              </p>
            </div>
            {!activeEmployer && (
              <button
                type="button"
                onClick={() => setShowAuthBox(true)}
                className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
              >
                Selecionar / Cadastrar Empresa
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Etapa do processo na empresa
              </label>
              <select
                disabled={!activeEmployer || savingResumeCtrl}
                value={currentStage}
                onChange={(e) =>
                  handleChangeResumeStage(resume.id, e.target.value as EmployerResumeStage)
                }
                className="w-full px-3 py-2 text-xs font-semibold border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-red-600 disabled:opacity-60 cursor-pointer"
              >
                {EMPLOYER_STAGE_OPTIONS.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Vincular / Convidar para vaga
              </label>
              <div className="flex gap-2">
                <select
                  disabled={!activeEmployer || savingResumeCtrl || activePortalJobs.length === 0}
                  value={inviteJobId}
                  onChange={(e) => setInviteJobId(e.target.value)}
                  className="flex-1 min-w-0 px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-red-600 disabled:opacity-60 cursor-pointer"
                >
                  <option value="">
                    {activePortalJobs.length === 0
                      ? 'Nenhuma vaga ativa no momento'
                      : 'Selecione uma vaga ativa...'}
                  </option>
                  {activePortalJobs.map((j) => (
                    <option key={j.id} value={j.id}>
                      {j.title} ({j.company})
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={!activeEmployer || !inviteJobId || savingResumeCtrl}
                  onClick={handleInviteSelectedResume}
                  className="inline-flex items-center gap-1 px-3 py-2 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Vincular</span>
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-medium text-slate-700">
              Anotações e parecer interno do recrutador
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <textarea
                rows={2}
                disabled={!activeEmployer}
                value={resumeNoteDraft}
                onChange={(e) => setResumeNoteDraft(e.target.value)}
                placeholder="Registre impressões da entrevista, pretensão salarial ou disponibilidade..."
                className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-red-600 disabled:opacity-60"
              />
              <button
                type="button"
                disabled={!activeEmployer || savingResumeCtrl}
                onClick={handleSaveResumeNote}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-semibold rounded-lg self-start sm:self-end whitespace-nowrap shrink-0 cursor-pointer"
              >
                {savingResumeCtrl ? 'Salvando...' : 'Salvar parecer'}
              </button>
            </div>
          </div>

          {resumeCtrlFeedback && (
            <p
              role="status"
              className={`text-xs font-medium ${
                resumeCtrlFeedback.type === 'error' ? 'text-red-700' : 'text-emerald-700'
              }`}
            >
              {resumeCtrlFeedback.text}
            </p>
          )}
        </div>

        {/* Structured Resume Sections */}
        <div className="print-sheet-body space-y-5 text-sm text-slate-700">
          {((resume.desiredDepartments && resume.desiredDepartments.length > 0) ||
            resume.preferredStoreUnit) && (
            <div className="print-sheet-grid-2 grid grid-cols-1 sm:grid-cols-2 gap-3 pb-4 border-b border-slate-100">
              {resume.desiredDepartments && resume.desiredDepartments.length > 0 && (
                <div>
                  <h4 className="print-sheet-heading font-display text-xs font-semibold text-slate-500 mb-0.5">
                    Setores de interesse
                  </h4>
                  <p className="text-slate-800">{resume.desiredDepartments.join(' · ')}</p>
                </div>
              )}
              {resume.preferredStoreUnit && (
                <div>
                  <h4 className="print-sheet-heading font-display text-xs font-semibold text-slate-500 mb-0.5">
                    Unidade preferida
                  </h4>
                  <p className="text-slate-800">{resume.preferredStoreUnit}</p>
                </div>
              )}
            </div>
          )}

          <div className="print-avoid-break">
            <h4 className="print-sheet-heading font-display text-sm font-bold text-slate-900 mb-1.5">
              Resumo Profissional
            </h4>
            <p className="leading-relaxed print:leading-snug">
              {resume.summary || 'O candidato não preencheu um resumo profissional.'}
            </p>
          </div>

          {resume.skills.length > 0 && (
            <div className="print-sheet-section print-avoid-break pt-4 border-t border-slate-100">
              <h4 className="print-sheet-heading font-display text-sm font-bold text-slate-900 mb-1.5">
                Competências
              </h4>
              <p className="text-slate-700">{resume.skills.join(' · ')}</p>
            </div>
          )}

          {resume.experiences.length > 0 && (
            <div className="print-sheet-section pt-4 border-t border-slate-100 space-y-3">
              <h4 className="print-sheet-heading font-display text-sm font-bold text-slate-900">
                Experiência Profissional
              </h4>
              {resume.experiences.map((exp) => (
                <div key={exp.id} className="print-avoid-break">
                  <p className="font-semibold text-slate-900">
                    {exp.role} — {exp.company}{' '}
                    <span className="font-normal text-xs text-slate-500">({exp.period})</span>
                  </p>
                  {exp.description && (
                    <p className="text-slate-700 mt-0.5 leading-snug">{exp.description}</p>
                  )}
                </div>
              ))}
            </div>
          )}

          {(resume.educationLevel ||
            resume.education.length > 0 ||
            (resume.courses && resume.courses.length > 0) ||
            (resume.languages && resume.languages.length > 0)) && (
            <div className="print-sheet-section print-sheet-grid-2 pt-4 border-t border-slate-100 grid grid-cols-1 gap-4">
              {(resume.educationLevel || resume.education.length > 0) && (
                <div className="print-avoid-break space-y-1.5">
                  <h4 className="print-sheet-heading font-display text-sm font-bold text-slate-900">
                    Formação Acadêmica
                  </h4>
                  {resume.educationLevel && (
                    <p>
                      Escolaridade: <strong className="text-slate-900">{resume.educationLevel}</strong>
                    </p>
                  )}
                  {resume.education.map((edu) => (
                    <p key={edu.id}>
                      <strong className="text-slate-900">{edu.course}</strong> · {edu.institution} (
                      {edu.year}
                      {edu.status ? ` — ${edu.status}` : ''})
                    </p>
                  ))}
                </div>
              )}

              {((resume.courses && resume.courses.length > 0) ||
                (resume.languages && resume.languages.length > 0)) && (
                <div className="print-avoid-break space-y-2.5">
                  {resume.courses && resume.courses.length > 0 && (
                    <div className="space-y-1">
                      <h4 className="print-sheet-heading font-display text-sm font-bold text-slate-900">
                        Cursos e Certificações
                      </h4>
                      {resume.courses.map((c) => (
                        <p key={c.id}>
                          <strong className="text-slate-900">{c.name}</strong>
                          {c.institution ? ` · ${c.institution}` : ''}
                          {c.hours ? ` · ${c.hours}` : ''}
                          {c.year ? ` (${c.year})` : ''}
                        </p>
                      ))}
                    </div>
                  )}

                  {resume.languages && resume.languages.length > 0 && (
                    <div className="space-y-1">
                      <h4 className="print-sheet-heading font-display text-sm font-bold text-slate-900">
                        Idiomas
                      </h4>
                      <p className="text-slate-700">
                        {resume.languages.map((l) => `${l.language} (${l.level})`).join(' · ')}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {(resume.workedAtIquegamiBefore || resume.referralInfo || resume.additionalNotes) && (
            <div className="print-sheet-section print-avoid-break pt-4 border-t border-slate-100 space-y-1 text-sm text-slate-700">
              <h4 className="print-sheet-heading font-display text-sm font-bold text-slate-900 mb-1">
                Informações Adicionais
              </h4>
              {resume.workedAtIquegamiBefore && (
                <p>• Já trabalhou anteriormente em empresa parceira do portal.</p>
              )}
              {resume.referralInfo && <p>• Indicação / Origem: {resume.referralInfo}</p>}
              {resume.additionalNotes && <p>• Observações: {resume.additionalNotes}</p>}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-5 sm:space-y-7 print:max-w-none print:p-0 print:m-0 print:space-y-0">
      {/* Top Employer Context Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 sm:gap-5 print:hidden">
        <div className="flex items-start gap-3 sm:gap-4 min-w-0">
          {activeEmployer && (activeEmployer.profilePhotoUrl || activeEmployer.logoUrl || getCompanyLogo(activeEmployer.companyName)) && (
            <div className="flex items-center gap-2 shrink-0 pt-0.5">
              {activeEmployer.profilePhotoUrl && (
                <img
                  src={activeEmployer.profilePhotoUrl}
                  alt={`Foto de perfil de ${activeEmployer.companyName}`}
                  className="w-11 h-11 sm:w-12 sm:h-12 rounded-full object-cover border border-slate-200 shadow-xs"
                />
              )}
              {(activeEmployer.logoUrl || getCompanyLogo(activeEmployer.companyName)) && (
                <img
                  src={activeEmployer.logoUrl || getCompanyLogo(activeEmployer.companyName) || ''}
                  alt={`Logo de ${activeEmployer.companyName}`}
                  className="h-8 sm:h-9 max-w-[96px] sm:max-w-[110px] w-auto object-contain rounded-lg border border-slate-100 bg-slate-50 px-2 py-1"
                />
              )}
            </div>
          )}
          <div className="space-y-1 min-w-0">
            <p className="text-xs font-semibold text-teal-700">
              {isSiteAdmin ? `Administração Geral · ${PORTAL_BRAND.name}` : `Área da Empresa · ${PORTAL_BRAND.name}`}
            </p>
            <h1 className="font-display text-xl sm:text-3xl font-bold text-slate-900 tracking-tight break-words">
              {activeEmployer
                ? activeEmployer.companyName
                : `Portal de Seleção ${PORTAL_BRAND.name}`}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 break-words">
              {activeEmployer
                ? `${activeEmployer.cnpj ? `CNPJ ${activeEmployer.cnpj} · ` : ''}${activeEmployer.sector} · ${activeEmployer.city}, SP`
                : 'Gerencie suas vagas, triagem de candidatos no Kanban e currículos enviados para a empresa.'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setSubTab('curriculos')}
            className={`w-full sm:w-auto px-4 min-h-[44px] sm:min-h-0 sm:py-2 text-xs sm:text-sm font-semibold rounded-xl sm:rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              subTab === 'curriculos'
                ? 'border-red-600 bg-red-50 text-red-700'
                : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-800'
            }`}
          >
            {isSiteAdmin && scopeFilter === 'all'
              ? `Banco de Currículos (${employerVisibleResumes.length})`
              : `Currículos Recebidos (${employerVisibleResumes.length})`}
          </button>
          <button
            type="button"
            onClick={() => setSubTab('post')}
            className="w-full sm:w-auto px-4 min-h-[44px] sm:min-h-0 sm:py-2 bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-semibold rounded-xl sm:rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Anunciar Nova Vaga
          </button>
          {isSiteAdmin && (
            <button
              type="button"
              onClick={() => setSubTab('blog')}
              className={`w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3.5 min-h-[44px] sm:min-h-0 sm:py-2 border text-xs sm:text-sm font-semibold rounded-xl sm:rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                subTab === 'blog'
                  ? 'border-teal-600 bg-teal-50 text-teal-800'
                  : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
              }`}
            >
              <BookOpen className="w-4 h-4" aria-hidden="true" />
              <span>Blog & Artigos ({blogArticles.length})</span>
            </button>
          )}
          {activeEmployer && isSiteAdmin && (
            <button
              type="button"
              onClick={() => setShowAuthBox((prev) => !prev)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3.5 min-h-[44px] sm:min-h-0 sm:py-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-medium rounded-xl sm:rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogIn className="w-4 h-4" aria-hidden="true" />
              <span>{showAuthBox ? 'Fechar seleção' : 'Alternar Empresa'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Employer Switch / Register Panel (exclusive to site admin) */}
      {isSiteAdmin && (showAuthBox || !activeEmployer) && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5 print:hidden">
          <div className="pb-4 border-b border-slate-200">
            <h2 className="font-display text-base font-bold text-slate-900">
              Selecionar ou cadastrar unidade / equipe de RH
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Alterne entre perfis de RH cadastrados ou registre uma unidade para salvar favoritos,
              pareceres de entrevista e novas vagas.
            </p>
          </div>

          {employers.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {employers.map((emp) => (
                <button
                  key={emp.id}
                  type="button"
                  onClick={() => {
                    onSelectEmployer(emp);
                    setShowAuthBox(false);
                  }}
                  className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                    activeEmployer?.id === emp.id
                      ? 'border-red-600 bg-red-50 text-red-700 font-semibold'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <Building2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{emp.companyName}</span>
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={handleAuthSubmit}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-1"
          >
            <input
              type="text"
              required
              value={authCompanyName}
              onChange={(e) => setAuthCompanyName(e.target.value)}
              placeholder="Ex.: Iquegami — Loja 15 *"
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
            />
            <input
              type="text"
              value={authCnpj}
              onChange={(e) => setAuthCnpj(e.target.value)}
              placeholder={`CNPJ (${IQUEGAMI_BRAND.cnpj})`}
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
            />
            <input
              type="email"
              required
              value={authEmail}
              onChange={(e) => setAuthEmail(e.target.value)}
              placeholder={`E-mail do RH (ex: ${PORTAL_BRAND.contactEmail}) *`}
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
            />
            <select
              value={authCity}
              onChange={(e) => setAuthCity(e.target.value)}
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-red-600"
            >
              {CITY_OPTIONS.filter((c) => c !== 'Todas').map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <button
              type="submit"
              disabled={authBusy}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              {authBusy ? 'Acessando...' : 'Entrar / Cadastrar'}
            </button>
          </form>
          {authFeedback && (
            <p
              role="status"
              className={`text-xs font-medium ${
                authFeedback.type === 'error' ? 'text-red-700' : 'text-emerald-700'
              }`}
            >
              {authFeedback.text}
            </p>
          )}
        </div>
      )}

      {/* KPI Metrics Row */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-2 lg:grid-cols-4 gap-6 print:hidden">
        <div>
          <p className="text-xs text-slate-500">
            {isSiteAdmin && scopeFilter === 'all'
              ? 'Currículos cadastrados no portal'
              : 'Currículos recebidos pela empresa'}
          </p>
          <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums mt-1">
            {employerVisibleResumes.length}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Favoritos / Em seleção</p>
          <p className="font-mono text-2xl font-semibold text-red-700 tabular-nums mt-1">
            {favoritesCount + interviewPipelineCount}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Vagas ativas / preenchidas</p>
          <div className="flex items-baseline gap-2 mt-1">
            <p className="font-mono text-2xl font-semibold text-emerald-700 tabular-nums">
              {jobStatusCounts.Ativa}
            </p>
            <span className="text-xs font-semibold text-indigo-700 font-mono tabular-nums">
              / {jobStatusCounts.Preenchida}{' '}
              {jobStatusCounts.Preenchida === 1 ? 'preenchida' : 'preenchidas'}
            </span>
          </div>
        </div>
        <div>
          <p className="text-xs text-slate-500">Candidaturas recebidas</p>
          <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums mt-1">
            {companyScopedApplicationsCount}
          </p>
        </div>
      </div>

      {/* Modern SaaS Workspace Shell: Left Rail (Desktop) + Tabs (Mobile) + Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start print:block print:gap-0 print:m-0">
        {/* Left Navigation Sidebar (Desktop) & Segmented Strip (Mobile/Tablet) */}
        <aside className="lg:col-span-3 print:hidden">
          <nav
            aria-label="Menu da Área da Empresa"
            className="bg-white border border-slate-200 rounded-2xl p-2 flex lg:flex-col gap-1.5 overflow-x-auto snap-x no-scrollbar"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = subTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSubTab(item.id)}
                  className={`flex items-center justify-between gap-2.5 px-3.5 min-h-[44px] lg:min-h-0 lg:py-2.5 text-xs sm:text-sm rounded-xl lg:rounded-lg transition-colors whitespace-nowrap shrink-0 snap-start cursor-pointer ${
                    isActive
                      ? 'bg-red-50 text-red-700 font-semibold'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${isActive ? 'text-red-700' : 'text-slate-400'}`}
                      aria-hidden="true"
                    />
                    <span>{item.label}</span>
                  </span>
                  {item.count !== undefined && (
                    <span
                      className={`font-mono text-xs tabular-nums ${
                        isActive ? 'text-red-700' : 'text-slate-400'
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Workspace Panel */}
        <div className="lg:col-span-9 space-y-6 min-w-0 print:w-full print:m-0 print:space-y-0">
          {/* Sub-tab: Company Resume Control (Controle de Currículos) */}
          {subTab === 'curriculos' && (
            <div className="space-y-5 print:space-y-0">
              {/* Filter & Action Toolbar */}
              <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3 print:hidden">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-lg font-bold text-slate-900">
                      {isSiteAdmin && scopeFilter === 'all'
                        ? 'Banco Geral de Currículos (Admin)'
                        : 'Currículos Recebidos pela Empresa'}
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                      {filteredEmployerResumes.length}{' '}
                      {filteredEmployerResumes.length === 1
                        ? 'currículo recebido'
                        : 'currículos recebidos'}{' '}
                      {isSiteAdmin && scopeFilter === 'all'
                        ? 'no portal'
                        : 'para vagas desta empresa'}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div
                      role="group"
                      aria-label="Modo de visualização do banco de currículos"
                      className="inline-flex items-center p-0.5 bg-slate-100 border border-slate-200 rounded-lg"
                    >
                      <button
                        type="button"
                        onClick={() => setResumeViewMode('kanban')}
                        aria-pressed={resumeViewMode === 'kanban'}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                          resumeViewMode === 'kanban'
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <Columns3 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Kanban</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setResumeViewMode('list');
                          setDossierModalOpen(false);
                        }}
                        aria-pressed={resumeViewMode === 'list'}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                          resumeViewMode === 'list'
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <List className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Lista</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setResOnlyFavorites((prev) => !prev)}
                      aria-pressed={resOnlyFavorites}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        resOnlyFavorites
                          ? 'border-amber-400 bg-amber-50 text-amber-800'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <Star
                        className={`w-3.5 h-3.5 ${
                          resOnlyFavorites ? 'fill-amber-500 text-amber-500' : ''
                        }`}
                        aria-hidden="true"
                      />
                      <span>Favoritos ({favoritesCount})</span>
                    </button>

                    <button
                      type="button"
                      disabled={filteredEmployerResumes.length === 0}
                      onClick={() =>
                        exportResumesToCsv(filteredEmployerResumes, controlsByResumeId)
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-50 text-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Exportar CSV</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2.5 pt-2 border-t border-slate-100">
                  <label className="flex items-center gap-2 border border-slate-200 rounded-lg px-3 py-2 bg-slate-50 focus-within:bg-white focus-within:border-red-600">
                    <Search className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                    <input
                      type="text"
                      value={resSearch}
                      onChange={(e) => setResSearch(e.target.value)}
                      placeholder="Cargo, nome ou habilidade..."
                      className="w-full text-xs sm:text-sm text-slate-900 bg-transparent focus:outline-none"
                    />
                  </label>

                  <select
                    aria-label="Filtrar currículos por cidade"
                    value={resCity}
                    onChange={(e) => setResCity(e.target.value)}
                    className="border border-slate-200 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800 bg-slate-50 focus:outline-none focus:border-red-600 cursor-pointer"
                  >
                    {CITY_OPTIONS.map((c) => (
                      <option key={c} value={c}>
                        {c === 'Todas' ? 'Cidade: Todas' : c}
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label="Filtrar currículos por etapa na empresa"
                    value={resStageFilter}
                    onChange={(e) =>
                      setResStageFilter(e.target.value as 'Todos' | EmployerResumeStage)
                    }
                    className="border border-slate-200 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800 bg-slate-50 focus:outline-none focus:border-red-600 cursor-pointer"
                  >
                    <option value="Todos">Etapa: Todas</option>
                    {EMPLOYER_STAGE_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        Etapa: {st}
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label="Filtrar por CNH"
                    value={resCnhFilter}
                    onChange={(e) => setResCnhFilter(e.target.value as 'Todas' | 'Com CNH')}
                    className="border border-slate-200 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-800 bg-slate-50 focus:outline-none focus:border-red-600 cursor-pointer"
                  >
                    <option value="Todas">CNH: Indiferente</option>
                    <option value="Com CNH">Apenas com CNH</option>
                  </select>
                </div>
              </div>

              {filteredEmployerResumes.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
                  <FileText className="w-8 h-8 text-slate-400 mx-auto" />
                  <p className="text-sm font-medium text-slate-800">
                    {employerVisibleResumes.length === 0
                      ? isSiteAdmin && scopeFilter === 'all'
                        ? 'Nenhum currículo cadastrado no portal ainda.'
                        : 'Nenhum currículo enviado para sua empresa ainda.'
                      : 'Nenhum currículo encontrado com os filtros aplicados.'}
                  </p>
                  <p className="text-xs text-slate-500 max-w-md mx-auto">
                    {employerVisibleResumes.length === 0
                      ? isSiteAdmin && scopeFilter === 'all'
                        ? 'Os currículos cadastrados pelos candidatos aparecerão aqui para consulta administrativa.'
                        : 'Sua empresa visualiza exclusivamente os currículos de candidatos que se candidataram às suas vagas.'
                      : 'Tente limpar a busca ou ampliar a cidade/etapa selecionada.'}
                  </p>
                  {(resSearch ||
                    resCity !== 'Todas' ||
                    resStageFilter !== 'Todos' ||
                    resCnhFilter !== 'Todas' ||
                    resOnlyFavorites) && (
                    <button
                      type="button"
                      onClick={() => {
                        setResSearch('');
                        setResCity('Todas');
                        setResStageFilter('Todos');
                        setResCnhFilter('Todas');
                        setResOnlyFavorites(false);
                      }}
                      className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-lg cursor-pointer"
                    >
                      Limpar filtros
                    </button>
                  )}
                </div>
              ) : resumeViewMode === 'kanban' ? (
                <div className="space-y-3 print:hidden">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 px-1">
                    <span>
                      Arraste um card entre as colunas ou use o seletor no card para mover de etapa.
                      Clique no candidato para abrir o dossiê completo.
                    </span>
                  </div>

                  <div className="flex gap-3.5 sm:gap-4 overflow-x-auto pb-4 items-start snap-x snap-mandatory sm:snap-none">
                    {kanbanStagesToShow.map((stage) => {
                      const columnResumes = resumesByStage.get(stage) ?? [];
                      const isDropTarget = dragOverStage === stage;
                      const stageBorderClass =
                        stage === 'Contratado'
                          ? 'border-t-emerald-600'
                          : stage === 'Em entrevista'
                            ? 'border-t-blue-700'
                            : stage === 'Pré-selecionado'
                              ? 'border-t-indigo-600'
                              : stage === 'Banco de reserva'
                                ? 'border-t-amber-500'
                                : stage === 'Descartado'
                                  ? 'border-t-slate-400'
                                  : 'border-t-red-600';

                      return (
                        <div
                          key={stage}
                          onDragOver={(e) => {
                            e.preventDefault();
                            if (dragOverStage !== stage) setDragOverStage(stage);
                          }}
                          onDragLeave={() => {
                            if (dragOverStage === stage) setDragOverStage(null);
                          }}
                          onDrop={(e) => {
                            e.preventDefault();
                            const draggedId =
                              e.dataTransfer.getData('text/plain') || draggingResumeId;
                            setDragOverStage(null);
                            setDraggingResumeId(null);
                            if (draggedId) {
                              const currentStage = controlsByResumeId.get(draggedId)?.stage ?? 'Novo';
                              if (currentStage !== stage) {
                                void handleChangeResumeStage(draggedId, stage);
                              }
                            }
                          }}
                          className={`min-w-[82vw] sm:min-w-[275px] w-[82vw] sm:w-[280px] shrink-0 snap-center rounded-xl border border-t-4 ${stageBorderClass} transition-colors flex flex-col max-h-[calc(100dvh-14rem)] ${
                            isDropTarget
                              ? 'bg-red-50/70 border-red-400 ring-1 ring-red-400'
                              : 'bg-slate-100/80 border-slate-200'
                          }`}
                        >
                          <div className="px-3.5 py-3 border-b border-slate-200/80 bg-white/80 rounded-t-lg flex items-center justify-between gap-2">
                            <h3 className="font-display text-xs font-bold text-slate-900 truncate">
                              {stage}
                            </h3>
                            <span className="font-mono text-xs font-semibold text-slate-700 bg-slate-100 border border-slate-200 rounded-md px-2 py-0.5 tabular-nums">
                              {columnResumes.length}
                            </span>
                          </div>

                          <div className="p-2.5 space-y-2.5 overflow-y-auto flex-1">
                            {columnResumes.length === 0 ? (
                              <div className="py-8 px-3 text-center border border-dashed border-slate-300 rounded-lg text-xs text-slate-400">
                                Nenhum currículo em "{stage}"
                              </div>
                            ) : (
                              columnResumes.map((r) => {
                                const ctrl = controlsByResumeId.get(r.id);
                                const isFav = Boolean(ctrl?.favorite);
                                const linkedJob = ctrl?.linkedJobId
                                  ? jobsById.get(ctrl.linkedJobId)
                                  : undefined;
                                const isBeingDragged = draggingResumeId === r.id;
                                const completeness = computeResumeCompleteness(r);
                                const completenessMeta = getResumeCompletenessMeta(completeness);

                                return (
                                  <div
                                    key={r.id}
                                    draggable
                                    onDragStart={(e) => {
                                      setDraggingResumeId(r.id);
                                      e.dataTransfer.setData('text/plain', r.id);
                                      e.dataTransfer.effectAllowed = 'move';
                                    }}
                                    onDragEnd={() => {
                                      setDraggingResumeId(null);
                                      setDragOverStage(null);
                                    }}
                                    className={`bg-white border rounded-lg p-3 space-y-2.5 transition-shadow cursor-grab active:cursor-grabbing ${
                                      selectedResumeId === r.id && dossierModalOpen
                                        ? 'border-red-600 ring-1 ring-red-600'
                                        : 'border-slate-200 hover:border-slate-300'
                                    } ${isBeingDragged ? 'opacity-50' : ''}`}
                                  >
                                    <div className="flex items-start justify-between gap-2">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setSelectedResumeId(r.id);
                                          setDossierModalOpen(true);
                                        }}
                                        className="flex-1 flex items-center gap-2.5 text-left min-w-0 cursor-pointer"
                                      >
                                        {r.photoUrl && (
                                          <img
                                            src={r.photoUrl}
                                            alt={`Foto de ${r.fullName}`}
                                            className="w-9 h-9 rounded-full object-cover border border-slate-200 shrink-0"
                                          />
                                        )}
                                        <div className="min-w-0 flex-1">
                                          <p className="font-display text-sm font-bold text-slate-900 truncate hover:text-red-700 transition-colors">
                                            {r.fullName}
                                          </p>
                                          <p className="text-xs font-medium text-blue-800 truncate mt-0.5">
                                            {r.desiredRole || r.label}
                                          </p>
                                        </div>
                                      </button>

                                      <button
                                        type="button"
                                        aria-label={
                                          isFav
                                            ? `Remover ${r.fullName} dos favoritos`
                                            : `Favoritar ${r.fullName}`
                                        }
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          void handleToggleFavoriteResume(r.id);
                                        }}
                                        className="p-1 rounded text-slate-400 hover:text-amber-500 cursor-pointer shrink-0"
                                      >
                                        <Star
                                          className={`w-3.5 h-3.5 ${
                                            isFav ? 'fill-amber-500 text-amber-500' : ''
                                          }`}
                                        />
                                      </button>
                                    </div>

                                    <button
                                      type="button"
                                      onClick={() => {
                                        setSelectedResumeId(r.id);
                                        setDossierModalOpen(true);
                                      }}
                                      className="w-full text-left space-y-1.5 cursor-pointer"
                                    >
                                      <p className="text-[11px] text-slate-600 truncate">
                                        {r.city}, SP{r.neighborhood ? ` · ${r.neighborhood}` : ''} ·{' '}
                                        {r.hasDriversLicense}
                                      </p>
                                      <div className="space-y-1 pt-0.5">
                                        <div className="flex items-center justify-between text-[11px]">
                                          <span className="text-slate-500">Preenchimento</span>
                                          <span
                                            className={`font-mono font-bold tabular-nums ${completenessMeta.textClass}`}
                                          >
                                            {completeness}%
                                          </span>
                                        </div>
                                        <div
                                          className={`w-full h-1.5 ${completenessMeta.trackClass} rounded-full overflow-hidden`}
                                        >
                                          <div
                                            className={`h-full ${completenessMeta.barClass}`}
                                            style={{ width: `${completeness}%` }}
                                          />
                                        </div>
                                      </div>
                                      {linkedJob ? (
                                        <p className="text-[11px] font-medium text-indigo-700 truncate">
                                          Vaga: {linkedJob.title}
                                        </p>
                                      ) : receivedResumesData.appliedJobsByResumeId.get(r.id)?.[0] ? (
                                        <p className="text-[11px] font-medium text-teal-700 truncate">
                                          Candidatura:{' '}
                                          {receivedResumesData.appliedJobsByResumeId.get(r.id)![0].jobTitle}
                                        </p>
                                      ) : null}
                                      {ctrl?.note && (
                                        <p className="text-[11px] text-slate-500 italic line-clamp-2">
                                          "{ctrl.note}"
                                        </p>
                                      )}
                                    </button>

                                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                                      <select
                                        aria-label={`Mover ${r.fullName} para etapa`}
                                        disabled={!activeEmployer || savingResumeCtrl}
                                        value={stage}
                                        onChange={(e) =>
                                          void handleChangeResumeStage(
                                            r.id,
                                            e.target.value as EmployerResumeStage
                                          )
                                        }
                                        className="flex-1 min-w-0 px-2 py-1 text-[11px] font-medium border border-slate-200 rounded bg-slate-50 text-slate-800 focus:outline-none focus:border-red-600 cursor-pointer"
                                      >
                                        {EMPLOYER_STAGE_OPTIONS.map((st) => (
                                          <option key={st} value={st}>
                                            {st}
                                          </option>
                                        ))}
                                      </select>

                                      <button
                                        type="button"
                                        onClick={() => {
                                          setSelectedResumeId(r.id);
                                          setDossierModalOpen(true);
                                        }}
                                        className="px-2.5 py-1 text-[11px] font-semibold text-red-700 hover:bg-red-50 border border-slate-200 rounded whitespace-nowrap cursor-pointer"
                                      >
                                        Abrir
                                      </button>
                                    </div>
                                  </div>
                                );
                              })
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
                  {/* Left: Candidate Resume List */}
                  <div className="xl:col-span-5 space-y-2.5 xl:max-h-[calc(100vh-8rem)] xl:overflow-y-auto xl:pr-1 print:hidden">
                    {filteredEmployerResumes.map((r) => {
                      const selected = activeResume?.id === r.id;
                      const ctrl = controlsByResumeId.get(r.id);
                      const stageMeta = getEmployerStageMeta(ctrl?.stage ?? 'Novo');
                      const isFav = Boolean(ctrl?.favorite);
                      const completeness = computeResumeCompleteness(r);
                      const completenessMeta = getResumeCompletenessMeta(completeness);

                      return (
                        <div
                          key={r.id}
                          className={`rounded-xl border transition-colors p-4 ${
                            selected
                              ? 'bg-white border-red-600 ring-1 ring-red-600'
                              : 'bg-white border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedResumeId(r.id);
                                if (window.innerWidth < 1280) {
                                  setDossierModalOpen(true);
                                }
                              }}
                              className="flex-1 text-left min-w-0 cursor-pointer"
                            >
                              <div className="flex items-center gap-3">
                                {r.photoUrl && (
                                  <img
                                    src={r.photoUrl}
                                    alt={`Foto de ${r.fullName}`}
                                    className="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0"
                                  />
                                )}
                                <div className="min-w-0 flex-1">
                                  <h3 className="font-display text-sm sm:text-base font-bold text-slate-900 truncate">
                                    {r.fullName}
                                  </h3>
                                  <p className="text-xs sm:text-sm font-medium text-blue-800 mt-0.5 truncate">
                                    {r.desiredRole || r.label}
                                  </p>
                                </div>
                              </div>
                              <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                                <span>
                                  {r.city}, SP{r.neighborhood ? ` · ${r.neighborhood}` : ''}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span>{r.hasDriversLicense}</span>
                                <span aria-hidden="true">·</span>
                                <span className={stageMeta.textClass}>{stageMeta.label}</span>
                              </div>
                              <div className="mt-2.5 space-y-1">
                                <div className="flex items-center justify-between text-[11px]">
                                  <span className="text-slate-500">Preenchimento do currículo</span>
                                  <span
                                    className={`font-mono font-bold tabular-nums ${completenessMeta.textClass}`}
                                  >
                                    {completeness}% · {completenessMeta.label}
                                  </span>
                                </div>
                                <div
                                  className={`w-full h-1.5 ${completenessMeta.trackClass} rounded-full overflow-hidden`}
                                >
                                  <div
                                    className={`h-full ${completenessMeta.barClass}`}
                                    style={{ width: `${completeness}%` }}
                                  />
                                </div>
                              </div>
                            </button>

                            <button
                              type="button"
                              aria-label={
                                isFav
                                  ? `Remover ${r.fullName} dos favoritos`
                                  : `Favoritar ${r.fullName}`
                              }
                              onClick={() => handleToggleFavoriteResume(r.id)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-amber-500 cursor-pointer shrink-0"
                            >
                              <Star
                                className={`w-4 h-4 ${
                                  isFav ? 'fill-amber-500 text-amber-500' : ''
                                }`}
                              />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Right: Dossier & Control Panel (Desktop) */}
                  {activeResume && (
                    <div
                      className={`hidden xl:block xl:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sticky top-20 max-h-[calc(100vh-6.5rem)] overflow-y-auto overflow-x-hidden ${
                        dossierModalOpen
                          ? 'print:hidden'
                          : 'print:block print:static print:w-full print:p-0 print:border-0 print:max-h-none print:overflow-visible'
                      }`}
                    >
                      {renderResumeDossier(activeResume, dossierPrintRef)}
                    </div>
                  )}
                </div>
              )}

              {/* Dossier Modal / Bottom Sheet (Kanban all viewports + List mobile/tablet) */}
              {dossierModalOpen && activeResume && (
                <div
                  role="dialog"
                  aria-modal="true"
                  aria-label={activeResume.fullName}
                  className={`fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-end sm:items-center justify-center print:static print:inset-auto print:bg-white print:backdrop-blur-none print:block ${
                    resumeViewMode === 'list' ? 'xl:hidden' : ''
                  }`}
                >
                  <div className="bg-white w-full max-h-[92dvh] rounded-t-3xl sm:rounded-2xl sm:max-w-3xl flex flex-col overflow-hidden print:max-w-none print:max-h-none print:rounded-none print:overflow-visible print:block">
                    <div className="sm:hidden pt-3 pb-1 flex justify-center shrink-0 print:hidden">
                      <span className="w-10 h-1.5 bg-slate-300 rounded-full" aria-hidden="true" />
                    </div>
                    <div className="flex items-center justify-between px-5 sm:px-6 py-3 border-b border-slate-200 shrink-0 print:hidden">
                      <span className="text-xs font-semibold text-slate-500">
                        Dossiê e Controle de Currículo
                      </span>
                      <button
                        type="button"
                        onClick={() => setDossierModalOpen(false)}
                        aria-label="Fechar currículo"
                        className="w-11 h-11 inline-flex items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 cursor-pointer"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                    <div className="overflow-y-auto p-5 sm:p-6 pb-8 print:overflow-visible print:p-0">
                      {renderResumeDossier(activeResume, modalDossierPrintRef)}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Sub-tab: Manage Jobs & Screen Candidates */}
          {subTab === 'manage' && (
            <div className="space-y-6">
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="px-5 sm:px-6 py-4 border-b border-slate-200 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <h2 className="font-display text-base font-bold text-slate-900">
                        Vagas gerenciadas ({filteredManageJobs.length})
                      </h2>
                      {activeEmployer && isSiteAdmin && (
                        <div className="inline-flex items-center p-0.5 bg-slate-100 rounded-lg text-xs">
                          <button
                            type="button"
                            onClick={() => setScopeFilter('all')}
                            className={`px-2.5 py-1 rounded-md font-medium cursor-pointer ${
                              scopeFilter === 'all'
                                ? 'bg-white text-slate-900 shadow-xs'
                                : 'text-slate-600'
                            }`}
                          >
                            Todas do portal
                          </button>
                          <button
                            type="button"
                            onClick={() => setScopeFilter('company')}
                            className={`px-2.5 py-1 rounded-md font-medium cursor-pointer ${
                              scopeFilter === 'company'
                                ? 'bg-white text-slate-900 shadow-xs'
                                : 'text-slate-600'
                            }`}
                          >
                            Só desta empresa
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <div
                        role="group"
                        aria-label="Modo de exibição das vagas"
                        className="inline-flex items-center p-0.5 bg-slate-100 border border-slate-200 rounded-lg"
                      >
                        <button
                          type="button"
                          onClick={() => setJobsViewMode('cards')}
                          aria-pressed={jobsViewMode === 'cards'}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                            jobsViewMode === 'cards'
                              ? 'bg-white text-slate-900 shadow-xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Cards</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setJobsViewMode('table')}
                          aria-pressed={jobsViewMode === 'table'}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                            jobsViewMode === 'table'
                              ? 'bg-white text-slate-900 shadow-xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          <List className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Tabela</span>
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => setSubTab('post')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <PlusCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Nova vaga</span>
                      </button>
                    </div>
                  </div>

                  {visibleJobs.length > 0 && (
                    <div className="space-y-3 pt-2 border-t border-slate-100">
                      <div className="flex flex-wrap items-center gap-2">
                        {(
                          [
                            {
                              id: 'Todas' as const,
                              label: 'Todas',
                              count: jobStatusCounts.all,
                              activeCls: 'border-slate-900 bg-slate-900 text-white',
                              idleCls: 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50',
                            },
                            {
                              id: 'Ativa' as const,
                              label: 'Em aberto',
                              count: jobStatusCounts.Ativa,
                              activeCls: 'border-emerald-700 bg-emerald-700 text-white',
                              idleCls:
                                'border-emerald-200 bg-emerald-50/60 text-emerald-800 hover:bg-emerald-100/70',
                            },
                            {
                              id: 'Pausada' as const,
                              label: 'Pausadas',
                              count: jobStatusCounts.Pausada,
                              activeCls: 'border-amber-600 bg-amber-600 text-white',
                              idleCls:
                                'border-amber-200 bg-amber-50/60 text-amber-800 hover:bg-amber-100/70',
                            },
                            {
                              id: 'Preenchida' as const,
                              label: 'Preenchidas',
                              count: jobStatusCounts.Preenchida,
                              activeCls: 'border-indigo-700 bg-indigo-700 text-white',
                              idleCls:
                                'border-indigo-200 bg-indigo-50/60 text-indigo-800 hover:bg-indigo-100/70',
                            },
                            {
                              id: 'Encerrada' as const,
                              label: 'Concluídas',
                              count: jobStatusCounts.Encerrada,
                              activeCls: 'border-rose-700 bg-rose-700 text-white',
                              idleCls:
                                'border-rose-200 bg-rose-50/60 text-rose-800 hover:bg-rose-100/70',
                            },
                          ] as const
                        ).map((opt) => {
                          const isSelected = manageJobStatus === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              aria-pressed={isSelected}
                              onClick={() => setManageJobStatus(opt.id)}
                              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border rounded-lg transition-colors cursor-pointer ${
                                isSelected ? opt.activeCls : opt.idleCls
                              }`}
                            >
                              <span>{opt.label}</span>
                              <span className="font-mono tabular-nums opacity-85">
                                ({opt.count})
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        <label className="sm:col-span-2 flex items-center gap-2 border border-slate-200 rounded-lg px-3 py-1.5 bg-slate-50 focus-within:bg-white focus-within:border-red-600">
                          <Search className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                          <input
                            type="text"
                            value={manageJobSearch}
                            onChange={(e) => setManageJobSearch(e.target.value)}
                            placeholder="Buscar vaga por título, cidade, bairro ou setor..."
                            className="w-full text-xs sm:text-sm text-slate-900 bg-transparent focus:outline-none"
                          />
                        </label>
                        <select
                          aria-label="Filtrar vagas por status"
                          value={manageJobStatus}
                          onChange={(e) =>
                            setManageJobStatus(e.target.value as 'Todas' | JobStatus)
                          }
                          className="border border-slate-200 rounded-lg px-3 py-1.5 text-xs sm:text-sm text-slate-800 bg-slate-50 focus:outline-none focus:border-red-600 cursor-pointer"
                        >
                          <option value="Todas">Status: Todos</option>
                          <option value="Ativa">Em aberto</option>
                          <option value="Pausada">Pausadas</option>
                          <option value="Preenchida">Preenchidas</option>
                          <option value="Encerrada">Concluídas</option>
                        </select>
                      </div>
                    </div>
                  )}
                  {manageJobBanner && (
                    <div
                      role="status"
                      className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-lg border border-emerald-200 bg-emerald-50 text-xs font-medium text-emerald-900"
                    >
                      <span className="inline-flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                        <span>{manageJobBanner}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setManageJobBanner(null)}
                        aria-label="Fechar aviso"
                        className="text-emerald-700 hover:text-emerald-900 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                {filteredManageJobs.length === 0 ? (
                  <div className="p-8 text-center space-y-3">
                    <p className="text-sm text-slate-600">
                      {visibleJobs.length === 0
                        ? activeEmployer
                          ? `Nenhuma vaga publicada ainda para ${activeEmployer.companyName}.`
                          : 'Nenhuma vaga publicada no portal ainda.'
                        : 'Nenhuma vaga encontrada com os filtros aplicados.'}
                    </p>
                    {visibleJobs.length === 0 ? (
                      <button
                        type="button"
                        onClick={() => setSubTab('post')}
                        className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-lg cursor-pointer"
                      >
                        Publicar primeira vaga
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setManageJobSearch('');
                          setManageJobStatus('Todas');
                        }}
                        className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-lg cursor-pointer"
                      >
                        Limpar filtros
                      </button>
                    )}
                  </div>
                ) : jobsViewMode === 'cards' ? (
                  <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50/50">
                    {filteredManageJobs.map((job) => {
                      const statusMeta = getJobStatusMeta(job.status);
                      const isSelectedForAts = selectedJobIdForAts === job.id;

                      return (
                        <div
                          key={job.id}
                          className={`border rounded-xl p-4 flex flex-col justify-between gap-4 transition-colors ${
                            statusMeta.cardClass
                          } ${isSelectedForAts ? 'ring-2 ring-red-600' : ''}`}
                        >
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11px] font-semibold text-blue-800">
                                {job.category}
                              </span>
                                <span
                                  className={`inline-flex items-center gap-1 text-xs ${statusMeta.textClass}`}
                                >
                                  {job.status === 'Ativa' ? (
                                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                                  ) : job.status === 'Pausada' ? (
                                    <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                                  ) : job.status === 'Preenchida' ? (
                                    <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
                                  ) : (
                                    <CheckCheck className="w-3.5 h-3.5" aria-hidden="true" />
                                  )}
                                  <span>{statusMeta.label}</span>
                                </span>
                            </div>
                            <h3 className="font-display text-base font-bold text-slate-900 leading-snug">
                              {job.title}
                            </h3>
                            <p className="text-xs text-slate-600">
                              {job.company} · {job.city}, SP
                              {job.neighborhood ? ` · ${job.neighborhood}` : ''}
                            </p>
                            <p className="text-xs text-slate-500">
                              {job.contractType} · {job.modality} · {job.salaryDisplay}
                            </p>
                          </div>

                          <div className="pt-3 border-t border-slate-200/70 flex flex-wrap items-center justify-between gap-2">
                            <span className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                              {job.applicantsCount}{' '}
                              {job.applicantsCount === 1 ? 'candidato' : 'candidatos'}
                            </span>

                            <div className="inline-flex flex-wrap items-center gap-1.5">
                              {job.status === 'Ativa' && (
                                <ShareJobButton job={job} variant="icon" align="right" />
                              )}
                              <button
                                type="button"
                                onClick={() =>
                                  setSelectedJobIdForAts(isSelectedForAts ? 'all' : job.id)
                                }
                                className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold border rounded-md cursor-pointer ${
                                  isSelectedForAts
                                    ? 'border-red-600 bg-red-50 text-red-700'
                                    : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                                }`}
                              >
                                <Users className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>{isSelectedForAts ? 'Ver todos' : 'Triagem'}</span>
                              </button>

                              {canManageJob(job) ? (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => openEditJobModal(job)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold border border-slate-200 rounded-md bg-white hover:bg-slate-50 text-slate-800 cursor-pointer"
                                  >
                                    <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span>Editar</span>
                                  </button>

                                  {job.status === 'Ativa' && (
                                    <button
                                      type="button"
                                      onClick={() => onUpdateJobStatus(job.id, 'Pausada')}
                                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium border border-slate-200 rounded-md bg-white hover:bg-amber-50 text-amber-700 cursor-pointer"
                                    >
                                      <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                                      <span>Pausar</span>
                                    </button>
                                  )}

                                  {job.status !== 'Ativa' && (
                                    <button
                                      type="button"
                                      onClick={() => onUpdateJobStatus(job.id, 'Ativa')}
                                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold border border-emerald-200 rounded-md bg-white hover:bg-emerald-50 text-emerald-700 cursor-pointer"
                                    >
                                      {job.status === 'Encerrada' || job.status === 'Preenchida' ? (
                                        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                                      ) : (
                                        <Play className="w-3.5 h-3.5" aria-hidden="true" />
                                      )}
                                      <span>
                                        {job.status === 'Encerrada' || job.status === 'Preenchida'
                                          ? 'Reabrir'
                                          : 'Ativar'}
                                      </span>
                                    </button>
                                  )}

                                  {job.status !== 'Preenchida' && (
                                    <button
                                      type="button"
                                      onClick={() => onUpdateJobStatus(job.id, 'Preenchida')}
                                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold border border-indigo-200 rounded-md bg-white hover:bg-indigo-50 text-indigo-700 cursor-pointer"
                                    >
                                      <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
                                      <span>Preenchida</span>
                                    </button>
                                  )}

                                  {job.status !== 'Encerrada' && (
                                    <button
                                      type="button"
                                      onClick={() => onUpdateJobStatus(job.id, 'Encerrada')}
                                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold border border-rose-200 rounded-md bg-white hover:bg-rose-50 text-rose-700 cursor-pointer"
                                    >
                                      <CheckCheck className="w-3.5 h-3.5" aria-hidden="true" />
                                      <span>Concluir</span>
                                    </button>
                                  )}

                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteJob(job)}
                                    aria-label={`Excluir vaga ${job.title}`}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium border border-slate-200 rounded-md bg-white text-slate-500 hover:text-red-700 hover:border-red-200 hover:bg-red-50 cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span>Excluir</span>
                                  </button>
                                </>
                              ) : (
                                <span className="text-[11px] font-medium text-slate-400 px-2">
                                  Outra empresa
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="overflow-x-auto max-h-[420px] overflow-y-auto">
                    <table className="w-full text-left border-collapse">
                      <thead className="sticky top-0 bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                        <tr>
                          <th className="py-3 px-6">Cargo / Empresa</th>
                          <th className="py-3 px-4">Cidade / Regime</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-4 text-right">Candidatos</th>
                          <th className="py-3 px-6 text-right">Ações</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 text-sm">
                        {filteredManageJobs.map((job) => {
                          const statusMeta = getJobStatusMeta(job.status);
                          const isSelectedForAts = selectedJobIdForAts === job.id;

                          return (
                            <tr
                              key={job.id}
                              className={isSelectedForAts ? 'bg-red-50/60' : statusMeta.rowClass}
                            >
                              <td className="py-3.5 px-6">
                                <p className="font-semibold text-slate-900">{job.title}</p>
                                <p className="text-xs text-slate-500 mt-0.5">{job.company}</p>
                              </td>
                              <td className="py-3.5 px-4 text-xs text-slate-600 whitespace-nowrap">
                                {job.city} · {job.contractType}
                              </td>
                              <td
                                className={`py-3.5 px-4 text-xs whitespace-nowrap ${statusMeta.textClass}`}
                              >
                                <span className="inline-flex items-center gap-1">
                                  {job.status === 'Ativa' ? (
                                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                                  ) : job.status === 'Pausada' ? (
                                    <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                                  ) : job.status === 'Preenchida' ? (
                                    <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
                                  ) : (
                                    <CheckCheck className="w-3.5 h-3.5" aria-hidden="true" />
                                  )}
                                  <span>{statusMeta.label}</span>
                                </span>
                              </td>
                              <td className="py-3.5 px-4 text-right font-mono text-sm font-semibold text-slate-900 tabular-nums">
                                {job.applicantsCount}
                              </td>
                              <td className="py-3.5 px-6 text-right whitespace-nowrap">
                                <div className="inline-flex items-center gap-2">
                                  {job.status === 'Ativa' && (
                                    <ShareJobButton job={job} variant="icon" align="right" />
                                  )}
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setSelectedJobIdForAts(isSelectedForAts ? 'all' : job.id)
                                    }
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium border border-slate-200 rounded-md bg-white hover:bg-slate-50 text-slate-700 cursor-pointer"
                                  >
                                    <Users className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span>{isSelectedForAts ? 'Todos' : 'Triagem'}</span>
                                  </button>

                                  {canManageJob(job) ? (
                                    <>
                                      <button
                                        type="button"
                                        onClick={() => openEditJobModal(job)}
                                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold border border-slate-200 rounded-md bg-white hover:bg-slate-50 text-slate-800 cursor-pointer"
                                      >
                                        <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                                        <span>Editar</span>
                                      </button>

                                      {job.status === 'Ativa' && (
                                        <button
                                          type="button"
                                          onClick={() => onUpdateJobStatus(job.id, 'Pausada')}
                                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium border border-slate-200 rounded-md bg-white hover:bg-amber-50 text-amber-700 cursor-pointer"
                                        >
                                          <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                                          <span>Pausar</span>
                                        </button>
                                      )}

                                      {job.status !== 'Ativa' && (
                                        <button
                                          type="button"
                                          onClick={() => onUpdateJobStatus(job.id, 'Ativa')}
                                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold border border-emerald-200 rounded-md bg-white hover:bg-emerald-50 text-emerald-700 cursor-pointer"
                                        >
                                          {job.status === 'Encerrada' || job.status === 'Preenchida' ? (
                                            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                                          ) : (
                                            <Play className="w-3.5 h-3.5" aria-hidden="true" />
                                          )}
                                          <span>
                                            {job.status === 'Encerrada' || job.status === 'Preenchida'
                                              ? 'Reabrir'
                                              : 'Ativar'}
                                          </span>
                                        </button>
                                      )}

                                      {job.status !== 'Preenchida' && (
                                        <button
                                          type="button"
                                          onClick={() => onUpdateJobStatus(job.id, 'Preenchida')}
                                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold border border-indigo-200 rounded-md bg-white hover:bg-indigo-50 text-indigo-700 cursor-pointer"
                                        >
                                          <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
                                          <span>Preenchida</span>
                                        </button>
                                      )}

                                      {job.status !== 'Encerrada' && (
                                        <button
                                          type="button"
                                          onClick={() => onUpdateJobStatus(job.id, 'Encerrada')}
                                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold border border-rose-200 rounded-md bg-white hover:bg-rose-50 text-rose-700 cursor-pointer"
                                        >
                                          <CheckCheck className="w-3.5 h-3.5" aria-hidden="true" />
                                          <span>Concluir</span>
                                        </button>
                                      )}

                                      <button
                                        type="button"
                                        onClick={() => setConfirmDeleteJob(job)}
                                        aria-label={`Excluir vaga ${job.title}`}
                                        className="p-1.5 text-slate-400 hover:text-red-700 rounded-md cursor-pointer"
                                      >
                                        <Trash2 className="w-4 h-4" />
                                      </button>
                                    </>
                                  ) : (
                                    <span className="text-[11px] font-medium text-slate-400 px-2">
                                      Outra empresa
                                    </span>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Candidate Screening (ATS) */}
              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
                  <div>
                    <h2 className="font-display text-lg font-bold text-slate-900">
                      Triagem de Candidatos Recebidos
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                      {filteredApplications.length}{' '}
                      {filteredApplications.length === 1 ? 'candidatura' : 'candidaturas'}
                    </p>
                  </div>

                  <select
                    aria-label="Filtrar candidatos por vaga"
                    value={selectedJobIdForAts}
                    onChange={(e) => setSelectedJobIdForAts(e.target.value)}
                    className="sm:w-80 px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-red-600 cursor-pointer"
                  >
                    <option value="all">Todas as vagas selecionadas</option>
                    {visibleJobs.map((j) => (
                      <option key={j.id} value={j.id}>
                        {j.title} ({j.applicantsCount})
                      </option>
                    ))}
                  </select>
                </div>

                {filteredApplications.length === 0 ? (
                  <p className="text-sm text-slate-600 py-6 text-center">
                    Nenhuma candidatura encontrada para esta seleção. Quando candidatos enviarem
                    currículos para suas vagas, eles aparecerão aqui e na aba Currículos Recebidos.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-200">
                    {filteredApplications.map((app) => {
                      const statusMeta = getApplicationStatusMeta(app.status);
                      const isBusy = savingAppId === app.id;
                      const defaultAppWhatsappMsg = getWhatsappTemplateText(
                        'entrevista',
                        app.candidateName,
                        app.jobTitle
                      );
                      const whatsappHref = formatWhatsAppHref(
                        app.candidatePhone,
                        defaultAppWhatsappMsg
                      );

                      return (
                        <div key={app.id} className="py-5 first:pt-0 last:pb-0 space-y-3">
                          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                <h3 className="font-display text-base font-bold text-slate-900">
                                  {app.candidateName}
                                </h3>
                                <span aria-hidden="true" className="text-slate-300">
                                  ·
                                </span>
                                <span className={`text-xs ${statusMeta.textClass}`}>
                                  {statusMeta.label}
                                </span>
                              </div>
                              <p className="text-xs text-slate-600">
                                Vaga: <strong className="text-slate-800">{app.jobTitle}</strong> ·{' '}
                                {app.candidateCity} · {app.candidatePhone} · {app.candidateEmail}
                              </p>
                              {app.summary && (
                                <p className="text-sm text-slate-700 pt-1 max-w-3xl">
                                  {app.summary}
                                </p>
                              )}
                              {app.skills.length > 0 && (
                                <p className="text-xs text-slate-500 pt-0.5">
                                  Competências: {app.skills.join(' · ')}
                                </p>
                              )}
                            </div>

                            <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-2 shrink-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <button
                                  type="button"
                                  onClick={() => {
                                    const targetResumeKey =
                                      app.resumeId ||
                                      (app.ownerUid ? `cand-${app.ownerUid}` : `app-${app.id}`);
                                    setSelectedResumeId(targetResumeKey);
                                    setDossierModalOpen(true);
                                    setSubTab('curriculos');
                                  }}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 rounded-md transition-colors cursor-pointer"
                                >
                                  <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span>Ver currículo</span>
                                </button>
                                {whatsappHref && (
                                  <a
                                    href={whatsappHref}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 underline underline-offset-2"
                                  >
                                    WhatsApp
                                  </a>
                                )}
                                <button
                                  type="button"
                                  onClick={() =>
                                    openWhatsappModal({
                                      candidateId: app.ownerUid || '',
                                      candidateName: app.candidateName,
                                      candidatePhone: app.candidatePhone,
                                      jobTitle: app.jobTitle,
                                      jobId: app.jobId,
                                      applicationId: app.id,
                                    })
                                  }
                                  className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-md transition-colors cursor-pointer shadow-sm"
                                >
                                  <MessageCircle className="w-3.5 h-3.5" />
                                  <span>Enviar WhatsApp</span>
                                </button>
                                {onNotifyApplicant && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setNotifyAppId(app.id);
                                      setNotifyAppTitle(
                                        `Atualização — ${app.jobTitle} (${activeEmployer?.companyName || app.companyName})`
                                      );
                                      setNotifyAppMessage(
                                        `Olá ${app.candidateName.split(' ')[0] || app.candidateName}, recebemos sua candidatura para ${app.jobTitle} e temos novidades no processo seletivo.`
                                      );
                                      setApplicantNotifyFeedback(null);
                                      setSubTab('notificacoes');
                                    }}
                                    className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-800 rounded-md transition-colors cursor-pointer"
                                  >
                                    <Bell className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span>Notificar</span>
                                  </button>
                                )}
                                <span className="font-mono text-xs text-slate-500 tabular-nums">
                                  {formatShortDate(app.appliedAt)}
                                </span>
                              </div>
                              <select
                                aria-label={`Etapa de ${app.candidateName}`}
                                disabled={isBusy}
                                value={app.status}
                                onChange={(e) =>
                                  handleSaveApplication(app, e.target.value as ApplicationStatus)
                                }
                                className="px-3 py-1.5 text-xs font-medium border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-red-600 cursor-pointer"
                              >
                                {APPLICATION_STATUS_OPTIONS.map((st) => (
                                  <option key={st} value={st}>
                                    Etapa: {st}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>

                          <div className="flex flex-col sm:flex-row gap-2 pt-1">
                            <input
                              type="text"
                              value={noteDrafts[app.id] ?? ''}
                              onChange={(e) =>
                                setNoteDrafts((prev) => ({ ...prev, [app.id]: e.target.value }))
                              }
                              placeholder="Feedback ao candidato ou observação interna..."
                              className="flex-1 px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-none focus:border-red-600"
                            />
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleSaveApplication(app, app.status)}
                              className="px-3.5 py-1.5 text-xs font-semibold border border-slate-300 rounded-lg bg-white hover:bg-slate-50 text-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              {isBusy ? 'Salvando...' : 'Salvar observação'}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Sub-tab: Publish New Job */}
          {subTab === 'post' && (
            <form
              onSubmit={handleCreateSubmit}
              className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6"
            >
              <div className="pb-4 border-b border-slate-200">
                <h2 className="font-display text-xl font-bold text-slate-900">
                  Publicar Nova Oportunidade
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Preencha os detalhes da vaga para publicar imediatamente no mural do portal.
                </p>
              </div>

              {postFeedback && (
                <div
                  role="status"
                  className={`p-4 rounded-lg border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm ${
                    postFeedback.type === 'success'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-red-50 border-red-200 text-red-900'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {postFeedback.type === 'success' && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                    )}
                    <span>{postFeedback.message}</span>
                  </div>
                  {postFeedback.type === 'success' && (
                    <button
                      type="button"
                      onClick={onViewPublicBoard}
                      className="text-xs font-semibold text-emerald-800 underline underline-offset-2 whitespace-nowrap cursor-pointer"
                    >
                      Ver vaga no mural
                    </button>
                  )}
                </div>
              )}

              {((activeEmployer?.stores?.length ?? 0) > 0 || isIquegamiContext) && (
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Preenchimento rápido por Loja / Unidade cadastrada (opcional)
                  </label>
                  <select
                    value={selectedStoreNumber}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSelectedStoreNumber(val);
                      if (val.startsWith('custom:')) {
                        const storeId = val.slice('custom:'.length);
                        const store = (activeEmployer?.stores ?? []).find((s) => s.id === storeId);
                        if (store) {
                          if (activeEmployer?.companyName) {
                            setCompany(activeEmployer.companyName);
                          }
                          setCity(store.city || 'Olímpia');
                          setNeighborhood(
                            store.neighborhood
                              ? `${store.name} · ${store.neighborhood}`
                              : store.name
                          );
                        }
                      } else if (val.startsWith('iq:')) {
                        const num = val.slice('iq:'.length);
                        const store = IQUEGAMI_STORES.find((s) => String(s.number) === num);
                        if (store) {
                          setCompany(IQUEGAMI_BRAND.name);
                          setCity(store.city);
                          setNeighborhood(`Loja ${store.number} · ${store.neighborhood}`);
                        }
                      }
                    }}
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-red-600 cursor-pointer"
                  >
                    <option value="">Selecionar uma loja cadastrada ou preencher manualmente...</option>
                    {(activeEmployer?.stores?.length ?? 0) > 0 && (
                      <optgroup label={`Lojas de ${activeEmployer?.companyName || 'Minha Empresa'}`}>
                        {(activeEmployer?.stores ?? []).map((store) => (
                          <option key={store.id} value={`custom:${store.id}`}>
                            {store.name} — {store.city}
                            {store.neighborhood ? ` (${store.neighborhood})` : ''}
                          </option>
                        ))}
                      </optgroup>
                    )}
                    {isIquegamiContext && (
                      <optgroup label="Rede Iquegami Supermercados (23 lojas)">
                        {IQUEGAMI_STORES.map((store) => (
                          <option key={store.number} value={`iq:${store.number}`}>
                            {store.name} — {store.neighborhood} ({store.address})
                          </option>
                        ))}
                      </optgroup>
                    )}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Título da vaga *
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Ex.: Operador(a) de Caixa / Repositor(a) / Açougueiro(a)"
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Empresa / Unidade *
                  </label>
                  <input
                    type="text"
                    required
                    readOnly={!isSiteAdmin && Boolean(activeEmployer)}
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className={`w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600 ${
                      !isSiteAdmin && activeEmployer ? 'bg-slate-50 text-slate-600 cursor-not-allowed' : ''
                    }`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Área / Setor</label>
                  <input
                    type="text"
                    value={companySector}
                    onChange={(e) => setCompanySector(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <label className="block text-xs font-medium text-slate-700">
                      Departamento *
                    </label>
                    {!isCustomCategoryMode && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsCustomCategoryMode(true);
                          setCustomCategoryInput('');
                        }}
                        className="text-[11px] font-semibold text-red-700 hover:text-red-800 cursor-pointer"
                      >
                        + Outro departamento
                      </button>
                    )}
                  </div>

                  {isCustomCategoryMode ? (
                    <div className="space-y-1.5">
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          value={customCategoryInput}
                          onChange={(e) => setCustomCategoryInput(e.target.value)}
                          maxLength={80}
                          placeholder="Ex.: Vendas, Financeiro, Produção, Marketing..."
                          className="flex-1 min-w-0 px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                        />
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              const registered = registerCustomDepartment(customCategoryInput);
                              if (!registered) {
                                setPostFeedback({
                                  type: 'error',
                                  message: 'Digite pelo menos 2 caracteres para o departamento.',
                                });
                                return;
                              }
                              setPostFeedback(null);
                              setCategory(registered);
                              setCustomCategoryInput('');
                              setIsCustomCategoryMode(false);
                            }}
                            className="px-3 py-2 text-xs font-semibold rounded-lg bg-slate-900 hover:bg-slate-800 text-white cursor-pointer"
                          >
                            Adicionar
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setIsCustomCategoryMode(false);
                              setCustomCategoryInput('');
                            }}
                            className="px-2.5 py-2 text-xs font-medium rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 cursor-pointer"
                          >
                            Voltar
                          </button>
                        </div>
                      </div>
                      <p className="text-[11px] text-slate-500">
                        Clique em Adicionar ou publique a vaga diretamente com o novo nome.
                      </p>
                    </div>
                  ) : (
                    <select
                      value={category}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val === '__custom__') {
                          setIsCustomCategoryMode(true);
                          setCustomCategoryInput('');
                          return;
                        }
                        setCategory(val as JobCategory);
                      }}
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-red-600"
                    >
                      <optgroup label="Departamentos padrão">
                        {presetCategories.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </optgroup>
                      {companyCustomCategories.length > 0 && (
                        <optgroup label="Outros departamentos cadastrados">
                          {companyCustomCategories.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </optgroup>
                      )}
                      <option value="__custom__">+ Cadastrar outro departamento...</option>
                    </select>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Cidade *</label>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-red-600"
                  >
                    {CITY_OPTIONS.filter((c) => c !== 'Todas').map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Bairro</label>
                  <input
                    type="text"
                    value={neighborhood}
                    onChange={(e) => setNeighborhood(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Contrato *
                  </label>
                  <select
                    value={contractType}
                    onChange={(e) => setContractType(e.target.value as ContractType)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-red-600"
                  >
                    {CONTRACT_OPTIONS.filter((ct) => ct !== 'Todos').map((ct) => (
                      <option key={ct} value={ct}>
                        {ct}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Modalidade *
                  </label>
                  <select
                    value={modality}
                    onChange={(e) => setModality(e.target.value as WorkModality)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-red-600"
                  >
                    {MODALITY_OPTIONS.filter((m) => m !== 'Todas').map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Faixa salarial (recomendado informar)
                  </label>
                  <input
                    type="text"
                    value={salaryDisplay}
                    onChange={(e) => setSalaryDisplay(e.target.value)}
                    placeholder="Ex.: R$ 2.350,00 ou A combinar (informar salário atrai mais candidatos)"
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Escala</label>
                  <input
                    type="text"
                    value={schedule}
                    onChange={(e) => setSchedule(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Número de vagas *
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={200}
                    required
                    value={vacanciesCount}
                    onChange={(e) => setVacanciesCount(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Prazo para candidaturas
                  </label>
                  <input
                    type="date"
                    value={expiresAt}
                    onChange={(e) => setExpiresAt(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                  />
                </div>
                <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 border border-slate-200 rounded-xl p-3.5">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Empresa contratante real (se for vaga intermediada/parceira)
                    </label>
                    <input
                      type="text"
                      value={hiringCompany}
                      onChange={(e) => setHiringCompany(e.target.value)}
                      placeholder="Ex.: Nome da empresa contratante ou deixe em branco"
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-red-600"
                    />
                  </div>
                  <div className="flex items-end">
                    <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer py-1">
                      <input
                        type="checkbox"
                        checked={isThirdPartyAnnouncement}
                        onChange={(e) => setIsThirdPartyAnnouncement(e.target.checked)}
                        className="mt-0.5 rounded border-slate-300 text-red-600 focus:ring-red-600"
                      />
                      <span>
                        Divulgação em nome de empresa parceira / terceiro (exibe aviso explícito na vaga)
                      </span>
                    </label>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Descrição *</label>
                <textarea
                  required
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Atividades (uma por linha)
                  </label>
                  <textarea
                    rows={3}
                    value={responsibilitiesText}
                    onChange={(e) => setResponsibilitiesText(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Requisitos (um por linha)
                  </label>
                  <textarea
                    rows={3}
                    value={requirementsText}
                    onChange={(e) => setRequirementsText(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Benefícios (separados por vírgula)
                </label>
                <input
                  type="text"
                  value={benefitsText}
                  onChange={(e) => setBenefitsText(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                />
              </div>

              <div className="pt-3 border-t border-slate-200 space-y-2">
                <label className="block text-xs font-semibold text-slate-900">
                  Plano de divulgação
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {(['Gratuito', 'Destaque 15d', 'Patrocinado 30d'] as JobPlanTier[]).map(
                    (tier) => (
                      <button
                        key={tier}
                        type="button"
                        onClick={() => setPlanTier(tier)}
                        className={`text-left p-3 rounded-lg border cursor-pointer ${
                          planTier === tier
                            ? 'border-red-600 bg-red-50/70 ring-1 ring-red-600'
                            : 'border-slate-200 bg-white'
                        }`}
                      >
                        <p className="text-sm font-semibold text-slate-900">{tier}</p>
                      </button>
                    )
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={posting}
                className="px-6 py-2.5 bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
              >
                {posting ? 'Publicando...' : 'Publicar vaga agora'}
              </button>
            </form>
          )}

          {/* Sub-tab: Portal Notifications & Manual WhatsApp */}
          {subTab === 'notificacoes' && (
            <div className="space-y-6">
              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
                  <div>
                    <h2 className="font-display text-lg font-bold text-slate-900">
                      Central de Avisos e WhatsApp Manual
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Avisos do portal em tempo real para o RH e atalhos para contato manual via
                      WhatsApp com mensagens pré-configuradas (sem envio por e-mail).
                    </p>
                  </div>
                  {notifications.some((n) => !n.read) && onMarkAllNotificationsRead && (
                    <button
                      type="button"
                      onClick={() => void onMarkAllNotificationsRead()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      <CheckCheck className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Marcar todas como lidas</span>
                    </button>
                  )}
                </div>

                <div className="p-4 border border-emerald-200 rounded-xl bg-emerald-50/70 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-950">
                      <MessageCircle className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                      <span>WhatsApp Manual com Mensagens Pré-configuradas</span>
                    </span>
                    <span className="text-xs font-semibold text-emerald-700">Ativo</span>
                  </div>
                  <p className="text-[11px] text-emerald-900/80">
                    Ao clicar em <strong>Enviar WhatsApp</strong> em qualquer candidato, você
                    escolhe ou edita um modelo pronto e o sistema abre o aplicativo do WhatsApp no
                    celular ou o WhatsApp Web no computador com a mensagem preenchida. Envios por
                    e-mail estão desativados.
                  </p>
                </div>
              </div>

              {/* Exclusive Admin Communication vs Company Applicant Notification */}
              {isSiteAdmin && onSendAdminBroadcast ? (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    setSendingBroadcast(true);
                    setBroadcastFeedback(null);
                    const res = await onSendAdminBroadcast({
                      audience: broadcastAudience,
                      targetUid: broadcastTargetUid || undefined,
                      title: broadcastTitle.trim(),
                      message: broadcastMessage.trim(),
                    });
                    setSendingBroadcast(false);
                    setBroadcastFeedback(
                      res.ok
                        ? {
                            type: 'success',
                            text: `Mensagem enviada em tempo real para ${res.sentCount ?? 1} ${
                              (res.sentCount ?? 1) === 1 ? 'destinatário' : 'destinatários'
                            }.`,
                          }
                        : {
                            type: 'error',
                            text: res.error || 'Não foi possível enviar as notificações.',
                          }
                    );
                  }}
                  className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200">
                    <div>
                      <h3 className="font-display text-base font-bold text-slate-900">
                        Comunicação Oficial do Administrador
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Apenas <strong>joaquimcdacruz@gmail.com</strong> pode enviar notificações para
                        todos os candidatos, candidatos com currículo incompleto ou empresas cadastradas.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setBroadcastAudience('all_candidates');
                        setBroadcastTitle('Complete seu currículo para ter mais chances de contratação');
                        setBroadcastMessage(
                          'Olá! Manter seu currículo completo no Portal RH Olímpia (com experiência, habilidades, escolaridade e telefone atualizado) aumenta muito suas chances de ser chamado para entrevistas pelas empresas da região. Acesse a aba Meu Currículo e complete seus dados agora!'
                        );
                      }}
                      className="px-3 py-1.5 text-xs font-semibold border border-teal-200 bg-teal-50 hover:bg-teal-100 text-teal-900 rounded-lg cursor-pointer"
                    >
                      Modelo: Completar currículo (Todos os candidatos)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setBroadcastAudience('incomplete_resumes');
                        setBroadcastTitle('Finalize seu currículo no Portal RH Olímpia');
                        setBroadcastMessage(
                          'Olá! Identificamos que seu currículo ainda não está completo. Preencha seu objetivo profissional, experiências, cursos e telefone para aumentar suas chances de contratação pelas empresas da região!'
                        );
                      }}
                      className="px-3 py-1.5 text-xs font-semibold border border-amber-200 bg-amber-50 hover:bg-amber-100 text-amber-900 rounded-lg cursor-pointer"
                    >
                      Modelo: Sem currículo / incompleto ({adminCandidateStats.incompleteCount})
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setBroadcastAudience('all_employers');
                        setBroadcastTitle('Comunicado do Administrador — Portal RH Olímpia');
                        setBroadcastMessage(
                          'Olá! Confira os novos currículos recebidos nas suas vagas abertas e mantenha os candidatos notificados pelo painel.'
                        );
                      }}
                      className="px-3 py-1.5 text-xs font-semibold border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 rounded-lg cursor-pointer"
                    >
                      Modelo: Comunicado às empresas ({employers.length})
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Público destinatário
                      </label>
                      <select
                        value={broadcastAudience}
                        onChange={(e) => {
                          setBroadcastAudience(
                            e.target.value as
                              | 'all_candidates'
                              | 'incomplete_resumes'
                              | 'specific_candidate'
                              | 'all_employers'
                              | 'specific_employer'
                          );
                          setBroadcastTargetUid('');
                        }}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-red-600 cursor-pointer"
                      >
                        <option value="all_candidates">
                          Todos os candidatos ({adminCandidateStats.totalCount})
                        </option>
                        <option value="incomplete_resumes">
                          Candidatos sem currículo ou incompleto ({adminCandidateStats.incompleteCount})
                        </option>
                        <option value="specific_candidate">Candidato específico</option>
                        <option value="all_employers">
                          Todas as empresas cadastradas ({employers.length})
                        </option>
                        <option value="specific_employer">Empresa específica</option>
                      </select>
                    </div>

                    {broadcastAudience === 'specific_candidate' && (
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Selecionar candidato *
                        </label>
                        <select
                          required
                          value={broadcastTargetUid}
                          onChange={(e) => setBroadcastTargetUid(e.target.value)}
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-red-600 cursor-pointer"
                        >
                          <option value="">Escolha um candidato...</option>
                          {adminCandidateStats.list.map((c) => (
                            <option key={c.uid} value={c.uid}>
                              {c.name} ({c.email || c.uid}) ·{' '}
                              {c.resumeCount === 0
                                ? 'Sem currículo'
                                : `${c.maxCompleteness}% completo`}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    {broadcastAudience === 'specific_employer' && (
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Selecionar empresa *
                        </label>
                        <select
                          required
                          value={broadcastTargetUid}
                          onChange={(e) => setBroadcastTargetUid(e.target.value)}
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-red-600 cursor-pointer"
                        >
                          <option value="">Escolha uma empresa...</option>
                          {employers.map((emp) => (
                            <option key={emp.id} value={emp.id}>
                              {emp.companyName} ({emp.city})
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Título da mensagem *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={160}
                      value={broadcastTitle}
                      onChange={(e) => setBroadcastTitle(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Mensagem *
                    </label>
                    <textarea
                      rows={3}
                      required
                      maxLength={1500}
                      value={broadcastMessage}
                      onChange={(e) => setBroadcastMessage(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    {broadcastFeedback ? (
                      <p
                        role="status"
                        className={`text-xs font-medium ${
                          broadcastFeedback.type === 'error' ? 'text-red-700' : 'text-emerald-700'
                        }`}
                      >
                        {broadcastFeedback.text}
                      </p>
                    ) : (
                      <span />
                    )}
                    <button
                      type="submit"
                      disabled={sendingBroadcast}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{sendingBroadcast ? 'Enviando...' : 'Enviar notificação agora'}</span>
                    </button>
                  </div>
                </form>
              ) : (
                onNotifyApplicant && (
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (!notifyAppId) {
                        setApplicantNotifyFeedback({
                          type: 'error',
                          text: 'Selecione um candidato que se candidatou a uma de suas vagas.',
                        });
                        return;
                      }
                      setSendingApplicantNotify(true);
                      setApplicantNotifyFeedback(null);
                      const res = await onNotifyApplicant({
                        applicationId: notifyAppId,
                        title: notifyAppTitle.trim(),
                        message: notifyAppMessage.trim(),
                        eventType: 'application_status',
                      });
                      setSendingApplicantNotify(false);
                      if (res.ok) {
                        const targetApp = companyScopedApplications.find((a) => a.id === notifyAppId);
                        setApplicantNotifyFeedback({
                          type: 'success',
                          text: `Notificação enviada no portal para ${targetApp?.candidateName || 'o candidato'}.`,
                        });
                        setNotifyAppMessage('');
                      } else {
                        setApplicantNotifyFeedback({
                          type: 'error',
                          text: res.error || 'Não foi possível enviar a notificação.',
                        });
                      }
                    }}
                    className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
                  >
                    <div>
                      <h3 className="font-display text-base font-bold text-slate-900">
                        Notificar Candidato das Suas Vagas
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Sua empresa pode enviar notificações apenas para candidatos que se candidataram às
                        suas vagas. Comunicados para empresas ou todos os candidatos são exclusivos do
                        administrador do site.
                      </p>
                    </div>

                    {companyScopedApplications.length === 0 ? (
                      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
                        Ainda não há candidaturas recebidas nas vagas da sua empresa para notificar.
                      </div>
                    ) : (
                      <>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-medium text-slate-700 mb-1">
                              Candidato / Vaga *
                            </label>
                            <select
                              required
                              value={notifyAppId}
                              onChange={(e) => {
                                const id = e.target.value;
                                setNotifyAppId(id);
                                const app = companyScopedApplications.find((a) => a.id === id);
                                if (app) {
                                  setNotifyAppTitle(
                                    `Atualização — ${app.jobTitle} (${activeEmployer?.companyName || app.companyName})`
                                  );
                                  if (!notifyAppMessage.trim()) {
                                    setNotifyAppMessage(
                                      `Olá ${app.candidateName.split(' ')[0] || app.candidateName}, recebemos sua candidatura para a vaga de ${app.jobTitle} e atualizamos seu processo.`
                                    );
                                  }
                                }
                              }}
                              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-red-600 cursor-pointer"
                            >
                              <option value="">Selecione um candidato inscrito...</option>
                              {companyScopedApplications.map((app) => (
                                <option key={app.id} value={app.id}>
                                  {app.candidateName} — {app.jobTitle} ({app.status})
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-slate-700 mb-1">
                              Título da notificação *
                            </label>
                            <input
                              type="text"
                              required
                              maxLength={160}
                              value={notifyAppTitle}
                              onChange={(e) => setNotifyAppTitle(e.target.value)}
                              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-slate-700 mb-1">
                            Mensagem para o candidato *
                          </label>
                          <textarea
                            rows={3}
                            required
                            maxLength={1500}
                            value={notifyAppMessage}
                            onChange={(e) => setNotifyAppMessage(e.target.value)}
                            placeholder="Ex.: Convidamos você para entrevista presencial nesta semana..."
                            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                          />
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3">
                          {applicantNotifyFeedback ? (
                            <p
                              role="status"
                              className={`text-xs font-medium ${
                                applicantNotifyFeedback.type === 'error'
                                  ? 'text-red-700'
                                  : 'text-emerald-700'
                              }`}
                            >
                              {applicantNotifyFeedback.text}
                            </p>
                          ) : (
                            <span />
                          )}
                          <button
                            type="submit"
                            disabled={sendingApplicantNotify}
                            className="inline-flex items-center gap-1.5 px-4 py-2 bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                          >
                            <Send className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>
                              {sendingApplicantNotify ? 'Enviando...' : 'Notificar candidato'}
                            </span>
                          </button>
                        </div>
                      </>
                    )}
                  </form>
                )
              )}

              {/* Live Notifications Feed */}
              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
                  <h3 className="font-display text-base font-bold text-slate-900">
                    Histórico em Tempo Real ({filteredEmployerNotifications.length})
                  </h3>
                  <div className="inline-flex items-center p-0.5 bg-slate-100 border border-slate-200 rounded-lg">
                    {(isSiteAdmin
                      ? ([
                          { id: 'all', label: 'Todas' },
                          { id: 'rh', label: 'Para o RH' },
                          { id: 'candidate', label: 'Para Candidatos' },
                        ] as const)
                      : ([
                          { id: 'all', label: 'Todas' },
                          { id: 'rh', label: 'Para a Empresa' },
                        ] as const)
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setNotifScopeFilter(opt.id)}
                        className={`px-2.5 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                          notifScopeFilter === opt.id
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {filteredEmployerNotifications.length === 0 ? (
                  <p className="py-8 text-center text-sm text-slate-500">
                    Nenhuma notificação registrada neste filtro ainda.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-200">
                    {filteredEmployerNotifications.map((ntf) => {
                      const waMeta = getChannelStatusMeta(ntf.whatsappStatus);
                      const waHref = ntf.recipientPhone
                        ? formatWhatsAppHref(ntf.recipientPhone, `${ntf.title}\n\n${ntf.message}`)
                        : null;
                      return (
                        <div
                          key={ntf.id}
                          className={`py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-start justify-between gap-4 ${
                            ntf.read ? '' : 'bg-red-50/30 -mx-3 px-3 rounded-lg'
                          }`}
                        >
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                                {ntf.recipientRole === 'rh' ? 'Alerta RH' : 'Aviso Candidato'}
                              </span>
                              <span aria-hidden="true" className="text-slate-300">
                                ·
                              </span>
                              <span className="font-display text-sm font-bold text-slate-900">
                                {ntf.title}
                              </span>
                              {!ntf.read && (
                                <span className="text-[11px] font-semibold text-red-700">Nova</span>
                              )}
                            </div>
                            <p className="text-xs text-slate-700 leading-relaxed">{ntf.message}</p>
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] pt-1">
                              <span className="font-mono text-slate-500">
                                {formatDateTimePtBr(ntf.createdAt)}
                              </span>
                              {ntf.recipientName && (
                                <span className="text-slate-600">Para: {ntf.recipientName}</span>
                              )}
                              <span className={`inline-flex items-center gap-1 ${waMeta.textClass}`}>
                                <MessageCircle className="w-3 h-3" aria-hidden="true" />
                                <span>WhatsApp: {waMeta.label}</span>
                              </span>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            {waHref && (
                              <a
                                href={waHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-lg"
                              >
                                <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Abrir WhatsApp</span>
                              </a>
                            )}
                            {!ntf.read && onMarkNotificationRead && (
                              <button
                                type="button"
                                onClick={() => void onMarkNotificationRead(ntf.id)}
                                className="px-2.5 py-1.5 text-xs font-semibold border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-50 cursor-pointer"
                              >
                                Marcar lida
                              </button>
                            )}
                            {onDeleteNotification && (
                              <button
                                type="button"
                                onClick={() => void onDeleteNotification(ntf.id)}
                                aria-label="Excluir notificação"
                                className="p-1.5 text-slate-400 hover:text-red-700 border border-slate-200 rounded-lg cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Sub-tab: Corporate Profile Editor + Equipe RH */}
          {subTab === 'perfil' && (
            <div className="space-y-6">
              {!activeEmployer ? (
                <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-600">
                  Cadastre ou selecione uma unidade acima para gerenciar os dados corporativos.
                </div>
              ) : (
                <form
                  onSubmit={handleSaveCompanyProfile}
                  className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
                >
                  <div className="pb-4 border-b border-slate-200">
                    <h2 className="font-display text-lg font-bold text-slate-900">
                      Dados Cadastrais da Empresa
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Controle das informações exibidas nos anúncios de vagas da sua empresa.
                    </p>
                  </div>

                  {profileMsg && (
                    <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-sm text-emerald-900 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                      <span>{profileMsg}</span>
                    </div>
                  )}

                  {profUploadError && (
                    <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800">
                      {profUploadError}
                    </div>
                  )}

                  {/* Company Logo & Profile Photo Section */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 border border-slate-200 rounded-xl p-4">
                    <div className="space-y-2.5">
                      <div>
                        <p className="text-xs font-bold text-slate-900">Logo da Empresa</p>
                        <p className="text-[11px] text-slate-500">
                          Exibida nos cards de vagas e na vitrine de empresas parceiras.
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-16 h-16 rounded-xl border border-slate-200 bg-white flex items-center justify-center overflow-hidden shrink-0">
                          {profLogoUrl ? (
                            <img
                              src={profLogoUrl}
                              alt="Logo da empresa"
                              className="w-full h-full object-contain p-1.5"
                            />
                          ) : (
                            <ImagePlus className="w-5 h-5 text-slate-400" aria-hidden="true" />
                          )}
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 text-xs font-semibold rounded-lg cursor-pointer">
                            <ImagePlus className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>
                              {uploadingProfImage === 'logo'
                                ? 'Enviando...'
                                : profLogoUrl
                                  ? 'Trocar logo'
                                  : 'Enviar logo'}
                            </span>
                            <input
                              type="file"
                              accept="image/png,image/jpeg,image/webp,image/gif"
                              className="sr-only"
                              disabled={uploadingProfImage !== null}
                              onChange={(e) => {
                                void handleProfileImageUpload(e.target.files?.[0], 'logo');
                                e.target.value = '';
                              }}
                            />
                          </label>
                          {profLogoUrl && (
                            <button
                              type="button"
                              onClick={() => setProfLogoUrl('')}
                              className="px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 border border-red-200 rounded-lg cursor-pointer"
                            >
                              Remover
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      <div>
                        <p className="text-xs font-bold text-slate-900">Foto de Perfil da Empresa</p>
                        <p className="text-[11px] text-slate-500">
                          Imagem do perfil institucional exibida no cabeçalho e anúncios.
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-16 h-16 rounded-full border border-slate-200 bg-white flex items-center justify-center overflow-hidden shrink-0">
                          {profProfilePhotoUrl ? (
                            <img
                              src={profProfilePhotoUrl}
                              alt="Foto de perfil da empresa"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <Camera className="w-5 h-5 text-slate-400" aria-hidden="true" />
                          )}
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 text-xs font-semibold rounded-lg cursor-pointer">
                            <Camera className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>
                              {uploadingProfImage === 'profile'
                                ? 'Enviando...'
                                : profProfilePhotoUrl
                                  ? 'Trocar foto'
                                  : 'Enviar foto'}
                            </span>
                            <input
                              type="file"
                              accept="image/png,image/jpeg,image/webp,image/gif"
                              className="sr-only"
                              disabled={uploadingProfImage !== null}
                              onChange={(e) => {
                                void handleProfileImageUpload(e.target.files?.[0], 'profile');
                                e.target.value = '';
                              }}
                            />
                          </label>
                          {profProfilePhotoUrl && (
                            <button
                              type="button"
                              onClick={() => setProfProfilePhotoUrl('')}
                              className="px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 border border-red-200 rounded-lg cursor-pointer"
                            >
                              Remover
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Nome fantasia / Razão social
                      </label>
                      <input
                        type="text"
                        required
                        value={profName}
                        onChange={(e) => setProfName(e.target.value)}
                        className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">CNPJ</label>
                      <input
                        type="text"
                        value={profCnpj}
                        onChange={(e) => setProfCnpj(e.target.value)}
                        className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Segmento de atuação
                      </label>
                      <input
                        type="text"
                        value={profSector}
                        onChange={(e) => setProfSector(e.target.value)}
                        className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">Cidade</label>
                      <select
                        value={profCity}
                        onChange={(e) => setProfCity(e.target.value)}
                        className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-red-600"
                      >
                        {CITY_OPTIONS.filter((c) => c !== 'Todas').map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Responsável pelo RH
                      </label>
                      <input
                        type="text"
                        value={profContactName}
                        onChange={(e) => setProfContactName(e.target.value)}
                        className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        E-mail corporativo
                      </label>
                      <input
                        type="email"
                        required
                        value={profContactEmail}
                        onChange={(e) => setProfContactEmail(e.target.value)}
                        className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Telefone RH
                      </label>
                      <input
                        type="tel"
                        value={profContactPhone}
                        onChange={(e) => setProfContactPhone(e.target.value)}
                        className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">Bairro</label>
                      <input
                        type="text"
                        value={profNeighborhood}
                        onChange={(e) => setProfNeighborhood(e.target.value)}
                        className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Apresentação institucional
                    </label>
                    <textarea
                      rows={3}
                      value={profDesc}
                      onChange={(e) => setProfDesc(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="px-5 py-2.5 bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
                  >
                    {savingProfile ? 'Salvando...' : 'Salvar dados da empresa'}
                  </button>
                </form>
              )}

              {activeEmployer && (
                <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 border border-teal-200 flex items-center justify-center shrink-0">
                      <Store className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="font-display text-sm font-bold text-slate-900">
                        Lojas e Unidades da Empresa ({activeEmployer.stores?.length ?? 0})
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Cadastre filiais e lojas em Olímpia, São José do Rio Preto, Barretos e região para preenchimento rápido ao anunciar vagas.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSubTab('diretorio')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Store className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Cadastrar / Gerenciar Lojas</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Sub-tab: Exclusive Site Administration Panel (ONLY joaquimcdacruz@gmail.com) */}
          {subTab === 'admin' && isSiteAdmin && (
            <div className="space-y-6">
              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
                <div className="pb-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="inline-flex items-center gap-2 text-xs font-semibold text-teal-700 mb-1">
                      <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                      <span>Administração Exclusiva · joaquimcdacruz@gmail.com</span>
                    </div>
                    <h2 className="font-display text-lg font-bold text-slate-900">
                      Controle Total de Empresas, Candidatos e Currículos
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Somente joaquimcdacruz@gmail.com possui controle global do portal. Empresas
                      cadastradas têm acesso restrito aos próprios dados e candidatos acessam
                      apenas o próprio currículo e candidaturas.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5">
                    <p className="text-xs text-slate-500">Empresas cadastradas</p>
                    <p className="font-mono text-2xl font-bold text-slate-900 mt-1 tabular-nums">
                      {employers.length}
                    </p>
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5">
                    <p className="text-xs text-slate-500">Candidatos cadastrados</p>
                    <p className="font-mono text-2xl font-bold text-slate-900 mt-1 tabular-nums">
                      {allCandidates.length}
                    </p>
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5">
                    <p className="text-xs text-slate-500">Currículos (Púb./Priv.)</p>
                    <p className="font-mono text-2xl font-bold text-slate-900 mt-1 tabular-nums">
                      {resumes.length}
                    </p>
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5">
                    <p className="text-xs text-slate-500">Total de vagas</p>
                    <p className="font-mono text-2xl font-bold text-slate-900 mt-1 tabular-nums">
                      {jobs.length}
                    </p>
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 col-span-2 sm:col-span-1">
                    <p className="text-xs text-slate-500">Candidaturas totais</p>
                    <p className="font-mono text-2xl font-bold text-slate-900 mt-1 tabular-nums">
                      {applications.length}
                    </p>
                  </div>
                </div>

                {/* Admin Section Navigation & Search */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-1">
                  <div className="flex flex-wrap gap-2">
                    {[
                      { id: 'empresas' as const, label: `Empresas (${employers.length})`, icon: Building2 },
                      { id: 'candidatos' as const, label: `Candidatos (${allCandidates.length})`, icon: Users },
                      { id: 'curriculos' as const, label: `Currículos (${resumes.length})`, icon: FileText },
                      { id: 'candidaturas' as const, label: `Candidaturas (${applications.length})`, icon: Briefcase },
                      { id: 'blog' as const, label: `Blog (${blogArticles.length})`, icon: BookOpen },
                      { id: 'mensagens' as const, label: 'Enviar Mensagens', icon: Send },
                    ].map((tab) => {
                      const Icon = tab.icon;
                      const active = adminSection === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setAdminSection(tab.id)}
                          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                            active
                              ? 'border-slate-900 bg-slate-900 text-white'
                              : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{tab.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {adminSection === 'curriculos' && (
                      <select
                        aria-label="Filtrar visibilidade dos currículos"
                        value={adminResumeVisFilter}
                        onChange={(e) =>
                          setAdminResumeVisFilter(
                            e.target.value as 'Todos' | 'Público' | 'Privado'
                          )
                        }
                        className="px-3 py-2 text-xs font-medium border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-red-600 cursor-pointer"
                      >
                        <option value="Todos">Todos ({resumes.length})</option>
                        <option value="Público">
                          Públicos ({resumes.filter((r) => r.visibility === 'Público').length})
                        </option>
                        <option value="Privado">
                          Privados ({resumes.filter((r) => r.visibility === 'Privado').length})
                        </option>
                      </select>
                    )}
                    <div className="relative flex-1 sm:w-64">
                      <Search
                        className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        type="text"
                        value={adminSearch}
                        onChange={(e) => setAdminSearch(e.target.value)}
                        placeholder="Buscar nome, e-mail, cidade..."
                        className="w-full pl-8 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                      />
                    </div>
                  </div>
                </div>

                {/* Admin Section: Empresas */}
                {adminSection === 'empresas' && (
                  <div className="space-y-3 pt-2">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <h3 className="text-sm font-bold text-slate-900">
                        Empresas no portal ({employers.length})
                      </h3>
                      <div className="flex flex-wrap items-center gap-2">
                        {onMigrateConfidentialJobs && (
                          <button
                            type="button"
                            disabled={migratingConfidential}
                            onClick={async () => {
                              setMigratingConfidential(true);
                              setMigrationStatusText(null);
                              const res = await onMigrateConfidentialJobs();
                              setMigratingConfidential(false);
                              if (res.ok) {
                                setMigrationStatusText(
                                  `Migração concluída com sucesso: ${res.migratedJobs} vagas migradas para a conta RH Olímpia e ${res.deletedCompanies} registro(s) de Empresa Confidencial excluído(s).`
                                );
                              } else {
                                setMigrationStatusText('Erro ao executar a migração.');
                              }
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-lg cursor-pointer transition-colors shadow-2xs"
                          >
                            <ShieldCheck className="w-3.5 h-3.5 text-teal-700" />
                            <span>
                              {migratingConfidential
                                ? 'Migrando...'
                                : 'Migrar Vagas Confidenciais para RH Olímpia'}
                            </span>
                          </button>
                        )}
                        {employers.length > 0 && onDeleteAllEmployers && (
                          <button
                            type="button"
                            disabled={deletingAllEmployers}
                            onClick={() => setShowConfirmDeleteAll(true)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg cursor-pointer transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Excluir Todas as Empresas</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {migrationStatusText && (
                      <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-semibold text-emerald-900 flex items-center justify-between gap-2">
                        <span>{migrationStatusText}</span>
                        <button
                          type="button"
                          onClick={() => setMigrationStatusText(null)}
                          className="text-emerald-700 hover:text-emerald-900 text-xs cursor-pointer"
                        >
                          ✕
                        </button>
                      </div>
                    )}

                    {employers.length === 0 ? (
                      <div className="bg-slate-50 border border-slate-200 rounded-xl p-8 text-center space-y-2">
                        <Building2 className="w-8 h-8 text-slate-400 mx-auto" />
                        <p className="text-sm font-semibold text-slate-700">
                          Nenhuma empresa cadastrada no momento.
                        </p>
                        <p className="text-xs text-slate-500">
                          Todas as empresas cadastradas foram excluídas ou ainda não foram criadas.
                        </p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {employers
                          .filter((emp) => {
                            if (!adminSearch.trim()) return true;
                            const q = adminSearch.trim().toLowerCase();
                            return (
                              emp.companyName.toLowerCase().includes(q) ||
                              emp.city.toLowerCase().includes(q) ||
                              emp.contactEmail.toLowerCase().includes(q) ||
                              emp.cnpj.toLowerCase().includes(q)
                            );
                          })
                          .map((emp) => {
                            const empJobsCount = jobs.filter(
                              (j) =>
                                j.employerId === emp.id ||
                                j.company.toLowerCase() === emp.companyName.toLowerCase()
                            ).length;
                            const isSelected = activeEmployer?.id === emp.id;
                            return (
                              <div
                                key={emp.id}
                                className={`border rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                                  isSelected
                                    ? 'border-teal-600 bg-teal-50/40'
                                    : 'border-slate-200 bg-white'
                                }`}
                              >
                                <div className="flex items-center gap-3 min-w-0">
                                  {emp.logoUrl ? (
                                    <img
                                      src={emp.logoUrl}
                                      alt={`Logo de ${emp.companyName}`}
                                      className="w-11 h-11 rounded-lg object-contain border border-slate-200 bg-white p-1 shrink-0"
                                    />
                                  ) : (
                                    <div className="w-11 h-11 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0">
                                      <Building2 className="w-5 h-5 text-slate-500" aria-hidden="true" />
                                    </div>
                                  )}
                                  <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                      <p className="text-sm font-bold text-slate-900 truncate">
                                        {emp.companyName}
                                      </p>
                                      {emp.verified ? (
                                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                                          <ShieldCheck className="w-3 h-3" aria-hidden="true" />
                                          <span>Verificada</span>
                                        </span>
                                      ) : (
                                        <span className="text-[10px] font-medium text-slate-500 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-full">
                                          Não verificada
                                        </span>
                                      )}
                                    </div>
                                    <p className="text-xs text-slate-500 truncate mt-0.5">
                                      {emp.city} · {(emp.stores?.length ?? 0)}{' '}
                                      {(emp.stores?.length ?? 0) === 1 ? 'loja' : 'lojas'} ·{' '}
                                      {empJobsCount} {empJobsCount === 1 ? 'vaga' : 'vagas'}
                                    </p>
                                  </div>
                                </div>
                                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                                  <button
                                    type="button"
                                    disabled={togglingVerifyId === emp.id}
                                    onClick={async () => {
                                      setTogglingVerifyId(emp.id);
                                      await onUpdateEmployer(emp.id, { verified: !emp.verified });
                                      setTogglingVerifyId(null);
                                    }}
                                    className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer disabled:opacity-60 ${
                                      emp.verified
                                        ? 'border-amber-200 bg-amber-50 hover:bg-amber-100 text-amber-800'
                                        : 'border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-800'
                                    }`}
                                  >
                                    {togglingVerifyId === emp.id
                                      ? 'Salvando...'
                                      : emp.verified
                                        ? 'Remover selo'
                                        : 'Verificar empresa'}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      onSelectEmployer(emp);
                                      setSubTab('manage');
                                    }}
                                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg border shrink-0 cursor-pointer ${
                                      isSelected
                                        ? 'border-teal-700 bg-teal-700 text-white'
                                        : 'border-slate-300 bg-white hover:bg-slate-50 text-slate-800'
                                    }`}
                                  >
                                    {isSelected ? 'Selecionada' : 'Gerenciar'}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setBroadcastAudience('specific_employer');
                                      setBroadcastTargetUid(emp.id);
                                      setBroadcastTitle(
                                        `Comunicado para ${emp.companyName} — Portal RH Olímpia`
                                      );
                                      setBroadcastMessage(
                                        `Olá ${emp.companyName}! Verifique os currículos recebidos e as atualizações de suas vagas no Portal RH Olímpia.`
                                      );
                                      setBroadcastFeedback(null);
                                      setAdminSection('mensagens');
                                    }}
                                    className="px-2.5 py-1.5 text-xs font-semibold border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-800 rounded-lg shrink-0 cursor-pointer"
                                  >
                                    Notificar
                                  </button>
                                  {onDeleteEmployer && (
                                    <button
                                      type="button"
                                      disabled={deletingEmployerId === emp.id}
                                      onClick={() => setConfirmDeleteEmployer(emp)}
                                      className="px-2.5 py-1.5 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg shrink-0 cursor-pointer transition-colors inline-flex items-center gap-1"
                                      title={`Excluir empresa ${emp.companyName}`}
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                      <span>Excluir</span>
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                      </div>
                    )}
                  </div>
                )}

                {/* Admin Section: Candidatos */}
                {adminSection === 'candidatos' && (
                  <div className="space-y-3 pt-2">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-slate-900">
                        Contas de Candidatos ({allCandidates.length})
                      </h3>
                      <span className="text-[11px] text-slate-500">
                        Perfis privados visíveis apenas ao administrador
                      </span>
                    </div>

                    {allCandidates.length === 0 ? (
                      <div className="bg-slate-50 border border-slate-200 rounded-xl p-8 text-center space-y-2">
                        <Users className="w-8 h-8 text-slate-400 mx-auto" />
                        <p className="text-sm font-semibold text-slate-700">
                          Nenhum candidato cadastrado até o momento.
                        </p>
                      </div>
                    ) : (
                      <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden">
                        {allCandidates
                          .filter((cand) => {
                            if (!adminSearch.trim()) return true;
                            const q = adminSearch.trim().toLowerCase();
                            return (
                              cand.fullName.toLowerCase().includes(q) ||
                              cand.email.toLowerCase().includes(q) ||
                              cand.city.toLowerCase().includes(q) ||
                              cand.phone.toLowerCase().includes(q) ||
                              cand.desiredRole.toLowerCase().includes(q)
                            );
                          })
                          .map((cand) => {
                            const candResumes = resumes.filter((r) => r.candidateId === cand.id);
                            const candAppsCount = applications.filter(
                              (a) => a.ownerUid === cand.id
                            ).length;
                            const maxCompleteness =
                              candResumes.length === 0
                                ? 0
                                : Math.max(...candResumes.map((r) => computeResumeCompleteness(r)));
                            return (
                              <div
                                key={cand.id}
                                className="p-4 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                              >
                                <div className="min-w-0 space-y-1">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <p className="text-sm font-bold text-slate-900">
                                      {cand.fullName}
                                    </p>
                                    {cand.desiredRole && (
                                      <span className="text-[11px] font-medium text-blue-800 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-md">
                                        {cand.desiredRole}
                                      </span>
                                    )}
                                    <span
                                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border ${
                                        candResumes.length === 0
                                          ? 'bg-red-50 border-red-200 text-red-700'
                                          : maxCompleteness < 80
                                            ? 'bg-amber-50 border-amber-200 text-amber-800'
                                            : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                                      }`}
                                    >
                                      {candResumes.length === 0
                                        ? 'Sem currículo'
                                        : `Currículo ${maxCompleteness}%`}
                                    </span>
                                  </div>
                                  <p className="text-xs text-slate-600 font-mono break-all">
                                    {cand.email}
                                    {cand.phone ? ` · ${cand.phone}` : ''} · {cand.city}
                                  </p>
                                  <p className="text-[11px] text-slate-500">
                                    {candResumes.length}{' '}
                                    {candResumes.length === 1 ? 'currículo' : 'currículos'} ·{' '}
                                    {candAppsCount}{' '}
                                    {candAppsCount === 1 ? 'candidatura' : 'candidaturas'} ·{' '}
                                    Atualizado em {formatShortDate(cand.updatedAt)}
                                  </p>
                                </div>

                                <div className="flex flex-wrap items-center gap-2 shrink-0">
                                  {candResumes[0] && (
                                    <button
                                      type="button"
                                      onClick={() => setAdminInspectedResume(candResumes[0])}
                                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg cursor-pointer"
                                    >
                                      <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                                      <span>Ver currículo</span>
                                    </button>
                                  )}
                                  {onSendAdminBroadcast && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setBroadcastAudience('specific_candidate');
                                        setBroadcastTargetUid(cand.id);
                                        setBroadcastTitle(
                                          maxCompleteness < 80
                                            ? 'Complete seu currículo para ter mais chances de contratação'
                                            : 'Comunicado do Administrador — Portal RH Olímpia'
                                        );
                                        setBroadcastMessage(
                                          maxCompleteness < 80
                                            ? `Olá ${cand.fullName.split(' ')[0] || cand.fullName}! Complete seu currículo na aba Meu Currículo para aumentar suas chances de contratação pelas empresas da região.`
                                            : `Olá ${cand.fullName.split(' ')[0] || cand.fullName}! Confira as novas oportunidades no Portal RH Olímpia.`
                                        );
                                        setBroadcastFeedback(null);
                                        setAdminSection('mensagens');
                                      }}
                                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-blue-800 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg cursor-pointer"
                                    >
                                      <Send className="w-3.5 h-3.5" aria-hidden="true" />
                                      <span>Enviar aviso</span>
                                    </button>
                                  )}
                                  {onDeleteCandidate && (
                                    <button
                                      type="button"
                                      disabled={deletingCandidateId === cand.id}
                                      onClick={() => setConfirmDeleteCandidate(cand)}
                                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg cursor-pointer disabled:opacity-60"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                      <span>Excluir candidato</span>
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                      </div>
                    )}
                  </div>
                )}

                {/* Admin Section: Enviar Mensagens (Comunicados do Administrador) */}
                {adminSection === 'mensagens' && onSendAdminBroadcast && (
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      setSendingBroadcast(true);
                      setBroadcastFeedback(null);
                      const res = await onSendAdminBroadcast({
                        audience: broadcastAudience,
                        targetUid: broadcastTargetUid || undefined,
                        title: broadcastTitle.trim(),
                        message: broadcastMessage.trim(),
                      });
                      setSendingBroadcast(false);
                      setBroadcastFeedback(
                        res.ok
                          ? {
                              type: 'success',
                              text: `Mensagem enviada em tempo real para ${res.sentCount ?? 1} ${
                                (res.sentCount ?? 1) === 1 ? 'destinatário' : 'destinatários'
                              }.`,
                            }
                          : {
                              type: 'error',
                              text: res.error || 'Não foi possível enviar as notificações.',
                            }
                      );
                    }}
                    className="space-y-4 pt-2"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">
                          Enviar Mensagens e Notificações (Exclusivo Administrador)
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Comunique-se com todos os candidatos para incentivar o preenchimento completo do
                          currículo, ou envie notificações para empresas e candidatos específicos.
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setBroadcastAudience('all_candidates');
                          setBroadcastTitle('Complete seu currículo para ter mais chances de contratação');
                          setBroadcastMessage(
                            'Olá! Manter seu currículo completo no Portal RH Olímpia (com experiência, habilidades, escolaridade e telefone atualizado) aumenta muito suas chances de ser chamado para entrevistas pelas empresas da região. Acesse a aba Meu Currículo e complete seus dados agora!'
                          );
                        }}
                        className="px-3 py-1.5 text-xs font-semibold border border-teal-200 bg-teal-50 hover:bg-teal-100 text-teal-900 rounded-lg cursor-pointer"
                      >
                        Todos os candidatos: Completar currículo ({adminCandidateStats.totalCount})
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setBroadcastAudience('incomplete_resumes');
                          setBroadcastTitle('Finalize seu currículo no Portal RH Olímpia');
                          setBroadcastMessage(
                            'Olá! Identificamos que seu currículo ainda não está completo. Preencha seu objetivo profissional, experiências, cursos e telefone para aumentar suas chances de contratação pelas empresas da região!'
                          );
                        }}
                        className="px-3 py-1.5 text-xs font-semibold border border-amber-200 bg-amber-50 hover:bg-amber-100 text-amber-900 rounded-lg cursor-pointer"
                      >
                        Sem currículo / incompleto ({adminCandidateStats.incompleteCount})
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setBroadcastAudience('all_employers');
                          setBroadcastTitle('Comunicado do Administrador — Portal RH Olímpia');
                          setBroadcastMessage(
                            'Olá! Confira os novos currículos recebidos nas suas vagas abertas e utilize a triagem do portal para acompanhar e notificar seus candidatos.'
                          );
                        }}
                        className="px-3 py-1.5 text-xs font-semibold border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 rounded-lg cursor-pointer"
                      >
                        Todas as empresas ({employers.length})
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Público destinatário
                        </label>
                        <select
                          value={broadcastAudience}
                          onChange={(e) => {
                            setBroadcastAudience(
                              e.target.value as
                                | 'all_candidates'
                                | 'incomplete_resumes'
                                | 'specific_candidate'
                                | 'all_employers'
                                | 'specific_employer'
                            );
                            setBroadcastTargetUid('');
                          }}
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-red-600 cursor-pointer"
                        >
                          <option value="all_candidates">
                            Todos os candidatos ({adminCandidateStats.totalCount})
                          </option>
                          <option value="incomplete_resumes">
                            Candidatos sem currículo ou incompleto ({adminCandidateStats.incompleteCount})
                          </option>
                          <option value="specific_candidate">Candidato específico</option>
                          <option value="all_employers">
                            Todas as empresas cadastradas ({employers.length})
                          </option>
                          <option value="specific_employer">Empresa específica</option>
                        </select>
                      </div>

                      {broadcastAudience === 'specific_candidate' && (
                        <div>
                          <label className="block text-xs font-medium text-slate-700 mb-1">
                            Selecionar candidato *
                          </label>
                          <select
                            required
                            value={broadcastTargetUid}
                            onChange={(e) => setBroadcastTargetUid(e.target.value)}
                            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-red-600 cursor-pointer"
                          >
                            <option value="">Escolha um candidato...</option>
                            {adminCandidateStats.list.map((c) => (
                              <option key={c.uid} value={c.uid}>
                                {c.name} ({c.email || c.uid}) ·{' '}
                                {c.resumeCount === 0
                                  ? 'Sem currículo'
                                  : `${c.maxCompleteness}% completo`}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

                      {broadcastAudience === 'specific_employer' && (
                        <div>
                          <label className="block text-xs font-medium text-slate-700 mb-1">
                            Selecionar empresa *
                          </label>
                          <select
                            required
                            value={broadcastTargetUid}
                            onChange={(e) => setBroadcastTargetUid(e.target.value)}
                            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-red-600 cursor-pointer"
                          >
                            <option value="">Escolha uma empresa...</option>
                            {employers.map((emp) => (
                              <option key={emp.id} value={emp.id}>
                                {emp.companyName} ({emp.city})
                              </option>
                            ))}
                          </select>
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Título da mensagem *
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={160}
                        value={broadcastTitle}
                        onChange={(e) => setBroadcastTitle(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Mensagem *
                      </label>
                      <textarea
                        rows={3}
                        required
                        maxLength={1500}
                        value={broadcastMessage}
                        onChange={(e) => setBroadcastMessage(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      {broadcastFeedback ? (
                        <p
                          role="status"
                          className={`text-xs font-medium ${
                            broadcastFeedback.type === 'error' ? 'text-red-700' : 'text-emerald-700'
                          }`}
                        >
                          {broadcastFeedback.text}
                        </p>
                      ) : (
                        <span />
                      )}
                      <button
                        type="submit"
                        disabled={sendingBroadcast}
                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>
                          {sendingBroadcast ? 'Enviando...' : 'Enviar notificação agora'}
                        </span>
                      </button>
                    </div>
                  </form>
                )}

                {/* Admin Section: Currículos (Públicos e Privados) */}
                {adminSection === 'curriculos' && (
                  <div className="space-y-3 pt-2">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-slate-900">
                        Todos os Currículos do Portal ({resumes.length})
                      </h3>
                      <span className="text-[11px] text-slate-500">
                        Inclui currículos privados ocultos para empresas
                      </span>
                    </div>

                    {resumes.length === 0 ? (
                      <div className="bg-slate-50 border border-slate-200 rounded-xl p-8 text-center space-y-2">
                        <FileText className="w-8 h-8 text-slate-400 mx-auto" />
                        <p className="text-sm font-semibold text-slate-700">
                          Nenhum currículo cadastrado no portal.
                        </p>
                      </div>
                    ) : (
                      <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden">
                        {resumes
                          .filter((r) => {
                            if (
                              adminResumeVisFilter !== 'Todos' &&
                              r.visibility !== adminResumeVisFilter
                            ) {
                              return false;
                            }
                            if (!adminSearch.trim()) return true;
                            const q = adminSearch.trim().toLowerCase();
                            return (
                              r.fullName.toLowerCase().includes(q) ||
                              r.email.toLowerCase().includes(q) ||
                              r.desiredRole.toLowerCase().includes(q) ||
                              r.city.toLowerCase().includes(q)
                            );
                          })
                          .map((r) => {
                            const isBusy = updatingResumeAdminId === r.id;
                            return (
                              <div
                                key={r.id}
                                className="p-4 bg-white flex flex-col lg:flex-row lg:items-center justify-between gap-3"
                              >
                                <div className="min-w-0 space-y-1">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <p className="text-sm font-bold text-slate-900">{r.fullName}</p>
                                    <span
                                      className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-md border ${
                                        r.visibility === 'Público'
                                          ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                                          : 'bg-amber-50 border-amber-200 text-amber-800'
                                      }`}
                                    >
                                      {r.visibility === 'Público' ? (
                                        <Eye className="w-3 h-3" aria-hidden="true" />
                                      ) : (
                                        <EyeOff className="w-3 h-3" aria-hidden="true" />
                                      )}
                                      <span>{r.visibility}</span>
                                    </span>
                                  </div>
                                  <p className="text-xs text-slate-600">
                                    {r.desiredRole || r.label} · {r.city}, SP ·{' '}
                                    <span className="font-mono">{r.phone || r.email}</span>
                                  </p>
                                </div>

                                <div className="flex flex-wrap items-center gap-2 shrink-0">
                                  {onUpdateResumeAdmin && (
                                    <>
                                      <select
                                        aria-label={`Status do currículo de ${r.fullName}`}
                                        disabled={isBusy}
                                        value={r.reviewStatus}
                                        onChange={async (e) => {
                                          setUpdatingResumeAdminId(r.id);
                                          await onUpdateResumeAdmin(r.id, {
                                            reviewStatus: e.target.value as ResumeRecord['reviewStatus'],
                                          });
                                          setUpdatingResumeAdminId(null);
                                        }}
                                        className="px-2.5 py-1.5 text-xs font-medium border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-red-600 cursor-pointer"
                                      >
                                        <option value="Disponível">Disponível</option>
                                        <option value="Em processo">Em processo</option>
                                        <option value="Contratado">Contratado</option>
                                      </select>

                                      <button
                                        type="button"
                                        disabled={isBusy}
                                        onClick={async () => {
                                          setUpdatingResumeAdminId(r.id);
                                          await onUpdateResumeAdmin(r.id, {
                                            visibility:
                                              r.visibility === 'Público' ? 'Privado' : 'Público',
                                          });
                                          setUpdatingResumeAdminId(null);
                                        }}
                                        className="px-2.5 py-1.5 text-xs font-semibold border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 rounded-lg cursor-pointer disabled:opacity-60"
                                      >
                                        {r.visibility === 'Público'
                                          ? 'Tornar Privado'
                                          : 'Tornar Público'}
                                      </button>
                                    </>
                                  )}

                                  <button
                                    type="button"
                                    onClick={() => setAdminInspectedResume(r)}
                                    className="px-2.5 py-1.5 text-xs font-semibold border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 rounded-lg cursor-pointer"
                                  >
                                    Inspecionar
                                  </button>

                                  {onDeleteResumeAdmin && (
                                    <button
                                      type="button"
                                      disabled={deletingResumeAdminId === r.id}
                                      onClick={() => setConfirmDeleteResumeAdmin(r)}
                                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg cursor-pointer"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                      <span>Excluir</span>
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                      </div>
                    )}
                  </div>
                )}

                {/* Admin Section: Candidaturas */}
                {adminSection === 'candidaturas' && (
                  <div className="space-y-3 pt-2">
                    <h3 className="text-sm font-bold text-slate-900">
                      Todas as Candidaturas do Portal ({applications.length})
                    </h3>

                    {applications.length === 0 ? (
                      <div className="bg-slate-50 border border-slate-200 rounded-xl p-8 text-center space-y-2">
                        <Briefcase className="w-8 h-8 text-slate-400 mx-auto" />
                        <p className="text-sm font-semibold text-slate-700">
                          Nenhuma candidatura registrada no portal.
                        </p>
                      </div>
                    ) : (
                      <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden">
                        {applications
                          .filter((app) => {
                            if (!adminSearch.trim()) return true;
                            const q = adminSearch.trim().toLowerCase();
                            return (
                              app.candidateName.toLowerCase().includes(q) ||
                              app.candidateEmail.toLowerCase().includes(q) ||
                              app.jobTitle.toLowerCase().includes(q) ||
                              app.companyName.toLowerCase().includes(q)
                            );
                          })
                          .map((app) => {
                            const statusMeta = getApplicationStatusMeta(app.status);
                            return (
                              <div
                                key={app.id}
                                className="p-4 bg-white flex flex-col lg:flex-row lg:items-center justify-between gap-3"
                              >
                                <div className="min-w-0 space-y-1">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <p className="text-sm font-bold text-slate-900">
                                      {app.candidateName}
                                    </p>
                                    <span className={`text-xs ${statusMeta.textClass}`}>
                                      {statusMeta.label}
                                    </span>
                                  </div>
                                  <p className="text-xs text-slate-600">
                                    Vaga: <strong className="text-slate-900">{app.jobTitle}</strong> ·{' '}
                                    {app.companyName}
                                  </p>
                                  <p className="text-[11px] text-slate-500 font-mono">
                                    {app.candidateEmail} · {app.candidatePhone} ·{' '}
                                    {formatShortDate(app.appliedAt)}
                                  </p>
                                </div>

                                <div className="flex flex-wrap items-center gap-2 shrink-0">
                                  <select
                                    aria-label={`Etapa da candidatura de ${app.candidateName}`}
                                    disabled={savingAppId === app.id}
                                    value={app.status}
                                    onChange={(e) =>
                                      handleSaveApplication(
                                        app,
                                        e.target.value as ApplicationStatus
                                      )
                                    }
                                    className="px-2.5 py-1.5 text-xs font-medium border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-red-600 cursor-pointer"
                                  >
                                    {APPLICATION_STATUS_OPTIONS.map((st) => (
                                      <option key={st} value={st}>
                                        {st}
                                      </option>
                                    ))}
                                  </select>
                                  {onDeleteApplicationAdmin && (
                                    <button
                                      type="button"
                                      disabled={deletingAppAdminId === app.id}
                                      onClick={() => setConfirmDeleteApplicationAdmin(app)}
                                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg cursor-pointer"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                      <span>Excluir</span>
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                      </div>
                    )}
                  </div>
                )}

                {/* Admin Section: Blog e Artigos */}
                {adminSection === 'blog' && (
                  <div className="pt-2">
                    <AdminBlogManager
                      articles={blogArticles}
                      blogSyncWarning={blogSyncWarning}
                      searchQuery={adminSearch}
                      onSaveBlogPost={onSaveBlogPost}
                      onDeleteBlogPost={onDeleteBlogPost}
                      onPreviewArticle={onPreviewBlogArticle}
                    />
                  </div>
                )}
              </div>

              <div className="bg-slate-900 text-white rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                    <Lock className="w-5 h-5 text-emerald-400" aria-hidden="true" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-display text-sm font-bold">
                      Administração Exclusiva Protegida
                    </h3>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      Apenas a conta Google verificada{' '}
                      <strong className="text-white">joaquimcdacruz@gmail.com</strong> possui
                      privilégios administrativos globais sobre empresas e candidatos. Nenhuma outra
                      conta pode receber acesso administrativo.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Sub-tab: Direct Blog & Articles Editor (Site Admin) */}
          {subTab === 'blog' && isSiteAdmin && (
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <AdminBlogManager
                articles={blogArticles}
                blogSyncWarning={blogSyncWarning}
                initialEditSlug={initialBlogEditSlug}
                onClearInitialEditSlug={onClearInitialBlogEditSlug}
                onSaveBlogPost={onSaveBlogPost}
                onDeleteBlogPost={onDeleteBlogPost}
                onPreviewArticle={onPreviewBlogArticle}
              />
            </div>
          )}

          {/* Sub-tab: Company Stores Manager + Partner Network Directory */}
          {subTab === 'diretorio' && (
            <div className="space-y-6">
              {!activeEmployer ? (
                <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-600">
                  Cadastre ou selecione uma empresa para registrar e gerenciar suas lojas e unidades.
                </div>
              ) : (
                <>
                  <form
                    onSubmit={handleSaveStore}
                    className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
                  >
                    <div className="pb-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <h2 className="font-display text-lg font-bold text-slate-900">
                          {editingStoreId
                            ? 'Editar Loja / Unidade'
                            : `Cadastrar Loja / Unidade — ${activeEmployer.companyName}`}
                        </h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Registre suas lojas em Olímpia, São José do Rio Preto, Barretos e demais cidades atendidas.
                        </p>
                      </div>
                      {editingStoreId && (
                        <button
                          type="button"
                          onClick={resetStoreForm}
                          className="text-xs font-semibold text-slate-600 hover:text-slate-900 underline underline-offset-2 self-start cursor-pointer"
                        >
                          Cancelar edição
                        </button>
                      )}
                    </div>

                    {storeFeedback && (
                      <div
                        role="status"
                        className={`p-3 rounded-lg text-xs font-medium border ${
                          storeFeedback.type === 'error'
                            ? 'bg-red-50 border-red-200 text-red-800'
                            : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        }`}
                      >
                        {storeFeedback.text}
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Nome / Número da Loja *
                        </label>
                        <input
                          type="text"
                          required
                          value={storeName}
                          onChange={(e) => setStoreName(e.target.value)}
                          placeholder="Ex.: Loja Centro / Unidade Rio Preto"
                          className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Cidade *
                        </label>
                        <select
                          value={storeCity}
                          onChange={(e) => setStoreCity(e.target.value)}
                          className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-red-600"
                        >
                          {CITY_OPTIONS.filter((c) => c !== 'Todas').map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Bairro
                        </label>
                        <input
                          type="text"
                          value={storeNeighborhood}
                          onChange={(e) => setStoreNeighborhood(e.target.value)}
                          placeholder="Ex.: Centro, Redentora, América"
                          className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                        />
                      </div>
                      <div className="sm:col-span-2 lg:col-span-2">
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Endereço
                        </label>
                        <input
                          type="text"
                          value={storeAddress}
                          onChange={(e) => setStoreAddress(e.target.value)}
                          placeholder="Ex.: Av. Alberto Andaló, nº 1500"
                          className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          CEP / Telefone (opcional)
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={storeCep}
                            onChange={(e) => setStoreCep(e.target.value)}
                            placeholder="CEP"
                            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                          />
                          <input
                            type="tel"
                            value={storePhone}
                            onChange={(e) => setStorePhone(e.target.value)}
                            placeholder="Telefone"
                            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-3 pt-1">
                      <button
                        type="submit"
                        disabled={savingStore}
                        className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                      >
                        <PlusCircle className="w-4 h-4" aria-hidden="true" />
                        <span>
                          {savingStore
                            ? 'Salvando...'
                            : editingStoreId
                              ? 'Atualizar loja'
                              : 'Cadastrar loja'}
                        </span>
                      </button>
                    </div>
                  </form>

                  <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <h3 className="font-display text-base font-bold text-slate-900">
                          Lojas Cadastradas ({(activeEmployer.stores ?? []).length})
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Cada unidade fica disponível para seleção rápida na publicação de vagas.
                        </p>
                      </div>
                      <input
                        type="text"
                        value={storeDirectorySearch}
                        onChange={(e) => setStoreDirectorySearch(e.target.value)}
                        placeholder="Filtrar por loja, cidade ou bairro..."
                        className="sm:w-72 px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                      />
                    </div>

                    {(activeEmployer.stores ?? []).length === 0 ? (
                      <p className="py-8 text-center text-sm text-slate-500 border border-dashed border-slate-200 rounded-xl">
                        Nenhuma loja cadastrada ainda para {activeEmployer.companyName}. Use o formulário acima para cadastrar sua primeira unidade.
                      </p>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {(activeEmployer.stores ?? [])
                          .filter((store) => {
                            if (!storeDirectorySearch.trim()) return true;
                            const q = storeDirectorySearch.trim().toLowerCase();
                            return (
                              store.name.toLowerCase().includes(q) ||
                              store.city.toLowerCase().includes(q) ||
                              store.neighborhood.toLowerCase().includes(q) ||
                              store.address.toLowerCase().includes(q)
                            );
                          })
                          .map((store) => (
                            <div
                              key={store.id}
                              className="border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-3 bg-slate-50/40"
                            >
                              <div>
                                <div className="flex items-start justify-between gap-2">
                                  <h4 className="font-display text-sm font-bold text-slate-900">
                                    {store.name}
                                  </h4>
                                  <span className="text-[11px] font-semibold text-teal-700 bg-teal-50 border border-teal-200 px-2 py-0.5 rounded-full shrink-0">
                                    {store.city}
                                  </span>
                                </div>
                                {(store.address || store.neighborhood) && (
                                  <p className="text-xs text-slate-600 mt-1.5">
                                    {store.address}
                                    {store.address && store.neighborhood ? ' · ' : ''}
                                    {store.neighborhood}
                                  </p>
                                )}
                                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                                  <span className="inline-flex items-center gap-1">
                                    <MapPin className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                                    <span>{store.city}, SP</span>
                                  </span>
                                  {store.cep && <span>CEP {store.cep}</span>}
                                  {store.phone && <span className="font-mono">{store.phone}</span>}
                                </div>
                              </div>

                              <div className="pt-3 border-t border-slate-200/80 flex items-center justify-between gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedStoreNumber(`custom:${store.id}`);
                                    setCompany(activeEmployer.companyName);
                                    setCity(store.city || 'Olímpia');
                                    setNeighborhood(
                                      store.neighborhood
                                        ? `${store.name} · ${store.neighborhood}`
                                        : store.name
                                    );
                                    setSubTab('post');
                                  }}
                                  className="text-xs font-semibold text-red-700 hover:text-red-800 cursor-pointer"
                                >
                                  Publicar vaga nesta loja →
                                </button>
                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => handleEditStore(store)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 rounded-lg cursor-pointer"
                                  >
                                    <Pencil className="w-3 h-3" aria-hidden="true" />
                                    <span>Editar</span>
                                  </button>
                                  <button
                                    type="button"
                                    disabled={deletingStoreId === store.id}
                                    onClick={() => void handleDeleteStore(store.id)}
                                    aria-label={`Remover ${store.name}`}
                                    className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium border border-red-200 bg-white hover:bg-red-50 text-red-700 rounded-lg disabled:opacity-50 cursor-pointer"
                                  >
                                    <Trash2 className="w-3 h-3" aria-hidden="true" />
                                    <span>{deletingStoreId === store.id ? '...' : 'Excluir'}</span>
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                      </div>
                    )}
                  </div>
                </>
              )}



              {isSiteAdmin && companiesDirectory.length > 0 && (
                <div className="space-y-4">
                  <h3 className="font-display text-base font-bold text-slate-900">
                    Unidades com vagas publicadas agora
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {companiesDirectory.map((comp) => (
                      <div
                        key={comp.name}
                        className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4"
                      >
                        <div>
                          <h4 className="font-display text-base font-bold text-slate-900">
                            {comp.name}
                          </h4>
                          <p className="text-sm text-slate-600 mt-1">{comp.sector}</p>
                          <div className="mt-2 flex items-center gap-2 text-xs text-slate-500">
                            <span>{comp.city}, SP</span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">
                              {comp.openJobsCount} {comp.openJobsCount === 1 ? 'vaga' : 'vagas'}
                            </span>
                          </div>
                        </div>
                        <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                          <span className="text-xs text-slate-500 truncate max-w-[180px]">
                            {comp.categories.join(' · ')}
                          </span>
                          <button
                            type="button"
                            onClick={() => onFilterByCompanyPublic(comp.name)}
                            className="text-xs font-semibold text-red-700 hover:text-red-800 whitespace-nowrap cursor-pointer"
                          >
                            Ver vagas
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {whatsappModalOpen && whatsappTarget && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl max-w-lg w-full max-h-[92dvh] overflow-y-auto p-5 sm:p-6 pb-8 sm:pb-6 space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-700">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-slate-900">
                    Enviar Mensagem no WhatsApp
                  </h3>
                  <p className="text-xs text-slate-500">
                    {whatsappTarget.candidateName} · {whatsappTarget.candidatePhone || 'Sem telefone'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setWhatsappModalOpen(false)}
                className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {!waModalHref && (
              <div className="p-3 rounded-xl text-xs font-medium bg-red-50 text-red-700 border border-red-200">
                Este candidato não possui número de WhatsApp válido cadastrado.
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Mensagem Pré-configurada
                </label>
                <select
                  value={whatsappTemplateType}
                  onChange={(e) => {
                    const nextType = e.target.value as
                      | 'entrevista'
                      | 'triagem'
                      | 'teste'
                      | 'proposta'
                      | 'personalizado';
                    setWhatsappTemplateType(nextType);
                    if (nextType !== 'personalizado' && whatsappTarget) {
                      setWhatsappCustomMessage(
                        getWhatsappTemplateText(
                          nextType,
                          whatsappTarget.candidateName,
                          whatsappTarget.jobTitle || ''
                        )
                      );
                    }
                  }}
                  className="w-full px-3 py-2 text-xs font-medium border border-slate-300 rounded-xl bg-white focus:outline-none focus:border-emerald-600"
                >
                  <option value="entrevista">Convite para Entrevista</option>
                  <option value="triagem">Aprovação na Triagem</option>
                  <option value="teste">Agendamento de Teste Prático</option>
                  <option value="proposta">Proposta / Contratação</option>
                  <option value="personalizado">Mensagem Personalizada</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Texto da Mensagem (Editável antes de abrir)
                </label>
                <textarea
                  rows={5}
                  value={whatsappCustomMessage}
                  onChange={(e) => {
                    setWhatsappTemplateType('personalizado');
                    setWhatsappCustomMessage(e.target.value);
                  }}
                  className="w-full px-3 py-2 text-xs text-slate-800 border border-slate-300 rounded-xl focus:outline-none focus:border-emerald-600 font-sans"
                  placeholder="Escreva ou ajuste a mensagem..."
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  {isMobileWhatsapp
                    ? 'Dispositivo móvel detectado: ao clicar, abrirá o aplicativo do WhatsApp com esta mensagem preenchida.'
                    : 'Computador detectado: ao clicar, abrirá o WhatsApp Web com esta mensagem já configurada.'}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setWhatsappModalOpen(false)}
                className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              {waModalHref ? (
                <a
                  href={waModalHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    if (onSendManualWhatsappNotification && whatsappTarget.candidateId) {
                      const companyDisplay = activeEmployer?.companyName || PORTAL_BRAND.name;
                      void onSendManualWhatsappNotification({
                        candidateId: whatsappTarget.candidateId,
                        candidateName: whatsappTarget.candidateName,
                        candidatePhone: whatsappTarget.candidatePhone,
                        title: `WhatsApp do RH - ${companyDisplay}`,
                        message: whatsappCustomMessage,
                        relatedJobId: whatsappTarget.jobId,
                        relatedApplicationId: whatsappTarget.applicationId,
                      });
                    }
                    setWhatsappModalOpen(false);
                  }}
                  className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-colors shadow-md"
                >
                  <Send className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Enviar WhatsApp</span>
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-emerald-600 disabled:opacity-50 rounded-xl"
                >
                  <Send className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Sem WhatsApp</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
      {editingJob && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-job-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
        >
          <form
            onSubmit={handleSaveEditJob}
            className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-slate-200 flex items-start justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-800 flex items-center justify-center shrink-0">
                  <Pencil className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h3
                    id="edit-job-modal-title"
                    className="font-display text-base font-bold text-slate-900"
                  >
                    Editar Vaga
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">{editingJob.company}</p>
                </div>
              </div>
              <button
                type="button"
                disabled={savingEditJob}
                onClick={() => setEditingJob(null)}
                aria-label="Fechar edição"
                className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5">
              {editJobFeedback && (
                <div
                  role="alert"
                  className={`p-3.5 rounded-lg border text-xs font-medium ${
                    editJobFeedback.type === 'error'
                      ? 'bg-red-50 border-red-200 text-red-900'
                      : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  }`}
                >
                  {editJobFeedback.message}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Título da vaga *
                  </label>
                  <input
                    type="text"
                    required
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Empresa responsável
                  </label>
                  <input
                    type="text"
                    readOnly
                    value={editingJob.company}
                    className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg bg-slate-50 text-slate-600 cursor-not-allowed"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Área / Setor
                  </label>
                  <input
                    type="text"
                    value={editCompanySector}
                    onChange={(e) => setEditCompanySector(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <label className="block text-xs font-medium text-slate-700">
                      Departamento *
                    </label>
                    {!editIsCustomCategoryMode && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditIsCustomCategoryMode(true);
                          setEditCustomCategoryInput('');
                        }}
                        className="text-[11px] font-semibold text-red-700 hover:text-red-800 cursor-pointer"
                      >
                        + Outro departamento
                      </button>
                    )}
                  </div>

                  {editIsCustomCategoryMode ? (
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={editCustomCategoryInput}
                        onChange={(e) => setEditCustomCategoryInput(e.target.value)}
                        maxLength={80}
                        placeholder="Ex.: Vendas, Financeiro, Produção..."
                        className="flex-1 min-w-0 px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                      />
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            const registered = registerCustomDepartment(editCustomCategoryInput);
                            if (!registered) {
                              setEditJobFeedback({
                                type: 'error',
                                message: 'Digite pelo menos 2 caracteres para o departamento.',
                              });
                              return;
                            }
                            setEditJobFeedback(null);
                            setEditCategory(registered);
                            setEditCustomCategoryInput('');
                            setEditIsCustomCategoryMode(false);
                          }}
                          className="px-3 py-2 text-xs font-semibold rounded-lg bg-slate-900 hover:bg-slate-800 text-white cursor-pointer"
                        >
                          Adicionar
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditIsCustomCategoryMode(false);
                            setEditCustomCategoryInput('');
                          }}
                          className="px-2.5 py-2 text-xs font-medium rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 cursor-pointer"
                        >
                          Voltar
                        </button>
                      </div>
                    </div>
                  ) : (
                    <select
                      value={editCategory}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val === '__custom__') {
                          setEditIsCustomCategoryMode(true);
                          setEditCustomCategoryInput('');
                          return;
                        }
                        setEditCategory(val as JobCategory);
                      }}
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-red-600"
                    >
                      <optgroup label="Departamentos padrão">
                        {presetCategories.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </optgroup>
                      {(companyCustomCategories.length > 0 ||
                        (editCategory &&
                          !presetCategories.some(
                            (p) => p.toLowerCase() === editCategory.trim().toLowerCase()
                          ) &&
                          !companyCustomCategories.some(
                            (c) => c.toLowerCase() === editCategory.trim().toLowerCase()
                          ))) && (
                        <optgroup label="Outros departamentos cadastrados">
                          {editCategory &&
                            !presetCategories.some(
                              (p) => p.toLowerCase() === editCategory.trim().toLowerCase()
                            ) &&
                            !companyCustomCategories.some(
                              (c) => c.toLowerCase() === editCategory.trim().toLowerCase()
                            ) && (
                              <option value={editCategory}>{editCategory}</option>
                            )}
                          {companyCustomCategories.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </optgroup>
                      )}
                      <option value="__custom__">+ Cadastrar outro departamento...</option>
                    </select>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Cidade *</label>
                  <select
                    value={editCity}
                    onChange={(e) => setEditCity(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-red-600"
                  >
                    {CITY_OPTIONS.filter((c) => c !== 'Todas').map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Bairro</label>
                  <input
                    type="text"
                    value={editNeighborhood}
                    onChange={(e) => setEditNeighborhood(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Contrato *
                  </label>
                  <select
                    value={editContractType}
                    onChange={(e) => setEditContractType(e.target.value as ContractType)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-red-600"
                  >
                    {CONTRACT_OPTIONS.filter((ct) => ct !== 'Todos').map((ct) => (
                      <option key={ct} value={ct}>
                        {ct}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Modalidade *
                  </label>
                  <select
                    value={editModality}
                    onChange={(e) => setEditModality(e.target.value as WorkModality)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-red-600"
                  >
                    {MODALITY_OPTIONS.filter((m) => m !== 'Todas').map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Faixa salarial (recomendado informar)
                  </label>
                  <input
                    type="text"
                    value={editSalaryDisplay}
                    onChange={(e) => setEditSalaryDisplay(e.target.value)}
                    placeholder="Ex.: R$ 2.350,00 ou A combinar (informar salário atrai mais candidatos)"
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Escala</label>
                  <input
                    type="text"
                    value={editSchedule}
                    onChange={(e) => setEditSchedule(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Número de vagas *
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={200}
                    required
                    value={editVacanciesCount}
                    onChange={(e) => setEditVacanciesCount(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Prazo para candidaturas
                  </label>
                  <input
                    type="date"
                    value={editExpiresAt}
                    onChange={(e) => setEditExpiresAt(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                  />
                </div>
                <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 border border-slate-200 rounded-xl p-3.5">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Empresa contratante real (se intermediada)
                    </label>
                    <input
                      type="text"
                      value={editHiringCompany}
                      onChange={(e) => setEditHiringCompany(e.target.value)}
                      placeholder="Ex.: Nome da empresa contratante"
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-red-600"
                    />
                  </div>
                  <div className="flex items-end">
                    <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer py-1">
                      <input
                        type="checkbox"
                        checked={editIsThirdParty}
                        onChange={(e) => setEditIsThirdParty(e.target.checked)}
                        className="mt-0.5 rounded border-slate-300 text-red-600 focus:ring-red-600"
                      />
                      <span>
                        Divulgação em nome de empresa parceira / terceiro
                      </span>
                    </label>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Status *</label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as JobStatus)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-red-600"
                  >
                    <option value="Ativa">Ativa (visível no mural)</option>
                    <option value="Pausada">Pausada</option>
                    <option value="Preenchida">Preenchida</option>
                    <option value="Encerrada">Encerrada</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Plano de divulgação
                  </label>
                  <select
                    value={editPlanTier}
                    onChange={(e) => setEditPlanTier(e.target.value as JobPlanTier)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-red-600"
                  >
                    <option value="Gratuito">Gratuito</option>
                    <option value="Destaque 15d">Destaque 15d</option>
                    <option value="Patrocinado 30d">Patrocinado 30d</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Descrição *</label>
                <textarea
                  required
                  rows={3}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Atividades (uma por linha)
                  </label>
                  <textarea
                    rows={3}
                    value={editResponsibilitiesText}
                    onChange={(e) => setEditResponsibilitiesText(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Requisitos (um por linha)
                  </label>
                  <textarea
                    rows={3}
                    value={editRequirementsText}
                    onChange={(e) => setEditRequirementsText(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Benefícios (separados por vírgula)
                </label>
                <input
                  type="text"
                  value={editBenefitsText}
                  onChange={(e) => setEditBenefitsText(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                />
              </div>
            </div>

            <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-end gap-2.5 shrink-0">
              <button
                type="button"
                disabled={savingEditJob}
                onClick={() => setEditingJob(null)}
                className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-xl cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={savingEditJob}
                className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 disabled:opacity-60 rounded-xl cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{savingEditJob ? 'Salvando alterações...' : 'Salvar alterações'}</span>
              </button>
            </div>
          </form>
        </div>
      )}
      {confirmDeleteJob && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-delete-job-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
        >
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-100 text-red-700 flex items-center justify-center shrink-0">
                  <Trash2 className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h3
                    id="confirm-delete-job-title"
                    className="font-display text-base font-bold text-slate-900"
                  >
                    Excluir Vaga
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">{confirmDeleteJob.company}</p>
                </div>
              </div>
              <button
                type="button"
                disabled={deletingJob}
                onClick={() => setConfirmDeleteJob(null)}
                aria-label="Fechar confirmação"
                className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm text-slate-700 leading-relaxed">
              Tem certeza que deseja excluir permanentemente a vaga{' '}
              <strong className="text-slate-900">{confirmDeleteJob.title}</strong>? Caso queira
              apenas encerrar novas candidaturas mantendo o histórico, você pode marcá-la como{' '}
              <strong className="text-indigo-700">Preenchida</strong>.
            </p>

            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
              <button
                type="button"
                disabled={deletingJob}
                onClick={() => setConfirmDeleteJob(null)}
                className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-xl cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={deletingJob}
                onClick={async () => {
                  setDeletingJob(true);
                  try {
                    await onDeleteJob(confirmDeleteJob.id);
                    if (selectedJobIdForAts === confirmDeleteJob.id) {
                      setSelectedJobIdForAts('all');
                    }
                    setConfirmDeleteJob(null);
                  } finally {
                    setDeletingJob(false);
                  }
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 disabled:opacity-60 rounded-xl cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{deletingJob ? 'Excluindo...' : 'Confirmar exclusão'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
      {confirmDeleteEmployer && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-delete-employer-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
        >
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-100 text-red-700 flex items-center justify-center shrink-0">
                  <Trash2 className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h3
                    id="confirm-delete-employer-title"
                    className="font-display text-base font-bold text-slate-900"
                  >
                    Excluir Empresa
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">{confirmDeleteEmployer.companyName}</p>
                </div>
              </div>
              <button
                type="button"
                disabled={Boolean(deletingEmployerId)}
                onClick={() => setConfirmDeleteEmployer(null)}
                aria-label="Fechar confirmação"
                className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm text-slate-700 leading-relaxed">
              Tem certeza que deseja excluir permanentemente a empresa{' '}
              <strong className="text-slate-900">{confirmDeleteEmployer.companyName}</strong>? Todas as
              lojas e dados públicos associados a ela serão removidos do portal.
            </p>

            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
              <button
                type="button"
                disabled={Boolean(deletingEmployerId)}
                onClick={() => setConfirmDeleteEmployer(null)}
                className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-xl cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={Boolean(deletingEmployerId)}
                onClick={async () => {
                  if (!onDeleteEmployer) return;
                  setDeletingEmployerId(confirmDeleteEmployer.id);
                  try {
                    await onDeleteEmployer(confirmDeleteEmployer.id);
                    setConfirmDeleteEmployer(null);
                  } finally {
                    setDeletingEmployerId(null);
                  }
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 disabled:opacity-60 rounded-xl cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{deletingEmployerId ? 'Excluindo...' : 'Confirmar exclusão'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {showConfirmDeleteAll && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-delete-all-employers-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
        >
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-100 text-red-700 flex items-center justify-center shrink-0">
                  <Trash2 className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h3
                    id="confirm-delete-all-employers-title"
                    className="font-display text-base font-bold text-slate-900"
                  >
                    Excluir Todas as Empresas
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">Ação administrativa irreversível</p>
                </div>
              </div>
              <button
                type="button"
                disabled={deletingAllEmployers}
                onClick={() => setShowConfirmDeleteAll(false)}
                aria-label="Fechar confirmação"
                className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm text-slate-700 leading-relaxed">
              Tem certeza que deseja excluir <strong className="text-red-700">todas as {employers.length} empresas cadastradas</strong> no portal?
              Todos os cadastros empresariais, lojas e perfis públicos serão apagados permanentemente da nuvem.
            </p>

            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
              <button
                type="button"
                disabled={deletingAllEmployers}
                onClick={() => setShowConfirmDeleteAll(false)}
                className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-xl cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={deletingAllEmployers}
                onClick={async () => {
                  if (!onDeleteAllEmployers) return;
                  setDeletingAllEmployers(true);
                  try {
                    await onDeleteAllEmployers();
                    setShowConfirmDeleteAll(false);
                  } finally {
                    setDeletingAllEmployers(false);
                  }
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 disabled:opacity-60 rounded-xl cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{deletingAllEmployers ? 'Excluindo todas...' : 'Confirmar exclusão de todas'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
      {adminInspectedResume && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-slate-900/60 backdrop-blur-xs"
        >
          <div className="bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl max-w-3xl w-full max-h-[92dvh] overflow-y-auto p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 print:hidden">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-teal-700" aria-hidden="true" />
                <span className="text-xs font-bold text-slate-900">
                  Inspeção Administrativa de Currículo ({adminInspectedResume.visibility})
                </span>
              </div>
              <button
                type="button"
                onClick={() => setAdminInspectedResume(null)}
                aria-label="Fechar inspeção"
                className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {renderResumeDossier(adminInspectedResume, adminModalDossierPrintRef)}
          </div>
        </div>
      )}

      {confirmDeleteCandidate && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
        >
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-100 text-red-700 flex items-center justify-center shrink-0">
                  <Trash2 className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-slate-900">
                    Excluir Candidato
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">{confirmDeleteCandidate.email}</p>
                </div>
              </div>
              <button
                type="button"
                disabled={Boolean(deletingCandidateId)}
                onClick={() => setConfirmDeleteCandidate(null)}
                className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">
              Tem certeza que deseja excluir o perfil cadastrado de{' '}
              <strong className="text-slate-900">{confirmDeleteCandidate.fullName}</strong>?
            </p>
            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
              <button
                type="button"
                disabled={Boolean(deletingCandidateId)}
                onClick={() => setConfirmDeleteCandidate(null)}
                className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-xl cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={Boolean(deletingCandidateId)}
                onClick={async () => {
                  if (!onDeleteCandidate) return;
                  setDeletingCandidateId(confirmDeleteCandidate.id);
                  try {
                    await onDeleteCandidate(confirmDeleteCandidate.id);
                    setConfirmDeleteCandidate(null);
                  } finally {
                    setDeletingCandidateId(null);
                  }
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 disabled:opacity-60 rounded-xl cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{deletingCandidateId ? 'Excluindo...' : 'Confirmar exclusão'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmDeleteResumeAdmin && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
        >
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-100 text-red-700 flex items-center justify-center shrink-0">
                  <Trash2 className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-slate-900">
                    Excluir Currículo
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {confirmDeleteResumeAdmin.fullName}
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={Boolean(deletingResumeAdminId)}
                onClick={() => setConfirmDeleteResumeAdmin(null)}
                className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">
              Tem certeza que deseja excluir permanentemente o currículo{' '}
              <strong className="text-slate-900">{confirmDeleteResumeAdmin.label}</strong> de{' '}
              <strong>{confirmDeleteResumeAdmin.fullName}</strong>?
            </p>
            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
              <button
                type="button"
                disabled={Boolean(deletingResumeAdminId)}
                onClick={() => setConfirmDeleteResumeAdmin(null)}
                className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-xl cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={Boolean(deletingResumeAdminId)}
                onClick={async () => {
                  if (!onDeleteResumeAdmin) return;
                  setDeletingResumeAdminId(confirmDeleteResumeAdmin.id);
                  try {
                    await onDeleteResumeAdmin(confirmDeleteResumeAdmin.id);
                    setConfirmDeleteResumeAdmin(null);
                  } finally {
                    setDeletingResumeAdminId(null);
                  }
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 disabled:opacity-60 rounded-xl cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{deletingResumeAdminId ? 'Excluindo...' : 'Confirmar exclusão'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmDeleteApplicationAdmin && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
        >
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-100 text-red-700 flex items-center justify-center shrink-0">
                  <Trash2 className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-slate-900">
                    Excluir Candidatura
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {confirmDeleteApplicationAdmin.jobTitle}
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={Boolean(deletingAppAdminId)}
                onClick={() => setConfirmDeleteApplicationAdmin(null)}
                className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">
              Deseja excluir a candidatura de{' '}
              <strong className="text-slate-900">
                {confirmDeleteApplicationAdmin.candidateName}
              </strong>{' '}
              para a vaga <strong>{confirmDeleteApplicationAdmin.jobTitle}</strong>?
            </p>
            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
              <button
                type="button"
                disabled={Boolean(deletingAppAdminId)}
                onClick={() => setConfirmDeleteApplicationAdmin(null)}
                className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-xl cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={Boolean(deletingAppAdminId)}
                onClick={async () => {
                  if (!onDeleteApplicationAdmin) return;
                  setDeletingAppAdminId(confirmDeleteApplicationAdmin.id);
                  try {
                    await onDeleteApplicationAdmin(confirmDeleteApplicationAdmin.id);
                    setConfirmDeleteApplicationAdmin(null);
                  } finally {
                    setDeletingAppAdminId(null);
                  }
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 disabled:opacity-60 rounded-xl cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{deletingAppAdminId ? 'Excluindo...' : 'Confirmar exclusão'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

