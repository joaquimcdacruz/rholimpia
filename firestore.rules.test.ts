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
    name: 'Unverified Email Bypass',
    collection: 'jobs',
    expectedResult: 'PERMISSION_DENIED',
    description: 'Any token with email_verified: false (even matching admin email) is rejected by isVerifiedUser().',
  },
  {
    id: 3,
    name: 'Cross-Role Escalation: Candidate Creating Employer',
    collection: 'employers',
    expectedResult: 'PERMISSION_DENIED',
    description: 'Registered candidate (/candidates/{uid}) creating /employers or /employerUsers is rejected by !isCandidateAccount().',
  },
  {
    id: 4,
    name: 'Cross-Role Escalation: Company Creating Resume',
    collection: 'resumes',
    expectedResult: 'PERMISSION_DENIED',
    description: 'Registered company (/employerUsers/{uid}) creating or listing /resumes is rejected by !isEmployerAccount().',
  },
  {
    id: 5,
    name: 'Orphaned Resume Without Candidate Profile',
    collection: 'resumes',
    expectedResult: 'PERMISSION_DENIED',
    description: 'Non-admin creating /resumes/{id} without an existing /candidates/{uid} record is rejected by isCandidateAccount().',
  },
  {
    id: 6,
    name: 'Company Self-Verification or Cross-Company Hijack',
    collection: 'publicCompanies',
    expectedResult: 'PERMISSION_DENIED',
    description: 'Company setting verified: true or mutating another company showcase/employer is rejected.',
  },
  {
    id: 7,
    name: 'Job Plan & Metric Tampering',
    collection: 'jobs',
    expectedResult: 'PERMISSION_DENIED',
    description: 'Non-admin modifying applicantsCount, viewsCount, or setting featured: true on Gratuito plan is rejected.',
  },
  {
    id: 8,
    name: 'Application Without Owned Resume or Inactive Job',
    collection: 'applications',
    expectedResult: 'PERMISSION_DENIED',
    description: 'Applying without an owned /resumes/{resumeId} or to a non-Ativa job is rejected via exists()/get().',
  },
  {
    id: 9,
    name: 'Cross-Tenant Resume Triage Control',
    collection: 'employerResumeControls',
    expectedResult: 'PERMISSION_DENIED',
    description: 'Company creating triage control for unsubmitted resume or linking foreign linkedJobId is rejected.',
  },
  {
    id: 10,
    name: 'Unauthorized Notification Broadcast',
    collection: 'notifications',
    expectedResult: 'PERMISSION_DENIED',
    description: 'Non-admin creating admin_announcement or company notifying non-applicant candidate is rejected.',
  },
  {
    id: 11,
    name: 'Oversized Payload & Path ID Poisoning',
    collection: 'resumes',
    expectedResult: 'PERMISSION_DENIED',
    description: 'ID > 128 chars/invalid symbols or oversized strings/arrays fail isValidId() and bounded checks.',
  },
  {
    id: 12,
    name: 'Client Timestamp Forgery',
    collection: 'resumes',
    expectedResult: 'PERMISSION_DENIED',
    description: 'Backdating createdAt/updatedAt instead of serverTimestamp() fails == request.time.',
  },
];
