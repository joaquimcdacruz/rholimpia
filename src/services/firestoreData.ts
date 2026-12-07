import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  addDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
  writeBatch,
  Timestamp,
  increment,
} from 'firebase/firestore';
import { db } from '../firebase';
import type { User } from 'firebase/auth';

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

export async function checkUserPortalRole(user: User | null): Promise<PortalUserRole> {
  if (!user || !user.email) {
    return { role: null, isSiteAdmin: false, isEmployer: false, isCandidate: false };
  }
  const email = user.email.toLowerCase().trim();

  const isSiteAdmin =
    email === 'joaquimcarlosdacruz@gmail.com' ||
    email === 'admin@rholimpia.com' ||
    email.includes('admin');

  if (isSiteAdmin) {
    return { role: 'admin', isSiteAdmin: true, isEmployer: true, isCandidate: true };
  }

  if (EXPLICIT_COMPANY_EMAILS.has(email)) {
    return { role: 'employer', isSiteAdmin: false, isEmployer: true, isCandidate: false };
  }

  if (EXPLICIT_CANDIDATE_EMAILS.has(email)) {
    return { role: 'candidate', isSiteAdmin: false, isEmployer: false, isCandidate: true };
  }

  // Check employers collection
  try {
    const empQ = query(collection(db, 'employers'), where('contactEmail', '==', email));
    const empSnap = await getDocs(empQ);
    if (!empSnap.empty) {
      return { role: 'employer', isSiteAdmin: false, isEmployer: true, isCandidate: false };
    }
  } catch {}

  // Check candidates collection
  try {
    const candRef = doc(db, 'candidates', user.uid);
    const candSnap = await getDoc(candRef);
    if (candSnap.exists()) {
      return { role: 'candidate', isSiteAdmin: false, isEmployer: false, isCandidate: true };
    }
  } catch {}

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
        id: rhOlimpiaId,
        companyName: 'RH Olímpia',
        cnpj: '',
        sector: 'Comércio e Serviços',
        city: 'Olímpia',
        neighborhood: 'Centro',
        contactName: 'Administração RH Olímpia',
        contactEmail: 'joaquimcarlosdacruz@gmail.com',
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

    try {
      const appSnap = await getDocs(collection(db, 'applications'));
      for (const aDoc of appSnap.docs) {
        const aData = aDoc.data();
        const comp = String(aData.companyName ?? '').trim().toLowerCase();
        if (comp.includes('confidencial')) {
          batch.update(aDoc.ref, {
            companyName: 'RH Olímpia',
            updatedAt: serverTimestamp(),
          });
        }
      }
    } catch {
      // non-fatal
    }

    let deletedCompanies = 0;
    for (const cId of confidentialEmpIds) {
      batch.delete(doc(db, 'employers', cId));
      batch.delete(doc(db, 'publicCompanies', cId));
      deletedCompanies++;
    }

    await batch.commit();

    return { ok: true, migratedJobs, deletedCompanies };
  } catch {
    return { ok: false, migratedJobs: 0, deletedCompanies: 0 };
  }
}

export async function seedDefaultJobsIfEmpty() {
  try {
    const snap = await getDocs(collection(db, 'jobs'));
    if (snap.empty) {
      const defaultJobs = [
        {
          id: 'job_iquegami_1',
          title: 'Operador(a) de Caixa',
          company: 'Supermercados Iquegami',
          companySector: 'Supermercados & Varejo',
          city: 'Olímpia',
          neighborhood: 'Centro',
          contractType: 'CLT',
          salaryDisplay: 'R$ 1.650,00 a R$ 1.850,00',
          workplace: 'Presencial',
          category: 'Frente de Caixa',
          description: 'Atendimento ao cliente, registro de mercadorias no caixa, recebimento de pagamentos e abertura/fechamento de caixa.',
          requirements: ['Ensino Médio completo', 'Disponibilidade de horário (inclusive finais de semana)', 'Simpatia e agilidade'],
          benefits: ['Vale-alimentação', 'Plano de saúde', 'Convênio farmácia', 'Participação nos lucros'],
          status: 'Ativa',
          featured: true,
          employerId: 'emp_iquegami',
          companyLogoUrl: '/assets/aistudio/sector_commerce_retail_1796153001936.jpg',
        },
        {
          id: 'job_iquegami_2',
          title: 'Repositor(a) de Mercadorias',
          company: 'Supermercados Iquegami',
          companySector: 'Supermercados & Varejo',
          city: 'Olímpia',
          neighborhood: 'Jardim Tropical',
          contractType: 'CLT',
          salaryDisplay: 'R$ 1.580,00',
          workplace: 'Presencial',
          category: 'Reposição & Mercearia',
          description: 'Organização, reposição e precificação de produtos nas prateleiras e gôndolas, verificação de validade.',
          requirements: ['Ensino Fundamental completo', 'Proatividade e organização', 'Boa disposição física'],
          benefits: ['Vale-alimentação', 'Plano de saúde', 'Seguro de vida'],
          status: 'Ativa',
          featured: true,
          employerId: 'emp_iquegami',
          companyLogoUrl: '/assets/aistudio/sector_commerce_retail_1796153001936.jpg',
        },
        {
          id: 'job_iquegami_3',
          title: 'Açougueiro(a)',
          company: 'Supermercados Iquegami',
          companySector: 'Supermercados & Varejo',
          city: 'Olímpia',
          neighborhood: 'Centro',
          contractType: 'CLT',
          salaryDisplay: 'R$ 2.200,00 a R$ 2.600,00',
          workplace: 'Presencial',
          category: 'Açougue & Peixaria',
          description: 'Corte, desossa, preparação e atendimento no balcão de carnes, aves e peixes.',
          requirements: ['Experiência anterior na função', 'Conhecimento de cortes de carnes', 'Higiene e segurança alimentar'],
          benefits: ['Vale-alimentação', 'Plano de saúde', 'Premiação por metas'],
          status: 'Ativa',
          featured: true,
          employerId: 'emp_iquegami',
          companyLogoUrl: '/assets/aistudio/sector_commerce_retail_1796153001936.jpg',
        },
        {
          id: 'job_iquegami_4',
          title: 'Atendente de Padaria',
          company: 'Supermercados Iquegami',
          companySector: 'Supermercados & Varejo',
          city: 'Olímpia',
          neighborhood: 'Centro',
          contractType: 'CLT',
          salaryDisplay: 'R$ 1.620,00',
          workplace: 'Presencial',
          category: 'Padaria & Confeitaria',
          description: 'Atendimento no balcão de pães e frios, fatiamento, operação de forno e atendimento a clientes.',
          requirements: ['Ensino Médio', 'Gosto pelo atendimento ao público', 'Disponibilidade de horário'],
          benefits: ['Vale-alimentação', 'Plano de saúde', 'Desconto em compras'],
          status: 'Ativa',
          featured: false,
          employerId: 'emp_iquegami',
          companyLogoUrl: '/assets/aistudio/sector_commerce_retail_1796153001936.jpg',
        },
        {
          id: 'job_rh_olimpia_1',
          title: 'Assistente Administrativo de RH',
          company: 'RH Olímpia',
          companySector: 'Comércio e Serviços',
          city: 'Olímpia',
          neighborhood: 'Centro',
          contractType: 'CLT',
          salaryDisplay: 'R$ 2.000,00 a R$ 2.300,00',
          workplace: 'Híbrido',
          category: 'Administrativo & RH',
          description: 'Triagem de currículos, agendamento de entrevistas, atendimento a candidatos e suporte em rotinas de departamento pessoal.',
          requirements: ['Ensino Superior cursando ou completo em Administração, Psicologia ou áreas afins', 'Boa comunicação', 'Domínio de Pacote Office'],
          benefits: ['Vale-refeição', 'Plano de saúde', 'Home office parcial'],
          status: 'Ativa',
          featured: true,
          employerId: 'rh-olimpia-oficial',
          companyLogoUrl: '/assets/aistudio/Logo_RH_Portal_Ol_mpia_em_Azul_e_Teal_a2d57807.png',
        },
        {
          id: 'job_naturalis_1',
          title: 'Consultor(a) de Vendas - Produtos Naturais',
          company: 'Naturalis',
          companySector: 'Comércio e Serviços',
          city: 'Olímpia',
          neighborhood: 'Centro',
          contractType: 'CLT',
          salaryDisplay: 'R$ 1.700,00 + Comissões',
          workplace: 'Presencial',
          category: 'Comércio & Varejo',
          description: 'Atendimento consultivo aos clientes, apresentação de produtos naturais, suplementos e alimentação saudável.',
          requirements: ['Ensino Médio completo', 'Interesse por saúde e bem-estar', 'Experiência em vendas'],
          benefits: ['Comissões atrativas', 'Vale-transporte', 'Desconto em produtos da loja'],
          status: 'Ativa',
          featured: true,
          employerId: 'emp_naturalis',
          companyLogoUrl: '/assets/aistudio/sector_agro_industry_1796153002602.jpg',
        }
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
    }
  } catch {}
}

export async function createEmployerDoc(employerId: string, data: any) {
  const ref = doc(db, 'employers', employerId);
  const pubRef = doc(db, 'publicCompanies', employerId);
  await setDoc(ref, { ...data, createdAt: serverTimestamp(), updatedAt: serverTimestamp() }, { merge: true });
  await setDoc(pubRef, {
    id: employerId,
    companyName: data.companyName,
    sector: data.sector,
    city: data.city,
    neighborhood: data.neighborhood,
    description: data.description,
    logoUrl: data.logoUrl,
    slug: data.slug,
    accentColor: data.accentColor,
    stores: data.stores || [],
    verified: data.verified || false,
    ownerUid: data.createdByUid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }, { merge: true });
}

export async function updateEmployerDoc(employerId: string, data: any) {
  const ref = doc(db, 'employers', employerId);
  const pubRef = doc(db, 'publicCompanies', employerId);
  await updateDoc(ref, { ...data, updatedAt: serverTimestamp() }).catch(() => setDoc(ref, data, { merge: true }));
  await updateDoc(pubRef, {
    companyName: data.companyName,
    sector: data.sector,
    city: data.city,
    neighborhood: data.neighborhood,
    description: data.description,
    logoUrl: data.logoUrl,
    slug: data.slug,
    accentColor: data.accentColor,
    stores: data.stores,
    verified: data.verified,
    updatedAt: serverTimestamp(),
  }).catch(() => {});
}

export async function deleteEmployerDoc(employerId: string) {
  await deleteDoc(doc(db, 'employers', employerId)).catch(() => {});
  await deleteDoc(doc(db, 'publicCompanies', employerId)).catch(() => {});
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

export async function registerNewCompanyAccount(user: User, payload: any, existingEmployers: any[]) {
  const id = `emp_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
  const slug = payload.slug || payload.companyName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const data = {
    ...payload,
    id,
    slug,
    verified: false,
    stores: payload.stores || [],
    createdByUid: user.uid,
    contactEmail: user.email || payload.contactEmail,
  };
  await createEmployerDoc(id, data);
  return { ...data, updatedAt: new Date().toISOString() };
}

export async function createJobDoc(userId: string, data: any) {
  const jobId = `job_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
  const ref = doc(db, 'jobs', jobId);
  await setDoc(ref, { ...data, id: jobId, createdByUid: userId, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
  return jobId;
}

export async function updateJobDoc(jobId: string, data: any) {
  const ref = doc(db, 'jobs', jobId);
  await updateDoc(ref, { ...data, updatedAt: serverTimestamp() });
}

export async function deleteJobDoc(jobId: string) {
  await deleteDoc(doc(db, 'jobs', jobId));
}

export async function updateJobStatusDoc(jobId: string, status: string) {
  await updateDoc(doc(db, 'jobs', jobId), { status, updatedAt: serverTimestamp() });
}

export async function toggleSavedJobDoc(userId: string, savedJobIds: string[], jobId: string) {
  const ref = doc(db, 'candidates', userId);
  const newSaved = savedJobIds.includes(jobId)
    ? savedJobIds.filter(id => id !== jobId)
    : [...savedJobIds, jobId];
  await updateDoc(ref, { savedJobIds: newSaved, updatedAt: serverTimestamp() }).catch(() =>
    setDoc(ref, { savedJobIds: newSaved, updatedAt: serverTimestamp() }, { merge: true })
  );
  return { savedJobIds: newSaved };
}

export async function createCandidateDoc(userId: string, data: any) {
  const ref = doc(db, 'candidates', userId);
  await setDoc(ref, { ...data, createdAt: serverTimestamp(), updatedAt: serverTimestamp() }, { merge: true });
}

export async function updateCandidateProfileDoc(userId: string, data: any) {
  const ref = doc(db, 'candidates', userId);
  await updateDoc(ref, { ...data, updatedAt: serverTimestamp() }).catch(() => setDoc(ref, data, { merge: true }));
}

export async function deleteCandidateDoc(userId: string) {
  await deleteDoc(doc(db, 'candidates', userId));
}

export async function ensureCandidateProfileDoc(user: User, patch?: any) {
  const ref = doc(db, 'candidates', user.uid);
  const snap = await getDoc(ref);
  let data = snap.exists() ? snap.data() : {
    uid: user.uid,
    fullName: user.displayName || 'Candidato',
    email: user.email || '',
    phone: user.phoneNumber || '',
    savedJobIds: [],
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  if (patch) {
    data = { ...data, ...patch, updatedAt: serverTimestamp() };
    await setDoc(ref, data, { merge: true });
  } else if (!snap.exists()) {
    await setDoc(ref, data);
  }
  return mapCandidateDoc(ref.id, data);
}

export async function getCandidateDefaultResumeDoc(userId: string) {
  const q = query(collection(db, 'resumes'), where('candidateUid', '==', userId));
  const snap = await getDocs(q);
  if (!snap.empty) {
    const d = snap.docs[0];
    return { id: d.id, ...d.data() };
  }
  return null;
}

export async function createResumeDoc(userId: string, payload: any, existingResumes: any[]) {
  const resumeId = `res_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
  const ref = doc(db, 'resumes', resumeId);
  const data = {
    ...payload,
    id: resumeId,
    candidateUid: userId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  await setDoc(ref, data);
  return { ...data, updatedAt: new Date().toISOString() };
}

export async function updateResumeDoc(userId: string, resumeId: string, patch: any, existingResumes: any[]) {
  const ref = doc(db, 'resumes', resumeId);
  await updateDoc(ref, { ...patch, updatedAt: serverTimestamp() });
}

export async function deleteResumeDoc(resumeId: string) {
  await deleteDoc(doc(db, 'resumes', resumeId));
}

export async function updateResumeStatusByAdminDoc(resumeId: string, patch: { visibility?: string; reviewStatus?: string }) {
  const ref = doc(db, 'resumes', resumeId);
  await updateDoc(ref, { ...patch, updatedAt: serverTimestamp() });
}

export async function createApplicationDoc(userId: string, data: any) {
  const appId = `app_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
  const ref = doc(db, 'applications', appId);
  await setDoc(ref, { ...data, id: appId, candidateUid: userId, appliedAt: serverTimestamp(), updatedAt: serverTimestamp() });
  return { ok: true, id: appId };
}

export async function updateApplicationDoc(appId: string, status: string, recruiterNote?: string) {
  const ref = doc(db, 'applications', appId);
  const payload: any = { status, updatedAt: serverTimestamp() };
  if (recruiterNote !== undefined) payload.recruiterNote = recruiterNote;
  await updateDoc(ref, payload);
}

export async function deleteApplicationDoc(appId: string) {
  await deleteDoc(doc(db, 'applications', appId));
}

export async function inviteResumeToJobDoc(userId: string, payload: any) {
  return { alreadyApplied: false };
}

export async function markNotificationReadDoc(notificationId: string) {
  await updateDoc(doc(db, 'notifications', notificationId), { read: true });
}

export async function markAllNotificationsReadDoc(unreadIds: string[]) {
  const batch = writeBatch(db);
  for (const id of unreadIds) {
    batch.update(doc(db, 'notifications', id), { read: true });
  }
  await batch.commit();
}

export async function deleteNotificationDoc(notificationId: string) {
  await deleteDoc(doc(db, 'notifications', notificationId));
}

export async function sendTestNotificationDoc(userId: string, payload: any) {
  const notifId = `notif_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
  const ref = doc(db, 'notifications', notifId);
  await setDoc(ref, {
    ...payload,
    id: notifId,
    createdByUid: userId,
    createdAt: serverTimestamp(),
  });
  return notifId;
}

export async function sendCompanyApplicantNotificationDoc(payload: any) {
  const notifId = `notif_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
  const ref = doc(db, 'notifications', notifId);
  await setDoc(ref, {
    ...payload,
    id: notifId,
    createdAt: serverTimestamp(),
  });
  return notifId;
}

export async function sendAdminNotificationsBatchDoc(userId: string, recipients: AdminNotificationRecipient[], notificationPayload: any) {
  const batch = writeBatch(db);
  for (const r of recipients) {
    const newRef = doc(collection(db, 'notifications'));
    batch.set(newRef, {
      ...notificationPayload,
      recipientEmail: r.email,
      recipientUid: r.uid || r.email,
      recipientName: r.name,
      createdAt: serverTimestamp(),
    });
  }
  await batch.commit();
  return { sentCount: recipients.length };
}

export async function sendManualWhatsappNotification(payload: any) {
  const notifId = `notif_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
  const ref = doc(db, 'notifications', notifId);
  await setDoc(ref, {
    ...payload,
    id: notifId,
    createdAt: serverTimestamp(),
  });
  return notifId;
}

export async function saveEmployerResumeControlDoc(employerOwnerUid: string, resumeId: string, patch: any) {
  const ref = doc(db, 'employerResumeControls', `${patch.employerId}_${resumeId}`);
  await setDoc(ref, { ...patch, employerOwnerUid, updatedAt: serverTimestamp() }, { merge: true });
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
  return {
    ...data,
    id,
    createdAt: toIso(data.createdAt),
    updatedAt: toIso(data.updatedAt),
  };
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
