import { useState } from 'react';
import type { User } from 'firebase/auth';
import { CompanyRegistrationModal } from './CompanyRegistrationModal';
import { PartnerCompaniesSection } from './PartnerCompaniesSection';
import type { CompanySummary, EmployerAccount } from '../types';

interface SectorsAndCompaniesProps {
  employers?: EmployerAccount[];
  companies: CompanySummary[];
  firebaseUser?: User | null;
  onSelectCompany: (companyName: string) => void;
  onNavigate: (tab: 'vagas' | 'curriculos' | 'candidato' | 'empresa' | 'rh-login') => void;
  onAuthEmployer: (payload: {
    companyName: string;
    cnpj?: string;
    sector?: string;
    city?: string;
    contactName?: string;
    contactEmail: string;
    contactPhone?: string;
  }) => Promise<{ ok: boolean; error?: string }>;
}

export function SectorsAndCompanies({
  employers = [],
  companies,
  firebaseUser,
  onSelectCompany,
  onNavigate,
  onAuthEmployer,
}: SectorsAndCompaniesProps) {
  const [showRegisterModal, setShowRegisterModal] = useState(false);

  return (
    <div className="py-12">
      <PartnerCompaniesSection
        employers={employers}
        companies={companies}
        onSelectCompany={onSelectCompany}
        onFallbackExploreJobs={() => {
          document.getElementById('mural-vagas')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }}
        onOpenRegisterModal={() => setShowRegisterModal(true)}
      />

      <CompanyRegistrationModal
        open={showRegisterModal}
        onClose={() => setShowRegisterModal(false)}
        firebaseUser={firebaseUser}
        onAuthEmployer={onAuthEmployer}
        onSuccessRedirect={() => onNavigate('empresa')}
      />
    </div>
  );
}
