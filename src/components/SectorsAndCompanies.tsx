import { useState } from 'react';
import type { User } from 'firebase/auth';
import { CompanyRegistrationModal } from './CompanyRegistrationModal';
import { PartnerCompaniesSection } from './PartnerCompaniesSection';
import type { CompanySummary, EmployerAccount, PublicCompany } from '../types';

interface SectorsAndCompaniesProps {
  employers?: EmployerAccount[];
  publicCompanies?: PublicCompany[];
  companies: CompanySummary[];
  firebaseUser?: User | null;
  canRegisterCompany?: boolean;
  onSelectCompany: (companyName: string) => void;
  onNavigate: (tab: 'vagas' | 'empresas' | 'curriculos' | 'candidato' | 'empresa' | 'rh-login') => void;
  onAuthEmployer: (payload: {
    companyName: string;
    cnpj?: string;
    sector?: string;
    city?: string;
    contactName?: string;
    contactEmail: string;
    contactPhone?: string;
    description?: string;
    logoUrl?: string;
    profilePhotoUrl?: string;
  }) => Promise<{ ok: boolean; error?: string }>;
}

export function SectorsAndCompanies({
  employers = [],
  publicCompanies = [],
  companies,
  firebaseUser,
  canRegisterCompany = true,
  onSelectCompany,
  onNavigate,
  onAuthEmployer,
}: SectorsAndCompaniesProps) {
  const [showRegisterModal, setShowRegisterModal] = useState(false);

  return (
    <div className="py-12">
      <PartnerCompaniesSection
        employers={employers}
        publicCompanies={publicCompanies}
        companies={companies}
        canRegisterCompany={canRegisterCompany}
        onSelectCompany={onSelectCompany}
        onFallbackExploreJobs={() => {
          document.getElementById('mural-vagas')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }}
        onOpenRegisterModal={() => setShowRegisterModal(true)}
        onOpenDirectory={() => onNavigate('empresas')}
      />

      {canRegisterCompany && (
        <CompanyRegistrationModal
          open={showRegisterModal}
          onClose={() => setShowRegisterModal(false)}
          firebaseUser={firebaseUser}
          onAuthEmployer={onAuthEmployer}
          onSuccessRedirect={() => onNavigate('empresa')}
        />
      )}
    </div>
  );
}
