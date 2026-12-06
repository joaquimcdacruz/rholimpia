# Security Summary

**Reviewed Files**: 9 (`firestore.rules`, `firebase-blueprint.json`, `src/services/firestoreData.ts`, `src/services/notificationsClient.ts`, `src/App.tsx`, `src/components/EmployerAreaView.tsx`, `server/notifications.ts`, `server/apiApp.ts`, `server/auth.ts`)
**Issues Resolved**: 7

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

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| Exclusive Site Admin | `firestore.rules` | `isSiteAdmin()` strictly matches verified `joaquimcdacruz@gmail.com` (`request.auth.token.email_verified == true`). |
| Strict Role Isolation | `firestore.rules` | Companies (`employerUsers/{uid}`) cannot create or browse `/resumes` or `/candidates`; candidates (`candidates/{uid}`) cannot create `/employers` or publish `/jobs`. |
| Company-Scoped Applications & Triage | `firestore.rules` | Companies only read/update `/applications` where `jobOwnerUid == request.auth.uid` and can only notify applicants linked via `relatedApplicationId`. |
| Schema & Quota Bounds | `firestore.rules` | Every document enforces `keys().hasAll(...)`, `keys().hasOnly(...)`, regex ID checks (`isValidId`), bounded string/list lengths, and `request.time` timestamp integrity. |
| Webhook SSRF & Token Auth | `server/notifications.ts` | Verifies Firebase ID tokens server-side (`verifyIdToken`) and blocks localhost/private IP ranges in `isSafeWebhookUrl()`. |

## PoC Verification

### Orphaned Resume Creation & Role Escalation Bypass

#### Summary
| Field | Value |
|---|---|
| Issue Type | Missing Cross-Collection Role Binding |
| Impact | High |
| Affected File | `firestore.rules:813` |
| Test Scenario | Authenticated non-admin user calls `setDoc(doc(db, 'resumes', 'res-test-1'), { ownerUid: uid, candidateId: uid, ... })` without having `/candidates/{uid}`, then calls `setDoc(doc(db, 'employers', 'emp-test-1'), ...)` |

#### How It Was Fixed
Non-admin creation and mutation of `/resumes/{resumeId}` now require `isCandidateAccount() && !isEmployerAccount()`, guaranteeing that any candidate holding a resume has a `/candidates/{uid}` profile that permanently blocks employer creation.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Signed-in user without `/candidates/{uid}` submits `create` on `/resumes/res-test-1` | Request enters `match /resumes/{resumeId}` |
| 2 | Rule evaluates `isCandidateAccount()` at `firestore.rules:50` (`exists(/databases/$(database)/documents/candidates/$(request.auth.uid))`) | Returns `false` |
| 3 | `allow create` at `firestore.rules:813` resolves to `false` | **Handled Safely (`PERMISSION_DENIED`)** |

#### Conclusion
**Fix Verified** - A user can no longer create resumes without a `/candidates/{uid}` marker, closing cross-role escalation between candidate and company accounts.

### Cross-Company Resume Triage & Foreign Job Linking

#### Summary
| Field | Value |
|---|---|
| Issue Type | Missing Reference & Ownership Check |
| Impact | Medium |
| Affected File | `firestore.rules:992` |
| Test Scenario | Company A attempts to create `employerResumeControls/{controlId}` citing an application owned by Company A (`applicationId`) paired with an arbitrary `resumeId` or Company B's `linkedJobId` |

#### How It Was Fixed
Added `isControlMatchingApplication()` and `isOwnedJob()` helpers in `firestore.rules` to verify that `resumeId` matches the referenced application and that `linkedJobId` (on create and update) points to a job created by `request.auth.uid`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Company A submits `create` or `update` on `/employerResumeControls/{id}` with Company B's `linkedJobId` | Request enters `match /employerResumeControls/{controlId}` |
| 2 | Rule invokes `isOwnedJob(incoming().linkedJobId, request.auth.uid)` at `firestore.rules:74` | Checks `get(/jobs/{linkedJobId}).data.createdByUid == request.auth.uid` |
| 3 | Ownership mismatch causes condition to return `false` | **Handled Safely (`PERMISSION_DENIED`)** |

#### Conclusion
**Fix Verified** - Companies cannot attach triage records to unrelated resumes or jobs owned by other companies.
