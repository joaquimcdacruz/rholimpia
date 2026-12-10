import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Building2,
  Camera,
  CheckCircle2,
  Lock,
  LogIn,
  Plus,
  Printer,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { compressImageFile } from '../utils/imageUpload';
import { calibratePrintSinglePage, printSinglePageElement } from '../utils/printSinglePage';
import type {
  CandidateProfile,
  CourseItem,
  EducationItem,
  ExperienceItem,
  JobCategory,
  LanguageItem,
  ResumeRecord,
  ResumeReviewStatus,
  ResumeVisibility,
} from '../types';
import {
  AVAILABILITY_OPTIONS,
  CATEGORY_OPTIONS,
  CITY_OPTIONS,
  EDUCATION_LEVEL_OPTIONS,
  EXPERIENCE_LEVEL_OPTIONS,
  TRANSPORT_OPTIONS,
  computeResumeCompleteness,
  formatShortDate,
  getResumeCompletenessMeta,
} from '../utils/formatters';

interface ResumeControlViewProps {
  candidate: CandidateProfile | null;
  isCompanyOnly?: boolean;
  onGoToCompanyArea?: () => void;
  onGoToPublicBoard?: () => void;
  isAuthenticated?: boolean;
  resumes: ResumeRecord[];
  onCreateResume: (
    payload: Omit<ResumeRecord, 'id' | 'updatedAt'>
  ) => Promise<{ ok: boolean; resume?: ResumeRecord; error?: string }>;
  onUpdateResume: (
    id: string,
    patch: Partial<Omit<ResumeRecord, 'id' | 'candidateId' | 'updatedAt'>>
  ) => Promise<{ ok: boolean; error?: string }>;
  onDeleteResume: (id: string) => Promise<void>;
  onOpenCandidateAuth?: () => void;
  onSignInGoogle?: () => Promise<{ ok: boolean; error?: string }>;
  pendingApplyJob?: { id: string; title: string; company: string } | null;
  onReturnToPendingJob?: () => void;
}

export function ResumeControlView({
  candidate,
  isCompanyOnly = false,
  onGoToCompanyArea,
  onGoToPublicBoard,
  isAuthenticated = false,
  resumes,
  onCreateResume,
  onUpdateResume,
  onDeleteResume,
  onOpenCandidateAuth,
  onSignInGoogle,
  pendingApplyJob,
  onReturnToPendingJob,
}: ResumeControlViewProps) {
  // Strictly scope to the authenticated candidate's own resumes
  const myResumes = useMemo(() => {
    if (candidate) {
      return resumes.filter(
        (r) =>
          r.candidateId === candidate.id ||
          r.email.trim().toLowerCase() === candidate.email.trim().toLowerCase()
      );
    }
    return isAuthenticated ? resumes : [];
  }, [resumes, candidate, isAuthenticated]);

  const [selectedResumeId, setSelectedResumeId] = useState<string>('');
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const printSheetRef = useRef<HTMLDivElement | null>(null);
  const [editorSection, setEditorSection] = useState<
    'all' | 'pessoais' | 'objetivo' | 'resumo' | 'experiencias' | 'formacao' | 'extras'
  >('all');

  useEffect(() => {
    if (!previewMode) return;
    let restore: (() => void) | null = null;
    const handleBeforePrint = () => {
      restore = calibratePrintSinglePage(printSheetRef.current);
    };
    const handleAfterPrint = () => {
      restore?.();
      restore = null;
    };
    window.addEventListener('beforeprint', handleBeforePrint);
    window.addEventListener('afterprint', handleAfterPrint);
    return () => {
      window.removeEventListener('beforeprint', handleBeforePrint);
      window.removeEventListener('afterprint', handleAfterPrint);
      restore?.();
    };
  }, [previewMode]);
  const [authBusy, setAuthBusy] = useState(false);
  const [authFeedback, setAuthFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Core + Extended Resume Editor state
  const [label, setLabel] = useState('');
  const [fullName, setFullName] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoUploadError, setPhotoUploadError] = useState<string | null>(null);
  const [birthDate, setBirthDate] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [secondaryPhone, setSecondaryPhone] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('Olímpia');
  const [neighborhood, setNeighborhood] = useState('');
  const [desiredRole, setDesiredRole] = useState('');
  const [desiredDepartments, setDesiredDepartments] = useState<JobCategory[]>([]);
  const [preferredStoreUnit, setPreferredStoreUnit] = useState('');
  const [experienceLevel, setExperienceLevel] = useState<string>('');
  const [salaryExpectation, setSalaryExpectation] = useState('');
  const [educationLevel, setEducationLevel] = useState<string>(EDUCATION_LEVEL_OPTIONS[3]);
  const [summary, setSummary] = useState('');
  const [skillsText, setSkillsText] = useState('');
  const [experiences, setExperiences] = useState<ExperienceItem[]>([]);
  const [education, setEducation] = useState<EducationItem[]>([]);
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [languages, setLanguages] = useState<LanguageItem[]>([]);
  const [availability, setAvailability] = useState<string>(AVAILABILITY_OPTIONS[0]);
  const [hasDriversLicense, setHasDriversLicense] = useState('Não possui');
  const [hasOwnTransport, setHasOwnTransport] = useState<string>(TRANSPORT_OPTIONS[0]);
  const [isPcd, setIsPcd] = useState(false);
  const [pcdDetails, setPcdDetails] = useState('');
  const [workedAtIquegamiBefore, setWorkedAtIquegamiBefore] = useState(false);
  const [referralInfo, setReferralInfo] = useState('');
  const [linkedinOrPortfolio, setLinkedinOrPortfolio] = useState('');
  const [additionalNotes, setAdditionalNotes] = useState('');
  const [visibility, setVisibility] = useState<ResumeVisibility>('Privado');
  const [reviewStatus, setReviewStatus] = useState<ResumeReviewStatus>('Disponível');
  const [isDefault, setIsDefault] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    if (myResumes.length > 0 && !myResumes.some((r) => r.id === selectedResumeId)) {
      const def = myResumes.find((r) => r.isDefault) ?? myResumes[0];
      setSelectedResumeId(def.id);
    } else if (myResumes.length === 0 && selectedResumeId) {
      setSelectedResumeId('');
    }
  }, [myResumes, selectedResumeId]);

  const activeResume = isCreatingNew
    ? null
    : myResumes.find((r) => r.id === selectedResumeId) ?? myResumes[0] ?? null;

  useEffect(() => {
    if (isCreatingNew) return;
    if (activeResume) {
      setLabel(activeResume.label);
      setFullName(activeResume.fullName);
      setPhotoUrl(activeResume.photoUrl || '');
      setPhotoUploadError(null);
      setBirthDate(activeResume.birthDate || '');
      setEmail(activeResume.email);
      setPhone(activeResume.phone);
      setSecondaryPhone(activeResume.secondaryPhone || '');
      setZipCode(activeResume.zipCode || '');
      setAddress(activeResume.address || '');
      setCity(activeResume.city);
      setNeighborhood(activeResume.neighborhood || '');
      setDesiredRole(activeResume.desiredRole);
      setDesiredDepartments(activeResume.desiredDepartments || []);
      setPreferredStoreUnit(activeResume.preferredStoreUnit || '');
      setExperienceLevel(activeResume.experienceLevel || '');
      setSalaryExpectation(activeResume.salaryExpectation || '');
      setEducationLevel(activeResume.educationLevel || '');
      setSummary(activeResume.summary);
      setSkillsText(activeResume.skills.join(', '));
      setExperiences(activeResume.experiences);
      setEducation(activeResume.education);
      setCourses(activeResume.courses || []);
      setLanguages(activeResume.languages || []);
      setAvailability(activeResume.availability || AVAILABILITY_OPTIONS[0]);
      setHasDriversLicense(activeResume.hasDriversLicense || 'Não possui');
      setHasOwnTransport(activeResume.hasOwnTransport || TRANSPORT_OPTIONS[0]);
      setIsPcd(Boolean(activeResume.isPcd));
      setPcdDetails(activeResume.pcdDetails || '');
      setWorkedAtIquegamiBefore(Boolean(activeResume.workedAtIquegamiBefore));
      setReferralInfo(activeResume.referralInfo || '');
      setLinkedinOrPortfolio(activeResume.linkedinOrPortfolio || '');
      setAdditionalNotes(activeResume.additionalNotes || '');
      setVisibility(activeResume.visibility);
      setReviewStatus(activeResume.reviewStatus);
      setIsDefault(activeResume.isDefault);
    } else if (candidate) {
      setFullName((prev) => prev || candidate.fullName);
      setEmail((prev) => prev || candidate.email);
      setPhone((prev) => prev || candidate.phone);
      setCity(candidate.city || 'Olímpia');
      setNeighborhood((prev) => prev || candidate.neighborhood || '');
      setDesiredRole((prev) => prev || candidate.desiredRole);
    }
  }, [activeResume, isCreatingNew, candidate]);

  const parsedSkills = useMemo(
    () =>
      skillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    [skillsText]
  );

  const completeness = computeResumeCompleteness({
    fullName,
    email,
    phone,
    birthDate,
    neighborhood,
    desiredRole,
    educationLevel,
    summary,
    skills: parsedSkills,
    experiences,
    education,
    courses,
  });
  const completenessMeta = getResumeCompletenessMeta(completeness);

  const handleToggleDepartment = (dept: JobCategory) => {
    setDesiredDepartments((prev) =>
      prev.includes(dept) ? prev.filter((d) => d !== dept) : [...prev, dept]
    );
  };

  const handleSaveCurrent = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveMessage(null);

    if (fullName.trim().length < 2) {
      setEditorSection('pessoais');
      setSaveMessage({
        type: 'error',
        text: 'Informe seu nome completo (mínimo 2 caracteres).',
      });
      return;
    }
    if (email.trim().length < 5 || !email.includes('@')) {
      setEditorSection('pessoais');
      setSaveMessage({
        type: 'error',
        text: 'Informe um e-mail válido.',
      });
      return;
    }

    const resolvedLabel =
      label.trim().length >= 2
        ? label.trim()
        : `Currículo — ${desiredRole.trim() || fullName.trim()}`;
    if (!label.trim()) {
      setLabel(resolvedLabel);
    }

    setSaving(true);

    const payload: Omit<ResumeRecord, 'id' | 'candidateId' | 'updatedAt'> = {
      label: resolvedLabel,
      fullName: fullName.trim(),
      photoUrl: photoUrl || '',
      birthDate: birthDate.trim() || undefined,
      email: email.trim(),
      phone: phone.trim(),
      secondaryPhone: secondaryPhone.trim() || undefined,
      zipCode: zipCode.trim() || undefined,
      address: address.trim() || undefined,
      city,
      neighborhood: neighborhood.trim(),
      desiredRole: desiredRole.trim(),
      desiredDepartments: desiredDepartments.length > 0 ? desiredDepartments : undefined,
      preferredStoreUnit: preferredStoreUnit.trim() || undefined,
      experienceLevel: experienceLevel || '',
      salaryExpectation: salaryExpectation.trim() || undefined,
      educationLevel: educationLevel.trim() || undefined,
      summary,
      skills: parsedSkills,
      experiences: experiences.filter((x) => x.role.trim() || x.company.trim()),
      education: education.filter((ed) => ed.course.trim() || ed.institution.trim()),
      courses: courses.filter((c) => c.name.trim() || c.institution.trim()),
      languages: languages.filter((l) => l.language.trim()),
      availability,
      hasDriversLicense,
      hasOwnTransport: hasOwnTransport || undefined,
      isPcd,
      pcdDetails: isPcd ? pcdDetails.trim() || undefined : undefined,
      workedAtIquegamiBefore,
      referralInfo: referralInfo.trim() || undefined,
      linkedinOrPortfolio: linkedinOrPortfolio.trim() || undefined,
      additionalNotes: additionalNotes.trim() || undefined,
      visibility,
      reviewStatus,
      isDefault,
    };

    if (isCreatingNew || !activeResume) {
      const res = await onCreateResume({
        candidateId: candidate?.id || `local-${Date.now()}`,
        ...payload,
      });
      setSaving(false);
      if (res.ok && res.resume) {
        setIsCreatingNew(false);
        setSelectedResumeId(res.resume.id);
        setSaveMessage({
          type: 'success',
          text: 'Currículo cadastrado com sucesso. Agora você já pode se candidatar com 1 clique.',
        });
      } else {
        setSaveMessage({ type: 'error', text: res.error || 'Erro ao cadastrar currículo.' });
      }
      return;
    }

    const res = await onUpdateResume(activeResume.id, payload);
    setSaving(false);
    setSaveMessage(
      res.ok
        ? { type: 'success', text: 'Seu currículo foi salvo e atualizado.' }
        : { type: 'error', text: res.error || 'Erro ao salvar currículo.' }
    );
  };

  const handleStartNewResume = () => {
    setIsCreatingNew(true);
    setPreviewMode(false);
    setSaveMessage(null);
    setLabel('');
    setFullName(candidate?.fullName || '');
    setPhotoUrl('');
    setPhotoUploadError(null);
    setBirthDate('');
    setEmail(candidate?.email || '');
    setPhone(candidate?.phone || '');
    setSecondaryPhone('');
    setZipCode('');
    setAddress('');
    setCity(candidate?.city || 'Olímpia');
    setNeighborhood(candidate?.neighborhood || '');
    setDesiredRole(candidate?.desiredRole || '');
    setDesiredDepartments([]);
    setPreferredStoreUnit('');
    setExperienceLevel(candidate?.experienceLevel || '');
    setSalaryExpectation('');
    setEducationLevel(EDUCATION_LEVEL_OPTIONS[3]);
    setSummary(candidate?.summary || '');
    setSkillsText((candidate?.skills || []).join(', '));
    setExperiences(candidate?.experiences || []);
    setEducation(candidate?.education || []);
    setCourses([]);
    setLanguages([]);
    setAvailability(candidate?.availability || AVAILABILITY_OPTIONS[0]);
    setHasDriversLicense(candidate?.hasDriversLicense || 'Não possui');
    setHasOwnTransport(TRANSPORT_OPTIONS[0]);
    setIsPcd(false);
    setPcdDetails('');
    setWorkedAtIquegamiBefore(false);
    setReferralInfo('');
    setLinkedinOrPortfolio('');
    setAdditionalNotes('');
    setVisibility('Privado');
    setReviewStatus('Disponível');
    setIsDefault(myResumes.length === 0);
  };

  if (isCompanyOnly) {
    return (
      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-14">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5 text-center">
          <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="space-y-2">
            <p className="text-xs font-semibold text-teal-700">Acesso exclusivo para candidatos</p>
            <h1 className="font-display text-2xl font-bold text-slate-900">
              Empresas não cadastram currículo
            </h1>
            <p className="text-sm text-slate-600 max-w-xl mx-auto leading-relaxed">
              Esta conta está registrada como empresa no portal. Contas empresariais não podem
              criar ou editar currículos — utilize a Área da Empresa apenas para anunciar e
              gerenciar suas vagas.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            {onGoToCompanyArea && (
              <button
                type="button"
                onClick={onGoToCompanyArea}
                className="inline-flex items-center gap-2 px-5 min-h-[44px] bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
              >
                <Building2 className="w-4 h-4" aria-hidden="true" />
                <span>Ir para Área da Empresa</span>
              </button>
            )}
            {onGoToPublicBoard && (
              <button
                type="button"
                onClick={onGoToPublicBoard}
                className="px-5 min-h-[44px] border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold rounded-xl transition-colors cursor-pointer"
              >
                Ver Mural de Vagas
              </button>
            )}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6 sm:space-y-8 print:max-w-none print:p-0 print:m-0 print:space-y-0">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 print:hidden">
        <div>
          <p className="text-xs font-semibold text-red-700 mb-1">Área do Candidato</p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Meu Currículo
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Mantenha seu currículo atualizado e edite suas informações sempre que precisar para
            participar das seleções das empresas cadastradas no portal.
          </p>
        </div>

        {!candidate && !isAuthenticated && onOpenCandidateAuth && (
          <button
            type="button"
            onClick={onOpenCandidateAuth}
            className="text-xs font-semibold text-blue-800 hover:text-blue-950 underline underline-offset-2 self-start md:self-auto cursor-pointer"
          >
            Ir para Área do Candidato
          </button>
        )}
      </div>

      {pendingApplyJob && (
        <div className="bg-amber-50/90 border border-amber-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 print:hidden">
          <div>
            <p className="text-sm font-semibold text-slate-900">
              {myResumes.length > 0
                ? `Currículo salvo! Pronto para se candidatar a "${pendingApplyJob.title}"`
                : `Cadastre seu currículo para se candidatar à vaga "${pendingApplyJob.title}"`}
            </p>
            <p className="text-xs text-slate-700 mt-0.5">
              {myResumes.length > 0
                ? `Volte para a vaga em ${pendingApplyJob.company} e clique em "Candidatar-se com 1 clique".`
                : `Preencha e salve seu currículo abaixo. Assim que salvar, o envio rápido para ${pendingApplyJob.company} será liberado.`}
            </p>
          </div>
          {onReturnToPendingJob && (
            <button
              type="button"
              onClick={onReturnToPendingJob}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                myResumes.length > 0
                  ? 'bg-red-600 hover:bg-red-700 text-white'
                  : 'bg-white hover:bg-slate-50 border border-slate-300 text-slate-700'
              }`}
            >
              {myResumes.length > 0 ? 'Voltar para a vaga agora' : 'Voltar para a vaga'}
            </button>
          )}
        </div>
      )}

      {!candidate && !isAuthenticated && onSignInGoogle && (
        <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 print:hidden">
          <div>
            <p className="text-sm font-semibold text-slate-900">
              Entre para salvar e editar seu currículo em qualquer dispositivo
            </p>
            <p className="text-xs text-slate-600 mt-0.5">
              Com login Google, o mesmo currículo fica disponível automaticamente no computador e no
              celular para você alterar quando precisar.
            </p>
            {authFeedback && (
              <p
                role="status"
                className={`text-xs font-medium mt-1.5 ${
                  authFeedback.type === 'error' ? 'text-red-700' : 'text-emerald-800'
                }`}
              >
                {authFeedback.text}
              </p>
            )}
          </div>
          <button
            type="button"
            disabled={authBusy}
            onClick={async () => {
              setAuthBusy(true);
              setAuthFeedback(null);
              const result = await onSignInGoogle();
              setAuthBusy(false);
              if (!result.ok) {
                setAuthFeedback({
                  type: 'error',
                  text: result.error || 'Não foi possível concluir o login Google.',
                });
                return;
              }
              setIsCreatingNew(false);
              setAuthFeedback({
                type: 'success',
                text: 'Conta conectada! Seus currículos salvos foram carregados abaixo.',
              });
            }}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-800 hover:bg-blue-900 disabled:opacity-60 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{authBusy ? 'Conectando...' : 'Entrar / Cadastrar com Google'}</span>
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start print:block print:gap-0 print:m-0">
        {/* Left: Candidate's Own Resume Versions & Completeness */}
        <aside className="lg:col-span-4 lg:sticky lg:top-20 space-y-4 print:hidden">
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-slate-900">
                {candidate || isAuthenticated ? 'Meus currículos' : 'Cadastro rápido'}
              </h2>
              {myResumes.length > 0 && (
                <button
                  type="button"
                  onClick={handleStartNewResume}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 hover:text-blue-800 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Novo currículo</span>
                </button>
              )}
            </div>

            {myResumes.length === 0 ? (
              <div className="py-4 space-y-2">
                <p className="text-xs text-slate-600 leading-relaxed">
                  {candidate || isAuthenticated
                    ? 'Você ainda não cadastrou um currículo nesta conta. Preencha o formulário ao lado para salvar seu currículo.'
                    : 'Preencha os dados ao lado e salve para registrar seu currículo gratuitamente e enviar candidaturas com 1 clique.'}
                </p>
              </div>
            ) : (
              <div className="space-y-2.5 max-h-72 overflow-y-auto pr-0.5">
                {myResumes.map((r) => {
                  const selected = !isCreatingNew && activeResume?.id === r.id;
                  const itemPercent = computeResumeCompleteness(r);
                  const itemMeta = getResumeCompletenessMeta(itemPercent);

                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => {
                        setIsCreatingNew(false);
                        setSaveMessage(null);
                        setSelectedResumeId(r.id);
                      }}
                      className={`w-full text-left p-3.5 rounded-lg border transition-colors cursor-pointer ${
                        selected
                          ? 'border-red-600 bg-red-50/50 ring-1 ring-red-600'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        {r.photoUrl && (
                          <img
                            src={r.photoUrl}
                            alt={`Foto de ${r.fullName}`}
                            className="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0"
                          />
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <p className="font-display text-sm font-bold text-slate-900 leading-snug truncate">
                              {r.label}
                            </p>
                            {r.isDefault && (
                              <span className="text-[11px] font-semibold text-red-700 shrink-0">
                                Padrão
                              </span>
                            )}
                          </div>
                          {r.desiredRole && (
                            <p className="text-xs font-medium text-blue-800 mt-0.5 truncate">
                              {r.desiredRole}
                            </p>
                          )}
                        </div>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        {r.city}, SP · {r.reviewStatus} · {formatShortDate(r.updatedAt)}
                      </p>
                      <div className="mt-2.5 space-y-1">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-slate-500">Preenchimento</span>
                          <span className={`font-mono font-bold tabular-nums ${itemMeta.textClass}`}>
                            {itemPercent}% · {itemMeta.label}
                          </span>
                        </div>
                        <div className={`w-full h-1.5 ${itemMeta.trackClass} rounded-full overflow-hidden`}>
                          <div
                            className={`h-full ${itemMeta.barClass} transition-all duration-200`}
                            style={{ width: `${itemPercent}%` }}
                          />
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className={`border rounded-xl p-5 space-y-3 bg-white border-slate-200`}>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-700">
                Completude do currículo
              </span>
              <span className={`font-mono text-sm font-bold tabular-nums ${completenessMeta.textClass}`}>
                {completeness}%
              </span>
            </div>
            <div className={`w-full h-2.5 ${completenessMeta.trackClass} rounded-full overflow-hidden`}>
              <div
                className={`h-full ${completenessMeta.barClass} transition-all duration-200`}
                style={{ width: `${completeness}%` }}
              />
            </div>
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className={`font-semibold ${completenessMeta.textClass}`}>
                {completenessMeta.label}
              </span>
              <span className="text-slate-400 font-mono tabular-nums">Meta: 100%</span>
            </div>
            <p className="text-xs text-slate-500">
              Currículos completos aumentam suas chances quando você envia candidaturas para as
              vagas do portal.
            </p>
            {completeness < 100 && (
              <ul className="pt-2 border-t border-slate-100 space-y-1 text-xs text-slate-600">
                {!birthDate.trim() && !neighborhood.trim() && (
                  <li>• Informe data de nascimento ou bairro (+5%)</li>
                )}
                {!desiredRole.trim() && <li>• Informe o cargo desejado (+15%)</li>}
                {!educationLevel.trim() && <li>• Selecione sua escolaridade (+10%)</li>}
                {summary.trim().length < 20 && <li>• Escreva um resumo profissional (+15%)</li>}
                {parsedSkills.length < 2 && <li>• Adicione ao menos 2 habilidades (+15%)</li>}
                {!experiences.some((e) => e.role.trim() && e.company.trim()) && (
                  <li>• Registre uma experiência (+10%)</li>
                )}
                {!education.some((ed) => ed.course.trim()) &&
                  !courses.some((c) => c.name.trim()) && (
                    <li>• Informe sua formação ou cursos (+10%)</li>
                  )}
              </ul>
            )}
          </div>
        </aside>

        {/* Right: Structured Editor OR Print-Ready Preview */}
        <div className="lg:col-span-8 print:w-full print:m-0">
          {previewMode ? (
            /* Printable Resume Sheet */
            <div
              ref={printSheetRef}
              className="print-resume-sheet bg-white border border-slate-200 rounded-xl p-5 sm:p-8 space-y-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 print:hidden">
                <span className="text-xs font-semibold text-slate-500">
                  Pré-visualização do meu currículo / impressão (1 folha A4)
                </span>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => printSinglePageElement(printSheetRef.current)}
                    className="inline-flex items-center gap-1.5 px-3.5 min-h-[40px] py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-lg cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Imprimir / Salvar PDF</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewMode(false)}
                    className="px-3.5 min-h-[40px] py-2 border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
                  >
                    Editar currículo
                  </button>
                </div>
              </div>

              <div className="print-sheet-body space-y-6">
                <div className="print-sheet-header pb-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-start gap-5">
                  {photoUrl && (
                    <img
                      src={photoUrl}
                      alt={`Foto de ${fullName || 'Candidato'}`}
                      className="print-sheet-photo w-24 h-24 rounded-2xl object-cover border border-slate-200 shrink-0 shadow-xs"
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <h2 className="print-sheet-title font-display text-2xl font-bold text-slate-900">
                      {fullName || 'Seu Nome'}
                    </h2>
                    <p className="print-sheet-subtitle text-base font-medium text-blue-800 mt-0.5">
                      {desiredRole}
                      {experienceLevel ? ` · ${experienceLevel}` : ''}
                    </p>
                    <p className="print-sheet-meta text-sm text-slate-600 mt-2">
                      {address ? `${address}, ` : ''}
                      {neighborhood ? `${neighborhood} — ` : ''}
                      {city}, SP{zipCode ? ` · CEP ${zipCode}` : ''}
                    </p>
                    <p className="print-sheet-meta text-sm text-slate-600 mt-1">
                      {phone}
                      {secondaryPhone ? ` / ${secondaryPhone}` : ''} · {email}
                      {birthDate ? ` · Nasc.: ${birthDate}` : ''}
                    </p>
                    <p className="print-sheet-meta text-xs text-slate-500 mt-1.5">
                      {hasDriversLicense}
                      {hasOwnTransport ? ` · Locomoção: ${hasOwnTransport}` : ''} · Disponibilidade:{' '}
                      {availability}
                      {salaryExpectation ? ` · Pretensão: ${salaryExpectation}` : ''}
                      {isPcd ? ` · PCD${pcdDetails ? ` (${pcdDetails})` : ''}` : ''}
                    </p>
                    {linkedinOrPortfolio && (
                      <p className="print-sheet-meta text-xs text-blue-800 mt-1 break-all">
                        {linkedinOrPortfolio}
                      </p>
                    )}
                  </div>
                </div>

                {(desiredDepartments.length > 0 || preferredStoreUnit) && (
                  <div className="print-sheet-grid-2 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-slate-700">
                    {desiredDepartments.length > 0 && (
                      <div>
                        <p className="text-xs font-semibold text-slate-500">Setores de interesse</p>
                        <p className="mt-0.5">{desiredDepartments.join(' · ')}</p>
                      </div>
                    )}
                    {preferredStoreUnit && (
                      <div>
                        <p className="text-xs font-semibold text-slate-500">Unidade preferida</p>
                        <p className="mt-0.5">{preferredStoreUnit}</p>
                      </div>
                    )}
                  </div>
                )}

                {summary && (
                  <div className="print-avoid-break">
                    <h3 className="print-sheet-heading font-display text-sm font-bold text-slate-900 mb-1.5">
                      Resumo Profissional
                    </h3>
                    <p className="text-sm text-slate-700 leading-relaxed print:leading-snug">{summary}</p>
                  </div>
                )}

                {parsedSkills.length > 0 && (
                  <div className="print-sheet-section print-avoid-break pt-4 border-t border-slate-100">
                    <h3 className="print-sheet-heading font-display text-sm font-bold text-slate-900 mb-1.5">
                      Competências e Habilidades
                    </h3>
                    <p className="text-sm text-slate-700">{parsedSkills.join(' · ')}</p>
                  </div>
                )}

                {experiences.length > 0 && (
                  <div className="print-sheet-section pt-4 border-t border-slate-100 space-y-3">
                    <h3 className="print-sheet-heading font-display text-sm font-bold text-slate-900">
                      Experiência Profissional
                    </h3>
                    {experiences.map((exp) => (
                      <div key={exp.id} className="print-avoid-break">
                        <p className="text-sm font-semibold text-slate-900">
                          {exp.role} — {exp.company}{' '}
                          <span className="font-normal text-xs text-slate-500">({exp.period})</span>
                        </p>
                        {exp.description && (
                          <p className="text-sm text-slate-700 mt-0.5 leading-snug">{exp.description}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {(educationLevel || education.length > 0 || courses.length > 0 || languages.length > 0) && (
                  <div className="print-sheet-section print-sheet-grid-2 pt-4 border-t border-slate-100 grid grid-cols-1 gap-4">
                    {(educationLevel || education.length > 0) && (
                      <div className="print-avoid-break space-y-1.5">
                        <h3 className="print-sheet-heading font-display text-sm font-bold text-slate-900">
                          Formação Acadêmica
                        </h3>
                        {educationLevel && (
                          <p className="text-sm text-slate-700">
                            Escolaridade: <strong>{educationLevel}</strong>
                          </p>
                        )}
                        {education.map((edu) => (
                          <p key={edu.id} className="text-sm text-slate-700">
                            <strong>{edu.course}</strong> · {edu.institution} ({edu.year}
                            {edu.status ? ` — ${edu.status}` : ''})
                          </p>
                        ))}
                      </div>
                    )}

                    {(courses.length > 0 || languages.length > 0) && (
                      <div className="print-avoid-break space-y-2.5">
                        {courses.length > 0 && (
                          <div className="space-y-1">
                            <h3 className="print-sheet-heading font-display text-sm font-bold text-slate-900">
                              Cursos e Certificações
                            </h3>
                            {courses.map((c) => (
                              <p key={c.id} className="text-sm text-slate-700">
                                <strong>{c.name}</strong>
                                {c.institution ? ` · ${c.institution}` : ''}
                                {c.hours ? ` · ${c.hours}` : ''}
                                {c.year ? ` (${c.year})` : ''}
                              </p>
                            ))}
                          </div>
                        )}

                        {languages.length > 0 && (
                          <div className="space-y-1">
                            <h3 className="print-sheet-heading font-display text-sm font-bold text-slate-900">
                              Idiomas
                            </h3>
                            <p className="text-sm text-slate-700">
                              {languages.map((l) => `${l.language} (${l.level})`).join(' · ')}
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {(workedAtIquegamiBefore || referralInfo || additionalNotes) && (
                  <div className="print-sheet-section print-avoid-break pt-4 border-t border-slate-100 space-y-1 text-sm text-slate-700">
                    <h3 className="print-sheet-heading font-display text-sm font-bold text-slate-900">
                      Informações Adicionais
                    </h3>
                    {workedAtIquegamiBefore && (
                      <p>• Já trabalhou anteriormente em empresa parceira do portal.</p>
                    )}
                    {referralInfo && <p>• Como conheceu / Indicação: {referralInfo}</p>}
                    {additionalNotes && (
                      <p className="break-words">• Observações: {additionalNotes}</p>
                    )}
                  </div>
                )}

                <div className="hidden print:flex items-center justify-between pt-4 mt-4 border-t border-slate-200 text-[10px] text-slate-400">
                  <span>Currículo gerado pelo Portal RH Olímpia</span>
                  <span>rholimpia.com.br</span>
                </div>
              </div>
            </div>
          ) : (
            /* Structured Resume Editor */
            <form
              onSubmit={handleSaveCurrent}
              className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-7 space-y-6 sm:space-y-7"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    {isCreatingNew || !activeResume ? 'Cadastrar Currículo' : 'Editar Meu Currículo'}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {activeResume
                      ? `Atualizado em ${formatShortDate(activeResume.updatedAt)}`
                      : 'Preencha os campos abaixo e salve para registrar seu currículo.'}
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPreviewMode(true)}
                    className="inline-flex items-center justify-center gap-1.5 px-3 min-h-[44px] sm:min-h-0 sm:py-2 border border-slate-200 rounded-xl sm:rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Visualizar / PDF</span>
                  </button>
                  {activeResume && !isCreatingNew && (
                    <button
                      type="button"
                      onClick={async () => {
                        await onDeleteResume(activeResume.id);
                        setSaveMessage(null);
                      }}
                      className="inline-flex items-center justify-center gap-1 px-3 min-h-[44px] sm:min-h-0 sm:py-2 border border-slate-200 rounded-xl sm:rounded-lg text-xs font-medium text-slate-600 hover:text-red-700 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Excluir</span>
                    </button>
                  )}
                  {isCreatingNew && myResumes.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsCreatingNew(false);
                        setSaveMessage(null);
                      }}
                      className="px-3 min-h-[44px] sm:min-h-0 sm:py-2 border border-slate-200 rounded-xl sm:rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
                    >
                      Cancelar
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={saving}
                    className="col-span-2 sm:col-span-1 px-4 min-h-[44px] sm:min-h-0 sm:py-2 bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-xs font-semibold rounded-xl sm:rounded-lg transition-colors cursor-pointer"
                  >
                    {saving
                      ? 'Salvando...'
                      : isCreatingNew || !activeResume
                        ? 'Salvar meu currículo'
                        : 'Salvar alterações'}
                  </button>
                </div>
              </div>

              {saveMessage && (
                <div
                  role="status"
                  className={`p-3 border rounded-lg text-sm flex items-center gap-2 ${
                    saveMessage.type === 'error'
                      ? 'bg-red-50 border-red-200 text-red-900'
                      : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  }`}
                >
                  {saveMessage.type === 'success' && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                  )}
                  <span>{saveMessage.text}</span>
                </div>
              )}

              {/* Privacy & Status Controls */}
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Privacidade do currículo
                  </label>
                  <div className="w-full inline-flex items-start gap-2 px-3 py-2 text-xs font-semibold border border-emerald-200 rounded-lg bg-emerald-50/70 text-emerald-900">
                    <Lock className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
                    <span className="leading-snug break-words">Somente você e empresas aplicadas</span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Situação profissional
                  </label>
                  <select
                    value={reviewStatus}
                    onChange={(e) => setReviewStatus(e.target.value as ResumeReviewStatus)}
                    className="w-full px-3 py-2 text-xs font-medium border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-red-600"
                  >
                    <option value="Disponível">Disponível para contratação</option>
                    <option value="Em processo">Em processo seletivo</option>
                    <option value="Contratado">Já recolocado</option>
                  </select>
                </div>

                <div className="flex items-end">
                  <label className="flex items-center gap-2 text-xs font-medium text-slate-800 pb-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isDefault}
                      onChange={(e) => setIsDefault(e.target.checked)}
                      className="w-4 h-4 accent-red-600"
                    />
                    <span>Usar como currículo padrão (1 clique)</span>
                  </label>
                </div>

                <p className="sm:col-span-3 text-[11px] text-slate-600 leading-relaxed pt-2 border-t border-slate-200/70">
                  Privacidade garantida: apenas você visualiza e gerencia este currículo. Outros
                  candidatos não têm acesso, e as empresas visualizam apenas os currículos enviados
                  diretamente para as vagas delas.
                </p>
              </div>

              {/* Section Stepper / Filter */}
              <div
                role="tablist"
                aria-label="Seções do currículo"
                className="flex flex-wrap items-center gap-2 pb-1.5"
              >
                {(
                  [
                    { id: 'all', label: 'Visão completa' },
                    { id: 'pessoais', label: '1. Pessoais' },
                    { id: 'objetivo', label: '2. Objetivo e Áreas' },
                    { id: 'resumo', label: '3. Resumo e Skills' },
                    { id: 'experiencias', label: '4. Experiências' },
                    { id: 'formacao', label: '5. Formação e Cursos' },
                    { id: 'extras', label: '6. Idiomas e Extras' },
                  ] as const
                ).map((sec) => {
                  const active = editorSection === sec.id;
                  return (
                    <button
                      key={sec.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setEditorSection(sec.id)}
                      className={`px-3.5 min-h-[40px] text-xs font-semibold rounded-xl border transition-colors whitespace-nowrap shrink-0 snap-start cursor-pointer ${
                        active
                          ? 'border-red-600 bg-red-50 text-red-700'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {sec.label}
                    </button>
                  );
                })}
              </div>

              {/* Section 1: Personal Data & Contact */}
              <div
                className={`space-y-4 ${
                  editorSection !== 'all' && editorSection !== 'pessoais' ? 'hidden' : ''
                }`}
              >
                <h3 className="text-sm font-semibold text-slate-900 pb-2 border-b border-slate-100">
                  1. Dados Pessoais e Localização
                </h3>

                {/* Candidate 1 Profile Photo Uploader */}
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    {photoUrl ? (
                      <img
                        src={photoUrl}
                        alt={`Foto de perfil de ${fullName || 'candidato'}`}
                        className="w-16 h-16 rounded-full object-cover border-2 border-white shadow-sm shrink-0"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-full bg-white border border-slate-300 flex items-center justify-center text-slate-400 shrink-0">
                        <User className="w-7 h-7" aria-hidden="true" />
                      </div>
                    )}
                    <div className="space-y-0.5">
                      <p className="text-sm font-semibold text-slate-900">
                        Foto de perfil no currículo (opcional · 1 foto)
                      </p>
                      <p className="text-xs text-slate-500">
                        Aparece no topo do seu currículo para os recrutadores e na versão para impressão (JPG, PNG ou WebP).
                      </p>
                      {photoUploadError && (
                        <p role="alert" className="text-xs font-medium text-red-700 pt-0.5">
                          {photoUploadError}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <label className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg text-xs font-semibold text-slate-800 cursor-pointer transition-colors">
                      <Camera className="w-3.5 h-3.5 text-red-700" aria-hidden="true" />
                      <span>
                        {uploadingPhoto
                          ? 'Processando...'
                          : photoUrl
                            ? 'Trocar foto'
                            : 'Enviar foto'}
                      </span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        disabled={uploadingPhoto}
                        className="sr-only"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          e.target.value = '';
                          if (!file) return;
                          setPhotoUploadError(null);
                          setUploadingPhoto(true);
                          const res = await compressImageFile(file, { maxDimension: 480 });
                          setUploadingPhoto(false);
                          if (!res.ok) {
                            setPhotoUploadError(res.error);
                            return;
                          }
                          setPhotoUrl(res.dataUrl);
                        }}
                      />
                    </label>
                    {photoUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          setPhotoUrl('');
                          setPhotoUploadError(null);
                        }}
                        className="inline-flex items-center gap-1 px-3 py-2 border border-slate-200 bg-white hover:bg-red-50 hover:text-red-700 hover:border-red-200 rounded-lg text-xs font-medium text-slate-600 cursor-pointer transition-colors"
                      >
                        <X className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Remover</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Título do currículo *
                    </label>
                    <input
                      type="text"
                      value={label}
                      onChange={(e) => setLabel(e.target.value)}
                      placeholder="Ex.: Currículo Principal — Operador de Caixa"
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Nome completo *
                    </label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Data de nascimento
                    </label>
                    <input
                      type="date"
                      value={birthDate}
                      onChange={(e) => setBirthDate(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">E-mail *</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Telefone / WhatsApp *
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="(17) 99999-0000"
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Telefone para recados
                    </label>
                    <input
                      type="tel"
                      value={secondaryPhone}
                      onChange={(e) => setSecondaryPhone(e.target.value)}
                      placeholder="(17) 99999-0000 (opcional)"
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Cidade</label>
                    <select
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-red-600"
                    >
                      {CITY_OPTIONS.filter((c) => c !== 'Todas').map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Bairro</label>
                    <input
                      type="text"
                      value={neighborhood}
                      onChange={(e) => setNeighborhood(e.target.value)}
                      placeholder="Ex.: Centro, Jardim Glória..."
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">CEP</label>
                    <input
                      type="text"
                      value={zipCode}
                      onChange={(e) => setZipCode(e.target.value)}
                      placeholder="15400-000"
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Endereço completo (Rua / Av. e número)
                    </label>
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Ex.: Rua Américo Brasiliense, 420"
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">CNH</label>
                    <select
                      value={hasDriversLicense}
                      onChange={(e) => setHasDriversLicense(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-red-600"
                    >
                      <option value="Não possui">Não possui</option>
                      <option value="CNH Categoria A">CNH Categoria A</option>
                      <option value="CNH Categoria B">CNH Categoria B</option>
                      <option value="CNH Categoria AB">CNH Categoria AB</option>
                      <option value="CNH Categoria C">CNH Categoria C</option>
                      <option value="CNH Categoria D">CNH Categoria D</option>
                      <option value="CNH Categoria E">CNH Categoria E</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Meio de locomoção
                    </label>
                    <select
                      value={hasOwnTransport}
                      onChange={(e) => setHasOwnTransport(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-red-600"
                    >
                      {TRANSPORT_OPTIONS.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="pt-1 space-y-2.5">
                  <label className="flex items-center gap-2 text-xs font-medium text-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isPcd}
                      onChange={(e) => setIsPcd(e.target.checked)}
                      className="w-4 h-4 accent-red-600"
                    />
                    <span>Pessoa com Deficiência (PCD)</span>
                  </label>
                  {isPcd && (
                    <input
                      type="text"
                      value={pcdDetails}
                      onChange={(e) => setPcdDetails(e.target.value)}
                      placeholder="Informe tipo ou necessidade de adaptação (opcional)"
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                    />
                  )}
                </div>
              </div>

              {/* Section 2: Objective & Preferences */}
              <div
                className={`pt-4 border-t border-slate-200 space-y-4 ${
                  editorSection !== 'all' && editorSection !== 'objetivo' ? 'hidden' : ''
                }`}
              >
                <h3 className="text-sm font-semibold text-slate-900 pb-2 border-b border-slate-100">
                  2. Objetivo Profissional e Disponibilidade
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Cargo / Área desejada *
                    </label>
                    <input
                      type="text"
                      value={desiredRole}
                      onChange={(e) => setDesiredRole(e.target.value)}
                      placeholder="Ex.: Operador de Caixa, Repositor, Açougueiro"
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Nível de experiência
                    </label>
                    <select
                      value={experienceLevel}
                      onChange={(e) => setExperienceLevel(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-red-600"
                    >
                      <option value="">Selecione seu nível de experiência</option>
                      {EXPERIENCE_LEVEL_OPTIONS.map((lv) => (
                        <option key={lv} value={lv}>
                          {lv}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Disponibilidade de horário
                    </label>
                    <select
                      value={availability}
                      onChange={(e) => setAvailability(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-red-600"
                    >
                      {AVAILABILITY_OPTIONS.map((av) => (
                        <option key={av} value={av}>
                          {av}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Pretensão salarial (opcional)
                    </label>
                    <input
                      type="text"
                      value={salaryExpectation}
                      onChange={(e) => setSalaryExpectation(e.target.value)}
                      placeholder="Ex.: R$ 2.100,00 ou A combinar"
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Região ou área de atuação preferida (opcional)
                    </label>
                    <select
                      value={preferredStoreUnit}
                      onChange={(e) => setPreferredStoreUnit(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-red-600"
                    >
                      <option value="">Qualquer empresa ou unidade próxima à minha cidade</option>
                      <option value="Centro / Região Central">Centro / Região Central</option>
                      <option value="Bairros e Comércio Local">Bairros e Comércio Local</option>
                      <option value="Parques, Hotéis e Resorts">Parques, Hotéis e Resorts</option>
                      <option value="Distrito Industrial / Rodovias">Distrito Industrial / Rodovias</option>
                      <option value="Outras cidades da região">Outras cidades da região</option>
                      {preferredStoreUnit &&
                        ![
                          'Centro / Região Central',
                          'Bairros e Comércio Local',
                          'Parques, Hotéis e Resorts',
                          'Distrito Industrial / Rodovias',
                          'Outras cidades da região',
                        ].includes(preferredStoreUnit) && (
                          <option value={preferredStoreUnit}>{preferredStoreUnit}</option>
                        )}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-2">
                    Áreas e setores de interesse profissional (selecione um ou mais)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {CATEGORY_OPTIONS.filter((c): c is JobCategory => c !== 'Todas').map((cat) => {
                      const active = desiredDepartments.includes(cat);
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => handleToggleDepartment(cat)}
                          className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                            active
                              ? 'border-red-600 bg-red-50 text-red-700 font-semibold'
                              : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          {cat}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Section 3: Summary & Skills */}
              <div
                className={`pt-4 border-t border-slate-200 space-y-4 ${
                  editorSection !== 'all' && editorSection !== 'resumo' ? 'hidden' : ''
                }`}
              >
                <h3 className="text-sm font-semibold text-slate-900 pb-2 border-b border-slate-100">
                  3. Resumo Profissional e Competências
                </h3>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Resumo profissional
                  </label>
                  <textarea
                    rows={3}
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    placeholder="Descreva sua trajetória, pontos fortes e experiência em atendimento, caixa, perecíveis, estoque ou administrativo."
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Habilidades e conhecimentos (separados por vírgula)
                    </label>
                    <input
                      type="text"
                      value={skillsText}
                      onChange={(e) => setSkillsText(e.target.value)}
                      placeholder="Ex.: Atendimento ao cliente, PDV, Organização de gôndolas, Excel"
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      LinkedIn ou Portfólio (opcional)
                    </label>
                    <input
                      type="text"
                      value={linkedinOrPortfolio}
                      onChange={(e) => setLinkedinOrPortfolio(e.target.value)}
                      placeholder="https://linkedin.com/in/seu-perfil"
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                    />
                  </div>
                </div>
              </div>

              {/* Section 4: Experiences */}
              <div
                className={`pt-4 border-t border-slate-200 space-y-3 ${
                  editorSection !== 'all' && editorSection !== 'experiencias' ? 'hidden' : ''
                }`}
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-slate-900">
                    4. Experiências Profissionais
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setExperiences((prev) => [
                        ...prev,
                        {
                          id: `exp-${Date.now()}`,
                          role: '',
                          company: '',
                          period: '',
                          description: '',
                        },
                      ])
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 hover:text-blue-800 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Adicionar experiência</span>
                  </button>
                </div>

                {experiences.length === 0 && (
                  <p className="text-xs text-slate-500">
                    Se for seu primeiro emprego, você pode pular esta etapa ou adicionar estágios/trabalhos informais.
                  </p>
                )}

                {experiences.map((exp) => (
                  <div
                    key={exp.id}
                    className="pt-3 border-t border-slate-100 first:border-t-0 space-y-2.5"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <input
                        type="text"
                        value={exp.role}
                        onChange={(e) =>
                          setExperiences((prev) =>
                            prev.map((x) =>
                              x.id === exp.id ? { ...x, role: e.target.value } : x
                            )
                          )
                        }
                        placeholder="Cargo ocupado"
                        className="px-3 py-1.5 text-sm border border-slate-300 rounded-lg"
                      />
                      <input
                        type="text"
                        value={exp.company}
                        onChange={(e) =>
                          setExperiences((prev) =>
                            prev.map((x) =>
                              x.id === exp.id ? { ...x, company: e.target.value } : x
                            )
                          )
                        }
                        placeholder="Empresa / Comércio"
                        className="px-3 py-1.5 text-sm border border-slate-300 rounded-lg"
                      />
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={exp.period}
                          onChange={(e) =>
                            setExperiences((prev) =>
                              prev.map((x) =>
                                x.id === exp.id ? { ...x, period: e.target.value } : x
                              )
                            )
                          }
                          placeholder="Período (ex.: 2022–2025)"
                          className="flex-1 px-3 py-1.5 text-sm border border-slate-300 rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setExperiences((prev) => prev.filter((x) => x.id !== exp.id))
                          }
                          aria-label="Remover experiência"
                          className="px-2 text-slate-400 hover:text-red-700 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <textarea
                      rows={2}
                      value={exp.description}
                      onChange={(e) =>
                        setExperiences((prev) =>
                          prev.map((x) =>
                            x.id === exp.id ? { ...x, description: e.target.value } : x
                          )
                        )
                      }
                      placeholder="Principais atividades e responsabilidades"
                      className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                ))}
              </div>

              {/* Section 5: Education */}
              <div
                className={`pt-4 border-t border-slate-200 space-y-3 ${
                  editorSection !== 'all' && editorSection !== 'formacao' ? 'hidden' : ''
                }`}
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-slate-900">5. Formação Acadêmica</h3>
                  <button
                    type="button"
                    onClick={() =>
                      setEducation((prev) => [
                        ...prev,
                        {
                          id: `edu-${Date.now()}`,
                          course: '',
                          institution: '',
                          year: '',
                          status: 'Concluído',
                        },
                      ])
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 hover:text-blue-800 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Adicionar formação</span>
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Grau de escolaridade principal
                  </label>
                  <select
                    value={educationLevel}
                    onChange={(e) => setEducationLevel(e.target.value)}
                    className="w-full sm:w-80 px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-red-600"
                  >
                    <option value="">Selecione...</option>
                    {EDUCATION_LEVEL_OPTIONS.map((lvl) => (
                      <option key={lvl} value={lvl}>
                        {lvl}
                      </option>
                    ))}
                  </select>
                </div>

                {education.map((edu) => (
                  <div key={edu.id} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                    <input
                      type="text"
                      value={edu.course}
                      onChange={(e) =>
                        setEducation((prev) =>
                          prev.map((x) =>
                            x.id === edu.id ? { ...x, course: e.target.value } : x
                          )
                        )
                      }
                      placeholder="Curso / Ensino"
                      className="sm:col-span-4 px-3 py-1.5 text-sm border border-slate-300 rounded-lg"
                    />
                    <input
                      type="text"
                      value={edu.institution}
                      onChange={(e) =>
                        setEducation((prev) =>
                          prev.map((x) =>
                            x.id === edu.id ? { ...x, institution: e.target.value } : x
                          )
                        )
                      }
                      placeholder="Escola / Instituição"
                      className="sm:col-span-3 px-3 py-1.5 text-sm border border-slate-300 rounded-lg"
                    />
                    <select
                      value={edu.status || 'Concluído'}
                      onChange={(e) =>
                        setEducation((prev) =>
                          prev.map((x) =>
                            x.id === edu.id ? { ...x, status: e.target.value } : x
                          )
                        )
                      }
                      className="sm:col-span-2 px-2.5 py-1.5 text-sm border border-slate-300 rounded-lg bg-white"
                    >
                      <option value="Concluído">Concluído</option>
                      <option value="Cursando">Cursando</option>
                      <option value="Incompleto">Incompleto</option>
                    </select>
                    <input
                      type="text"
                      value={edu.year}
                      onChange={(e) =>
                        setEducation((prev) =>
                          prev.map((x) => (x.id === edu.id ? { ...x, year: e.target.value } : x))
                        )
                      }
                      placeholder="Ano"
                      className="sm:col-span-2 px-3 py-1.5 text-sm border border-slate-300 rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setEducation((prev) => prev.filter((x) => x.id !== edu.id))
                      }
                      aria-label="Remover formação"
                      className="sm:col-span-1 flex items-center justify-center text-slate-400 hover:text-red-700 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Section 6: Complementary Courses & Certifications */}
              <div
                className={`pt-4 border-t border-slate-200 space-y-3 ${
                  editorSection !== 'all' && editorSection !== 'formacao' ? 'hidden' : ''
                }`}
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-slate-900">
                    6. Cursos Complementares e Certificações
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setCourses((prev) => [
                        ...prev,
                        {
                          id: `crs-${Date.now()}`,
                          name: '',
                          institution: '',
                          hours: '',
                          year: '',
                        },
                      ])
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 hover:text-blue-800 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Adicionar curso</span>
                  </button>
                </div>

                {courses.length === 0 && (
                  <p className="text-xs text-slate-500">
                    Ex.: Boas Práticas de Manipulação de Alimentos, Operação de Caixa, Operador de
                    Empilhadeira, Atendimento ao Cliente.
                  </p>
                )}

                {courses.map((crs) => (
                  <div key={crs.id} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                    <input
                      type="text"
                      value={crs.name}
                      onChange={(e) =>
                        setCourses((prev) =>
                          prev.map((x) => (x.id === crs.id ? { ...x, name: e.target.value } : x))
                        )
                      }
                      placeholder="Nome do curso / NR"
                      className="sm:col-span-5 px-3 py-1.5 text-sm border border-slate-300 rounded-lg"
                    />
                    <input
                      type="text"
                      value={crs.institution}
                      onChange={(e) =>
                        setCourses((prev) =>
                          prev.map((x) =>
                            x.id === crs.id ? { ...x, institution: e.target.value } : x
                          )
                        )
                      }
                      placeholder="Instituição (ex.: SENAI, SEBRAE)"
                      className="sm:col-span-3 px-3 py-1.5 text-sm border border-slate-300 rounded-lg"
                    />
                    <input
                      type="text"
                      value={crs.hours}
                      onChange={(e) =>
                        setCourses((prev) =>
                          prev.map((x) => (x.id === crs.id ? { ...x, hours: e.target.value } : x))
                        )
                      }
                      placeholder="Carga (ex.: 40h)"
                      className="sm:col-span-2 px-3 py-1.5 text-sm border border-slate-300 rounded-lg"
                    />
                    <input
                      type="text"
                      value={crs.year}
                      onChange={(e) =>
                        setCourses((prev) =>
                          prev.map((x) => (x.id === crs.id ? { ...x, year: e.target.value } : x))
                        )
                      }
                      placeholder="Ano"
                      className="sm:col-span-1 px-2.5 py-1.5 text-sm border border-slate-300 rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={() => setCourses((prev) => prev.filter((x) => x.id !== crs.id))}
                      aria-label="Remover curso"
                      className="sm:col-span-1 flex items-center justify-center text-slate-400 hover:text-red-700 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Section 7: Languages & Additional Info */}
              <div
                className={`pt-4 border-t border-slate-200 space-y-4 ${
                  editorSection !== 'all' && editorSection !== 'extras' ? 'hidden' : ''
                }`}
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-slate-900">
                    7. Idiomas e Informações Adicionais
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setLanguages((prev) => [
                        ...prev,
                        { id: `lang-${Date.now()}`, language: '', level: 'Básico' },
                      ])
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 hover:text-blue-800 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Adicionar idioma</span>
                  </button>
                </div>

                {languages.map((lang) => (
                  <div key={lang.id} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                    <input
                      type="text"
                      value={lang.language}
                      onChange={(e) =>
                        setLanguages((prev) =>
                          prev.map((x) =>
                            x.id === lang.id ? { ...x, language: e.target.value } : x
                          )
                        )
                      }
                      placeholder="Idioma (ex.: Inglês, Espanhol, Libras)"
                      className="sm:col-span-7 px-3 py-1.5 text-sm border border-slate-300 rounded-lg"
                    />
                    <select
                      value={lang.level}
                      onChange={(e) =>
                        setLanguages((prev) =>
                          prev.map((x) =>
                            x.id === lang.id ? { ...x, level: e.target.value } : x
                          )
                        )
                      }
                      className="sm:col-span-4 px-3 py-1.5 text-sm border border-slate-300 rounded-lg bg-white"
                    >
                      <option value="Básico">Básico</option>
                      <option value="Intermediário">Intermediário</option>
                      <option value="Avançado">Avançado</option>
                      <option value="Fluente">Fluente</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => setLanguages((prev) => prev.filter((x) => x.id !== lang.id))}
                      aria-label="Remover idioma"
                      className="sm:col-span-1 flex items-center justify-center text-slate-400 hover:text-red-700 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div className="flex items-center">
                    <label className="flex items-center gap-2 text-xs font-medium text-slate-800 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={workedAtIquegamiBefore}
                        onChange={(e) => setWorkedAtIquegamiBefore(e.target.checked)}
                        className="w-4 h-4 accent-red-600"
                      />
                      <span>Já trabalhei anteriormente em empresa parceira do portal</span>
                    </label>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Indicação / Como conheceu a vaga (opcional)
                    </label>
                    <input
                      type="text"
                      value={referralInfo}
                      onChange={(e) => setReferralInfo(e.target.value)}
                      placeholder="Ex.: Indicação de colaborador, cartaz na loja, site"
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Observações adicionais ao recrutador (opcional)
                  </label>
                  <textarea
                    rows={2}
                    value={additionalNotes}
                    onChange={(e) => setAdditionalNotes(e.target.value)}
                    placeholder="Ex.: Disponibilidade para início imediato, interesse em horas extras ou cobertura de férias."
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-red-600"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 text-xs text-slate-500">
                  <span>Completude atual:</span>
                  <strong className={`font-mono tabular-nums ${completenessMeta.textClass}`}>
                    {completeness}% · {completenessMeta.label}
                  </strong>
                </div>
                <div className="flex items-center gap-2">
                  {editorSection !== 'all' && (
                    <button
                      type="button"
                      onClick={() => setEditorSection('all')}
                      className="px-3.5 py-2 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      Mostrar todas as seções
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-5 py-2.5 bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold rounded-lg transition-colors cursor-pointer"
                  >
                    {saving
                      ? 'Salvando...'
                      : isCreatingNew || !activeResume
                        ? 'Salvar meu currículo'
                        : 'Salvar alterações'}
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
