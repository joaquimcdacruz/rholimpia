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

