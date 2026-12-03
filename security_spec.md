# Security Specification & Payload-First Verification

## 1. Data Invariants
1. **Strict Ownership of Candidate PII**: A document in `candidates/{candidateId}` can only be read, created, or updated by the Firebase Auth user whose `uid === candidateId` (`email_verified == true`), or read/deleted by a verified RH Admin (`isAdmin()`).
2. **Scoped Resumes**: Every `resumes/{resumeId}` document must declare `ownerUid == request.auth.uid` and `candidateId == request.auth.uid` upon creation. Candidates can only read (`get` and `list`) or mutate resumes where `resource.data.ownerUid == request.auth.uid`. Blanket listing of resumes is only permitted for verified RH Admins (`isAdmin()`).
3. **Referential & State Integrity on Applications**: An `applications/{applicationId}` document cannot be created unless the referenced `/jobs/{jobId}` document exists and has `status == 'Ativa'`. Non-admin candidates must create applications with `ownerUid == request.auth.uid`, `status == 'Recebido'`, and `recruiterNote == ''`. Only RH Admins can modify `status` or `recruiterNote`.
4. **RH-Only Collections**: `employers`, `employerResumeControls`, and `jobs` writes are strictly restricted to verified RH Admins (`isAdmin()`). Only `jobs` with `status == 'Ativa'` are publicly readable.
5. **No Self-Assigned Admin Escalation**: `admins/{adminId}` can only be created, updated, or deleted by an existing verified RH Admin (`isAdmin()`). The runtime owner account (`joaquimcdacruz@gmail.com` with `email_verified == true`) acts as the bootstrapped root admin.
6. **Temporal & Structural Integrity**: All `createdAt` / `appliedAt` and `updatedAt` timestamps must match `request.time`. Creation timestamps and `ownerUid` fields are immutable on updates. All document IDs match `^[a-zA-Z0-9_-]+$` (`<= 128` chars) and all strings/arrays enforce strict upper bounds.

## 2. The "Dirty Dozen" Adversarial Payloads (Must All Return PERMISSION_DENIED)
1. **Shadow Field Injection on Resume Create**: Including `"isAdmin": true` or `"ghostField": "x"` in `resumes/{resumeId}` -> rejected by `keys().hasOnly(...)`.
2. **Email Spoofing Admin Bypass**: Authenticating with `email: "joaquimcdacruz@gmail.com"` and `email_verified: false` to read `resumes` or write `jobs` -> rejected by `email_verified == true`.
3. **PII Blanket Scrape on Candidates**: Authenticated User B attempting `getDocs(collection(db, 'candidates'))` or `getDoc(doc(db, 'candidates', userA.uid))` -> rejected by owner-scoped `get` and admin-only `list`.
4. **Cross-Tenant Resume Hijack**: Authenticated User B querying `getDocs(collection(db, 'resumes'))` without `where('ownerUid', '==', userB.uid)` -> rejected by `resource.data.ownerUid == request.auth.uid`.
5. **Candidate Self-Promotion in `/admins/{uid}`**: Authenticated candidate attempting `setDoc(doc(db, 'admins', uid), ...)` -> rejected by `isAdmin()`.
6. **Fake Identity Spoofing on Resume Create**: User B creating `resumes/{id}` with `ownerUid: userA.uid` -> rejected by `incoming().ownerUid == request.auth.uid`.
7. **Orphaned or Inactive Job Application**: Candidate creating `applications/{id}` with `jobId: "nonexistent-job"` or pointing to a `Pausada`/`Encerrada` job -> rejected by `exists(...) && get(...).data.status == 'Ativa'`.
8. **Application Status Tampering**: Candidate creating or updating their own application with `status: "Selecionado"` or `recruiterNote: "Aprovado"` -> rejected by create invariant (`status == 'Recebido'`) and admin-only `update`.
9. **Path Variable ID Poisoning**: Attempting `setDoc(doc(db, 'resumes', 'a'.repeat(300)), ...)` or ID containing `$` / spaces -> rejected by `isValidId(resumeId)`.
10. **Denial-of-Wallet Oversized String**: Sending `summary` with `10,000` characters or `skills` with `100` items -> rejected by `.size() <= 2500` and `skills.size() <= 30`.
11. **Timestamp Forgery**: Sending `createdAt: Timestamp.fromDate(new Date(0))` instead of `serverTimestamp()` -> rejected by `incoming().createdAt == request.time`.
12. **Unauthenticated Job Write**: Anonymous/unauthenticated visitor attempting to create or delete `/jobs/{jobId}` -> rejected by `isAdmin()`.
