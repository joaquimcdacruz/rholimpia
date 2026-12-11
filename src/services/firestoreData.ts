import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  serverTimestamp,
  writeBatch,
  increment,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import type { User } from 'firebase/auth';
import {
  BLOG_CATEGORIES,
  slugifyBlogTitle,
  type BlogArticle,
  type BlogCategory,
  type BlogFaqItem,
  type BlogSection,
} from '../data/blogArticles';
import { resolveCompanyDescription } from '../data/iquegamiStores';
import {
  cleanBenefitsAndExtractSalary,
  ensureDistinctJobSections,
  normalizeBrazilianPortugueseText,
  normalizeJobCategory,
  sanitizePublicJob,
} from '../utils/jobSanitizer';

export type PortalUserRole = {
  role?: 'candidate' | 'employer' | 'admin' | null;
  isSiteAdmin: boolean;
  isEmployer: boolean;
  isCandidate: boolean;
};

export type AdminNotificationRecipient = {
  email?: string;
  phone?: string;
  name?: string;
  uid?: string;
  role?: string;
};

export const EXPLICIT_CANDIDATE_EMAILS = new Set([
  'andreiagalleni10@gmail.com',
  'fdemoraes1972@gmail.com',
  'phernandynhasilva2@gmail.com',
  'franpereira3222@gmail.com',
  'pedefrutanopote@gmail.com',
  'kc345558@gmail.com',
  'maiconpanossi239@gmail.com',
  'sirlenebatistacarvalho@gmail.com',
]);

export const EXPLICIT_COMPANY_EMAILS = new Set([
  'joaquimcarlosdacruz@gmail.com',
  'naturalisofc@gmail.com',
]);

function isRootAdminEmail(email?: string | null): boolean {
  const normalized = (email || '').toLowerCase().trim();
  return (
    normalized === 'joaquimcdacruz@gmail.com' ||
    normalized === 'joaquimcarlosdacruz@gmail.com'
  );
}

function stripUndefinedDeep<T>(value: T): T {
  if (Array.isArray(value)) {
    return value
      .filter((item) => item !== undefined)
      .map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (value && typeof value === 'object' && value.constructor === Object) {
    const clean: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      if (v !== undefined) {
        clean[k] = stripUndefinedDeep(v);
      }
    }
    return clean as T;
  }
  return value;
}

function clampString(val: unknown, maxLen: number, fallback = ''): string {
  const s = typeof val === 'string' ? val : val == null ? fallback : String(val);
  return s.slice(0, maxLen);
}

function clampStringArray(val: unknown, maxItems: number, maxItemLen = 120): string[] {
  if (!Array.isArray(val)) return [];
  return val
    .map((item) => clampString(item, maxItemLen).trim())
    .filter(Boolean)
    .slice(0, maxItems);
}

function clampMapArray(val: unknown, maxItems: number): Record<string, unknown>[] {
  if (!Array.isArray(val)) return [];
  return val
    .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === 'object')
    .slice(0, maxItems)
    .map((item) => stripUndefinedDeep(item));
}

function buildValidResumeFields(
  raw: Record<string, any>,
  mode: 'create' | 'update',
  userId?: string
): Record<string, any> {
  const visibility = raw.visibility === 'Privado' ? 'Privado' : 'Público';
  const reviewStatus =
    raw.reviewStatus === 'Em processo' || raw.reviewStatus === 'Contratado'
      ? raw.reviewStatus
      : 'Disponível';

  if (mode === 'create') {
    const fullName = clampString(raw.fullName, 120).trim();
    const resolvedName = fullName.length >= 2 ? fullName : 'Candidato';
    const rawLabel = clampString(raw.label, 140).trim();
    const label = rawLabel.length >= 2 ? rawLabel : `Currículo — ${resolvedName}`.slice(0, 140);
    const rawEmail = clampString(raw.email, 160).trim();
    const email = rawEmail.length >= 5 ? rawEmail : 'candidato@rholimpia.com.br';
    const rawCity = clampString(raw.city, 80).trim();
    const city = rawCity.length >= 2 ? rawCity : 'Olímpia';

    const docData: Record<string, any> = {
      ownerUid: userId,
      candidateId: userId,
      label,
      fullName: resolvedName,
      photoUrl: clampString(raw.photoUrl, 260000),
      email,
      phone: clampString(raw.phone, 30),
      secondaryPhone: clampString(raw.secondaryPhone, 30),
      birthDate: clampString(raw.birthDate, 20),
      zipCode: clampString(raw.zipCode, 20),
      address: clampString(raw.address, 200),
      city,
      neighborhood: clampString(raw.neighborhood, 80),
      desiredRole: clampString(raw.desiredRole, 120),
      desiredDepartments: clampStringArray(raw.desiredDepartments, 12, 80),
      preferredStoreUnit: clampString(raw.preferredStoreUnit, 120),
      experienceLevel: clampString(raw.experienceLevel || '', 40),
      salaryExpectation: clampString(raw.salaryExpectation, 60),
      educationLevel: clampString(raw.educationLevel, 60),
      summary: clampString(raw.summary, 2500),
      skills: clampStringArray(raw.skills, 30, 80),
      experiences: clampMapArray(raw.experiences, 15),
      education: clampMapArray(raw.education, 10),
      courses: clampMapArray(raw.courses, 15),
      languages: clampMapArray(raw.languages, 10),
      availability: clampString(raw.availability || 'Imediata', 60),
      hasDriversLicense: clampString(raw.hasDriversLicense || 'Não possui', 40),
      hasOwnTransport: clampString(raw.hasOwnTransport, 60),
      isPcd: Boolean(raw.isPcd),
      pcdDetails: raw.isPcd ? clampString(raw.pcdDetails, 200) : '',
      workedAtIquegamiBefore: Boolean(raw.workedAtIquegamiBefore),
      referralInfo: clampString(raw.referralInfo, 160),
      linkedinOrPortfolio: clampString(raw.linkedinOrPortfolio, 250),
      additionalNotes: clampString(raw.additionalNotes, 1000),
      visibility,
      reviewStatus,
      isDefault: Boolean(raw.isDefault),
    };

    return stripUndefinedDeep(docData);
  }

  // Update mode: ONLY keys permitted by firestore.rules affectedKeys().hasOnly(...)
  const patch: Record<string, any> = {};

  if ('label' in raw) {
    const l = clampString(raw.label, 140).trim();
    if (l.length >= 2) patch.label = l;
  }
  if ('fullName' in raw) {
    const fn = clampString(raw.fullName, 120).trim();
    if (fn.length >= 2) patch.fullName = fn;
  }
  if ('photoUrl' in raw) patch.photoUrl = clampString(raw.photoUrl, 260000);
  if ('email' in raw) {
    const em = clampString(raw.email, 160).trim();
    if (em.length >= 5) patch.email = em;
  }
  if ('phone' in raw) patch.phone = clampString(raw.phone, 30);
  if ('secondaryPhone' in raw) patch.secondaryPhone = clampString(raw.secondaryPhone, 30);
  if ('birthDate' in raw) patch.birthDate = clampString(raw.birthDate, 20);
  if ('zipCode' in raw) patch.zipCode = clampString(raw.zipCode, 20);
  if ('address' in raw) patch.address = clampString(raw.address, 200);
  if ('city' in raw) {
    const c = clampString(raw.city, 80).trim();
    if (c.length >= 2) patch.city = c;
  }
  if ('neighborhood' in raw) patch.neighborhood = clampString(raw.neighborhood, 80);
  if ('desiredRole' in raw) patch.desiredRole = clampString(raw.desiredRole, 120);
  if ('desiredDepartments' in raw) {
    patch.desiredDepartments = clampStringArray(raw.desiredDepartments, 12, 80);
  }
  if ('preferredStoreUnit' in raw) {
    patch.preferredStoreUnit = clampString(raw.preferredStoreUnit, 120);
  }
  if ('experienceLevel' in raw) patch.experienceLevel = clampString(raw.experienceLevel, 40);
  if ('salaryExpectation' in raw) {
    patch.salaryExpectation = clampString(raw.salaryExpectation, 60);
  }
  if ('educationLevel' in raw) patch.educationLevel = clampString(raw.educationLevel, 60);
  if ('summary' in raw) patch.summary = clampString(raw.summary, 2500);
  if ('skills' in raw) patch.skills = clampStringArray(raw.skills, 30, 80);
  if ('experiences' in raw) patch.experiences = clampMapArray(raw.experiences, 15);
  if ('education' in raw) patch.education = clampMapArray(raw.education, 10);
  if ('courses' in raw) patch.courses = clampMapArray(raw.courses, 15);
  if ('languages' in raw) patch.languages = clampMapArray(raw.languages, 10);
  if ('availability' in raw) patch.availability = clampString(raw.availability, 60);
  if ('hasDriversLicense' in raw) patch.hasDriversLicense = clampString(raw.hasDriversLicense, 40);
  if ('hasOwnTransport' in raw) patch.hasOwnTransport = clampString(raw.hasOwnTransport, 60);
  if ('isPcd' in raw) patch.isPcd = Boolean(raw.isPcd);
  if ('pcdDetails' in raw) patch.pcdDetails = clampString(raw.pcdDetails, 200);
  if ('workedAtIquegamiBefore' in raw) {
    patch.workedAtIquegamiBefore = Boolean(raw.workedAtIquegamiBefore);
  }
  if ('referralInfo' in raw) patch.referralInfo = clampString(raw.referralInfo, 160);
  if ('linkedinOrPortfolio' in raw) {
    patch.linkedinOrPortfolio = clampString(raw.linkedinOrPortfolio, 250);
  }
  if ('additionalNotes' in raw) patch.additionalNotes = clampString(raw.additionalNotes, 1000);
  if ('visibility' in raw) patch.visibility = visibility;
  if ('reviewStatus' in raw) patch.reviewStatus = reviewStatus;
  if ('isDefault' in raw) patch.isDefault = Boolean(raw.isDefault);

  return stripUndefinedDeep(patch);
}

export async function checkUserPortalRole(user: User | null): Promise<PortalUserRole> {
  if (!user || !user.email) {
    return { role: null, isSiteAdmin: false, isEmployer: false, isCandidate: false };
  }
  const email = user.email.toLowerCase().trim();

  if (isRootAdminEmail(email)) {
    return { role: 'admin', isSiteAdmin: true, isEmployer: true, isCandidate: true };
  }

  if (EXPLICIT_COMPANY_EMAILS.has(email)) {
    return { role: 'employer', isSiteAdmin: false, isEmployer: true, isCandidate: false };
  }

  if (EXPLICIT_CANDIDATE_EMAILS.has(email)) {
    return { role: 'candidate', isSiteAdmin: false, isEmployer: false, isCandidate: true };
  }

  try {
    const empUserSnap = await getDoc(doc(db, 'employerUsers', user.uid));
    if (empUserSnap.exists()) {
      return { role: 'employer', isSiteAdmin: false, isEmployer: true, isCandidate: false };
    }
  } catch {
    // non-fatal
  }

  try {
    const empQ = query(collection(db, 'employers'), where('createdByUid', '==', user.uid));
    const empSnap = await getDocs(empQ);
    if (!empSnap.empty) {
      return { role: 'employer', isSiteAdmin: false, isEmployer: true, isCandidate: false };
    }
  } catch {
    // non-fatal
  }

  try {
    const candRef = doc(db, 'candidates', user.uid);
    const candSnap = await getDoc(candRef);
    if (candSnap.exists()) {
      return { role: 'candidate', isSiteAdmin: false, isEmployer: false, isCandidate: true };
    }
  } catch {
    // non-fatal
  }

  return { role: 'candidate', isSiteAdmin: false, isEmployer: false, isCandidate: true };
}

export async function migrateConfidencialJobsToRhOlimpia(
  currentUid?: string
): Promise<{ ok: boolean; migratedJobs: number; deletedCompanies: number }> {
  try {
    const rhOlimpiaLogo = '/assets/aistudio/Logo_RH_Portal_Ol_mpia_em_Azul_e_Teal_a2d57807.png';
    let rhOlimpiaId = '';

    const empSnap = await getDocs(collection(db, 'employers'));
    const pubSnap = await getDocs(collection(db, 'publicCompanies'));

    for (const d of empSnap.docs) {
      const data = d.data();
      const name = String(data.companyName ?? '').trim().toLowerCase();
      if (name === 'rh olímpia' || name === 'rh olimpia') {
        rhOlimpiaId = d.id;
        break;
      }
    }

    if (!rhOlimpiaId) {
      for (const d of pubSnap.docs) {
        const data = d.data();
        const name = String(data.companyName ?? '').trim().toLowerCase();
        if (name === 'rh olímpia' || name === 'rh olimpia') {
          rhOlimpiaId = d.id;
          break;
        }
      }
    }

    const targetUid = currentUid || 'system_rh_olimpia';

    if (!rhOlimpiaId) {
      rhOlimpiaId = 'rh-olimpia-oficial';
      const ref = doc(db, 'employers', rhOlimpiaId);
      const pubRef = doc(db, 'publicCompanies', rhOlimpiaId);
      const empData = {
        companyName: 'RH Olímpia',
        cnpj: '',
        sector: 'Comércio e Serviços',
        city: 'Olímpia',
        neighborhood: 'Centro',
        contactName: 'Administração RH Olímpia',
        contactEmail: 'contato@rholimpia.com.br',
        contactPhone: '',
        description: 'Empresa cadastrada no Portal RH Olímpia.',
        logoUrl: rhOlimpiaLogo,
        slug: 'rh-olimpia',
        accentColor: '#0284c7',
        stores: [],
        verified: true,
        createdByUid: targetUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDoc(ref, empData).catch(() => {});
      await setDoc(pubRef, {
        id: rhOlimpiaId,
        companyName: 'RH Olímpia',
        sector: 'Comércio e Serviços',
        city: 'Olímpia',
        neighborhood: 'Centro',
        description: 'Empresa cadastrada no Portal RH Olímpia.',
        logoUrl: rhOlimpiaLogo,
        slug: 'rh-olimpia',
        accentColor: '#0284c7',
        stores: [],
        verified: true,
        ownerUid: targetUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }).catch(() => {});
    }

    const confidentialEmpIds = new Set<string>();
    for (const d of empSnap.docs) {
      const data = d.data();
      const name = String(data.companyName ?? '').trim().toLowerCase();
      const slug = String(data.slug ?? '').trim().toLowerCase();
      if (
        name.includes('confidencial') ||
        slug.includes('confidencial') ||
        d.id.toLowerCase().includes('confidencial')
      ) {
        confidentialEmpIds.add(d.id);
      }
    }
    for (const d of pubSnap.docs) {
      const data = d.data();
      const name = String(data.companyName ?? '').trim().toLowerCase();
      const slug = String(data.slug ?? '').trim().toLowerCase();
      if (
        name.includes('confidencial') ||
        slug.includes('confidencial') ||
        d.id.toLowerCase().includes('confidencial')
      ) {
        confidentialEmpIds.add(d.id);
      }
    }

    const jobsSnap = await getDocs(collection(db, 'jobs'));
    let migratedJobs = 0;
    const batch = writeBatch(db);

    for (const jDoc of jobsSnap.docs) {
      const jData = jDoc.data();
      const compName = String(jData.company ?? '').trim().toLowerCase();
      const empId = String(jData.employerId ?? '').trim();
      const title = String(jData.title ?? '').trim().toLowerCase();

      const isConfidential =
        compName.includes('confidencial') ||
        title.includes('confidencial') ||
        (empId && confidentialEmpIds.has(empId));

      if (isConfidential) {
        batch.update(jDoc.ref, {
          company: 'RH Olímpia',
          companySector:
            jData.companySector &&
            !String(jData.companySector).toLowerCase().includes('confidencial')
              ? jData.companySector
              : 'Comércio e Serviços',
          companyVerified: true,
          companyLogoUrl: rhOlimpiaLogo,
          employerId: rhOlimpiaId,
          updatedAt: serverTimestamp(),
        });
        migratedJobs++;
      }
    }

    let deletedCompanies = 0;
    for (const cId of confidentialEmpIds) {
      batch.delete(doc(db, 'employers', cId));
      batch.delete(doc(db, 'publicCompanies', cId));
      deletedCompanies++;
    }

    if (migratedJobs > 0 || deletedCompanies > 0) {
      await batch.commit();
    }

    return { ok: true, migratedJobs, deletedCompanies };
  } catch {
    return { ok: false, migratedJobs: 0, deletedCompanies: 0 };
  }
}

export async function seedDefaultJobsIfEmpty() {
  try {
    const snap = await getDocs(collection(db, 'jobs'));
    if (!snap.empty) return;
    const currentUid = auth.currentUser?.uid || 'system_seed';
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();

    const defaultJobs = [
      {
        id: 'job_iquegami_1',
        title: 'Operador(a) de Caixa',
        company: 'Supermercados Iquegami',
        companySector: 'Supermercados & Varejo',
        companyVerified: true,
        city: 'Olímpia',
        neighborhood: 'Centro',
        category: 'Frente de Caixa',
        contractType: 'CLT',
        modality: 'Presencial',
        schedule: 'Escala 6x1',
        salaryDisplay: 'R$ 1.650,00 a R$ 1.850,00',
        benefits: ['Vale-alimentação', 'Plano de saúde', 'Convênio farmácia', 'Participação nos lucros'],
        description:
          'Atendimento ao cliente, registro de mercadorias no caixa, recebimento de pagamentos e abertura/fechamento de caixa.',
        requirements: [
          'Ensino Médio completo',
          'Disponibilidade de horário (inclusive finais de semana)',
          'Simpatia e agilidade',
        ],
        responsibilities: ['Atender clientes no PDV', 'Conferir abertura e fechamento de caixa'],
        status: 'Ativa',
        featured: true,
        planTier: 'Patrocinado 30d',
        applicantsCount: 0,
        viewsCount: 0,
        expiresAt,
        employerId: 'emp_iquegami',
        companyLogoUrl: '/assets/aistudio/sector_commerce_retail_1796153001936.jpg',
        createdByUid: currentUid,
      },
      {
        id: 'job_iquegami_2',
        title: 'Repositor(a) de Mercadorias',
        company: 'Supermercados Iquegami',
        companySector: 'Supermercados & Varejo',
        companyVerified: true,
        city: 'Olímpia',
        neighborhood: 'Jardim Tropical',
        category: 'Reposição & Mercearia',
        contractType: 'CLT',
        modality: 'Presencial',
        schedule: 'Escala 6x1',
        salaryDisplay: 'R$ 1.580,00',
        benefits: ['Vale-alimentação', 'Plano de saúde', 'Seguro de vida'],
        description:
          'Organização, reposição e precificação de produtos nas prateleiras e gôndolas, verificação de validade.',
        requirements: [
          'Ensino Fundamental completo',
          'Proatividade e organização',
          'Boa disposição física',
        ],
        responsibilities: ['Abastecer gôndolas e conferir validades', 'Manter setor limpo e precificado'],
        status: 'Ativa',
        featured: true,
        planTier: 'Destaque 15d',
        applicantsCount: 0,
        viewsCount: 0,
        expiresAt,
        employerId: 'emp_iquegami',
        companyLogoUrl: '/assets/aistudio/sector_commerce_retail_1796153001936.jpg',
        createdByUid: currentUid,
      },
      {
        id: 'job_rh_olimpia_1',
        title: 'Assistente Administrativo de RH',
        company: 'RH Olímpia',
        companySector: 'Comércio e Serviços',
        companyVerified: true,
        city: 'Olímpia',
        neighborhood: 'Centro',
        category: 'Administrativo & RH',
        contractType: 'CLT',
        modality: 'Híbrido',
        schedule: 'Segunda a Sexta, 08h às 17h',
        salaryDisplay: 'R$ 2.000,00 a R$ 2.300,00',
        benefits: ['Vale-refeição', 'Plano de saúde', 'Home office parcial'],
        description:
          'Triagem de currículos, agendamento de entrevistas, atendimento a candidatos e suporte em rotinas de departamento pessoal.',
        requirements: [
          'Ensino Superior cursando ou completo em Administração, Psicologia ou áreas afins',
          'Boa comunicação',
          'Domínio de Pacote Office',
        ],
        responsibilities: ['Triagem de candidatos', 'Apoio a entrevistas e admissões'],
        status: 'Ativa',
        featured: true,
        planTier: 'Destaque 15d',
        applicantsCount: 0,
        viewsCount: 0,
        expiresAt,
        employerId: 'rh-olimpia-oficial',
        companyLogoUrl: '/assets/aistudio/Logo_RH_Portal_Ol_mpia_em_Azul_e_Teal_a2d57807.png',
        createdByUid: currentUid,
      },
    ];

    const batch = writeBatch(db);
    for (const job of defaultJobs) {
      const ref = doc(db, 'jobs', job.id);
      batch.set(ref, {
        ...job,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch {
    // non-fatal
  }
}

export async function createEmployerDoc(employerId: string, data: any) {
  const ref = doc(db, 'employers', employerId);
  const pubRef = doc(db, 'publicCompanies', employerId);
  const ownerUid = clampString(data.createdByUid || auth.currentUser?.uid, 128);
  const empPayload = stripUndefinedDeep({
    companyName: clampString(data.companyName, 140),
    cnpj: clampString(data.cnpj, 24),
    sector: clampString(data.sector, 120),
    city: clampString(data.city || 'Olímpia', 80),
    neighborhood: clampString(data.neighborhood, 80),
    contactName: clampString(data.contactName, 120),
    contactEmail: clampString(data.contactEmail, 160),
    contactPhone: clampString(data.contactPhone, 30),
    description: clampString(data.description, 1500),
    logoUrl: clampString(data.logoUrl, 260000),
    profilePhotoUrl: clampString(data.profilePhotoUrl, 260000),
    bannerUrl: clampString(data.bannerUrl, 260000),
    slug: clampString(data.slug, 100),
    accentColor: clampString(data.accentColor, 40),
    stores: clampMapArray(data.stores, 50),
    verified: Boolean(data.verified),
    createdByUid: ownerUid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  await setDoc(ref, empPayload);

  const pubPayload = stripUndefinedDeep({
    id: employerId,
    companyName: empPayload.companyName,
    sector: empPayload.sector,
    city: empPayload.city,
    neighborhood: empPayload.neighborhood,
    description: empPayload.description,
    logoUrl: empPayload.logoUrl,
    profilePhotoUrl: empPayload.profilePhotoUrl,
    bannerUrl: empPayload.bannerUrl,
    slug: empPayload.slug,
    accentColor: empPayload.accentColor,
    stores: empPayload.stores,
    verified: empPayload.verified,
    ownerUid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  await setDoc(pubRef, pubPayload);
  triggerPublicSeoSync();
}

export async function updateEmployerDoc(employerId: string, data: any) {
  const ref = doc(db, 'employers', employerId);
  const pubRef = doc(db, 'publicCompanies', employerId);

  const empPatch: Record<string, any> = {};
  if ('companyName' in data) empPatch.companyName = clampString(data.companyName, 140);
  if ('cnpj' in data) empPatch.cnpj = clampString(data.cnpj, 24);
  if ('sector' in data) empPatch.sector = clampString(data.sector, 120);
  if ('city' in data) empPatch.city = clampString(data.city, 80);
  if ('neighborhood' in data) empPatch.neighborhood = clampString(data.neighborhood, 80);
  if ('contactName' in data) empPatch.contactName = clampString(data.contactName, 120);
  if ('contactEmail' in data) empPatch.contactEmail = clampString(data.contactEmail, 160);
  if ('contactPhone' in data) empPatch.contactPhone = clampString(data.contactPhone, 30);
  if ('description' in data) empPatch.description = clampString(data.description, 1500);
  if ('logoUrl' in data) empPatch.logoUrl = clampString(data.logoUrl, 260000);
  if ('profilePhotoUrl' in data) empPatch.profilePhotoUrl = clampString(data.profilePhotoUrl, 260000);
  if ('bannerUrl' in data) empPatch.bannerUrl = clampString(data.bannerUrl, 260000);
  if ('slug' in data) empPatch.slug = clampString(data.slug, 100);
  if ('accentColor' in data) empPatch.accentColor = clampString(data.accentColor, 40);
  if ('stores' in data) empPatch.stores = clampMapArray(data.stores, 50);
  if ('verified' in data) empPatch.verified = Boolean(data.verified);
  empPatch.updatedAt = serverTimestamp();

  try {
    await updateDoc(ref, empPatch);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `employers/${employerId}`);
  }

  const pubPatch: Record<string, any> = {};
  for (const k of [
    'companyName',
    'sector',
    'city',
    'neighborhood',
    'description',
    'logoUrl',
    'profilePhotoUrl',
    'bannerUrl',
    'slug',
    'accentColor',
    'stores',
    'verified',
  ]) {
    if (k in empPatch) pubPatch[k] = empPatch[k];
  }
  pubPatch.updatedAt = serverTimestamp();

  await updateDoc(pubRef, pubPatch).catch(() => {});
  triggerPublicSeoSync();
}

export async function deleteEmployerDoc(employerId: string) {
  await deleteDoc(doc(db, 'employers', employerId)).catch(() => {});
  await deleteDoc(doc(db, 'publicCompanies', employerId)).catch(() => {});
  triggerPublicSeoSync();
}

export async function deleteAllEmployersDoc() {
  const snap = await getDocs(collection(db, 'employers'));
  const batch = writeBatch(db);
  for (const d of snap.docs) {
    batch.delete(d.ref);
    batch.delete(doc(db, 'publicCompanies', d.id));
  }
  await batch.commit();
}

export async function registerNewCompanyAccount(user: User, payload: any, _existingEmployers: any[]) {
  const id = `emp_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const slug =
    payload.slug ||
    String(payload.companyName || 'empresa')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  const data = {
    ...payload,
    slug,
    verified: false,
    stores: payload.stores || [],
    createdByUid: user.uid,
    contactEmail: user.email || payload.contactEmail || '',
  };

  await createEmployerDoc(id, data);

  if (!isRootAdminEmail(user.email)) {
    const empUserRef = doc(db, 'employerUsers', user.uid);
    const existingEmpUser = await getDoc(empUserRef).catch(() => null);
    if (!existingEmpUser?.exists()) {
      await setDoc(empUserRef, {
        uid: user.uid,
        employerId: id,
        companyName: clampString(data.companyName, 140),
        email: clampString(data.contactEmail, 160),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }).catch(() => {});
    }
  }

  return { ...data, id, updatedAt: new Date().toISOString() };
}

export async function createJobDoc(userId: string, data: any) {
  const jobId = `job_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const ref = doc(db, 'jobs', jobId);
  const planTier =
    data.planTier === 'Destaque 15d' || data.planTier === 'Patrocinado 30d'
      ? data.planTier
      : 'Gratuito';
  const hiringCompany = clampString(data.hiringCompany, 120).trim();
  const company = clampString(data.company, 120);
  const isThirdPartyAnnouncement =
    typeof data.isThirdPartyAnnouncement === 'boolean'
      ? data.isThirdPartyAnnouncement
      : Boolean(hiringCompany && hiringCompany.toLowerCase() !== company.toLowerCase());
  const rawVacancies = Number(data.vacanciesCount);
  const vacanciesCount =
    Number.isFinite(rawVacancies) && rawVacancies >= 1 ? Math.min(500, Math.floor(rawVacancies)) : 1;

  const normalizedTitle = normalizeBrazilianPortugueseText(clampString(data.title, 140));
  const { benefits: cleanedBenefits, extractedSalaryDisplay } = cleanBenefitsAndExtractSalary(
    data.benefits,
    data.salaryDisplay,
    normalizedTitle
  );
  const distinctSections = ensureDistinctJobSections(
    normalizedTitle,
    data.responsibilities,
    data.requirements
  );

  const payload = stripUndefinedDeep({
    id: jobId,
    title: normalizedTitle,
    company,
    companySector: normalizeJobCategory(clampString(data.companySector || 'Comércio e Serviços', 120)),
    companyVerified: Boolean(data.companyVerified),
    employerId: data.employerId ? clampString(data.employerId, 128) : undefined,
    companyLogoUrl: data.companyLogoUrl ? clampString(data.companyLogoUrl, 260000) : undefined,
    companyProfilePhotoUrl: data.companyProfilePhotoUrl
      ? clampString(data.companyProfilePhotoUrl, 260000)
      : undefined,
    hiringCompany: hiringCompany || undefined,
    isThirdPartyAnnouncement,
    vacanciesCount,
    city: clampString(data.city || 'Olímpia', 80),
    neighborhood: clampString(data.neighborhood, 80),
    category: normalizeJobCategory(clampString(data.category, 80)),
    contractType: data.contractType || 'CLT',
    modality: data.modality || 'Presencial',
    schedule: normalizeBrazilianPortugueseText(clampString(data.schedule, 120)),
    salaryMin: typeof data.salaryMin === 'number' ? data.salaryMin : null,
    salaryMax: typeof data.salaryMax === 'number' ? data.salaryMax : null,
    salaryDisplay: clampString(extractedSalaryDisplay, 80),
    benefits: clampStringArray(cleanedBenefits, 15, 100),
    description: normalizeBrazilianPortugueseText(clampString(data.description, 4000)),
    requirements: clampStringArray(distinctSections.requirements, 20, 200),
    responsibilities: clampStringArray(distinctSections.responsibilities, 20, 200),
    screeningQuestions: Array.isArray(data.screeningQuestions)
      ? clampStringArray(data.screeningQuestions, 5, 200)
      : undefined,
    status: data.status || 'Ativa',
    featured: planTier !== 'Gratuito',
    planTier,
    applicantsCount: 0,
    viewsCount: 0,
    expiresAt: clampString(
      data.expiresAt || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      40
    ),
    createdByUid: userId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  try {
    await setDoc(ref, payload);
    triggerPublicSeoSync();
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `jobs/${jobId}`);
  }
  return jobId;
}

export async function updateJobDoc(jobId: string, data: any) {
  const ref = doc(db, 'jobs', jobId);
  const allowedKeys = [
    'title',
    'company',
    'companySector',
    'companyLogoUrl',
    'companyProfilePhotoUrl',
    'hiringCompany',
    'isThirdPartyAnnouncement',
    'vacanciesCount',
    'city',
    'neighborhood',
    'category',
    'contractType',
    'modality',
    'schedule',
    'salaryMin',
    'salaryMax',
    'salaryDisplay',
    'benefits',
    'description',
    'requirements',
    'responsibilities',
    'screeningQuestions',
    'status',
    'featured',
    'planTier',
    'expiresAt',
  ];
  const patch: Record<string, any> = {};
  for (const key of allowedKeys) {
    if (key in data && data[key] !== undefined) {
      patch[key] = data[key];
    }
  }
  if ('title' in patch) patch.title = normalizeBrazilianPortugueseText(clampString(patch.title, 140));
  if ('category' in patch) patch.category = normalizeJobCategory(clampString(patch.category, 80));
  if ('companySector' in patch) {
    patch.companySector = normalizeJobCategory(clampString(patch.companySector, 120));
  }
  if ('description' in patch) {
    patch.description = normalizeBrazilianPortugueseText(clampString(patch.description, 4000));
  }
  if ('schedule' in patch) {
    patch.schedule = normalizeBrazilianPortugueseText(clampString(patch.schedule, 120));
  }
  if ('hiringCompany' in patch) {
    patch.hiringCompany = clampString(patch.hiringCompany, 120).trim();
  }
  if ('vacanciesCount' in patch) {
    const n = Number(patch.vacanciesCount);
    patch.vacanciesCount = Number.isFinite(n) && n >= 1 ? Math.min(500, Math.floor(n)) : 1;
  }
  if ('benefits' in patch || 'salaryDisplay' in patch) {
    const cleaned = cleanBenefitsAndExtractSalary(
      patch.benefits,
      patch.salaryDisplay,
      patch.title || ''
    );
    if ('benefits' in patch) patch.benefits = clampStringArray(cleaned.benefits, 15, 100);
    if ('salaryDisplay' in patch || !patch.salaryDisplay) {
      patch.salaryDisplay = clampString(cleaned.extractedSalaryDisplay, 80);
    }
  }
  if ('responsibilities' in patch || 'requirements' in patch) {
    const distinct = ensureDistinctJobSections(
      patch.title || '',
      patch.responsibilities ?? [],
      patch.requirements ?? []
    );
    if ('responsibilities' in patch) {
      patch.responsibilities = clampStringArray(distinct.responsibilities, 20, 200);
    }
    if ('requirements' in patch) {
      patch.requirements = clampStringArray(distinct.requirements, 20, 200);
    }
  }
  if ('planTier' in patch) {
    patch.featured = patch.planTier !== 'Gratuito';
  }
  patch.updatedAt = serverTimestamp();

  try {
    await updateDoc(ref, stripUndefinedDeep(patch));
    triggerPublicSeoSync();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `jobs/${jobId}`);
  }
}

export async function deleteJobDoc(jobId: string) {
  try {
    await deleteDoc(doc(db, 'jobs', jobId));
    triggerPublicSeoSync();
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `jobs/${jobId}`);
  }
}

export async function updateJobStatusDoc(jobId: string, status: string) {
  try {
    await updateDoc(doc(db, 'jobs', jobId), { status, updatedAt: serverTimestamp() });
    triggerPublicSeoSync();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `jobs/${jobId}`);
  }
}

export async function toggleSavedJobDoc(userId: string, savedJobIds: string[], jobId: string) {
  const ref = doc(db, 'candidates', userId);
  const newSaved = (
    savedJobIds.includes(jobId) ? savedJobIds.filter((id) => id !== jobId) : [...savedJobIds, jobId]
  ).slice(0, 50);
  try {
    await updateDoc(ref, { savedJobIds: newSaved, updatedAt: serverTimestamp() });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `candidates/${userId}`);
  }
  return { savedJobIds: newSaved };
}

export async function createCandidateDoc(userId: string, data: any) {
  const ref = doc(db, 'candidates', userId);
  const payload = stripUndefinedDeep({
    ownerUid: userId,
    fullName: clampString(data.fullName || 'Candidato', 120),
    email: clampString(data.email || 'candidato@rholimpia.com.br', 160),
    phone: clampString(data.phone, 30),
    city: clampString(data.city || 'Olímpia', 80),
    neighborhood: clampString(data.neighborhood, 80),
    desiredRole: clampString(data.desiredRole, 120),
    experienceLevel: clampString(data.experienceLevel || '', 40),
    summary: clampString(data.summary, 1500),
    skills: clampStringArray(data.skills, 25, 80),
    experiences: clampMapArray(data.experiences, 15),
    education: clampMapArray(data.education, 10),
    availability: clampString(data.availability || 'Imediata', 60),
    hasDriversLicense: clampString(data.hasDriversLicense || 'Não possui', 40),
    savedJobIds: clampStringArray(data.savedJobIds, 50, 128),
    alertActive: Boolean(data.alertActive),
    alertCategories: clampStringArray(data.alertCategories, 12, 80),
    notifyEmail: data.notifyEmail ?? true,
    notifyWhatsapp: data.notifyWhatsapp ?? true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  await setDoc(ref, payload);
}

export async function updateCandidateProfileDoc(userId: string, data: any) {
  const ref = doc(db, 'candidates', userId);
  const patch: Record<string, any> = {};
  if ('fullName' in data) patch.fullName = clampString(data.fullName, 120);
  if ('email' in data) patch.email = clampString(data.email, 160);
  if ('phone' in data) patch.phone = clampString(data.phone, 30);
  if ('city' in data) patch.city = clampString(data.city || 'Olímpia', 80);
  if ('neighborhood' in data) patch.neighborhood = clampString(data.neighborhood, 80);
  if ('desiredRole' in data) patch.desiredRole = clampString(data.desiredRole, 120);
  if ('experienceLevel' in data) patch.experienceLevel = clampString(data.experienceLevel, 40);
  if ('summary' in data) patch.summary = clampString(data.summary, 1500);
  if ('skills' in data) patch.skills = clampStringArray(data.skills, 25, 80);
  if ('experiences' in data) patch.experiences = clampMapArray(data.experiences, 15);
  if ('education' in data) patch.education = clampMapArray(data.education, 10);
  if ('availability' in data) patch.availability = clampString(data.availability, 60);
  if ('hasDriversLicense' in data) patch.hasDriversLicense = clampString(data.hasDriversLicense, 40);
  if ('savedJobIds' in data) patch.savedJobIds = clampStringArray(data.savedJobIds, 50, 128);
  if ('alertActive' in data) patch.alertActive = Boolean(data.alertActive);
  if ('alertCategories' in data) patch.alertCategories = clampStringArray(data.alertCategories, 12, 80);
  if ('notifyEmail' in data) patch.notifyEmail = Boolean(data.notifyEmail);
  if ('notifyWhatsapp' in data) patch.notifyWhatsapp = Boolean(data.notifyWhatsapp);
  patch.updatedAt = serverTimestamp();

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await createCandidateDoc(userId, patch);
      return;
    }
    await updateDoc(ref, stripUndefinedDeep(patch));
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `candidates/${userId}`);
  }
}

export async function deleteCandidateDoc(userId: string) {
  try {
    await deleteDoc(doc(db, 'candidates', userId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `candidates/${userId}`);
  }
}

export async function ensureCandidateProfileDoc(user: User, patch?: any) {
  const ref = doc(db, 'candidates', user.uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    const baseData = {
      ownerUid: user.uid,
      fullName: clampString(patch?.fullName || user.displayName || 'Candidato', 120),
      email: clampString(patch?.email || user.email || 'candidato@rholimpia.com.br', 160),
      phone: clampString(patch?.phone || user.phoneNumber || '', 30),
      city: clampString(patch?.city || 'Olímpia', 80),
      neighborhood: clampString(patch?.neighborhood || '', 80),
      desiredRole: clampString(patch?.desiredRole || '', 120),
      experienceLevel: clampString(patch?.experienceLevel || '', 40),
      summary: clampString(patch?.summary || '', 1500),
      skills: clampStringArray(patch?.skills, 25, 80),
      experiences: clampMapArray(patch?.experiences, 15),
      education: clampMapArray(patch?.education, 10),
      availability: clampString(patch?.availability || 'Imediata', 60),
      hasDriversLicense: clampString(patch?.hasDriversLicense || 'Não possui', 40),
      savedJobIds: clampStringArray(patch?.savedJobIds, 50, 128),
      alertActive: Boolean(patch?.alertActive),
      alertCategories: clampStringArray(patch?.alertCategories, 12, 80),
      notifyEmail: patch?.notifyEmail ?? true,
      notifyWhatsapp: patch?.notifyWhatsapp ?? true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(ref, baseData);
    return mapCandidateDoc(ref.id, {
      ...baseData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  }

  const existingData = snap.data();
  if (patch && Object.keys(patch).length > 0) {
    await updateCandidateProfileDoc(user.uid, patch);
    return mapCandidateDoc(ref.id, {
      ...existingData,
      ...patch,
      updatedAt: new Date().toISOString(),
    });
  }

  return mapCandidateDoc(ref.id, existingData);
}

export async function getCandidateDefaultResumeDoc(userId: string) {
  const q = query(collection(db, 'resumes'), where('ownerUid', '==', userId));
  const snap = await getDocs(q);
  if (!snap.empty) {
    const docs = snap.docs.map((d) => mapResumeDoc(d.id, d.data()));
    return docs.find((d) => d.isDefault) ?? docs[0] ?? null;
  }
  return null;
}

export async function createResumeDoc(userId: string, payload: any, existingResumes: any[]) {
  const resumeId = `res_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const ref = doc(db, 'resumes', resumeId);
  const data: Record<string, any> = {
    ...buildValidResumeFields(payload, 'create', userId),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    if (auth.currentUser && auth.currentUser.uid === userId && !isRootAdminEmail(auth.currentUser.email)) {
      await ensureCandidateProfileDoc(auth.currentUser, {
        fullName: data.fullName,
        phone: data.phone,
        city: data.city,
      });
    }
    await setDoc(ref, data);

    if (data.isDefault && Array.isArray(existingResumes)) {
      for (const r of existingResumes) {
        if (r?.id && r.id !== resumeId && r.isDefault && r.candidateId === userId) {
          await updateDoc(doc(db, 'resumes', r.id), {
            isDefault: false,
            updatedAt: serverTimestamp(),
          }).catch(() => {});
        }
      }
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `resumes/${resumeId}`);
  }

  return mapResumeDoc(resumeId, {
    ...data,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });
}

export async function updateResumeDoc(
  userId: string,
  resumeId: string,
  patch: any,
  existingResumes: any[]
) {
  const ref = doc(db, 'resumes', resumeId);
  const cleanPatch: Record<string, any> = {
    ...buildValidResumeFields(patch, 'update'),
    updatedAt: serverTimestamp(),
  };

  try {
    if (auth.currentUser && auth.currentUser.uid === userId && !isRootAdminEmail(auth.currentUser.email)) {
      const candSnap = await getDoc(doc(db, 'candidates', userId));
      if (!candSnap.exists()) {
        await ensureCandidateProfileDoc(auth.currentUser, {
          fullName: cleanPatch.fullName,
          phone: cleanPatch.phone,
          city: cleanPatch.city,
        });
      }
    }

    await updateDoc(ref, cleanPatch);

    if (cleanPatch.isDefault === true && Array.isArray(existingResumes)) {
      for (const r of existingResumes) {
        if (r?.id && r.id !== resumeId && r.isDefault && r.candidateId === userId) {
          await updateDoc(doc(db, 'resumes', r.id), {
            isDefault: false,
            updatedAt: serverTimestamp(),
          }).catch(() => {});
        }
      }
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `resumes/${resumeId}`);
  }
}

export async function deleteResumeDoc(resumeId: string) {
  try {
    await deleteDoc(doc(db, 'resumes', resumeId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `resumes/${resumeId}`);
  }
}

export async function updateResumeStatusByAdminDoc(
  resumeId: string,
  patch: { visibility?: string; reviewStatus?: string }
) {
  const ref = doc(db, 'resumes', resumeId);
  const cleanPatch: Record<string, any> = { updatedAt: serverTimestamp() };
  if (patch.visibility === 'Público' || patch.visibility === 'Privado') {
    cleanPatch.visibility = patch.visibility;
  }
  if (
    patch.reviewStatus === 'Disponível' ||
    patch.reviewStatus === 'Em processo' ||
    patch.reviewStatus === 'Contratado'
  ) {
    cleanPatch.reviewStatus = patch.reviewStatus;
  }
  try {
    await updateDoc(ref, cleanPatch);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `resumes/${resumeId}`);
  }
}

export async function createApplicationDoc(userId: string, data: any) {
  const jobId = clampString(data.jobId, 128);
  const appId = `${userId}_${jobId}`;
  const ref = doc(db, 'applications', appId);

  let jobTitle = clampString(data.jobTitle, 140);
  let companyName = clampString(data.companyName, 120);
  let jobOwnerUid = data.jobOwnerUid ? clampString(data.jobOwnerUid, 128) : undefined;

  if (!jobTitle || !companyName || !jobOwnerUid) {
    const jobSnap = await getDoc(doc(db, 'jobs', jobId));
    if (jobSnap.exists()) {
      const j = jobSnap.data();
      if (!jobTitle) jobTitle = clampString(j.title, 140);
      if (!companyName) companyName = clampString(j.company, 120);
      if (!jobOwnerUid && j.createdByUid) jobOwnerUid = clampString(j.createdByUid, 128);
    }
  }

  const resume = data.resume;
  const resumeSnapshot = resume
    ? stripUndefinedDeep({
        fullName: clampString(resume.fullName, 120),
        photoUrl: clampString(resume.photoUrl, 260000),
        email: clampString(resume.email, 160),
        phone: clampString(resume.phone, 30),
        city: clampString(resume.city, 80),
        neighborhood: clampString(resume.neighborhood, 80),
        desiredRole: clampString(resume.desiredRole, 120),
        experienceLevel: clampString(resume.experienceLevel, 40),
        educationLevel: clampString(resume.educationLevel, 60),
        summary: clampString(resume.summary, 2500),
        skills: clampStringArray(resume.skills, 30, 80),
        experiences: clampMapArray(resume.experiences, 15),
        education: clampMapArray(resume.education, 10),
        courses: clampMapArray(resume.courses, 15),
        languages: clampMapArray(resume.languages, 10),
        availability: clampString(resume.availability, 60),
        hasDriversLicense: clampString(resume.hasDriversLicense, 40),
        hasOwnTransport: clampString(resume.hasOwnTransport, 60),
        linkedinOrPortfolio: clampString(resume.linkedinOrPortfolio, 250),
        additionalNotes: clampString(resume.additionalNotes, 1000),
      })
    : undefined;

  const appPayload = stripUndefinedDeep({
    ownerUid: userId,
    jobId,
    jobOwnerUid,
    jobTitle: jobTitle.length >= 2 ? jobTitle : 'Vaga',
    companyName: companyName.length >= 2 ? companyName : 'Empresa',
    candidateName: clampString(data.candidateName, 120),
    candidateEmail: clampString(data.candidateEmail, 160),
    candidatePhone: clampString(data.candidatePhone, 30),
    candidateCity: clampString(data.candidateCity, 80),
    desiredRole: clampString(data.desiredRole, 120),
    summary: clampString(data.summary, 2500),
    skills: clampStringArray(data.skills, 30, 80),
    coverNote: clampString(data.coverNote, 1000),
    resumeId: data.resumeId ? clampString(data.resumeId, 128) : undefined,
    resumeSnapshot,
    screeningAnswers: Array.isArray(data.screeningAnswers)
      ? clampMapArray(data.screeningAnswers, 5)
      : undefined,
    status: 'Recebido',
    recruiterNote: '',
    appliedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  try {
    await setDoc(ref, appPayload);
    await updateDoc(doc(db, 'jobs', jobId), { applicantsCount: increment(1) }).catch(() => {});
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `applications/${appId}`);
  }

  return { ok: true, id: appId };
}

export async function updateApplicationDoc(appId: string, status: string, recruiterNote?: string) {
  const ref = doc(db, 'applications', appId);
  const payload: any = { status, updatedAt: serverTimestamp() };
  if (recruiterNote !== undefined) payload.recruiterNote = clampString(recruiterNote, 1000);
  try {
    await updateDoc(ref, payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `applications/${appId}`);
  }
}

export async function deleteApplicationDoc(appId: string) {
  try {
    await deleteDoc(doc(db, 'applications', appId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `applications/${appId}`);
  }
}

export async function inviteResumeToJobDoc(_userId: string, _payload: any) {
  return { alreadyApplied: false };
}

export async function markNotificationReadDoc(notificationId: string) {
  try {
    await updateDoc(doc(db, 'notifications', notificationId), {
      read: true,
      updatedAt: serverTimestamp(),
    });
  } catch {
    // non-fatal
  }
}

export async function markAllNotificationsReadDoc(unreadIds: string[]) {
  if (!unreadIds.length) return;
  const batch = writeBatch(db);
  for (const id of unreadIds) {
    batch.update(doc(db, 'notifications', id), { read: true, updatedAt: serverTimestamp() });
  }
  await batch.commit().catch(() => {});
}

export async function deleteNotificationDoc(notificationId: string) {
  try {
    await deleteDoc(doc(db, 'notifications', notificationId));
  } catch {
    // non-fatal
  }
}

export async function sendTestNotificationDoc(userId: string, payload: any) {
  const notifId = `notif_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const ref = doc(db, 'notifications', notifId);
  await setDoc(
    ref,
    stripUndefinedDeep({
      id: notifId,
      recipientRole: payload.targetRole === 'rh' ? 'rh' : 'candidate',
      recipientUid: payload.recipientUid || userId,
      recipientName: clampString(payload.recipientName, 120),
      recipientEmail: clampString(payload.recipientEmail, 160),
      recipientPhone: clampString(payload.recipientPhone, 30),
      actorUid: userId,
      eventType: 'system_test',
      title: clampString(payload.title, 160),
      message: clampString(payload.message, 1500),
      read: false,
      emailStatus: 'desativado',
      whatsappStatus: 'desativado',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
  );
  return notifId;
}

export async function sendCompanyApplicantNotificationDoc(payload: any) {
  const notifId = `notif_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const ref = doc(db, 'notifications', notifId);
  await setDoc(
    ref,
    stripUndefinedDeep({
      ...payload,
      id: notifId,
      read: false,
      emailStatus: payload.emailStatus || 'desativado',
      whatsappStatus: payload.whatsappStatus || 'desativado',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
  );
  return notifId;
}

export async function sendAdminNotificationsBatchDoc(
  userId: string,
  recipients: AdminNotificationRecipient[],
  notificationPayload: any
) {
  const batch = writeBatch(db);
  for (const r of recipients) {
    const newRef = doc(collection(db, 'notifications'));
    batch.set(
      newRef,
      stripUndefinedDeep({
        id: newRef.id,
        recipientRole: r.role === 'rh' ? 'rh' : 'candidate',
        recipientUid: r.uid || r.email || userId,
        recipientName: clampString(r.name, 120),
        recipientEmail: clampString(r.email, 160),
        recipientPhone: clampString(r.phone, 30),
        actorUid: userId,
        eventType: 'admin_announcement',
        title: clampString(notificationPayload.title, 160),
        message: clampString(notificationPayload.message, 1500),
        read: false,
        emailStatus: 'desativado',
        whatsappStatus: 'desativado',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
  }
  await batch.commit();
  return { sentCount: recipients.length };
}

export async function sendManualWhatsappNotification(payload: any) {
  const notifId = `notif_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const ref = doc(db, 'notifications', notifId);
  await setDoc(
    ref,
    stripUndefinedDeep({
      ...payload,
      id: notifId,
      read: false,
      emailStatus: payload.emailStatus || 'desativado',
      whatsappStatus: payload.whatsappStatus || 'enviado',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
  );
  return notifId;
}

export async function saveEmployerResumeControlDoc(
  employerOwnerUid: string,
  resumeId: string,
  patch: any
) {
  const controlId = `${patch.employerId}_${resumeId}`;
  const ref = doc(db, 'employerResumeControls', controlId);
  const existing = await getDoc(ref);

  try {
    if (!existing.exists()) {
      await setDoc(
        ref,
        stripUndefinedDeep({
          employerId: clampString(patch.employerId, 128),
          employerOwnerUid,
          resumeId: clampString(resumeId, 128),
          applicationId: patch.applicationId ? clampString(patch.applicationId, 128) : undefined,
          stage: patch.stage || 'Novo',
          note: clampString(patch.note, 1500),
          favorite: Boolean(patch.favorite),
          linkedJobId: patch.linkedJobId ? clampString(patch.linkedJobId, 128) : undefined,
          updatedByUid: employerOwnerUid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );
    } else {
      const updatePayload: Record<string, any> = {
        updatedByUid: employerOwnerUid,
        updatedAt: serverTimestamp(),
      };
      if (patch.stage !== undefined) updatePayload.stage = patch.stage;
      if (patch.note !== undefined) updatePayload.note = clampString(patch.note, 1500);
      if (patch.favorite !== undefined) updatePayload.favorite = Boolean(patch.favorite);
      if (patch.linkedJobId !== undefined) {
        updatePayload.linkedJobId = clampString(patch.linkedJobId, 128);
      }
      await updateDoc(ref, stripUndefinedDeep(updatePayload));
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `employerResumeControls/${controlId}`);
  }
}

function toIso(val: any): string {
  if (!val) return new Date().toISOString();
  if (typeof val === 'string') return val;
  if (typeof val.toDate === 'function') {
    try {
      return val.toDate().toISOString();
    } catch {
      return new Date().toISOString();
    }
  }
  if (val instanceof Date) return val.toISOString();
  return String(val);
}

export function mapEmployerResumeControlDoc(id: string, data: any) {
  return {
    ...data,
    id,
    updatedAt: toIso(data.updatedAt),
  };
}

export function mapEmployerDoc(id: string, data: any) {
  return {
    ...data,
    id,
    createdAt: toIso(data.createdAt),
    updatedAt: toIso(data.updatedAt),
  };
}

export function mapPublicCompanyDoc(id: string, data: any) {
  return {
    ...data,
    id,
    createdAt: toIso(data.createdAt),
    updatedAt: toIso(data.updatedAt),
  };
}

export function mapJobDoc(id: string, data: any) {
  return sanitizePublicJob({
    ...data,
    id,
    createdAt: toIso(data.createdAt),
    updatedAt: toIso(data.updatedAt),
  });
}

export async function repairPublishedJobsAndCompaniesByAdmin() {
  try {
    const jobsSnap = await getDocs(collection(db, 'jobs'));
    const batch = writeBatch(db);
    let dirtyCount = 0;

    for (const d of jobsSnap.docs) {
      const raw = d.data();
      const mapped = mapJobDoc(d.id, raw);
      const needsFix =
        mapped.title !== raw.title ||
        mapped.description !== raw.description ||
        mapped.category !== raw.category ||
        mapped.companySector !== raw.companySector ||
        mapped.salaryDisplay !== raw.salaryDisplay ||
        mapped.vacanciesCount !== (raw.vacanciesCount ?? 1) ||
        Boolean(mapped.isThirdPartyAnnouncement) !== Boolean(raw.isThirdPartyAnnouncement) ||
        JSON.stringify(mapped.benefits || []) !== JSON.stringify(raw.benefits || []) ||
        JSON.stringify(mapped.requirements || []) !== JSON.stringify(raw.requirements || []) ||
        JSON.stringify(mapped.responsibilities || []) !== JSON.stringify(raw.responsibilities || []);

      if (needsFix) {
        batch.update(d.ref, {
          title: mapped.title,
          category: mapped.category,
          companySector: mapped.companySector,
          salaryDisplay: mapped.salaryDisplay,
          benefits: mapped.benefits,
          description: mapped.description,
          requirements: mapped.requirements,
          responsibilities: mapped.responsibilities,
          schedule: mapped.schedule,
          vacanciesCount: mapped.vacanciesCount ?? 1,
          isThirdPartyAnnouncement: Boolean(mapped.isThirdPartyAnnouncement),
          updatedAt: serverTimestamp(),
        });
        dirtyCount++;
      }
    }

    const compSnap = await getDocs(collection(db, 'publicCompanies'));
    for (const d of compSnap.docs) {
      const raw = d.data();
      const richDesc = resolveCompanyDescription(raw.companyName || '', raw.description || '');
      if (richDesc !== (raw.description || '')) {
        batch.update(d.ref, {
          description: richDesc,
          updatedAt: serverTimestamp(),
        });
        batch.update(doc(db, 'employers', d.id), {
          description: richDesc,
          updatedAt: serverTimestamp(),
        });
        dirtyCount++;
      }
    }

    if (dirtyCount > 0) {
      await batch.commit();
      triggerPublicSeoSync();
    }
    return dirtyCount;
  } catch {
    return 0;
  }
}

export function mapCandidateDoc(id: string, data: any) {
  return {
    ...data,
    id,
    createdAt: toIso(data.createdAt),
    updatedAt: toIso(data.updatedAt),
  };
}

export function mapResumeDoc(id: string, data: any) {
  return {
    ...data,
    id,
    candidateId: data.candidateId || data.ownerUid || '',
    createdAt: toIso(data.createdAt),
    updatedAt: toIso(data.updatedAt),
  };
}

export function mapApplicationDoc(id: string, data: any) {
  return {
    ...data,
    id,
    appliedAt: toIso(data.appliedAt || data.createdAt),
    updatedAt: toIso(data.updatedAt),
  };
}

export function mapNotificationDoc(id: string, data: any) {
  return {
    ...data,
    id,
    createdAt: toIso(data.createdAt),
    updatedAt: toIso(data.updatedAt),
  };
}

function normalizeBlogCategory(raw: unknown): BlogCategory {
  if (typeof raw === 'string' && BLOG_CATEGORIES.includes(raw as BlogCategory)) {
    return raw as BlogCategory;
  }
  return 'Mercado Regional';
}

function normalizeBlogSections(raw: unknown): BlogSection[] {
  if (!Array.isArray(raw)) return [];
  const cleaned: BlogSection[] = [];
  for (const item of raw.slice(0, 15)) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const heading = clampString(obj.heading, 200).trim();
    const paragraphs = clampStringArray(obj.paragraphs, 12, 2000);
    const bullets = clampStringArray(obj.bullets, 15, 300);
    if (!heading && paragraphs.length === 0 && bullets.length === 0) continue;
    cleaned.push({
      heading: heading || 'Seção',
      paragraphs,
      ...(bullets.length > 0 ? { bullets } : {}),
    });
  }
  return cleaned;
}

function normalizeBlogFaq(raw: unknown): BlogFaqItem[] {
  if (!Array.isArray(raw)) return [];
  const cleaned: BlogFaqItem[] = [];
  for (const item of raw.slice(0, 15)) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const question = clampString(obj.question, 240).trim();
    const answer = clampString(obj.answer, 1500).trim();
    if (!question || !answer) continue;
    cleaned.push({ question, answer });
  }
  return cleaned;
}

function normalizeBlogCoverImage(raw: unknown): string {
  const trimmed = clampString(raw, 260000).trim();
  if (!trimmed) return '';
  if (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/') ||
    /^data:image\/(png|jpeg|jpg|webp|gif);base64,[a-z0-9+/=\s]+$/i.test(trimmed)
  ) {
    return trimmed;
  }
  return '';
}

export function mapBlogPostDoc(id: string, data: any): BlogArticle {
  const coverImage = normalizeBlogCoverImage(data.coverImage);
  return {
    slug: clampString(data.slug || id, 128),
    title: clampString(data.title, 200),
    excerpt: clampString(data.excerpt, 600),
    category: normalizeBlogCategory(data.category),
    author: clampString(data.author || 'Equipe Editorial RH Olímpia', 100),
    ...(coverImage ? { coverImage } : {}),
    readingTime: clampString(data.readingTime || '5 min de leitura', 40),
    publishedAt: clampString(data.publishedAt || new Date().toISOString().slice(0, 10), 30),
    updatedAt: clampString(data.updatedAt || new Date().toISOString().slice(0, 10), 30),
    keywords: clampStringArray(data.keywords, 15, 80),
    sections: normalizeBlogSections(data.sections),
    faq: normalizeBlogFaq(data.faq),
    published: data.published !== false,
    isCloudSaved: true,
    cloudUpdatedAt: data.updatedTimestamp ? toIso(data.updatedTimestamp) : undefined,
    hasFaqField: Array.isArray(data.faq),
  };
}

export function isFirestoreQuotaError(err: unknown): boolean {
  const code =
    err && typeof err === 'object' && 'code' in err ? String((err as { code?: unknown }).code) : '';
  const msg = err instanceof Error ? err.message : String(err ?? '');
  const lower = `${code} ${msg}`.toLowerCase();
  return (
    code === 'resource-exhausted' ||
    lower.includes('resource-exhausted') ||
    lower.includes('quota exceeded')
  );
}

function isDocNotFoundError(err: unknown): boolean {
  const code =
    err && typeof err === 'object' && 'code' in err ? String((err as { code?: unknown }).code) : '';
  const msg = err instanceof Error ? err.message : String(err ?? '');
  return code === 'not-found' || msg.toLowerCase().includes('no document to update');
}

export async function saveBlogPostDoc(
  actorUid: string,
  payload: Omit<BlogArticle, 'isCloudSaved'>
): Promise<BlogArticle> {
  const cleanSlug = slugifyBlogTitle(payload.slug || payload.title);
  const title = clampString(payload.title, 200).trim();
  const excerpt = clampString(payload.excerpt, 600).trim();
  const category = normalizeBlogCategory(payload.category);
  const author = clampString(payload.author || 'Equipe Editorial RH Olímpia', 100).trim();
  const coverImage = normalizeBlogCoverImage(payload.coverImage);
  const readingTime = clampString(payload.readingTime || '5 min de leitura', 40).trim();
  const todayIso = new Date().toISOString().slice(0, 10);
  const publishedAt = clampString(payload.publishedAt || todayIso, 30).trim();
  const updatedAt = clampString(todayIso, 30);
  const keywords = clampStringArray(payload.keywords, 15, 80);
  const sections = normalizeBlogSections(payload.sections);
  const faq = normalizeBlogFaq(payload.faq);
  const published = payload.published !== false;

  const normalizedTitle = title.length >= 4 ? title : 'Novo Artigo RH Olímpia';
  const normalizedExcerpt =
    excerpt.length >= 10 ? excerpt : 'Guia prático publicado no portal RH Olímpia.';
  const normalizedAuthor = author.length >= 2 ? author : 'Equipe Editorial RH Olímpia';
  const normalizedReadingTime = readingTime.length >= 2 ? readingTime : '5 min de leitura';
  const normalizedPublishedAt = publishedAt.length >= 8 ? publishedAt : todayIso;

  const ref = doc(db, 'blogPosts', cleanSlug);
  let opType: OperationType = OperationType.UPDATE;

  try {
    try {
      await updateDoc(
        ref,
        stripUndefinedDeep({
          title: normalizedTitle,
          excerpt: normalizedExcerpt,
          category,
          author: normalizedAuthor,
          coverImage,
          readingTime: normalizedReadingTime,
          publishedAt: normalizedPublishedAt,
          updatedAt,
          keywords,
          sections,
          faq,
          published,
          updatedTimestamp: serverTimestamp(),
        })
      );
    } catch (updateErr) {
      if (!isDocNotFoundError(updateErr)) {
        throw updateErr;
      }
      opType = OperationType.CREATE;
      await setDoc(
        ref,
        stripUndefinedDeep({
          slug: cleanSlug,
          title: normalizedTitle,
          excerpt: normalizedExcerpt,
          category,
          author: normalizedAuthor,
          coverImage,
          readingTime: normalizedReadingTime,
          publishedAt: normalizedPublishedAt,
          updatedAt,
          keywords,
          sections,
          faq,
          published,
          createdByUid: actorUid,
          createdTimestamp: serverTimestamp(),
          updatedTimestamp: serverTimestamp(),
        })
      );
    }
  } catch (err) {
    handleFirestoreError(err, opType, `blogPosts/${cleanSlug}`);
  }

  triggerPublicSeoSync();

  return {
    slug: cleanSlug,
    title: normalizedTitle,
    excerpt: normalizedExcerpt,
    category,
    author: normalizedAuthor,
    ...(coverImage ? { coverImage } : {}),
    readingTime: normalizedReadingTime,
    publishedAt: normalizedPublishedAt,
    updatedAt,
    keywords,
    sections,
    faq,
    published,
    isCloudSaved: true,
    cloudUpdatedAt: new Date().toISOString(),
    hasFaqField: true,
  };
}

export async function deleteBlogPostDoc(slug: string): Promise<void> {
  const cleanSlug = slugifyBlogTitle(slug);
  const ref = doc(db, 'blogPosts', cleanSlug);
  try {
    await deleteDoc(ref);
    triggerPublicSeoSync();
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `blogPosts/${cleanSlug}`);
  }
}

function triggerPublicSeoSync(): void {
  if (typeof window === 'undefined') return;
  void fetch('/api/sitemap/revalidate', { method: 'POST' }).catch(() => {});
}
