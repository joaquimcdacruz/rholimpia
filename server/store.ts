import fs from 'fs';
import path from 'path';
import type {
  Application,
  ApplicationStatus,
  CandidateProfile,
  CompanySummary,
  EmployerAccount,
  EmployerResumeControl,
  EmployerResumeStage,
  EmployerStats,
  Job,
  JobStatus,
  ResumeRecord,
  ResumeReviewStatus,
  ResumeVisibility,
} from '../src/types.ts';

interface DatabaseSchema {
  jobs: Job[];
  candidate: CandidateProfile | null;
  candidates?: CandidateProfile[];
  resumes?: ResumeRecord[];
  employers?: EmployerAccount[];
  resumeControls?: EmployerResumeControl[];
  applications: Application[];
  rhPasswordHash?: string;
  lastSyncedAt?: string;
}

const BUNDLED_DATA_DIR = path.resolve(process.cwd(), 'data');
const BUNDLED_DB_FILE = path.join(BUNDLED_DATA_DIR, 'emprega-olimpia.json');
export const IS_SERVERLESS = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
const DATA_DIR = IS_SERVERLESS ? '/tmp/emprega-olimpia-data' : BUNDLED_DATA_DIR;
const DB_FILE = path.join(DATA_DIR, 'emprega-olimpia.json');

const daysAheadIso = (days: number): string => {
  const date = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  return date.toISOString();
};

const EMPTY_DB: DatabaseSchema = {
  jobs: [],
  candidate: null,
  candidates: [],
  resumes: [],
  employers: [],
  resumeControls: [],
  applications: [],
};

function normalizeDatabase(db: DatabaseSchema): DatabaseSchema {
  let dirty = false;
  if (!Array.isArray(db.jobs)) {
    db.jobs = [];
    dirty = true;
  }
  if (!Array.isArray(db.applications)) {
    db.applications = [];
    dirty = true;
  }
  if (!Array.isArray(db.candidates)) {
    db.candidates = db.candidate ? [db.candidate] : [];
    dirty = true;
  }
  if (!Array.isArray(db.resumes)) {
    db.resumes = [];
    dirty = true;
  }
  if (!Array.isArray(db.employers)) {
    db.employers = [];
    dirty = true;
  }
  if (!Array.isArray(db.resumeControls)) {
    db.resumeControls = [];
    dirty = true;
  }
  if (db.candidate) {
    if (!db.candidate.savedJobIds) {
      db.candidate.savedJobIds = [];
      dirty = true;
    }
    if (db.candidate.alertActive === undefined) {
      db.candidate.alertActive = true;
      db.candidate.alertCategories = [];
      dirty = true;
    }
  }
  if (dirty) {
    try {
      writeDb(db);
    } catch {
      // ignore if read-only before tmp copy
    }
  }
  return db;
}

function ensureDbExists(): DatabaseSchema {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    if (IS_SERVERLESS && fs.existsSync(BUNDLED_DB_FILE)) {
      try {
        const bundled = fs.readFileSync(BUNDLED_DB_FILE, 'utf-8');
        const parsed = JSON.parse(bundled) as DatabaseSchema;
        if (Array.isArray(parsed.jobs) && Array.isArray(parsed.applications)) {
          const normalized = normalizeDatabase(parsed);
          fs.writeFileSync(DB_FILE, JSON.stringify(normalized, null, 2), 'utf-8');
          return normalized;
        }
      } catch {
        // Fallback to EMPTY_DB below
      }
    }
    const empty = normalizeDatabase(structuredClone(EMPTY_DB));
    fs.writeFileSync(DB_FILE, JSON.stringify(empty, null, 2), 'utf-8');
    return empty;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as DatabaseSchema;
    if (!Array.isArray(parsed.jobs) || !Array.isArray(parsed.applications)) {
      throw new Error('Invalid DB structure');
    }
    return normalizeDatabase(parsed);
  } catch {
    const empty = normalizeDatabase(structuredClone(EMPTY_DB));
    fs.writeFileSync(DB_FILE, JSON.stringify(empty, null, 2), 'utf-8');
    return empty;
  }
}

function writeDb(db: DatabaseSchema): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
}

export function clearAllData(): DatabaseSchema {
  const empty = structuredClone(EMPTY_DB);
  writeDb(empty);
  return empty;
}

export function listJobs(filters?: {
  q?: string;
  city?: string;
  category?: string;
  contractType?: string;
  modality?: string;
  includeAllStatuses?: boolean;
}): Job[] {
  const db = ensureDbExists();
  let items = [...db.jobs];

  if (!filters?.includeAllStatuses) {
    items = items.filter((job) => job.status === 'Ativa');
  }
  if (filters?.city && filters.city !== 'Todas') {
    items = items.filter((job) => job.city.toLowerCase() === filters.city?.toLowerCase());
  }
  if (filters?.category && filters.category !== 'Todas') {
    items = items.filter((job) => job.category === filters.category);
  }
  if (filters?.contractType && filters.contractType !== 'Todos') {
    items = items.filter((job) => job.contractType === filters.contractType);
  }
  if (filters?.modality && filters.modality !== 'Todas') {
    items = items.filter((job) => job.modality === filters.modality);
  }
  if (filters?.q && filters.q.trim().length > 0) {
    const needle = filters.q.trim().toLowerCase();
    items = items.filter(
      (job) =>
        job.title.toLowerCase().includes(needle) ||
        job.company.toLowerCase().includes(needle) ||
        job.description.toLowerCase().includes(needle) ||
        job.category.toLowerCase().includes(needle) ||
        job.neighborhood.toLowerCase().includes(needle)
    );
  }

  return items.sort((a, b) => {
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
}

export function getJobById(id: string): Job | null {
  const db = ensureDbExists();
  const found = db.jobs.find((j) => j.id === id);
  return found ?? null;
}

export function createJob(
  input: Omit<
    Job,
    'id' | 'createdAt' | 'expiresAt' | 'applicantsCount' | 'viewsCount' | 'status' | 'companyVerified'
  >
): Job {
  const db = ensureDbExists();
  const durationDays =
    input.planTier === 'Patrocinado 30d' ? 30 : input.planTier === 'Destaque 15d' ? 15 : 30;
  const newJob: Job = {
    ...input,
    id: `vaga-${Date.now()}`,
    companyVerified: true,
    status: 'Ativa',
    featured: input.planTier !== 'Gratuito',
    createdAt: new Date().toISOString(),
    expiresAt: daysAheadIso(durationDays),
    applicantsCount: 0,
    viewsCount: 1,
  };
  db.jobs.unshift(newJob);
  writeDb(db);
  return newJob;
}

export function updateJob(
  id: string,
  patch: Partial<Pick<Job, 'status' | 'title' | 'salaryDisplay' | 'featured' | 'description'>>
): Job | null {
  const db = ensureDbExists();
  const idx = db.jobs.findIndex((j) => j.id === id);
  if (idx === -1) return null;
  db.jobs[idx] = {
    ...db.jobs[idx],
    ...patch,
  };
  writeDb(db);
  return db.jobs[idx];
}

export function deleteJob(id: string): boolean {
  const db = ensureDbExists();
  const before = db.jobs.length;
  db.jobs = db.jobs.filter((j) => j.id !== id);
  db.applications = db.applications.filter((a) => a.jobId !== id);
  db.resumeControls = (db.resumeControls ?? []).map((ctrl) =>
    ctrl.linkedJobId === id ? { ...ctrl, linkedJobId: undefined } : ctrl
  );
  if (db.jobs.length === before) return false;
  writeDb(db);
  return true;
}

export function getCompaniesSummary(): CompanySummary[] {
  const db = ensureDbExists();
  const map = new Map<string, CompanySummary>();
  for (const job of db.jobs) {
    if (job.status !== 'Ativa') continue;
    const existing = map.get(job.company);
    if (existing) {
      existing.openJobsCount += 1;
      existing.totalApplicants += job.applicantsCount;
      if (!existing.categories.includes(job.category)) {
        existing.categories.push(job.category);
      }
    } else {
      map.set(job.company, {
        name: job.company,
        sector: job.companySector,
        city: job.city,
        verified: job.companyVerified,
        openJobsCount: 1,
        totalApplicants: job.applicantsCount,
        categories: [job.category],
      });
    }
  }
  return Array.from(map.values()).sort((a, b) => b.openJobsCount - a.openJobsCount);
}

export function getRhPasswordHash(): string | null {
  const db = ensureDbExists();
  return db.rhPasswordHash?.trim() || null;
}

export function claimRhPasswordHash(hash: string): boolean {
  const db = ensureDbExists();
  if (db.rhPasswordHash && db.rhPasswordHash.trim().length > 0) {
    return false;
  }
  db.rhPasswordHash = hash;
  writeDb(db);
  return true;
}

export function getCandidateById(id: string): CandidateProfile | null {
  const db = ensureDbExists();
  const list = db.candidates ?? (db.candidate ? [db.candidate] : []);
  return list.find((c) => c.id === id) ?? null;
}

export function getCandidateByEmail(email: string): CandidateProfile | null {
  const db = ensureDbExists();
  const list = db.candidates ?? (db.candidate ? [db.candidate] : []);
  const norm = email.trim().toLowerCase();
  return list.find((c) => c.email.trim().toLowerCase() === norm) ?? null;
}

export function getCandidateProfile(): CandidateProfile | null {
  const db = ensureDbExists();
  return db.candidate ?? null;
}

export function updateCandidateProfile(
  patch: Omit<CandidateProfile, 'id' | 'updatedAt'>,
  targetCandidateId?: string
): CandidateProfile {
  const db = ensureDbExists();
  const now = new Date().toISOString();
  const list = db.candidates ?? (db.candidate ? [db.candidate] : []);
  const emailNorm = patch.email.trim().toLowerCase();
  const idx = targetCandidateId
    ? list.findIndex((c) => c.id === targetCandidateId)
    : list.findIndex((c) => c.email.trim().toLowerCase() === emailNorm);

  const existing = idx !== -1 ? list[idx] : null;
  const updated: CandidateProfile = existing
    ? {
        ...existing,
        ...patch,
        updatedAt: now,
      }
    : {
        id: `cand-${Date.now()}`,
        ...patch,
        savedJobIds: patch.savedJobIds ?? [],
        alertActive: patch.alertActive ?? true,
        alertCategories: patch.alertCategories ?? [],
        updatedAt: now,
      };

  if (idx !== -1) {
    list[idx] = updated;
  } else {
    list.unshift(updated);
  }
  db.candidates = list;
  db.candidate = updated;
  writeDb(db);
  return updated;
}

export function listApplications(filters?: {
  jobId?: string;
  candidateEmail?: string;
}): Application[] {
  const db = ensureDbExists();
  let items = [...db.applications];
  if (filters?.jobId) {
    items = items.filter((a) => a.jobId === filters.jobId);
  }
  if (filters?.candidateEmail) {
    items = items.filter(
      (a) => a.candidateEmail.toLowerCase() === filters.candidateEmail?.toLowerCase()
    );
  }
  return items.sort((a, b) => new Date(b.appliedAt).getTime() - new Date(a.appliedAt).getTime());
}

export function createApplication(payload: {
  jobId: string;
  candidateName: string;
  candidateEmail: string;
  candidatePhone: string;
  candidateCity: string;
  desiredRole: string;
  summary: string;
  skills: string[];
  coverNote: string;
}): { application?: Application; error?: string; statusCode?: number } {
  const db = ensureDbExists();
  const jobIdx = db.jobs.findIndex((j) => j.id === payload.jobId);
  if (jobIdx === -1) {
    return { error: 'Vaga não encontrada.', statusCode: 404 };
  }
  const job = db.jobs[jobIdx];
  if (job.status !== 'Ativa') {
    return { error: 'Esta vaga não está mais recebendo candidaturas.', statusCode: 400 };
  }

  const alreadyApplied = db.applications.some(
    (a) =>
      a.jobId === payload.jobId &&
      a.candidateEmail.trim().toLowerCase() === payload.candidateEmail.trim().toLowerCase()
  );
  if (alreadyApplied) {
    return { error: 'Você já enviou sua candidatura para esta vaga.', statusCode: 409 };
  }

  const now = new Date().toISOString();
  const newApp: Application = {
    id: `app-${Date.now()}`,
    jobId: job.id,
    jobTitle: job.title,
    companyName: job.company,
    candidateName: payload.candidateName.trim(),
    candidateEmail: payload.candidateEmail.trim(),
    candidatePhone: payload.candidatePhone.trim(),
    candidateCity: payload.candidateCity.trim(),
    desiredRole: payload.desiredRole.trim(),
    summary: payload.summary.trim(),
    skills: payload.skills,
    coverNote: payload.coverNote.trim(),
    status: 'Recebido',
    recruiterNote: '',
    appliedAt: now,
    updatedAt: now,
  };

  db.applications.unshift(newApp);
  db.jobs[jobIdx] = {
    ...job,
    applicantsCount: job.applicantsCount + 1,
  };
  writeDb(db);
  return { application: newApp };
}

export function updateApplicationStatus(
  id: string,
  status: ApplicationStatus,
  recruiterNote?: string
): Application | null {
  const db = ensureDbExists();
  const idx = db.applications.findIndex((a) => a.id === id);
  if (idx === -1) return null;
  db.applications[idx] = {
    ...db.applications[idx],
    status,
    recruiterNote: recruiterNote !== undefined ? recruiterNote : db.applications[idx].recruiterNote,
    updatedAt: new Date().toISOString(),
  };
  writeDb(db);
  return db.applications[idx];
}

export function getEmployerStats(): EmployerStats {
  const db = ensureDbExists();
  const activeJobs = db.jobs.filter((j) => j.status === 'Ativa').length;
  const pausedJobs = db.jobs.filter((j) => j.status !== 'Ativa').length;
  const totalViews = db.jobs.reduce((acc, j) => acc + j.viewsCount, 0);
  const totalApplications = db.applications.length;
  const interviewsScheduled = db.applications.filter((a) => a.status === 'Entrevista').length;
  const hiredCount = db.applications.filter((a) => a.status === 'Selecionado').length;

  return {
    activeJobs,
    pausedJobs,
    totalViews,
    totalApplications,
    interviewsScheduled,
    hiredCount,
  };
}

export function getSyncStatus(): {
  lastSyncedAt: string | null;
  syncedJobsCount: number;
  totalJobsCount: number;
} {
  const db = ensureDbExists();
  const syncedJobsCount = db.jobs.filter((j) => Boolean(j.sourceKey)).length;
  return {
    lastSyncedAt: db.lastSyncedAt ?? null,
    syncedJobsCount,
    totalJobsCount: db.jobs.length,
  };
}

export function upsertSyncedJobs(
  syncedJobs: Job[],
  syncedAt: string
): { imported: number; totalJobs: number; syncedAt: string } {
  const db = ensureDbExists();

  const existingById = new Map<string, Job>();
  for (const job of db.jobs) {
    existingById.set(job.id, job);
  }

  // Keep only user-created local jobs (exclude old synced jobs)
  const localCustomJobs = db.jobs.filter((j) => !j.sourceKey);

  const mergedSynced = syncedJobs.map((incoming) => {
    const existing = existingById.get(incoming.id);
    if (!existing) return incoming;
    return {
      ...incoming,
      status: existing.status,
      applicantsCount: existing.applicantsCount,
      viewsCount: Math.max(existing.viewsCount, incoming.viewsCount),
    };
  });

  db.jobs = [...localCustomJobs, ...mergedSynced];
  db.lastSyncedAt = syncedAt;
  writeDb(db);

  return {
    imported: mergedSynced.length,
    totalJobs: db.jobs.length,
    syncedAt,
  };
}

// --- Candidate Area Controls ---
export function listCandidates(): CandidateProfile[] {
  const db = ensureDbExists();
  if (Array.isArray(db.candidates) && db.candidates.length > 0) {
    return db.candidates;
  }
  return db.candidate ? [db.candidate] : [];
}

export function authCandidateAccount(payload: {
  email: string;
  fullName?: string;
  phone?: string;
  city?: string;
}): CandidateProfile {
  const db = ensureDbExists();
  const list = db.candidates ?? (db.candidate ? [db.candidate] : []);
  const emailNorm = payload.email.trim().toLowerCase();
  const existing = list.find((c) => c.email.trim().toLowerCase() === emailNorm);

  if (existing) {
    db.candidate = existing;
    writeDb(db);
    return existing;
  }

  const now = new Date().toISOString();
  const created: CandidateProfile = {
    id: `cand-${Date.now()}`,
    fullName: payload.fullName?.trim() || emailNorm.split('@')[0],
    email: payload.email.trim(),
    phone: payload.phone?.trim() || '',
    city: payload.city?.trim() || 'Olímpia',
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
    updatedAt: now,
  };

  db.candidates = [created, ...list];
  db.candidate = created;
  writeDb(db);
  return created;
}

export function toggleSavedJobForCandidate(candidateId: string, jobId: string): CandidateProfile | null {
  const db = ensureDbExists();
  const list = db.candidates ?? (db.candidate ? [db.candidate] : []);
  const idx = list.findIndex((c) => c.id === candidateId);
  const target = idx !== -1 ? list[idx] : db.candidate;
  if (!target) return null;

  const saved = new Set(target.savedJobIds ?? []);
  if (saved.has(jobId)) {
    saved.delete(jobId);
  } else {
    saved.add(jobId);
  }
  const updated: CandidateProfile = {
    ...target,
    savedJobIds: Array.from(saved),
    updatedAt: new Date().toISOString(),
  };
  if (idx !== -1) {
    list[idx] = updated;
    db.candidates = list;
  }
  if (db.candidate?.id === updated.id) {
    db.candidate = updated;
  }
  writeDb(db);
  return updated;
}

export function deleteApplicationById(id: string): boolean {
  const db = ensureDbExists();
  const target = db.applications.find((a) => a.id === id);
  if (!target) return false;
  db.applications = db.applications.filter((a) => a.id !== id);
  const jobIdx = db.jobs.findIndex((j) => j.id === target.jobId);
  if (jobIdx !== -1 && db.jobs[jobIdx].applicantsCount > 0) {
    db.jobs[jobIdx] = {
      ...db.jobs[jobIdx],
      applicantsCount: db.jobs[jobIdx].applicantsCount - 1,
    };
  }
  writeDb(db);
  return true;
}

// --- Resume Control (Controle de Currículo) ---
export function listResumes(filters?: {
  candidateId?: string;
  candidateEmail?: string;
  visibility?: string;
  q?: string;
  city?: string;
  reviewStatus?: string;
}): ResumeRecord[] {
  const db = ensureDbExists();
  let items = [...(db.resumes ?? [])];
  if (filters?.candidateId || filters?.candidateEmail) {
    const emailNorm = filters.candidateEmail?.trim().toLowerCase();
    items = items.filter(
      (r) =>
        (filters.candidateId && r.candidateId === filters.candidateId) ||
        (emailNorm && r.email.trim().toLowerCase() === emailNorm)
    );
  }
  if (filters?.visibility && filters.visibility !== 'Todos') {
    items = items.filter((r) => r.visibility === filters.visibility);
  }
  if (filters?.reviewStatus && filters.reviewStatus !== 'Todos') {
    items = items.filter((r) => r.reviewStatus === filters.reviewStatus);
  }
  if (filters?.city && filters.city !== 'Todas') {
    items = items.filter((r) => r.city.toLowerCase() === filters.city?.toLowerCase());
  }
  if (filters?.q && filters.q.trim()) {
    const needle = filters.q.trim().toLowerCase();
    items = items.filter(
      (r) =>
        r.fullName.toLowerCase().includes(needle) ||
        r.label.toLowerCase().includes(needle) ||
        r.desiredRole.toLowerCase().includes(needle) ||
        r.summary.toLowerCase().includes(needle) ||
        r.skills.some((s) => s.toLowerCase().includes(needle))
    );
  }
  return items.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
}

export function getResumeById(id: string): ResumeRecord | null {
  const db = ensureDbExists();
  return (db.resumes ?? []).find((r) => r.id === id) ?? null;
}

export function getApplicationById(id: string): Application | null {
  const db = ensureDbExists();
  return db.applications.find((a) => a.id === id) ?? null;
}

export function createResume(
  payload: Omit<ResumeRecord, 'id' | 'updatedAt'>
): ResumeRecord {
  const db = ensureDbExists();
  const list = db.resumes ?? [];
  const created: ResumeRecord = {
    ...payload,
    id: `res-${Date.now()}`,
    updatedAt: new Date().toISOString(),
  };
  if (created.isDefault) {
    for (let i = 0; i < list.length; i++) {
      if (list[i].candidateId === created.candidateId) {
        list[i] = { ...list[i], isDefault: false };
      }
    }
  }
  db.resumes = [created, ...list];
  writeDb(db);
  return created;
}

export function updateResume(
  id: string,
  patch: Partial<
    Omit<ResumeRecord, 'id' | 'candidateId' | 'updatedAt'> & {
      visibility: ResumeVisibility;
      reviewStatus: ResumeReviewStatus;
    }
  >
): ResumeRecord | null {
  const db = ensureDbExists();
  const list = db.resumes ?? [];
  const idx = list.findIndex((r) => r.id === id);
  if (idx === -1) return null;

  if (patch.isDefault) {
    const ownerId = list[idx].candidateId;
    for (let i = 0; i < list.length; i++) {
      if (list[i].candidateId === ownerId) {
        list[i] = { ...list[i], isDefault: false };
      }
    }
  }

  list[idx] = {
    ...list[idx],
    ...patch,
    updatedAt: new Date().toISOString(),
  };
  db.resumes = list;
  writeDb(db);
  return list[idx];
}

export function deleteResume(id: string): boolean {
  const db = ensureDbExists();
  const list = db.resumes ?? [];
  const next = list.filter((r) => r.id !== id);
  if (next.length === list.length) return false;
  db.resumes = next;
  db.resumeControls = (db.resumeControls ?? []).filter((c) => c.resumeId !== id);
  writeDb(db);
  return true;
}

// --- Employer Area Controls (Área da Empresa) ---
export function listEmployers(): EmployerAccount[] {
  const db = ensureDbExists();
  return db.employers ?? [];
}

export function authEmployerAccount(payload: {
  companyName: string;
  cnpj?: string;
  sector?: string;
  city?: string;
  contactName?: string;
  contactEmail: string;
  contactPhone?: string;
}): EmployerAccount {
  const db = ensureDbExists();
  const list = db.employers ?? [];
  const emailNorm = payload.contactEmail.trim().toLowerCase();
  const cnpjNorm = (payload.cnpj ?? '').replace(/\D/g, '');

  const existing = list.find(
    (e) =>
      e.contactEmail.trim().toLowerCase() === emailNorm ||
      (cnpjNorm.length >= 11 &&
        cnpjNorm !== '00000000000100' &&
        e.cnpj.replace(/\D/g, '') === cnpjNorm)
  );
  if (existing) {
    return existing;
  }

  const created: EmployerAccount = {
    id: `emp-${Date.now()}`,
    companyName: payload.companyName.trim(),
    cnpj: payload.cnpj?.trim() || '00.000.000/0001-00',
    sector: payload.sector?.trim() || 'Supermercados e Varejo Alimentício',
    city: payload.city?.trim() || 'Olímpia',
    neighborhood: 'Centro',
    contactName: payload.contactName?.trim() || 'RH / Recrutamento Iquegami',
    contactEmail: payload.contactEmail.trim(),
    contactPhone: payload.contactPhone?.trim() || '',
    description: 'Unidade cadastrada no Portal de Carreiras Iquegami Supermercados.',
    verified: true,
    updatedAt: new Date().toISOString(),
  };

  db.employers = [created, ...list];
  writeDb(db);
  return created;
}

export function updateEmployerAccount(
  id: string,
  patch: Partial<Omit<EmployerAccount, 'id' | 'updatedAt'>>
): EmployerAccount | null {
  const db = ensureDbExists();
  const list = db.employers ?? [];
  const idx = list.findIndex((e) => e.id === id);
  if (idx === -1) return null;
  list[idx] = {
    ...list[idx],
    ...patch,
    updatedAt: new Date().toISOString(),
  };
  db.employers = list;
  writeDb(db);
  return list[idx];
}

export function listEmployerResumeControls(employerId?: string): EmployerResumeControl[] {
  const db = ensureDbExists();
  const list = db.resumeControls ?? [];
  if (!employerId) return list;
  return list.filter((c) => c.employerId === employerId);
}

export function upsertEmployerResumeControl(payload: {
  employerId: string;
  resumeId: string;
  stage?: EmployerResumeStage;
  note?: string;
  favorite?: boolean;
  linkedJobId?: string;
}): { control?: EmployerResumeControl; error?: string; statusCode?: number } {
  const db = ensureDbExists();
  const resumeExists = (db.resumes ?? []).some((r) => r.id === payload.resumeId);
  if (!resumeExists) {
    return { error: 'Currículo não encontrado.', statusCode: 404 };
  }
  const employerExists = (db.employers ?? []).some((e) => e.id === payload.employerId);
  if (!employerExists) {
    return { error: 'Empresa não encontrada.', statusCode: 404 };
  }

  const list = db.resumeControls ?? [];
  const idx = list.findIndex(
    (c) => c.employerId === payload.employerId && c.resumeId === payload.resumeId
  );
  const now = new Date().toISOString();

  if (idx !== -1) {
    const updated: EmployerResumeControl = {
      ...list[idx],
      stage: payload.stage ?? list[idx].stage,
      note: payload.note !== undefined ? payload.note : list[idx].note,
      favorite: payload.favorite !== undefined ? payload.favorite : list[idx].favorite,
      linkedJobId:
        payload.linkedJobId !== undefined ? payload.linkedJobId || undefined : list[idx].linkedJobId,
      updatedAt: now,
    };
    list[idx] = updated;
    db.resumeControls = list;
    writeDb(db);
    return { control: updated };
  }

  const created: EmployerResumeControl = {
    id: `erc-${Date.now()}`,
    employerId: payload.employerId,
    resumeId: payload.resumeId,
    stage: payload.stage ?? 'Novo',
    note: payload.note ?? '',
    favorite: Boolean(payload.favorite),
    linkedJobId: payload.linkedJobId || undefined,
    updatedAt: now,
  };
  db.resumeControls = [created, ...list];
  writeDb(db);
  return { control: created };
}

export function inviteResumeToJob(payload: {
  employerId: string;
  resumeId: string;
  jobId: string;
  note?: string;
}): {
  control?: EmployerResumeControl;
  application?: Application;
  alreadyApplied?: boolean;
  error?: string;
  statusCode?: number;
} {
  const db = ensureDbExists();
  const resume = (db.resumes ?? []).find((r) => r.id === payload.resumeId);
  if (!resume) return { error: 'Currículo não encontrado.', statusCode: 404 };

  const jobIdx = db.jobs.findIndex((j) => j.id === payload.jobId);
  if (jobIdx === -1) return { error: 'Vaga não encontrada.', statusCode: 404 };
  const job = db.jobs[jobIdx];

  const employerExists = (db.employers ?? []).some((e) => e.id === payload.employerId);
  if (!employerExists) return { error: 'Empresa não encontrada.', statusCode: 404 };

  const now = new Date().toISOString();

  // Upsert company control linking this resume to the job
  const controls = db.resumeControls ?? [];
  const ctrlIdx = controls.findIndex(
    (c) => c.employerId === payload.employerId && c.resumeId === payload.resumeId
  );
  let control: EmployerResumeControl;
  if (ctrlIdx !== -1) {
    control = {
      ...controls[ctrlIdx],
      stage:
        controls[ctrlIdx].stage === 'Novo' || controls[ctrlIdx].stage === 'Descartado'
          ? 'Pré-selecionado'
          : controls[ctrlIdx].stage,
      note: payload.note !== undefined ? payload.note : controls[ctrlIdx].note,
      linkedJobId: job.id,
      updatedAt: now,
    };
    controls[ctrlIdx] = control;
  } else {
    control = {
      id: `erc-${Date.now()}`,
      employerId: payload.employerId,
      resumeId: payload.resumeId,
      stage: 'Pré-selecionado',
      note: payload.note ?? '',
      favorite: true,
      linkedJobId: job.id,
      updatedAt: now,
    };
    controls.unshift(control);
  }
  db.resumeControls = controls;

  // Create ATS application if candidate email not yet applied to this job
  const emailNorm = resume.email.trim().toLowerCase();
  const existingApp = db.applications.find(
    (a) => a.jobId === job.id && a.candidateEmail.trim().toLowerCase() === emailNorm
  );

  if (existingApp) {
    writeDb(db);
    return { control, application: existingApp, alreadyApplied: true };
  }

  const newApp: Application = {
    id: `app-${Date.now()}`,
    jobId: job.id,
    jobTitle: job.title,
    companyName: job.company,
    candidateName: resume.fullName,
    candidateEmail: resume.email,
    candidatePhone: resume.phone || 'Não informado',
    candidateCity: resume.city,
    desiredRole: resume.desiredRole || resume.label,
    summary: resume.summary,
    skills: resume.skills,
    coverNote: 'Selecionado pela empresa via Controle de Currículos.',
    status: 'Em análise',
    recruiterNote: payload.note?.trim() || 'Pré-selecionado no Banco de Currículos.',
    appliedAt: now,
    updatedAt: now,
  };
  db.applications.unshift(newApp);
  db.jobs[jobIdx] = {
    ...job,
    applicantsCount: job.applicantsCount + 1,
  };
  writeDb(db);
  return { control, application: newApp, alreadyApplied: false };
}

export function getBootstrapState(auth?: {
  role: 'rh' | 'candidate';
  candidateId?: string;
  email?: string;
} | null) {
  if (auth?.role === 'rh') {
    return {
      jobs: listJobs({ includeAllStatuses: true }),
      companies: getCompaniesSummary(),
      candidate: null,
      candidates: [],
      resumes: listResumes(),
      employers: listEmployers(),
      resumeControls: listEmployerResumeControls(),
      applications: listApplications(),
      stats: getEmployerStats(),
      serverless: IS_SERVERLESS,
    };
  }

  const activeJobs = listJobs({ includeAllStatuses: false }).map((job) => ({
    ...job,
    applicantsCount: 0,
    viewsCount: 0,
  }));

  if (auth?.role === 'candidate' && auth.candidateId && auth.email) {
    return {
      jobs: activeJobs,
      companies: getCompaniesSummary(),
      candidate: getCandidateById(auth.candidateId),
      candidates: [],
      resumes: listResumes({ candidateId: auth.candidateId, candidateEmail: auth.email }),
      employers: [],
      resumeControls: [],
      applications: listApplications({ candidateEmail: auth.email }),
      stats: {
        activeJobs: activeJobs.length,
        pausedJobs: 0,
        totalViews: 0,
        totalApplications: 0,
        interviewsScheduled: 0,
        hiredCount: 0,
      },
      serverless: IS_SERVERLESS,
    };
  }

  return {
    jobs: activeJobs,
    companies: getCompaniesSummary(),
    candidate: null,
    candidates: [],
    resumes: [],
    employers: [],
    resumeControls: [],
    applications: [],
    stats: {
      activeJobs: activeJobs.length,
      pausedJobs: 0,
      totalViews: 0,
      totalApplications: 0,
      interviewsScheduled: 0,
      hiredCount: 0,
    },
    serverless: IS_SERVERLESS,
  };
}
