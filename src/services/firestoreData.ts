import type { User } from 'firebase/auth';
import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type DocumentData,
} from 'firebase/firestore';
import { OperationType, auth, db, handleFirestoreError } from '../firebase';
import { createAndDispatchNotification } from './notificationsClient';
import type {
  Application,
  ApplicationStatus,
  CandidateProfile,
  ContractType,
  DeliveryChannelStatus,
  EmployerAccount,
  EmployerResumeControl,
  EmployerResumeStage,
  EmployerStore,
  InterviewDetails,
  Job,
  JobCategory,
  JobPlanTier,
  JobStatus,
  JobUpdatePayload,
  NotificationEventType,
  NotificationRecord,
  PublicCompany,
  ResumeRecord,
  ResumeSnapshot,
  ScreeningAnswer,
  WorkModality,
} from '../types';

export const ROOT_ADMIN_EMAILS = ['joaquimcdacruz@gmail.com'];
export const ROOT_ADMIN_EMAIL = 'joaquimcdacruz@gmail.com';

export const EXPLICIT_CANDIDATE_EMAILS = [
  'andreiagalleni10@gmail.com',
  'fdemoraes1972@gmail.com',
  'phernandynhasilva2@gmail.com',
  'franpereira3222@gmail.com',
  'pedefrutanopote@gmail.com',
  'kc345558@gmail.com',
  'maiconpanossi239@gmail.com',
  'sirlenebatistacarvalho@gmail.com',
];

export const EXPLICIT_COMPANY_EMAILS = [
  'joaquimcarlosdacruz@gmail.com',
  'naturalisofc@gmail.com',
];

export interface PortalUserRole {
  isSiteAdmin: boolean;
  isEmployer: boolean;
  isCandidate: boolean;
}

export interface AdminUserRecord {
  uid: string;
  email: string;
  name: string;
  addedByUid: string;
  createdAt: string;
  updatedAt: string;
}

function clip(val: unknown, max: number): string {
  return String(val ?? '')
    .trim()
    .slice(0, max);
}

function clipList(arr: unknown, maxItems: number, maxItemLen: number): string[] {
  if (!Array.isArray(arr)) return [];
  return arr
    .map((item) => clip(item, maxItemLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

function safeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  return cleaned.length >= 2 ? cleaned : `id_${Date.now()}`;
}

function sanitizeEmployerStoresList(arr: unknown): EmployerStore[] {
  if (!Array.isArray(arr)) return [];
  return arr
    .filter((item) => item && typeof item === 'object')
    .slice(0, 50)
    .map((item, idx) => {
      const x = item as Record<string, unknown>;
      const cep = clip(x.cep, 20);
      const phone = clip(x.phone, 30);
      return {
        id: clip(x.id || `loja-${idx + 1}`, 80) || `loja-${idx + 1}`,
        name: clip(x.name, 120),
        city: clip(x.city || 'Olímpia', 80) || 'Olímpia',
        neighborhood: clip(x.neighborhood, 80),
        address: clip(x.address, 200),
        ...(cep ? { cep } : {}),
        ...(phone ? { phone } : {}),
      };
    })
    .filter((store) => store.name.length > 0);
}

function sanitizeScreeningAnswersList(arr: unknown): ScreeningAnswer[] {
  if (!Array.isArray(arr)) return [];
  return arr
    .filter((item) => item && typeof item === 'object')
    .slice(0, 5)
    .map((item) => {
      const x = item as Record<string, unknown>;
      return {
        question: clip(x.question, 220),
        answer: clip(x.answer, 600),
      };
    })
    .filter((entry) => entry.question.length > 0 && entry.answer.length > 0);
}

function sanitizeInterviewDetails(raw: unknown): InterviewDetails | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const x = raw as Record<string, unknown>;
  const date = clip(x.date, 30);
  const time = clip(x.time, 20);
  const location = clip(x.location, 200);
  const notes = clip(x.notes, 400);
  if (!date && !time && !location) return undefined;
  return {
    date,
    time,
    location,
    ...(notes ? { notes } : {}),
  };
}

export function timestampToIso(val: unknown): string {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  if (val && typeof val === 'object' && 'toDate' in val && typeof (val as { toDate: () => Date }).toDate === 'function') {
    return (val as { toDate: () => Date }).toDate().toISOString();
  }
  if (typeof val === 'string' && val.trim()) {
    return val;
  }
  return new Date().toISOString();
}

export function mapJobDoc(id: string, data: DocumentData): Job {
  return {
    id,
    title: String(data.title ?? ''),
    company: String(data.company ?? ''),
    companySector: String(data.companySector ?? ''),
    companyVerified: Boolean(data.companyVerified),
    employerId: typeof data.employerId === 'string' ? data.employerId : undefined,
    companyLogoUrl: typeof data.companyLogoUrl === 'string' && data.companyLogoUrl ? data.companyLogoUrl : undefined,
    companyProfilePhotoUrl:
      typeof data.companyProfilePhotoUrl === 'string' && data.companyProfilePhotoUrl
        ? data.companyProfilePhotoUrl
        : undefined,
    createdByUid: typeof data.createdByUid === 'string' ? data.createdByUid : undefined,
    city: String(data.city ?? ''),
    neighborhood: String(data.neighborhood ?? ''),
    category: data.category as JobCategory,
    contractType: data.contractType as ContractType,
    modality: data.modality as WorkModality,
    schedule: String(data.schedule ?? ''),
    salaryMin: typeof data.salaryMin === 'number' ? data.salaryMin : null,
    salaryMax: typeof data.salaryMax === 'number' ? data.salaryMax : null,
    salaryDisplay: String(data.salaryDisplay ?? 'A combinar'),
    benefits: Array.isArray(data.benefits) ? data.benefits.map(String) : [],
    description: String(data.description ?? ''),
    requirements: Array.isArray(data.requirements) ? data.requirements.map(String) : [],
    responsibilities: Array.isArray(data.responsibilities)
      ? data.responsibilities.map(String)
      : [],
    screeningQuestions: Array.isArray(data.screeningQuestions)
      ? data.screeningQuestions.map(String).filter(Boolean).slice(0, 5)
      : undefined,
    status: (data.status as JobStatus) || 'Ativa',
    featured: Boolean(data.featured),
    planTier: (data.planTier as JobPlanTier) || 'Gratuito',
    createdAt: timestampToIso(data.createdAt),
    expiresAt: String(data.expiresAt ?? ''),
    applicantsCount: typeof data.applicantsCount === 'number' ? data.applicantsCount : 0,
    viewsCount: typeof data.viewsCount === 'number' ? data.viewsCount : 0,
  };
}

export function mapCandidateDoc(id: string, data: DocumentData): CandidateProfile {
  return {
    id,
    fullName: String(data.fullName ?? ''),
    email: String(data.email ?? ''),
    phone: String(data.phone ?? ''),
    city: String(data.city ?? 'Olímpia'),
    neighborhood: String(data.neighborhood ?? ''),
    desiredRole: String(data.desiredRole ?? ''),
    experienceLevel: String(data.experienceLevel ?? 'A informar'),
    summary: String(data.summary ?? ''),
    skills: Array.isArray(data.skills) ? data.skills.map(String) : [],
    experiences: Array.isArray(data.experiences) ? data.experiences : [],
    education: Array.isArray(data.education) ? data.education : [],
    availability: String(data.availability ?? 'Imediata'),
    hasDriversLicense: String(data.hasDriversLicense ?? 'Não possui'),
    savedJobIds: Array.isArray(data.savedJobIds) ? data.savedJobIds.map(String) : [],
    alertActive: data.alertActive !== false,
    alertCategories: Array.isArray(data.alertCategories) ? data.alertCategories : [],
    notifyEmail: false,
    notifyWhatsapp: data.notifyWhatsapp !== false,
    updatedAt: timestampToIso(data.updatedAt),
  };
}

export function mapResumeDoc(id: string, data: DocumentData): ResumeRecord {
  return {
    id,
    candidateId: String(data.candidateId ?? data.ownerUid ?? ''),
    label: String(data.label ?? ''),
    fullName: String(data.fullName ?? ''),
    photoUrl: typeof data.photoUrl === 'string' && data.photoUrl ? data.photoUrl : undefined,
    email: String(data.email ?? ''),
    phone: String(data.phone ?? ''),
    secondaryPhone: typeof data.secondaryPhone === 'string' ? data.secondaryPhone : undefined,
    birthDate: typeof data.birthDate === 'string' ? data.birthDate : undefined,
    zipCode: typeof data.zipCode === 'string' ? data.zipCode : undefined,
    address: typeof data.address === 'string' ? data.address : undefined,
    city: String(data.city ?? 'Olímpia'),
    neighborhood: String(data.neighborhood ?? ''),
    desiredRole: String(data.desiredRole ?? ''),
    desiredDepartments: Array.isArray(data.desiredDepartments)
      ? data.desiredDepartments
      : undefined,
    preferredStoreUnit:
      typeof data.preferredStoreUnit === 'string' ? data.preferredStoreUnit : undefined,
    experienceLevel: String(data.experienceLevel ?? 'Pleno'),
    salaryExpectation:
      typeof data.salaryExpectation === 'string' ? data.salaryExpectation : undefined,
    educationLevel: typeof data.educationLevel === 'string' ? data.educationLevel : undefined,
    summary: String(data.summary ?? ''),
    skills: Array.isArray(data.skills) ? data.skills.map(String) : [],
    experiences: Array.isArray(data.experiences) ? data.experiences : [],
    education: Array.isArray(data.education) ? data.education : [],
    courses: Array.isArray(data.courses) ? data.courses : undefined,
    languages: Array.isArray(data.languages) ? data.languages : undefined,
    availability: String(data.availability ?? 'Imediata'),
    hasDriversLicense: String(data.hasDriversLicense ?? 'Não possui'),
    hasOwnTransport: typeof data.hasOwnTransport === 'string' ? data.hasOwnTransport : undefined,
    isPcd: typeof data.isPcd === 'boolean' ? data.isPcd : undefined,
    pcdDetails: typeof data.pcdDetails === 'string' ? data.pcdDetails : undefined,
    workedAtIquegamiBefore:
      typeof data.workedAtIquegamiBefore === 'boolean' ? data.workedAtIquegamiBefore : undefined,
    referralInfo: typeof data.referralInfo === 'string' ? data.referralInfo : undefined,
    linkedinOrPortfolio:
      typeof data.linkedinOrPortfolio === 'string' ? data.linkedinOrPortfolio : undefined,
    additionalNotes: typeof data.additionalNotes === 'string' ? data.additionalNotes : undefined,
    visibility: data.visibility === 'Privado' ? 'Privado' : 'Público',
    reviewStatus:
      data.reviewStatus === 'Em processo' || data.reviewStatus === 'Contratado'
        ? data.reviewStatus
        : 'Disponível',
    isDefault: Boolean(data.isDefault),
    updatedAt: timestampToIso(data.updatedAt),
  };
}

export function mapApplicationDoc(id: string, data: DocumentData): Application {
  return {
    id,
    jobId: String(data.jobId ?? ''),
    jobOwnerUid: typeof data.jobOwnerUid === 'string' ? data.jobOwnerUid : undefined,
    jobTitle: String(data.jobTitle ?? ''),
    companyName: String(data.companyName ?? ''),
    candidateName: String(data.candidateName ?? ''),
    candidateEmail: String(data.candidateEmail ?? ''),
    candidatePhone: String(data.candidatePhone ?? ''),
    candidateCity: String(data.candidateCity ?? ''),
    desiredRole: String(data.desiredRole ?? ''),
    summary: String(data.summary ?? ''),
    skills: Array.isArray(data.skills) ? data.skills.map(String) : [],
    coverNote: String(data.coverNote ?? ''),
    resumeId: typeof data.resumeId === 'string' ? data.resumeId : undefined,
    sourceApplicationId:
      typeof data.sourceApplicationId === 'string' ? data.sourceApplicationId : undefined,
    resumeSnapshot: sanitizeResumeSnapshot(data.resumeSnapshot),
    status: (data.status as ApplicationStatus) || 'Recebido',
    recruiterNote: String(data.recruiterNote ?? ''),
    screeningAnswers: Array.isArray(data.screeningAnswers)
      ? sanitizeScreeningAnswersList(data.screeningAnswers)
      : undefined,
    interviewDetails: sanitizeInterviewDetails(data.interviewDetails),
    appliedAt: timestampToIso(data.appliedAt),
    updatedAt: timestampToIso(data.updatedAt),
    ownerUid: String(data.ownerUid ?? ''),
  };
}

export function mapEmployerDoc(id: string, data: DocumentData): EmployerAccount {
  return {
    id,
    companyName: String(data.companyName ?? ''),
    cnpj: String(data.cnpj ?? ''),
    sector: String(data.sector ?? ''),
    city: String(data.city ?? 'Olímpia'),
    neighborhood: String(data.neighborhood ?? ''),
    contactName: String(data.contactName ?? ''),
    contactEmail: String(data.contactEmail ?? ''),
    contactPhone: String(data.contactPhone ?? ''),
    description: String(data.description ?? ''),
    logoUrl: typeof data.logoUrl === 'string' && data.logoUrl ? data.logoUrl : undefined,
    profilePhotoUrl:
      typeof data.profilePhotoUrl === 'string' && data.profilePhotoUrl
        ? data.profilePhotoUrl
        : undefined,
    bannerUrl: typeof data.bannerUrl === 'string' && data.bannerUrl ? data.bannerUrl : undefined,
    slug: typeof data.slug === 'string' && data.slug ? data.slug : undefined,
    accentColor: typeof data.accentColor === 'string' && data.accentColor ? data.accentColor : undefined,
    stores: sanitizeEmployerStoresList(data.stores),
    verified: Boolean(data.verified),
    updatedAt: timestampToIso(data.updatedAt),
    createdByUid: String(data.createdByUid ?? ''),
  };
}

export function mapPublicCompanyDoc(id: string, data: DocumentData): PublicCompany {
  return {
    id,
    companyName: String(data.companyName ?? ''),
    sector: String(data.sector ?? ''),
    city: String(data.city ?? 'Olímpia'),
    neighborhood: String(data.neighborhood ?? ''),
    description: String(data.description ?? ''),
    logoUrl: typeof data.logoUrl === 'string' && data.logoUrl ? data.logoUrl : undefined,
    profilePhotoUrl:
      typeof data.profilePhotoUrl === 'string' && data.profilePhotoUrl
        ? data.profilePhotoUrl
        : undefined,
    bannerUrl: typeof data.bannerUrl === 'string' && data.bannerUrl ? data.bannerUrl : undefined,
    slug: typeof data.slug === 'string' && data.slug ? data.slug : undefined,
    accentColor: typeof data.accentColor === 'string' && data.accentColor ? data.accentColor : undefined,
    stores: sanitizeEmployerStoresList(data.stores),
    verified: Boolean(data.verified),
    ownerUid: String(data.ownerUid ?? ''),
    updatedAt: timestampToIso(data.updatedAt),
  };
}

export function mapEmployerResumeControlDoc(id: string, data: DocumentData): EmployerResumeControl {
  return {
    id,
    employerId: String(data.employerId ?? ''),
    employerOwnerUid: typeof data.employerOwnerUid === 'string' ? data.employerOwnerUid : undefined,
    resumeId: String(data.resumeId ?? ''),
    applicationId: typeof data.applicationId === 'string' ? data.applicationId : undefined,
    stage: (data.stage as EmployerResumeStage) || 'Novo',
    note: String(data.note ?? ''),
    favorite: Boolean(data.favorite),
    linkedJobId: typeof data.linkedJobId === 'string' ? data.linkedJobId : undefined,
    updatedAt: timestampToIso(data.updatedAt),
  };
}

export function mapAdminUserDoc(id: string, data: DocumentData): AdminUserRecord {
  return {
    uid: String(data.uid ?? id),
    email: String(data.email ?? ''),
    name: String(data.name ?? ''),
    addedByUid: String(data.addedByUid ?? ''),
    createdAt: timestampToIso(data.createdAt),
    updatedAt: timestampToIso(data.updatedAt),
  };
}

function normalizeChannelStatus(raw: unknown): DeliveryChannelStatus {
  if (raw === 'enviado' || raw === 'falha' || raw === 'desativado') return raw;
  return 'pendente';
}

export function mapNotificationDoc(id: string, data: DocumentData): NotificationRecord {
  return {
    id,
    recipientRole: data.recipientRole === 'rh' ? 'rh' : 'candidate',
    recipientUid: String(data.recipientUid ?? ''),
    recipientName: String(data.recipientName ?? ''),
    recipientEmail: String(data.recipientEmail ?? ''),
    recipientPhone: String(data.recipientPhone ?? ''),
    actorUid: String(data.actorUid ?? ''),
    eventType: (data.eventType as NotificationEventType) || 'application_created',
    title: String(data.title ?? ''),
    message: String(data.message ?? ''),
    relatedJobId: typeof data.relatedJobId === 'string' ? data.relatedJobId : undefined,
    relatedApplicationId:
      typeof data.relatedApplicationId === 'string' ? data.relatedApplicationId : undefined,
    relatedResumeId: typeof data.relatedResumeId === 'string' ? data.relatedResumeId : undefined,
    read: Boolean(data.read),
    emailStatus: normalizeChannelStatus(data.emailStatus),
    whatsappStatus: normalizeChannelStatus(data.whatsappStatus),
    deliveryDetail: typeof data.deliveryDetail === 'string' ? data.deliveryDetail : undefined,
    createdAt: timestampToIso(data.createdAt),
    updatedAt: timestampToIso(data.updatedAt),
  };
}

async function ensureEmployerUserDoc(
  uid: string,
  employerId: string,
  companyName: string,
  email: string
): Promise<void> {
  const safeUid = safeId(uid);
  const ref = doc(db, 'employerUsers', safeUid);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        employerId: safeId(employerId),
        companyName: clip(companyName, 140) || 'Empresa Cadastrada',
        email: clip(email || 'empresa@rholimpia.com.br', 160),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        uid: safeUid,
        employerId: safeId(employerId),
        companyName: clip(companyName, 140) || 'Empresa Cadastrada',
        email: clip(email || 'empresa@rholimpia.com.br', 160),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch {
    // non-fatal helper
  }
}

export async function syncPublicCompanyDoc(company: {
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
}): Promise<void> {
  const companyId = safeId(company.id);
  const ref = doc(db, 'publicCompanies', companyId);
  const baseSlug = company.slug || company.companyName.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const payload: Record<string, unknown> = {
    id: companyId,
    companyName: clip(company.companyName, 140),
    sector: clip(company.sector || 'Comércio e Serviços', 120),
    city: clip(company.city || 'Olímpia', 80),
    neighborhood: clip(company.neighborhood || 'Centro', 80),
    description: clip(company.description, 1500),
    slug: clip(baseSlug, 100),
    accentColor: clip(company.accentColor || 'red', 40),
    stores: sanitizeEmployerStoresList(company.stores),
    verified: Boolean(company.verified),
    ownerUid: safeId(company.ownerUid),
    updatedAt: serverTimestamp(),
  };
  if (company.logoUrl) payload.logoUrl = company.logoUrl.slice(0, 260000);
  if (company.profilePhotoUrl) payload.profilePhotoUrl = company.profilePhotoUrl.slice(0, 260000);
  if (company.bannerUrl) payload.bannerUrl = company.bannerUrl.slice(0, 260000);

  try {
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      const prevData = existingSnap.data();
      const updatePayload: Record<string, unknown> = {
        companyName: payload.companyName,
        sector: payload.sector,
        city: payload.city,
        neighborhood: payload.neighborhood,
        description: payload.description,
        slug: payload.slug,
        accentColor: payload.accentColor,
        stores: payload.stores,
        logoUrl: company.logoUrl ? company.logoUrl.slice(0, 260000) : '',
        profilePhotoUrl: company.profilePhotoUrl
          ? company.profilePhotoUrl.slice(0, 260000)
          : '',
        updatedAt: serverTimestamp(),
      };
      if (Boolean(prevData.verified) !== Boolean(company.verified)) {
        updatePayload.verified = Boolean(company.verified);
      }
      if (company.bannerUrl !== undefined) {
        updatePayload.bannerUrl = company.bannerUrl.slice(0, 260000);
      }
      await updateDoc(ref, updatePayload);
    } else {
      await setDoc(ref, {
        ...payload,
        logoUrl: company.logoUrl ? company.logoUrl.slice(0, 260000) : '',
        profilePhotoUrl: company.profilePhotoUrl
          ? company.profilePhotoUrl.slice(0, 260000)
          : '',
        createdAt: serverTimestamp(),
      });
    }
  } catch {
    // ignore non-fatal public showcase sync errors
  }
}

export async function checkUserPortalRole(user: User | null): Promise<PortalUserRole> {
  if (!user) return { isSiteAdmin: false, isEmployer: false, isCandidate: false };
  const emailNorm = user.email?.trim().toLowerCase() ?? '';
  const isRootAdmin = Boolean(user.emailVerified && ROOT_ADMIN_EMAILS.includes(emailNorm));
  const isExplicitCompany = EXPLICIT_COMPANY_EMAILS.includes(emailNorm);
  const isExplicitCandidate = EXPLICIT_CANDIDATE_EMAILS.includes(emailNorm);

  const isSiteAdmin = isRootAdmin;
  let isEmployer = isExplicitCompany;
  let isCandidate = isExplicitCandidate;

  if (isExplicitCandidate) {
    return { isSiteAdmin: false, isEmployer: false, isCandidate: true };
  }

  if (isRootAdmin) {
    try {
      const adminRef = doc(db, 'admins', user.uid);
      const snap = await getDoc(adminRef);
      if (!snap.exists()) {
        await setDoc(adminRef, {
          uid: user.uid,
          email: clip(user.email || ROOT_ADMIN_EMAIL, 160),
          name: clip(user.displayName || 'Administrador do Site', 120),
          addedByUid: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        }).catch(() => {});
      }
    } catch {
      // ignore if rule blocks during propagation
    }
  }

  try {
    const empUserSnap = await getDoc(doc(db, 'employerUsers', user.uid));
    if (empUserSnap.exists()) {
      isEmployer = true;
    } else {
      const empSnap = await getDocs(
        query(collection(db, 'employers'), where('createdByUid', '==', user.uid))
      );
      if (!empSnap.empty) {
        isEmployer = true;
        const firstEmp = empSnap.docs[0];
        const empData = firstEmp.data();
        await ensureEmployerUserDoc(
          user.uid,
          firstEmp.id,
          String(empData.companyName ?? 'Minha Empresa'),
          String(empData.contactEmail ?? user.email ?? '')
        );
        await syncPublicCompanyDoc({
          id: firstEmp.id,
          companyName: String(empData.companyName ?? 'Minha Empresa'),
          sector: String(empData.sector ?? ''),
          city: String(empData.city ?? 'Olímpia'),
          neighborhood: String(empData.neighborhood ?? 'Centro'),
          description: String(empData.description ?? ''),
          logoUrl: typeof empData.logoUrl === 'string' ? empData.logoUrl : undefined,
          profilePhotoUrl:
            typeof empData.profilePhotoUrl === 'string' ? empData.profilePhotoUrl : undefined,
          bannerUrl: typeof empData.bannerUrl === 'string' ? empData.bannerUrl : undefined,
          slug: typeof empData.slug === 'string' ? empData.slug : undefined,
          accentColor: typeof empData.accentColor === 'string' ? empData.accentColor : undefined,
          stores: sanitizeEmployerStoresList(empData.stores),
          verified: Boolean(empData.verified),
          ownerUid: user.uid,
        });
      }
    }
  } catch {
    // ignore lookup failure
  }

  if (!isSiteAdmin && !isEmployer) {
    try {
      const candSnap = await getDoc(doc(db, 'candidates', user.uid));
      if (candSnap.exists()) {
        isCandidate = true;
      } else {
        const resSnap = await getDocs(
          query(collection(db, 'resumes'), where('ownerUid', '==', user.uid), limit(1))
        );
        if (!resSnap.empty) {
          isCandidate = true;
        }
      }
    } catch {
      // ignore candidate lookup failure
    }
  }

  return { isSiteAdmin, isEmployer: isEmployer || isSiteAdmin, isCandidate };
}

export async function checkIsUserAdmin(user: User | null): Promise<boolean> {
  const role = await checkUserPortalRole(user);
  return role.isSiteAdmin || role.isEmployer;
}

export async function ensureCandidateProfileDoc(
  user: User,
  defaults?: { fullName?: string; phone?: string; city?: string }
): Promise<CandidateProfile> {
  const path = `candidates/${user.uid}`;
  try {
    const ref = doc(db, 'candidates', user.uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      return mapCandidateDoc(snap.id, snap.data());
    }

    const rawEmail = clip(user.email, 160);
    const email =
      rawEmail.length >= 5 && rawEmail.includes('@')
        ? rawEmail
        : 'candidato@rholimpia.com.br';
    const rawName = clip(
      defaults?.fullName || user.displayName || email.split('@')[0] || 'Candidato',
      120
    );
    const rawCity = clip(defaults?.city, 80);
    const payload = {
      ownerUid: user.uid,
      fullName: rawName.length >= 2 ? rawName : 'Candidato Portal',
      email,
      phone: clip(defaults?.phone, 30),
      city: rawCity.length >= 2 ? rawCity : 'Olímpia',
      neighborhood: '',
      desiredRole: '',
      experienceLevel: 'A informar',
      summary: '',
      skills: [],
      experiences: [],
      education: [],
      availability: 'Imediata',
      hasDriversLicense: 'Não possui',
      savedJobIds: [],
      alertActive: true,
      alertCategories: [],
      notifyEmail: false,
      notifyWhatsapp: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(ref, payload);
    return {
      id: user.uid,
      ...payload,
      updatedAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateCandidateProfileDoc(
  uid: string,
  profile: Omit<CandidateProfile, 'id' | 'updatedAt'>
): Promise<void> {
  const path = `candidates/${uid}`;
  try {
    const ref = doc(db, 'candidates', uid);
    await updateDoc(ref, {
      fullName: clip(profile.fullName, 120),
      email: clip(profile.email, 160),
      phone: clip(profile.phone, 30),
      city: clip(profile.city || 'Olímpia', 80),
      neighborhood: clip(profile.neighborhood, 80),
      desiredRole: clip(profile.desiredRole, 120),
      experienceLevel: clip(profile.experienceLevel || 'A informar', 40),
      summary: clip(profile.summary, 1500),
      skills: clipList(profile.skills, 25, 60),
      experiences: Array.isArray(profile.experiences) ? profile.experiences.slice(0, 15) : [],
      education: Array.isArray(profile.education) ? profile.education.slice(0, 10) : [],
      availability: clip(profile.availability || 'Imediata', 60),
      hasDriversLicense: clip(profile.hasDriversLicense || 'Não possui', 40),
      savedJobIds: clipList(profile.savedJobIds, 50, 128),
      alertActive: Boolean(profile.alertActive ?? true),
      alertCategories: clipList(profile.alertCategories, 12, 60),
      notifyEmail: false,
      notifyWhatsapp: profile.notifyWhatsapp !== false,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function toggleSavedJobDoc(
  uid: string,
  currentSavedIds: string[],
  jobId: string
): Promise<void> {
  const path = `candidates/${uid}`;
  try {
    const set = new Set(currentSavedIds);
    if (set.has(jobId)) {
      set.delete(jobId);
    } else {
      set.add(jobId);
    }
    await updateDoc(doc(db, 'candidates', uid), {
      savedJobIds: Array.from(set).slice(0, 50),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

function sanitizeExperienceList(arr: unknown) {
  if (!Array.isArray(arr)) return [];
  return arr
    .filter((item) => item && typeof item === 'object')
    .slice(0, 15)
    .map((item, idx) => {
      const x = item as Record<string, unknown>;
      return {
        id: clip(x.id || `exp-${idx + 1}`, 80) || `exp-${idx + 1}`,
        role: clip(x.role, 120),
        company: clip(x.company, 120),
        period: clip(x.period, 80),
        description: clip(x.description, 1000),
      };
    });
}

function sanitizeEducationList(arr: unknown) {
  if (!Array.isArray(arr)) return [];
  return arr
    .filter((item) => item && typeof item === 'object')
    .slice(0, 10)
    .map((item, idx) => {
      const x = item as Record<string, unknown>;
      return {
        id: clip(x.id || `edu-${idx + 1}`, 80) || `edu-${idx + 1}`,
        course: clip(x.course, 140),
        institution: clip(x.institution, 140),
        year: clip(x.year, 40),
        status: clip(x.status || 'Concluído', 40) || 'Concluído',
      };
    });
}

function sanitizeCoursesList(arr: unknown) {
  if (!Array.isArray(arr)) return [];
  return arr
    .filter((item) => item && typeof item === 'object')
    .slice(0, 15)
    .map((item, idx) => {
      const x = item as Record<string, unknown>;
      return {
        id: clip(x.id || `crs-${idx + 1}`, 80) || `crs-${idx + 1}`,
        name: clip(x.name, 140),
        institution: clip(x.institution, 140),
        hours: clip(x.hours, 40),
        year: clip(x.year, 40),
      };
    });
}

function sanitizeLanguagesList(arr: unknown) {
  if (!Array.isArray(arr)) return [];
  return arr
    .filter((item) => item && typeof item === 'object')
    .slice(0, 10)
    .map((item, idx) => {
      const x = item as Record<string, unknown>;
      return {
        id: clip(x.id || `lang-${idx + 1}`, 80) || `lang-${idx + 1}`,
        language: clip(x.language, 80),
        level: clip(x.level || 'Básico', 40) || 'Básico',
      };
    });
}

function sanitizeResumeSnapshot(raw: unknown): ResumeSnapshot | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const x = raw as Record<string, unknown>;
  const photoUrl = typeof x.photoUrl === 'string' && x.photoUrl ? x.photoUrl.slice(0, 260000) : undefined;
  return {
    label: clip(x.label, 140) || undefined,
    fullName: clip(x.fullName, 120) || undefined,
    ...(photoUrl ? { photoUrl } : {}),
    email: clip(x.email, 160) || undefined,
    phone: clip(x.phone, 30) || undefined,
    secondaryPhone: clip(x.secondaryPhone, 30) || undefined,
    birthDate: clip(x.birthDate, 20) || undefined,
    zipCode: clip(x.zipCode, 20) || undefined,
    address: clip(x.address, 200) || undefined,
    city: clip(x.city, 80) || undefined,
    neighborhood: clip(x.neighborhood, 80) || undefined,
    desiredRole: clip(x.desiredRole, 120) || undefined,
    desiredDepartments: Array.isArray(x.desiredDepartments)
      ? (clipList(x.desiredDepartments, 12, 60) as JobCategory[])
      : undefined,
    preferredStoreUnit: clip(x.preferredStoreUnit, 120) || undefined,
    experienceLevel: clip(x.experienceLevel, 40) || undefined,
    salaryExpectation: clip(x.salaryExpectation, 60) || undefined,
    educationLevel: clip(x.educationLevel, 60) || undefined,
    summary: clip(x.summary, 2500) || undefined,
    skills: Array.isArray(x.skills) ? clipList(x.skills, 30, 60) : undefined,
    experiences: Array.isArray(x.experiences) ? sanitizeExperienceList(x.experiences) : undefined,
    education: Array.isArray(x.education) ? sanitizeEducationList(x.education) : undefined,
    courses: Array.isArray(x.courses) ? sanitizeCoursesList(x.courses) : undefined,
    languages: Array.isArray(x.languages) ? sanitizeLanguagesList(x.languages) : undefined,
    availability: clip(x.availability, 60) || undefined,
    hasDriversLicense: clip(x.hasDriversLicense, 40) || undefined,
    hasOwnTransport: clip(x.hasOwnTransport, 60) || undefined,
    isPcd: typeof x.isPcd === 'boolean' ? x.isPcd : undefined,
    pcdDetails: clip(x.pcdDetails, 200) || undefined,
    workedAtIquegamiBefore:
      typeof x.workedAtIquegamiBefore === 'boolean' ? x.workedAtIquegamiBefore : undefined,
    referralInfo: clip(x.referralInfo, 160) || undefined,
    linkedinOrPortfolio: clip(x.linkedinOrPortfolio, 250) || undefined,
    additionalNotes: clip(x.additionalNotes, 1000) || undefined,
    updatedAt: clip(x.updatedAt, 40) || undefined,
  };
}

function buildResumeSnapshotFromRecord(resume: ResumeRecord): Record<string, unknown> {
  const snapshot: Record<string, unknown> = {
    label: clip(resume.label, 140),
    fullName: clip(resume.fullName, 120),
    email: clip(resume.email, 160),
    phone: clip(resume.phone, 30),
    city: clip(resume.city || 'Olímpia', 80),
    neighborhood: clip(resume.neighborhood, 80),
    desiredRole: clip(resume.desiredRole, 120),
    experienceLevel: clip(resume.experienceLevel || 'Pleno', 40),
    summary: clip(resume.summary, 2500),
    skills: clipList(resume.skills, 30, 60),
    experiences: sanitizeExperienceList(resume.experiences),
    education: sanitizeEducationList(resume.education),
    availability: clip(resume.availability || 'Imediata', 60),
    hasDriversLicense: clip(resume.hasDriversLicense || 'Não possui', 40),
    updatedAt: clip(resume.updatedAt || new Date().toISOString(), 40),
  };
  if (resume.photoUrl) snapshot.photoUrl = resume.photoUrl.slice(0, 260000);
  if (resume.secondaryPhone) snapshot.secondaryPhone = clip(resume.secondaryPhone, 30);
  if (resume.birthDate) snapshot.birthDate = clip(resume.birthDate, 20);
  if (resume.zipCode) snapshot.zipCode = clip(resume.zipCode, 20);
  if (resume.address) snapshot.address = clip(resume.address, 200);
  if (resume.desiredDepartments?.length) {
    snapshot.desiredDepartments = clipList(resume.desiredDepartments, 12, 60);
  }
  if (resume.preferredStoreUnit) snapshot.preferredStoreUnit = clip(resume.preferredStoreUnit, 120);
  if (resume.salaryExpectation) snapshot.salaryExpectation = clip(resume.salaryExpectation, 60);
  if (resume.educationLevel) snapshot.educationLevel = clip(resume.educationLevel, 60);
  if (resume.courses?.length) snapshot.courses = sanitizeCoursesList(resume.courses);
  if (resume.languages?.length) snapshot.languages = sanitizeLanguagesList(resume.languages);
  if (resume.hasOwnTransport) snapshot.hasOwnTransport = clip(resume.hasOwnTransport, 60);
  if (typeof resume.isPcd === 'boolean') snapshot.isPcd = resume.isPcd;
  if (resume.isPcd && resume.pcdDetails) snapshot.pcdDetails = clip(resume.pcdDetails, 200);
  if (typeof resume.workedAtIquegamiBefore === 'boolean') {
    snapshot.workedAtIquegamiBefore = resume.workedAtIquegamiBefore;
  }
  if (resume.referralInfo) snapshot.referralInfo = clip(resume.referralInfo, 160);
  if (resume.linkedinOrPortfolio) snapshot.linkedinOrPortfolio = clip(resume.linkedinOrPortfolio, 250);
  if (resume.additionalNotes) snapshot.additionalNotes = clip(resume.additionalNotes, 1000);
  return snapshot;
}

function buildSanitizedResumeFields(
  payload: Partial<Omit<ResumeRecord, 'id' | 'candidateId' | 'updatedAt'>>
): Record<string, unknown> {
  const rawLabel = clip(payload.label, 140);
  const rawCity = clip(payload.city, 80);

  return {
    label: rawLabel.length >= 2 ? rawLabel : 'Meu Currículo',
    fullName: clip(payload.fullName, 120),
    photoUrl: typeof payload.photoUrl === 'string' ? payload.photoUrl.slice(0, 260000) : '',
    email: clip(payload.email, 160),
    phone: clip(payload.phone, 30),
    secondaryPhone: clip(payload.secondaryPhone, 30),
    birthDate: clip(payload.birthDate, 20),
    zipCode: clip(payload.zipCode, 20),
    address: clip(payload.address, 200),
    city: rawCity.length >= 2 ? rawCity : 'Olímpia',
    neighborhood: clip(payload.neighborhood, 80),
    desiredRole: clip(payload.desiredRole, 120),
    desiredDepartments: clipList(payload.desiredDepartments, 12, 60),
    preferredStoreUnit: clip(payload.preferredStoreUnit, 120),
    experienceLevel: clip(payload.experienceLevel || 'Pleno', 40),
    salaryExpectation: clip(payload.salaryExpectation, 60),
    educationLevel: clip(payload.educationLevel, 60),
    summary: clip(payload.summary, 2500),
    skills: clipList(payload.skills, 30, 60),
    experiences: sanitizeExperienceList(payload.experiences),
    education: sanitizeEducationList(payload.education),
    courses: sanitizeCoursesList(payload.courses),
    languages: sanitizeLanguagesList(payload.languages),
    availability: clip(payload.availability || 'Imediata', 60),
    hasDriversLicense: clip(payload.hasDriversLicense || 'Não possui', 40),
    hasOwnTransport: clip(payload.hasOwnTransport, 60),
    isPcd: Boolean(payload.isPcd),
    pcdDetails: payload.isPcd ? clip(payload.pcdDetails, 200) : '',
    workedAtIquegamiBefore: Boolean(payload.workedAtIquegamiBefore),
    referralInfo: clip(payload.referralInfo, 160),
    linkedinOrPortfolio: clip(payload.linkedinOrPortfolio, 250),
    additionalNotes: clip(payload.additionalNotes, 1000),
    visibility: payload.visibility === 'Privado' ? 'Privado' : 'Público',
    reviewStatus:
      payload.reviewStatus === 'Em processo' || payload.reviewStatus === 'Contratado'
        ? payload.reviewStatus
        : 'Disponível',
    isDefault: Boolean(payload.isDefault),
  };
}

export async function createResumeDoc(
  uid: string,
  payload: Omit<ResumeRecord, 'id' | 'updatedAt'>,
  existingResumes: ResumeRecord[]
): Promise<ResumeRecord> {
  const resumeId = safeId(`res-${Date.now()}`);
  const path = `resumes/${resumeId}`;
  try {
    const clean = buildSanitizedResumeFields(payload);
    const docData = {
      ...clean,
      ownerUid: uid,
      candidateId: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    const otherDefaults = clean.isDefault
      ? existingResumes.filter((item) => item.candidateId === uid && item.isDefault)
      : [];

    if (otherDefaults.length === 0) {
      await setDoc(doc(db, 'resumes', resumeId), docData);
    } else {
      const batch = writeBatch(db);
      for (const item of otherDefaults) {
        batch.update(doc(db, 'resumes', item.id), {
          isDefault: false,
          updatedAt: serverTimestamp(),
        });
      }
      batch.set(doc(db, 'resumes', resumeId), docData);
      await batch.commit();
    }



    return {
      ...(clean as unknown as Omit<ResumeRecord, 'id' | 'candidateId' | 'updatedAt'>),
      id: resumeId,
      candidateId: uid,
      updatedAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateResumeDoc(
  ownerUid: string,
  id: string,
  patch: Partial<Omit<ResumeRecord, 'id' | 'candidateId' | 'updatedAt'>>,
  existingResumes: ResumeRecord[]
): Promise<void> {
  const path = `resumes/${id}`;
  try {
    const clean = buildSanitizedResumeFields(patch);
    const otherDefaults = clean.isDefault
      ? existingResumes.filter(
          (item) => item.id !== id && item.candidateId === ownerUid && item.isDefault
        )
      : [];

    if (otherDefaults.length === 0) {
      await updateDoc(doc(db, 'resumes', id), {
        ...clean,
        updatedAt: serverTimestamp(),
      });
    } else {
      const batch = writeBatch(db);
      for (const item of otherDefaults) {
        batch.update(doc(db, 'resumes', item.id), {
          isDefault: false,
          updatedAt: serverTimestamp(),
        });
      }
      batch.update(doc(db, 'resumes', id), {
        ...clean,
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
    }


  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteResumeDoc(id: string): Promise<void> {
  const path = `resumes/${id}`;
  try {
    await deleteDoc(doc(db, 'resumes', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function getCandidateDefaultResumeDoc(ownerUid: string): Promise<ResumeRecord | null> {
  try {
    const snap = await getDocs(
      query(collection(db, 'resumes'), where('ownerUid', '==', ownerUid), limit(10))
    );
    if (snap.empty) return null;
    const list = snap.docs.map((d) => mapResumeDoc(d.id, d.data()));
    return list.find((r) => r.isDefault) ?? list[0] ?? null;
  } catch {
    return null;
  }
}

export async function hasCandidateResumeDoc(ownerUid: string): Promise<boolean> {
  return Boolean(await getCandidateDefaultResumeDoc(ownerUid));
}

export async function createApplicationDoc(
  ownerUid: string,
  payload: {
    jobId: string;
    candidateName: string;
    candidateEmail: string;
    candidatePhone: string;
    candidateCity: string;
    desiredRole: string;
    summary: string;
    skills: string[];
    coverNote: string;
    resumeId?: string;
    resume?: ResumeRecord;
    screeningAnswers?: ScreeningAnswer[];
  }
): Promise<{ ok: boolean; error?: string }> {
  const cleanJobId = payload.jobId.trim();
  if (!/^[a-zA-Z0-9_-]{2,128}$/.test(cleanJobId)) {
    return { ok: false, error: 'Identificador da vaga inválido.' };
  }
  const candidateName = clip(payload.candidateName, 120);
  const candidateEmail = clip(payload.candidateEmail, 160);
  if (candidateName.length < 2 || candidateEmail.length < 5) {
    return { ok: false, error: 'Informe nome completo e e-mail válidos para enviar.' };
  }

  const appId = safeId(`${ownerUid}_${cleanJobId}`);
  const path = `applications/${appId}`;
  try {
    let alreadyExists = false;
    try {
      const existingSnap = await getDoc(doc(db, 'applications', appId));
      alreadyExists = existingSnap.exists();
    } catch (checkErr) {
      const code = (checkErr as { code?: string } | null)?.code;
      if (code && code !== 'permission-denied') {
        throw checkErr;
      }
    }
    if (alreadyExists) {
      return { ok: false, error: 'Você já enviou sua candidatura para esta vaga.' };
    }

    const jobSnap = await getDoc(doc(db, 'jobs', cleanJobId));
    if (!jobSnap.exists()) {
      return { ok: false, error: 'Vaga não encontrada.' };
    }
    const jobData = jobSnap.data();
    if (jobData.status !== 'Ativa') {
      return { ok: false, error: 'Esta vaga não está mais recebendo candidaturas.' };
    }

    const rawJobOwnerUid =
      typeof jobData.createdByUid === 'string' ? jobData.createdByUid.trim() : '';
    const jobOwnerUid = /^[a-zA-Z0-9_-]{2,128}$/.test(rawJobOwnerUid) ? rawJobOwnerUid : '';
    const rawJobTitle = clip(jobData.title, 140);
    const rawCompanyName = clip(jobData.company, 120);
    const cleanAnswers = sanitizeScreeningAnswersList(payload.screeningAnswers);
    const resolvedResumeId = payload.resume?.id || payload.resumeId;
    const resumeSnapshot = payload.resume
      ? buildResumeSnapshotFromRecord(payload.resume)
      : undefined;

    await setDoc(doc(db, 'applications', appId), {
      ownerUid,
      jobId: cleanJobId,
      ...(jobOwnerUid ? { jobOwnerUid } : {}),
      jobTitle: rawJobTitle.length >= 2 ? rawJobTitle : 'Vaga no Portal',
      companyName: rawCompanyName.length >= 2 ? rawCompanyName : 'Empresa Parceira',
      candidateName,
      candidateEmail,
      candidatePhone: clip(payload.candidatePhone, 30),
      candidateCity: clip(payload.candidateCity || 'Olímpia', 80),
      desiredRole: clip(payload.desiredRole || 'Candidatura direta', 120),
      summary: clip(payload.summary, 2500),
      skills: clipList(payload.skills, 30, 60),
      coverNote: clip(payload.coverNote, 1000),
      ...(resolvedResumeId ? { resumeId: safeId(resolvedResumeId) } : {}),
      ...(resumeSnapshot ? { resumeSnapshot } : {}),
      ...(cleanAnswers.length > 0 ? { screeningAnswers: cleanAnswers } : {}),
      status: 'Recebido',
      recruiterNote: '',
      appliedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return { ok: true };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateApplicationDoc(
  appId: string,
  status: ApplicationStatus,
  recruiterNote: string,
  interviewDetails?: InterviewDetails | null
): Promise<void> {
  const path = `applications/${appId}`;
  try {
    const appRef = doc(db, 'applications', appId);
    const updatePayload: Record<string, unknown> = {
      status,
      recruiterNote: clip(recruiterNote, 1000),
      updatedAt: serverTimestamp(),
    };
    if (interviewDetails === null) {
      updatePayload.interviewDetails = null;
    } else if (interviewDetails !== undefined) {
      const sanitized = sanitizeInterviewDetails(interviewDetails);
      updatePayload.interviewDetails = sanitized ?? null;
    }

    await updateDoc(appRef, updatePayload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteApplicationDoc(appId: string): Promise<void> {
  const path = `applications/${appId}`;
  try {
    await deleteDoc(doc(db, 'applications', appId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createJobDoc(
  adminUid: string,
  input: {
    title: string;
    company: string;
    companySector: string;
    companyVerified?: boolean;
    employerId?: string;
    companyLogoUrl?: string;
    companyProfilePhotoUrl?: string;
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
  }
): Promise<void> {
  const jobId = safeId(`vaga-${Date.now()}`);
  const path = `jobs/${jobId}`;
  try {
    const durationDays = input.planTier === 'Destaque 15d' ? 15 : 30;
    const expiresAt = new Date(Date.now() + durationDays * 24 * 60 * 60 * 1000).toISOString();
    const normalizedCategory = clip(input.category, 80) || 'Frente de Caixa';
    const docData: Record<string, unknown> = {
      id: jobId,
      title: clip(input.title, 140),
      company: clip(input.company, 120),
      companySector: clip(input.companySector || 'Comércio e Serviços', 120),
      companyVerified: Boolean(input.companyVerified),
      city: clip(input.city, 80),
      neighborhood: clip(input.neighborhood || 'Centro', 80),
      category: normalizedCategory,
      contractType: input.contractType,
      modality: input.modality,
      schedule: clip(input.schedule || 'Horário comercial', 120),
      salaryMin: typeof input.salaryMin === 'number' ? input.salaryMin : null,
      salaryMax: typeof input.salaryMax === 'number' ? input.salaryMax : null,
      salaryDisplay: clip(input.salaryDisplay || 'A combinar', 80),
      benefits: clipList(input.benefits, 15, 100),
      description: clip(input.description, 4000),
      requirements: clipList(input.requirements, 20, 200),
      responsibilities: clipList(input.responsibilities, 20, 200),
      screeningQuestions: clipList(input.screeningQuestions, 5, 220),
      status: 'Ativa',
      featured: input.planTier !== 'Gratuito',
      planTier: input.planTier,
      applicantsCount: 0,
      viewsCount: 1,
      expiresAt,
      createdByUid: adminUid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (input.employerId) docData.employerId = safeId(input.employerId);
    if (input.companyLogoUrl) docData.companyLogoUrl = input.companyLogoUrl.slice(0, 260000);
    if (input.companyProfilePhotoUrl) {
      docData.companyProfilePhotoUrl = input.companyProfilePhotoUrl.slice(0, 260000);
    }

    await setDoc(doc(db, 'jobs', jobId), docData);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateJobDoc(jobId: string, input: JobUpdatePayload): Promise<void> {
  const path = `jobs/${jobId}`;
  try {
    const normalizedCategory = clip(input.category, 80) || 'Frente de Caixa';
    const jobRef = doc(db, 'jobs', jobId);
    await updateDoc(jobRef, {
      title: clip(input.title, 140),
      companySector: clip(input.companySector || 'Comércio e Serviços', 120),
      city: clip(input.city, 80),
      neighborhood: clip(input.neighborhood || 'Centro', 80),
      category: normalizedCategory,
      contractType: input.contractType,
      modality: input.modality,
      schedule: clip(input.schedule || 'Horário comercial', 120),
      salaryMin: typeof input.salaryMin === 'number' ? input.salaryMin : null,
      salaryMax: typeof input.salaryMax === 'number' ? input.salaryMax : null,
      salaryDisplay: clip(input.salaryDisplay || 'A combinar', 80),
      benefits: clipList(input.benefits, 15, 100),
      description: clip(input.description, 4000),
      requirements: clipList(input.requirements, 20, 200),
      responsibilities: clipList(input.responsibilities, 20, 200),
      screeningQuestions: clipList(input.screeningQuestions, 5, 220),
      status: input.status,
      featured: input.planTier !== 'Gratuito',
      planTier: input.planTier,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateJobStatusDoc(jobId: string, status: JobStatus): Promise<void> {
  const path = `jobs/${jobId}`;
  try {
    const jobRef = doc(db, 'jobs', jobId);
    await updateDoc(jobRef, {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteJobDoc(jobId: string): Promise<void> {
  const path = `jobs/${jobId}`;
  try {
    await deleteDoc(doc(db, 'jobs', jobId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createEmployerDoc(
  ownerUid: string,
  payload: {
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
    bannerUrl?: string;
    slug?: string;
    accentColor?: string;
    stores?: EmployerStore[];
    verified?: boolean;
  },
  existingEmployers: EmployerAccount[]
): Promise<EmployerAccount> {
  const emailNorm = payload.contactEmail.trim().toLowerCase();
  const cnpjNorm = (payload.cnpj ?? '').replace(/\D/g, '');
  const existing = existingEmployers.find(
    (e) =>
      e.createdByUid === ownerUid &&
      (e.contactEmail.trim().toLowerCase() === emailNorm ||
        (cnpjNorm.length >= 11 &&
          cnpjNorm !== '00000000000100' &&
          e.cnpj.replace(/\D/g, '') === cnpjNorm))
  );
  if (existing) {
    await ensureEmployerUserDoc(
      ownerUid,
      existing.id,
      existing.companyName,
      existing.contactEmail
    );
    return existing;
  }

  const empId = safeId(`emp-${Date.now()}`);
  const path = `employers/${empId}`;
  const isVerified = Boolean(payload.verified);
  const cleanStores = sanitizeEmployerStoresList(payload.stores);
  const baseSlug = payload.slug || payload.companyName.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  try {
    const docData: Record<string, unknown> = {
      companyName: clip(payload.companyName, 140),
      cnpj: clip(payload.cnpj || '00.000.000/0001-00', 24),
      sector: clip(payload.sector || 'Comércio e Serviços', 120),
      city: clip(payload.city || 'Olímpia', 80),
      neighborhood: 'Centro',
      contactName: clip(payload.contactName || 'RH / Recrutamento', 120),
      contactEmail: clip(payload.contactEmail, 160),
      contactPhone: clip(payload.contactPhone, 30),
      description: clip(
        payload.description || 'Empresa cadastrada no Portal RH Olímpia.',
        1500
      ),
      logoUrl: payload.logoUrl ? payload.logoUrl.slice(0, 260000) : '',
      profilePhotoUrl: payload.profilePhotoUrl ? payload.profilePhotoUrl.slice(0, 260000) : '',
      bannerUrl: payload.bannerUrl ? payload.bannerUrl.slice(0, 260000) : '',
      slug: clip(baseSlug, 100),
      accentColor: clip(payload.accentColor || 'red', 40),
      stores: cleanStores,
      verified: isVerified,
      createdByUid: ownerUid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'employers', empId), docData);

    await ensureEmployerUserDoc(
      ownerUid,
      empId,
      String(docData.companyName),
      String(docData.contactEmail)
    );
    await syncPublicCompanyDoc({
      id: empId,
      companyName: String(docData.companyName),
      sector: String(docData.sector),
      city: String(docData.city),
      neighborhood: String(docData.neighborhood),
      description: String(docData.description),
      logoUrl: payload.logoUrl,
      profilePhotoUrl: payload.profilePhotoUrl,
      bannerUrl: payload.bannerUrl,
      slug: String(docData.slug),
      accentColor: String(docData.accentColor),
      stores: cleanStores,
      verified: isVerified,
      ownerUid,
    });

    return {
      id: empId,
      companyName: String(docData.companyName),
      cnpj: String(docData.cnpj),
      sector: String(docData.sector),
      city: String(docData.city),
      neighborhood: String(docData.neighborhood),
      contactName: String(docData.contactName),
      contactEmail: String(docData.contactEmail),
      contactPhone: String(docData.contactPhone),
      description: String(docData.description),
      logoUrl: payload.logoUrl || undefined,
      profilePhotoUrl: payload.profilePhotoUrl || undefined,
      bannerUrl: payload.bannerUrl || undefined,
      slug: String(docData.slug),
      accentColor: String(docData.accentColor),
      stores: cleanStores,
      verified: isVerified,
      createdByUid: ownerUid,
      updatedAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function registerNewCompanyAccount(
  user: User,
  payload: {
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
    stores?: EmployerStore[];
  },
  existingEmployers: EmployerAccount[]
): Promise<EmployerAccount> {
  // Never add companies into /admins — companies stay strictly isolated in employers + employerUsers
  return createEmployerDoc(user.uid, payload, existingEmployers);
}

export async function updateEmployerDoc(
  id: string,
  patch: Partial<Omit<EmployerAccount, 'id' | 'updatedAt'>>
): Promise<void> {
  const path = `employers/${id}`;
  try {
    const ref = doc(db, 'employers', id);
    const snap = await getDoc(ref);
    const prev = snap.exists() ? snap.data() : {};

    const clean: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (patch.companyName !== undefined) clean.companyName = clip(patch.companyName, 140);
    if (patch.cnpj !== undefined) clean.cnpj = clip(patch.cnpj, 24);
    if (patch.sector !== undefined) clean.sector = clip(patch.sector, 120);
    if (patch.city !== undefined) clean.city = clip(patch.city, 80);
    if (patch.neighborhood !== undefined) clean.neighborhood = clip(patch.neighborhood, 80);
    if (patch.contactName !== undefined) clean.contactName = clip(patch.contactName, 120);
    if (patch.contactEmail !== undefined) clean.contactEmail = clip(patch.contactEmail, 160);
    if (patch.contactPhone !== undefined) clean.contactPhone = clip(patch.contactPhone, 30);
    if (patch.description !== undefined) clean.description = clip(patch.description, 1500);
    if (patch.logoUrl !== undefined) clean.logoUrl = patch.logoUrl.slice(0, 260000);
    if (patch.profilePhotoUrl !== undefined) {
      clean.profilePhotoUrl = patch.profilePhotoUrl.slice(0, 260000);
    }
    if (patch.bannerUrl !== undefined) {
      clean.bannerUrl = patch.bannerUrl.slice(0, 260000);
    }
    if (patch.slug !== undefined) {
      clean.slug = clip(patch.slug || String(prev.companyName || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), 100);
    }
    if (patch.accentColor !== undefined) {
      clean.accentColor = clip(patch.accentColor, 40);
    }
    const cleanStores =
      patch.stores !== undefined ? sanitizeEmployerStoresList(patch.stores) : undefined;
    if (cleanStores !== undefined) {
      clean.stores = cleanStores;
    }
    if (typeof patch.verified === 'boolean') clean.verified = patch.verified;
    await updateDoc(ref, clean);

    const mergedOwnerUid = String(prev.createdByUid ?? auth.currentUser?.uid ?? '');
    if (mergedOwnerUid) {
      await syncPublicCompanyDoc({
        id,
        companyName: String(clean.companyName ?? prev.companyName ?? ''),
        sector: String(clean.sector ?? prev.sector ?? 'Comércio e Serviços'),
        city: String(clean.city ?? prev.city ?? 'Olímpia'),
        neighborhood: String(clean.neighborhood ?? prev.neighborhood ?? 'Centro'),
        description: String(clean.description ?? prev.description ?? ''),
        logoUrl:
          patch.logoUrl !== undefined
            ? patch.logoUrl || undefined
            : typeof prev.logoUrl === 'string' && prev.logoUrl
              ? prev.logoUrl
              : undefined,
        profilePhotoUrl:
          patch.profilePhotoUrl !== undefined
            ? patch.profilePhotoUrl || undefined
            : typeof prev.profilePhotoUrl === 'string' && prev.profilePhotoUrl
              ? prev.profilePhotoUrl
              : undefined,
        bannerUrl:
          patch.bannerUrl !== undefined
            ? patch.bannerUrl || undefined
            : typeof prev.bannerUrl === 'string' && prev.bannerUrl
              ? prev.bannerUrl
              : undefined,
        slug: String(clean.slug ?? prev.slug ?? ''),
        accentColor: String(clean.accentColor ?? prev.accentColor ?? 'red'),
        stores: cleanStores ?? sanitizeEmployerStoresList(prev.stores),
        verified: Boolean(
          typeof patch.verified === 'boolean' ? patch.verified : prev.verified ?? false
        ),
        ownerUid: mergedOwnerUid,
      });
    }

    if (typeof patch.verified === 'boolean') {
      try {
        const jobsSnap = await getDocs(
          query(collection(db, 'jobs'), where('employerId', '==', id))
        );
        if (!jobsSnap.empty) {
          const batch = writeBatch(db);
          jobsSnap.docs.forEach((jobDoc) => {
            batch.update(jobDoc.ref, {
              companyVerified: patch.verified,
              updatedAt: serverTimestamp(),
            });
          });
          await batch.commit();
        }
      } catch {
        // non-fatal job sync
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveEmployerResumeControlDoc(
  adminUid: string,
  resumeId: string,
  patch: {
    employerId: string;
    employerOwnerUid?: string;
    applicationId?: string;
    companyName?: string;
    stage?: EmployerResumeStage;
    note?: string;
    favorite?: boolean;
    linkedJobId?: string;
  }
): Promise<void> {
  const controlId = safeId(`${patch.employerId}_${resumeId}`);
  const path = `employerResumeControls/${controlId}`;
  try {
    const ref = doc(db, 'employerResumeControls', controlId);
    const snap = await getDoc(ref);

    let employerOwnerUid = patch.employerOwnerUid ? safeId(patch.employerOwnerUid) : '';
    if (!employerOwnerUid) {
      try {
        const empSnap = await getDoc(doc(db, 'employers', safeId(patch.employerId)));
        if (empSnap.exists()) {
          employerOwnerUid = safeId(String(empSnap.data().createdByUid ?? adminUid));
        }
      } catch {
        // fallback to adminUid
      }
    }
    if (!employerOwnerUid) employerOwnerUid = safeId(adminUid);

    if (snap.exists()) {
      const updatePayload: Record<string, unknown> = {
        updatedByUid: adminUid,
        updatedAt: serverTimestamp(),
      };
      if (patch.stage !== undefined) updatePayload.stage = patch.stage;
      if (patch.note !== undefined) updatePayload.note = clip(patch.note, 1500);
      if (patch.favorite !== undefined) updatePayload.favorite = Boolean(patch.favorite);
      if (patch.linkedJobId) updatePayload.linkedJobId = safeId(patch.linkedJobId);
      await updateDoc(ref, updatePayload);
    } else {
      const createPayload: Record<string, unknown> = {
        employerId: safeId(patch.employerId),
        employerOwnerUid,
        resumeId: safeId(resumeId),
        ...(patch.applicationId ? { applicationId: safeId(patch.applicationId) } : {}),
        stage: patch.stage ?? 'Novo',
        note: clip(patch.note, 1500),
        favorite: Boolean(patch.favorite),
        updatedByUid: adminUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (patch.linkedJobId) createPayload.linkedJobId = safeId(patch.linkedJobId);
      await setDoc(ref, createPayload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function inviteResumeToJobDoc(
  adminUid: string,
  payload: {
    employerId: string;
    employerOwnerUid?: string;
    applicationId?: string;
    resume: ResumeRecord;
    job: Job;
    note?: string;
  }
): Promise<{ alreadyApplied: boolean }> {
  const controlId = safeId(`${payload.employerId}_${payload.resume.id}`);
  const appId = safeId(`${payload.resume.candidateId}_${payload.job.id}`);
  try {
    const employerOwnerUid = safeId(payload.employerOwnerUid || adminUid);
    const jobOwnerUid = safeId(payload.job.createdByUid || adminUid);

    const ctrlRef = doc(db, 'employerResumeControls', controlId);
    const ctrlSnap = await getDoc(ctrlRef);
    const currentStage = ctrlSnap.exists() ? (ctrlSnap.data().stage as EmployerResumeStage) : 'Novo';
    const nextStage =
      currentStage === 'Novo' || currentStage === 'Descartado' ? 'Pré-selecionado' : currentStage;

    if (ctrlSnap.exists()) {
      await updateDoc(ctrlRef, {
        stage: nextStage,
        note: payload.note !== undefined ? clip(payload.note, 1500) : String(ctrlSnap.data().note ?? ''),
        linkedJobId: safeId(payload.job.id),
        updatedByUid: adminUid,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ctrlRef, {
        employerId: safeId(payload.employerId),
        employerOwnerUid,
        resumeId: safeId(payload.resume.id),
        ...(payload.applicationId ? { applicationId: safeId(payload.applicationId) } : {}),
        stage: 'Pré-selecionado',
        note: clip(payload.note, 1500),
        favorite: true,
        linkedJobId: safeId(payload.job.id),
        updatedByUid: adminUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    const appRef = doc(db, 'applications', appId);
    const appSnap = await getDoc(appRef);
    let alreadyApplied = false;
    if (appSnap.exists()) {
      alreadyApplied = true;
    } else {
      const resumeSnapshot = buildResumeSnapshotFromRecord(payload.resume);
      await setDoc(appRef, {
        ownerUid: safeId(payload.resume.candidateId),
        jobId: safeId(payload.job.id),
        jobOwnerUid,
        jobTitle: clip(payload.job.title, 140),
        companyName: clip(payload.job.company, 120),
        candidateName: clip(payload.resume.fullName, 120),
        candidateEmail: clip(payload.resume.email, 160),
        candidatePhone: clip(payload.resume.phone || 'Não informado', 30),
        candidateCity: clip(payload.resume.city || 'Olímpia', 80),
        desiredRole: clip(payload.resume.desiredRole || payload.resume.label, 120),
        summary: clip(payload.resume.summary, 2500),
        skills: clipList(payload.resume.skills, 30, 60),
        coverNote: 'Vinculado pela empresa a partir dos currículos recebidos.',
        resumeId: safeId(payload.resume.id),
        resumeSnapshot,
        ...(payload.applicationId ? { sourceApplicationId: safeId(payload.applicationId) } : {}),
        status: 'Em análise',
        recruiterNote: clip(payload.note?.trim() || 'Pré-selecionado pela empresa.', 1000),
        appliedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    return { alreadyApplied };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `applications/${appId}`);
  }
}

export async function updateResumeStatusByAdminDoc(
  resumeId: string,
  patch: {
    visibility?: 'Público' | 'Privado';
    reviewStatus?: 'Disponível' | 'Em processo' | 'Contratado';
  }
): Promise<void> {
  const path = `resumes/${resumeId}`;
  try {
    const updatePayload: Record<string, unknown> = {
      updatedAt: serverTimestamp(),
    };
    if (patch.visibility === 'Público' || patch.visibility === 'Privado') {
      updatePayload.visibility = patch.visibility;
    }
    if (
      patch.reviewStatus === 'Disponível' ||
      patch.reviewStatus === 'Em processo' ||
      patch.reviewStatus === 'Contratado'
    ) {
      updatePayload.reviewStatus = patch.reviewStatus;
    }
    await updateDoc(doc(db, 'resumes', resumeId), updatePayload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCandidateDoc(candidateId: string): Promise<void> {
  const path = `candidates/${candidateId}`;
  try {
    await deleteDoc(doc(db, 'candidates', candidateId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function markNotificationReadDoc(notificationId: string): Promise<void> {
  const path = `notifications/${notificationId}`;
  try {
    await updateDoc(doc(db, 'notifications', notificationId), {
      read: true,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function markAllNotificationsReadDoc(unreadIds: string[]): Promise<void> {
  if (unreadIds.length === 0) return;
  try {
    const batch = writeBatch(db);
    for (const id of unreadIds.slice(0, 100)) {
      batch.update(doc(db, 'notifications', id), {
        read: true,
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, 'notifications');
  }
}

export async function deleteNotificationDoc(notificationId: string): Promise<void> {
  const path = `notifications/${notificationId}`;
  try {
    await deleteDoc(doc(db, 'notifications', notificationId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export interface AdminNotificationRecipient {
  uid: string;
  role: 'candidate' | 'rh';
  name: string;
  phone?: string;
}

export async function sendAdminNotificationsBatchDoc(
  adminUid: string,
  recipients: AdminNotificationRecipient[],
  payload: {
    title: string;
    message: string;
    eventType?: NotificationEventType;
  }
): Promise<{ sentCount: number }> {
  const uniqueMap = new Map<string, AdminNotificationRecipient>();
  for (const r of recipients) {
    const cleanUid = r.uid.trim();
    if (!/^[a-zA-Z0-9_-]{2,128}$/.test(cleanUid)) continue;
    const key = `${r.role}__${cleanUid}`;
    if (!uniqueMap.has(key)) {
      uniqueMap.set(key, {
        uid: cleanUid,
        role: r.role,
        name: clip(r.name, 120) || (r.role === 'rh' ? 'Empresa' : 'Candidato'),
        phone: clip(r.phone, 30),
      });
    }
  }

  const list = Array.from(uniqueMap.values());
  if (list.length === 0) return { sentCount: 0 };

  const cleanTitle = clip(payload.title, 160) || 'Comunicado do Administrador';
  const cleanMessage = clip(payload.message, 1500) || 'Nova mensagem do Portal RH Olímpia.';
  const eventType: NotificationEventType = payload.eventType ?? 'admin_announcement';
  const cleanActorUid = safeId(adminUid);

  try {
    const chunkSize = 350;
    for (let i = 0; i < list.length; i += chunkSize) {
      const chunk = list.slice(i, i + chunkSize);
      const batch = writeBatch(db);
      chunk.forEach((recipient, idx) => {
        const rand = Math.random().toString(36).slice(2, 7);
        const notificationId = safeId(`ntf-${Date.now()}-${i + idx}-${rand}`);
        const hasPhone = Boolean(recipient.phone);
        batch.set(doc(db, 'notifications', notificationId), {
          id: notificationId,
          recipientRole: recipient.role,
          recipientUid: recipient.uid,
          recipientName: recipient.name,
          recipientEmail: '',
          recipientPhone: recipient.phone ?? '',
          actorUid: cleanActorUid,
          eventType,
          title: cleanTitle,
          message: cleanMessage,
          read: false,
          emailStatus: 'desativado' as DeliveryChannelStatus,
          whatsappStatus: (hasPhone ? 'pendente' : 'desativado') as DeliveryChannelStatus,
          deliveryDetail: 'Comunicado oficial enviado pelo administrador do portal.',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });
      await batch.commit();
    }
    return { sentCount: list.length };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'notifications');
  }
}

export async function sendCompanyApplicantNotificationDoc(params: {
  actorUid: string;
  applicationId: string;
  jobId: string;
  candidateUid: string;
  candidateName: string;
  candidatePhone: string;
  title: string;
  message: string;
  eventType?: 'application_status' | 'resume_stage' | 'resume_invited';
  manualWhatsappOpened?: boolean;
}): Promise<string | null> {
  return createAndDispatchNotification({
    actorUid: params.actorUid,
    recipientRole: 'candidate',
    recipientUid: params.candidateUid,
    recipientName: params.candidateName,
    recipientEmail: '',
    recipientPhone: params.candidatePhone,
    eventType: params.eventType ?? 'application_status',
    title: params.title,
    message: params.message,
    relatedJobId: params.jobId,
    relatedApplicationId: params.applicationId,
    allowEmail: false,
    allowWhatsapp: Boolean(clip(params.candidatePhone, 30)),
    manualWhatsappOpened: params.manualWhatsappOpened,
  });
}

export async function sendTestNotificationDoc(
  adminUid: string,
  payload: {
    targetRole: 'candidate' | 'rh';
    recipientUid?: string;
    recipientName: string;
    recipientEmail: string;
    recipientPhone: string;
    title: string;
    message: string;
  }
): Promise<string | null> {
  return createAndDispatchNotification({
    actorUid: adminUid,
    recipientRole: payload.targetRole,
    recipientUid: payload.recipientUid || adminUid,
    recipientName: payload.recipientName,
    recipientEmail: payload.recipientEmail,
    recipientPhone: payload.recipientPhone,
    eventType: 'system_test',
    title: payload.title,
    message: payload.message,
  });
}

export async function sendManualWhatsappNotification(params: {
  candidateId: string;
  candidateName: string;
  candidatePhone: string;
  title: string;
  message: string;
  relatedJobId?: string;
  relatedApplicationId?: string;
}): Promise<string | null> {
  const actorUid = auth.currentUser?.uid;
  if (!actorUid) return null;
  return createAndDispatchNotification({
    actorUid,
    recipientRole: 'candidate',
    recipientUid: params.candidateId,
    recipientName: params.candidateName,
    recipientEmail: '',
    recipientPhone: params.candidatePhone,
    eventType: 'application_status',
    title: params.title,
    message: params.message,
    relatedJobId: params.relatedJobId,
    relatedApplicationId: params.relatedApplicationId,
    allowEmail: false,
    allowWhatsapp: true,
    manualWhatsappOpened: true,
  });
}

export async function deleteEmployerDoc(id: string): Promise<void> {
  const path = `employers/${id}`;
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'employers', id));
    batch.delete(doc(db, 'publicCompanies', id));
    try {
      const empUsersSnap = await getDocs(
        query(collection(db, 'employerUsers'), where('employerId', '==', id))
      );
      for (const uDoc of empUsersSnap.docs) {
        batch.delete(uDoc.ref);
      }
    } catch {
      // non-admin delete may not list employerUsers
    }
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function deleteAllEmployersDoc(): Promise<void> {
  try {
    const empSnap = await getDocs(collection(db, 'employers'));
    const pubSnap = await getDocs(collection(db, 'publicCompanies'));
    const empUserSnap = await getDocs(collection(db, 'employerUsers'));
    const batch = writeBatch(db);
    for (const d of empSnap.docs) {
      batch.delete(d.ref);
    }
    for (const d of pubSnap.docs) {
      batch.delete(d.ref);
    }
    for (const d of empUserSnap.docs) {
      batch.delete(d.ref);
    }
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, 'employers');
  }
}


