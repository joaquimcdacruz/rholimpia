# Security Specification & Payload-First Verification (Portal RH Olímpia)

## 1. Data Invariants & Role Separation
1. **Exclusive Site Administrator**: Only `joaquimcdacruz@gmail.com` with `request.auth.token.email_verified == true` satisfies `isSiteAdmin()`. Only `isSiteAdmin()` can access `/admins`, list all candidates/resumes/employers/applications, verify or delete companies, and send global/broadcast notifications.
2. **Verified Email Gate**: Every non-public read (`candidates`, `resumes`, `applications`, `employers`, `employerUsers`, `employerResumeControls`, `notifications`) and every write operation across all collections requires `request.auth.token.email_verified == true` (`isVerifiedUser()`).
3. **Strict Mutual Exclusion Between Companies and Candidates**:
   - Registered companies (`isEmployerAccount()` via `/employerUsers/{uid}`) cannot create or read `/candidates` or `/resumes`, cannot submit job applications as a candidate, and cannot delete `/employers` or `/publicCompanies`.
   - Registered candidates (`isCandidateAccount()` via `/candidates/{uid}`) cannot register `/employers` or `/employerUsers`, cannot create/edit/delete `/jobs`, and cannot create `/resumes` without an existing `/candidates/{uid}` profile.
4. **Private Resumes & Scoped Candidate PII**:
   - `candidates/{candidateId}` can only be read or mutated by `request.auth.uid == candidateId` (non-company) or `isSiteAdmin()`.
   - `resumes/{resumeId}` can only be read (`get`/`list`), created, updated, or deleted by the candidate whose `ownerUid == request.auth.uid` (or `isSiteAdmin()`). Companies cannot list or query `/resumes`.
5. **Referential & State Integrity on Applications**:
   - Candidate `applications/{applicationId}` creation requires an active job (`/jobs/{jobId}` with `status == 'Ativa'`), a real owned resume (`/resumes/{resumeId}` with `ownerUid == request.auth.uid`), `status == 'Recebido'`, and `recruiterNote == ''`.
   - Companies can only read/update applications where `jobOwnerUid == request.auth.uid`, and can only create linked applications from an existing `sourceApplicationId` already owned by that company (`jobOwnerUid == request.auth.uid`).
6. **Company Isolation on Jobs, Kanban Controls & Notifications**:
   - Companies can only create/edit/delete `/jobs` where `createdByUid == request.auth.uid`, cannot self-verify (`companyVerified`), cannot tamper with `applicantsCount`/`viewsCount`, and must preserve `featured == (planTier != 'Gratuito')`.
   - `employerResumeControls/{controlId}` can only be created/updated by the owning company (`employerOwnerUid == request.auth.uid`) for a valid application submitted to that company (`jobOwnerUid == request.auth.uid`) and an owned `linkedJobId`.
   - Company-initiated `notifications` (`application_status`, `resume_stage`, `resume_invited`) must reference an existing `relatedApplicationId` owned by that company (`jobOwnerUid == request.auth.uid`) and targeting the applicant (`ownerUid == recipientUid`).

## 2. Adversarial Payloads ("Dirty Dozen" — Must All Return PERMISSION_DENIED)
1. **Shadow Field Injection on Resume Create**: Adding unapproved key `isAdmin: true` to `resumes/{resumeId}` -> rejected by `keys().hasOnly(...)`.
2. **Unverified Email Bypass**: Calling with `email_verified: false` (even with admin email) to read `resumes` or mutate any collection -> rejected by `isVerifiedUser()`.
3. **Cross-Role Escalation (Candidate -> Employer)**: Candidate account with `/candidates/{uid}` attempting to create `/employers/{empId}` or `/employerUsers/{uid}` -> rejected by `!isCandidateAccount()`.
4. **Cross-Role Escalation (Company -> Resume/Candidate)**: Company account in `/employerUsers/{uid}` attempting to create `/resumes/{id}` or `/candidates/{uid}` -> rejected by `!isEmployerAccount()`.
5. **Orphaned Resume Role-Bypass**: Authenticated user without `/candidates/{uid}` attempting `setDoc` on `/resumes/{id}` before escalating to employer -> rejected by `isCandidateAccount()`.
6. **Cross-Tenant Company Showcase Hijack**: Company A attempting to create/update `publicCompanies/{companyBId}` or set `verified: true` -> rejected by `createdByUid`/`ownerUid` and `isSiteAdmin()` checks.
7. **Job Metric & Plan Tampering**: Company updating `applicantsCount`, `viewsCount`, `companyVerified: true`, or `featured: true` with `planTier: 'Gratuito'` -> rejected by `affectedKeys().hasOnly(...)` and `featured == (planTier != 'Gratuito')`.
8. **Application Without Resume or to Inactive Job**: Candidate submitting `applications/{id}` without `resumeId`, with someone else's `resumeId`, or pointing to a `Pausada`/`Encerrada` job -> rejected by `exists()/get()` checks.
9. **Unauthorized Resume Triage (`employerResumeControls`)**: Company A creating/updating `employerResumeControls` for a candidate who never applied to Company A or linking to Company B's `linkedJobId` -> rejected by `isControlMatchingApplication()` and `isOwnedJob()`.
10. **Unauthorized Notification Broadcast**: Company or candidate attempting to create `admin_announcement` or notify a candidate who did not apply to their jobs -> rejected by `notifications` `create` rules.
11. **Oversized Payload / Path Poisoning (Denial-of-Wallet)**: Document ID > 128 chars or with invalid characters, `summary` > 2500 chars, or `skills` > 30 items -> rejected by `isValidId()` and strict size bounds.
12. **Client Timestamp Forgery**: Sending `createdAt` or `updatedAt` != `serverTimestamp()` -> rejected by `== request.time`.
