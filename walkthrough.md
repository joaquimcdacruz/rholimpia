# Security Summary

**Reviewed Files**: 14 (`firestore.rules`, `firebase-blueprint.json`, `src/services/firestoreData.ts`, `src/services/notificationsClient.ts`, `src/App.tsx`, `src/components/EmployerAreaView.tsx`, `src/components/ContactView.tsx`, `src/components/CompanyRegistrationModal.tsx`, `src/components/LgpdConsentBanner.tsx`, `server/notifications.ts`, `server/apiApp.ts`, `server/auth.ts`, `server/sitemap.ts`, `vite.config.ts`)
**Issues Resolved**: 9

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| Unverified Email Gate | `firestore.rules` | 31 | Non-admin rules (`isOwner`, `isEmployerAccount`, `isCandidateAccount`, and collection read/write blocks) checked `isSignedIn()` without enforcing `email_verified == true`. | Medium | Fixed | Updated identity helpers and all non-public reads and writes to require `isVerifiedUser()` (`request.auth.token.email_verified == true`). |
| Orphaned Resume Escalation | `firestore.rules` | 813 | Non-admin users could create `/resumes/{id}` without first creating `/candidates/{uid}`, leaving `!isCandidateAccount()` true and allowing subsequent company escalation. | High | Fixed | Required `isCandidateAccount() && !isEmployerAccount()` on non-admin `resumes` creation and updates, and required an owned `resumeId` on candidate `applications` creation. |
| Foreign Job / Resume Linking | `firestore.rules` | 992 | `employerResumeControls` creation checked `applicationId` ownership without verifying `resumeId` consistency or that `linkedJobId` belonged to the company. | Medium | Fixed | Added `isControlMatchingApplication()` and `isOwnedJob()` checks on creation and `linkedJobId` updates. |
| Job Metric & Plan Integrity | `firestore.rules` | 663 | Companies could potentially alter `applicantsCount`/`viewsCount` on updates or mark `'Gratuito'` jobs as `featured: true`. | Low | Fixed | Removed `applicantsCount` and `viewsCount` from company-mutable keys and enforced `featured == (planTier != 'Gratuito')`. |
| Multi-Company & Delete Bypass | `firestore.rules` | 944 | A company could create extra `/employers` or `/publicCompanies` documents or delete its `/employers` doc leaving `/employerUsers/{uid}` orphaned. | Medium | Fixed | Restricted company creation to non-candidate, non-employer accounts (or site admin), linked `publicCompanies` creation to an owned `/employers` record, and restricted deletion to `isSiteAdmin()`. |
| Unscoped Self-Notification | `firestore.rules` | 1104 | The candidate self-receipt branch on `notifications` creation did not verify a matching `relatedApplicationId`. | Low | Fixed | Required an existing `relatedApplicationId` owned by `request.auth.uid` on that branch. |
| Server Email Verification | `server/notifications.ts` | 90 | `checkCallerIsRhAdmin()` validated `employerUsers/{uid}` without checking `caller.emailVerified` and `VALID_EVENT_TYPES` lacked `'admin_announcement'`. | Medium | Fixed | Enforced `if (!caller.emailVerified) return false;` in `checkCallerIsRhAdmin()` and synced `VALID_EVENT_TYPES`. |
| Pre-Checked LGPD Consent | `src/components/ContactView.tsx`, `src/components/CompanyRegistrationModal.tsx` | 42, 43 | `ContactView` initialized `acceptedTerms` to `true`, and `CompanyRegistrationModal` had no explicit LGPD privacy/terms opt-in checkbox before account creation. | Medium | Fixed | Changed `ContactView` consent default to `false` with regex email check, and added explicit unchecked LGPD opt-in validation in `CompanyRegistrationModal`. |
| Unused HTML Injection File | `src/components/JobsJsonLd.tsx` | — | Unused legacy file contained `dangerouslySetInnerHTML` and a duplicate `document.title` hook alongside active `src/utils/seoMetadata.ts`. | Low | Fixed | Deleted the orphaned component (`JobsJsonLd.tsx`); structured data updates safely via `script.textContent`. |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| Exclusive Site Admin | `firestore.rules` | `isSiteAdmin()` strictly matches verified `joaquimcdacruz@gmail.com` (`request.auth.token.email_verified == true`). |
| Strict Role Isolation | `firestore.rules` | Companies (`employerUsers/{uid}`) cannot create or browse `/resumes` or `/candidates`; candidates (`candidates/{uid}`) cannot create `/employers` or publish `/jobs`. |
| Company-Scoped Applications & Triage | `firestore.rules` | Companies only read/update `/applications` where `jobOwnerUid == request.auth.uid` and can only notify applicants linked via `relatedApplicationId`. |
| Schema & Quota Bounds | `firestore.rules` | Every document enforces `keys().hasAll(...)`, `keys().hasOnly(...)`, regex ID checks (`isValidId`), bounded string/list lengths, and `request.time` timestamp integrity. |
| Webhook SSRF & Token Auth | `server/notifications.ts` | Verifies Firebase ID tokens server-side (`verifyIdToken`) and blocks localhost/private IP ranges in `isSafeWebhookUrl()`. |
| Cookie & Privacy Consent | `src/components/LgpdConsentBanner.tsx` | Provides opt-in controls (`Aceitar todos` / `Apenas essenciais`) persisted in `localStorage` and reopenable via the footer. |
| Dependency Advisories | `bun.lock` | `bun audit` notes 6 transitive advisories in upstream `firebase`/`vite-plugin-pwa`/`eslint` trees (`@grpc/grpc-js`, `glob`, `minimatch`) outside active runtime forms; tracked for routine upstream upgrades. |
