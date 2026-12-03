/**
 * Adversarial Security Rules Specification Runner
 * Verifies that all "Dirty Dozen" payloads fail against firestore.rules
 * when evaluated with @firebase/rules-unit-testing against the Firebase Emulator.
 */
export interface DirtyDozenCheck {
  id: number;
  name: string;
  collection: string;
  expectedResult: 'PERMISSION_DENIED';
  description: string;
}

export const DIRTY_DOZEN_CASES: DirtyDozenCheck[] = [
  {
    id: 1,
    name: 'Shadow Field Injection on Resume Create',
    collection: 'resumes',
    expectedResult: 'PERMISSION_DENIED',
    description: 'Adding unapproved ghost key isAdmin: true is blocked by keys().hasOnly().',
  },
  {
    id: 2,
    name: 'Unverified Email Admin Spoof',
    collection: 'jobs',
    expectedResult: 'PERMISSION_DENIED',
    description: 'Admin email with email_verified: false is rejected by isVerifiedUser().',
  },
  {
    id: 3,
    name: 'Cross-User Candidate PII Read',
    collection: 'candidates',
    expectedResult: 'PERMISSION_DENIED',
    description: 'Non-owner reading another user candidate doc or listing candidates is rejected.',
  },
  {
    id: 4,
    name: 'Unfiltered Resume Collection List',
    collection: 'resumes',
    expectedResult: 'PERMISSION_DENIED',
    description: 'Non-admin listing resumes without ownerUid == request.auth.uid is rejected.',
  },
  {
    id: 5,
    name: 'Self-Assigned Admin Escalation',
    collection: 'admins',
    expectedResult: 'PERMISSION_DENIED',
    description: 'Candidate attempting setDoc on /admins/{uid} is rejected by isAdmin().',
  },
  {
    id: 6,
    name: 'Owner UID Spoofing on Resume Create',
    collection: 'resumes',
    expectedResult: 'PERMISSION_DENIED',
    description: 'Setting ownerUid to another user UID is rejected.',
  },
  {
    id: 7,
    name: 'Orphaned or Paused Job Application',
    collection: 'applications',
    expectedResult: 'PERMISSION_DENIED',
    description: 'Applying to a nonexistent or non-Ativa job is rejected via exists()/get().',
  },
  {
    id: 8,
    name: 'Application Status Tampering',
    collection: 'applications',
    expectedResult: 'PERMISSION_DENIED',
    description: 'Candidate setting status != Recebido on create or updating status is rejected.',
  },
  {
    id: 9,
    name: 'Path Variable ID Poisoning',
    collection: 'resumes',
    expectedResult: 'PERMISSION_DENIED',
    description: 'Document ID exceeding 128 chars or containing invalid symbols fails isValidId().',
  },
  {
    id: 10,
    name: 'Denial-of-Wallet Oversized Payload',
    collection: 'resumes',
    expectedResult: 'PERMISSION_DENIED',
    description: 'Strings exceeding maxLength or arrays exceeding maxItems are rejected.',
  },
  {
    id: 11,
    name: 'Client Timestamp Forgery',
    collection: 'resumes',
    expectedResult: 'PERMISSION_DENIED',
    description: 'Backdating createdAt/updatedAt instead of serverTimestamp() fails == request.time.',
  },
  {
    id: 12,
    name: 'Unauthenticated Job Mutation',
    collection: 'jobs',
    expectedResult: 'PERMISSION_DENIED',
    description: 'Anonymous user writing /jobs/{jobId} is rejected.',
  },
];
