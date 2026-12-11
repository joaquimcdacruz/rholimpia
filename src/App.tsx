import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { collection, doc, getDocs, limit, onSnapshot, query, where } from 'firebase/firestore';
import { AboutView } from './components/AboutView';
import { BlogView } from './components/BlogView';
import { CandidateAreaView } from './components/CandidateAreaView';
import { CompaniesDirectoryView } from './components/CompaniesDirectoryView';
import { CompanyCareerPageView } from './components/CompanyCareerPageView';
import { ContactView } from './components/ContactView';
import { EmployerAreaView } from './components/EmployerAreaView';
import { Footer } from './components/Footer';
import { Header, type ActiveTab } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { HomeLandingView } from './components/HomeLandingView';
import { JobDetailPageView } from './components/JobDetailPageView';
import { JobsBoard } from './components/JobsBoard';
import { LgpdConsentBanner } from './components/LgpdConsentBanner';
import { MobileBottomNav } from './components/MobileBottomNav';
import { NotificationToast } from './components/NotificationToast';
import { PrivacyPolicyView } from './components/PrivacyPolicyView';
import { ResumeControlView } from './components/ResumeControlView';
import { RhAccessView } from './components/RhAccessView';
import { SectorsAndCompanies } from './components/SectorsAndCompanies';
import { TermsOfUseView } from './components/TermsOfUseView';
import { mergeBlogArticles, type BlogArticle } from './data/blogArticles';
import { PORTAL_BRAND } from './data/iquegamiStores';
import { OperationType, auth, db, googleProvider, handleFirestoreError } from './firebase';
import {
  checkUserPortalRole,
  createApplicationDoc,
  createEmployerDoc,
  createJobDoc,
  createResumeDoc,
  deleteApplicationDoc,
  deleteBlogPostDoc,
  deleteCandidateDoc,
  deleteJobDoc,
  deleteNotificationDoc,
  deleteResumeDoc,
  ensureCandidateProfileDoc,
  getCandidateDefaultResumeDoc,
  inviteResumeToJobDoc,
  isFirestoreQuotaError,
  mapApplicationDoc,
  mapBlogPostDoc,
  mapCandidateDoc,
  mapEmployerDoc,
  mapEmployerResumeControlDoc,
  mapJobDoc,
  mapNotificationDoc,
  mapPublicCompanyDoc,
  mapResumeDoc,
  markAllNotificationsReadDoc,
  markNotificationReadDoc,
  registerNewCompanyAccount,
  saveBlogPostDoc,
  saveEmployerResumeControlDoc,
  sendAdminNotificationsBatchDoc,
  sendCompanyApplicantNotificationDoc,
  sendManualWhatsappNotification,
  sendTestNotificationDoc,
  deleteEmployerDoc,
  deleteAllEmployersDoc,
  migrateConfidencialJobsToRhOlimpia,
  repairPublishedJobsAndCompaniesByAdmin,
  toggleSavedJobDoc,
  updateApplicationDoc,
  updateCandidateProfileDoc,
  updateEmployerDoc,
  updateJobDoc,
  updateJobStatusDoc,
  updateResumeDoc,
  updateResumeStatusByAdminDoc,
  type AdminNotificationRecipient,
  type PortalUserRole,
} from './services/firestoreData';
import type {
  Application,
  ApplicationStatus,
  CandidateProfile,
  CompanySummary,
  EmployerAccount,
  EmployerResumeControl,
  EmployerResumeStage,
  EmployerStats,
  Job,
  JobStatus,
  JobUpdatePayload,
  NotificationRecord,
  PublicCompany,
  ResumeRecord,
} from './types';

import { computeResumeCompleteness } from './utils/formatters';
import { sanitizePublicJob } from './utils/jobSanitizer';
import {
  readInitialDeepLinkParams,
  slugifyCompany,
  syncUrlDeepLink,
} from './utils/urlDeepLink';
import { findJobBySlugOrId } from './utils/urlSlug';
import { syncSeoMetadata } from './utils/seoMetadata';

const PUBLIC_CATALOG_CACHE_KEY = 'rh_olimpia_public_catalog_v1';
const BLOG_OVERRIDES_CACHE_KEY = 'rh_olimpia_blog_overrides_v1';
const PUBLIC_CATALOG_FRESH_TTL_MS = 3 * 60 * 1000;
const BLOG_CACHE_FRESH_TTL_MS = 3 * 60 * 1000;

function normalizeSearchText(value?: string | null): string {
  return String(value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function normalizeBlogOverridesList(arr: unknown): BlogArticle[] {
  if (!Array.isArray(arr)) return [];
  return arr
    .filter(
      (item): item is BlogArticle =>
        Boolean(item && typeof item === 'object' && 'slug' in item && typeof item.slug === 'string')
    )
    .map((item) => ({
      ...item,
      slug: String(item.slug).trim(),
      published: item.published !== false,
      isCloudSaved: true,
    }));
}

function readHydratedPublicCatalog(): {
  jobs: Job[];
  publicCompanies: PublicCompany[];
  isFresh: boolean;
} {
  if (typeof window === 'undefined') return { jobs: [], publicCompanies: [], isFresh: false };
  const normalizeJobs = (arr: unknown): Job[] => {
    if (!Array.isArray(arr)) return [];
    return arr
      .filter((item): item is Job => Boolean(item && typeof item === 'object' && 'id' in item))
      .map((item) => sanitizePublicJob(item));
  };
  const normalizeCompanies = (arr: unknown): PublicCompany[] => {
    if (!Array.isArray(arr)) return [];
    return arr.filter(
      (c): c is PublicCompany =>
        Boolean(
          c &&
            typeof c === 'object' &&
            'companyName' in c &&
            !String((c as PublicCompany).companyName || '')
              .toLowerCase()
              .includes('confidencial')
        )
    );
  };

  try {
    const ssrEl = document.getElementById('portal-ssr-state');
    if (ssrEl?.textContent) {
      const parsed = JSON.parse(ssrEl.textContent) as {
        jobs?: unknown;
        publicCompanies?: unknown;
        ts?: number;
      };
      const ssrJobs = normalizeJobs(parsed?.jobs);
      const ssrCompanies = normalizeCompanies(parsed?.publicCompanies);
      const isFresh =
        typeof parsed?.ts === 'number' && Date.now() - parsed.ts < PUBLIC_CATALOG_FRESH_TTL_MS;
      if (ssrJobs.length > 0 || ssrCompanies.length > 0) {
        return { jobs: ssrJobs, publicCompanies: ssrCompanies, isFresh };
      }
    }
  } catch {
    // fallback to localStorage cache
  }

  try {
    const raw = window.localStorage.getItem(PUBLIC_CATALOG_CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as {
        jobs?: unknown;
        publicCompanies?: unknown;
        ts?: number;
      };
      const cachedJobs = normalizeJobs(parsed?.jobs);
      const cachedCompanies = normalizeCompanies(parsed?.publicCompanies);
      const isFresh =
        typeof parsed?.ts === 'number' &&
        Date.now() - parsed.ts < PUBLIC_CATALOG_FRESH_TTL_MS &&
        (cachedJobs.length > 0 || cachedCompanies.length > 0);
      return {
        jobs: cachedJobs,
        publicCompanies: cachedCompanies,
        isFresh,
      };
    }
  } catch {
    // ignore storage errors
  }

  return { jobs: [], publicCompanies: [], isFresh: false };
}

function readHydratedBlogOverrides(): { blogOverrides: BlogArticle[]; isFresh: boolean } {
  if (typeof window === 'undefined') return { blogOverrides: [], isFresh: false };

  let ssrPosts: BlogArticle[] = [];
  let ssrTs = 0;
  try {
    const ssrEl = document.getElementById('portal-ssr-state');
    if (ssrEl?.textContent) {
      const parsed = JSON.parse(ssrEl.textContent) as { blogOverrides?: unknown; ts?: number };
      ssrPosts = normalizeBlogOverridesList(parsed?.blogOverrides);
      ssrTs = typeof parsed?.ts === 'number' ? parsed.ts : 0;
    }
  } catch {
    // ignore SSR parse errors
  }

  let localPosts: BlogArticle[] = [];
  let localTs = 0;
  try {
    const raw = window.localStorage.getItem(BLOG_OVERRIDES_CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { posts?: unknown; ts?: number };
      localPosts = normalizeBlogOverridesList(parsed?.posts);
      localTs = typeof parsed?.ts === 'number' ? parsed.ts : 0;
    }
  } catch {
    // ignore storage errors
  }

  const bySlug = new Map<string, BlogArticle>();
  const primary = localTs >= ssrTs ? ssrPosts : localPosts;
  const secondary = localTs >= ssrTs ? localPosts : ssrPosts;

  for (const item of primary) {
    bySlug.set(item.slug.toLowerCase(), item);
  }
  for (const item of secondary) {
    const key = item.slug.toLowerCase();
    const prev = bySlug.get(key);
    if (!prev) {
      bySlug.set(key, item);
      continue;
    }
    const prevTime = prev.cloudUpdatedAt || prev.updatedAt || '';
    const itemTime = item.cloudUpdatedAt || item.updatedAt || '';
    const mergedCover = item.coverImage || prev.coverImage;
    if (itemTime >= prevTime || (!prev.coverImage && item.coverImage)) {
      bySlug.set(key, {
        ...item,
        ...(mergedCover ? { coverImage: mergedCover } : {}),
      });
    }
  }

  const latestTs = Math.max(ssrTs, localTs);
  const isFresh = latestTs > 0 && Date.now() - latestTs < BLOG_CACHE_FRESH_TTL_MS;

  return {
    blogOverrides: Array.from(bySlug.values()),
    isFresh,
  };
}

function persistBlogOverridesCache(posts: BlogArticle[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      BLOG_OVERRIDES_CACHE_KEY,
      JSON.stringify({ posts, ts: Date.now() })
    );
  } catch {
    // If localStorage hits 5 MB limit with many base64 covers, keep the most recently updated covers
    try {
      const sorted = [...posts].sort((a, b) =>
        (b.cloudUpdatedAt || b.updatedAt || '').localeCompare(
          a.cloudUpdatedAt || a.updatedAt || ''
        )
      );
      window.localStorage.setItem(
        BLOG_OVERRIDES_CACHE_KEY,
        JSON.stringify({ posts: sorted.slice(0, 20), ts: Date.now() })
      );
    } catch {
      // ignore storage quota errors
    }
  }
}

function persistPublicCatalogCache(partial: {
  jobs?: Job[];
  publicCompanies?: PublicCompany[];
}): void {
  if (typeof window === 'undefined') return;
  try {
    const existingRaw = window.localStorage.getItem(PUBLIC_CATALOG_CACHE_KEY);
    const existing = existingRaw
      ? (JSON.parse(existingRaw) as { jobs?: Job[]; publicCompanies?: PublicCompany[] })
      : {};
    const nextJobs = (partial.jobs ?? existing.jobs ?? []).map((j) => ({
      ...j,
      companyLogoUrl:
        typeof j.companyLogoUrl === 'string' &&
        j.companyLogoUrl.startsWith('data:') &&
        j.companyLogoUrl.length > 18000
          ? undefined
          : j.companyLogoUrl,
      companyProfilePhotoUrl: undefined,
    }));
    const nextCompanies = (partial.publicCompanies ?? existing.publicCompanies ?? []).map((c) => ({
      ...c,
      logoUrl:
        typeof c.logoUrl === 'string' && c.logoUrl.startsWith('data:') && c.logoUrl.length > 18000
          ? undefined
          : c.logoUrl,
      profilePhotoUrl: undefined,
      bannerUrl: undefined,
    }));
    window.localStorage.setItem(
      PUBLIC_CATALOG_CACHE_KEY,
      JSON.stringify({ jobs: nextJobs, publicCompanies: nextCompanies, ts: Date.now() })
    );
  } catch {
    // ignore quota errors
  }
}

const VALID_TABS: ActiveTab[] = [
  'inicio',
  'vagas',
  'empresas',
  'blog',
  'sobre',
  'candidato',
  'curriculos',
  'empresa',
  'rh-login',
  'privacidade',
  'termos',
  'fale-conosco',
];

function getBlogSlugFromLocation(): string | null {
  if (typeof window === 'undefined') return null;
  const match = window.location.pathname.match(/^\/blog\/([^/?#]+)\/?$/i);
  return match ? decodeURIComponent(match[1]) : null;
}

function getTabFromLocation(): ActiveTab {
  if (typeof window === 'undefined') return 'inicio';
  const deepLink = readInitialDeepLinkParams();
  if (deepLink.jobId || deepLink.searchQuery) return 'vagas';
  if (getBlogSlugFromLocation()) return 'blog';
  const hash = window.location.hash;
  if (hash.startsWith('#vaga=')) return 'vagas';
  const rawHash = hash.replace(/^#/, '');
  if (rawHash === 'contato') return 'fale-conosco';
  if (VALID_TABS.includes(rawHash as ActiveTab)) return rawHash as ActiveTab;
  const pathTab = window.location.pathname.replace(/^\/+|\/+$/g, '');
  if (pathTab === 'contato') return 'fale-conosco';
  return VALID_TABS.includes(pathTab as ActiveTab) ? (pathTab as ActiveTab) : 'inicio';
}

function getAuthErrorMessage(err: unknown): string {
  const code =
    err && typeof err === 'object' && 'code' in err ? String((err as { code: string }).code) : '';
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
    return 'Login cancelado. Clique novamente para entrar com sua conta Google.';
  }
  if (code === 'auth/popup-blocked') {
    return 'O navegador bloqueou a janela de login. Permita pop-ups para este site e tente novamente.';
  }
  if (code === 'auth/unauthorized-domain') {
    const host = typeof window !== 'undefined' ? window.location.hostname : '';
    return host
      ? `O domínio "${host}" ainda não está autorizado no Firebase Authentication. Adicione-o no Firebase Console (Authentication → Configurações → Domínios autorizados).`
      : 'Este domínio ainda não está autorizado no Firebase Authentication.';
  }
  return 'Não foi possível concluir a autenticação com sua conta Google.';
}

export default function App() {
  const [activeTab, setActiveTabState] = useState<ActiveTab>(getTabFromLocation);
  const [selectedBlogSlug, setSelectedBlogSlug] = useState<string | null>(getBlogSlugFromLocation);
  const [openCookiePreferences, setOpenCookiePreferences] = useState(false);
  const [employerInitialMode, setEmployerInitialMode] = useState<
    'manage' | 'post' | 'curriculos' | 'notificacoes' | 'blog'
  >('manage');
  const [pendingBlogEditSlug, setPendingBlogEditSlug] = useState<string | null>(null);
  const [candidateInitialSubTab, setCandidateInitialSubTab] = useState<
    'candidaturas' | 'salvas' | 'notificacoes' | 'preferencias'
  >('candidaturas');

  // Firebase Auth & RBAC state
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [portalRole, setPortalRole] = useState<PortalUserRole>({
    isSiteAdmin: false,
    isEmployer: false,
    isCandidate: false,
  });
  const [checkingAdmin, setCheckingAdmin] = useState(true);

  const activeTabRef = useRef<ActiveTab>(activeTab);
  activeTabRef.current = activeTab;
  const unsubsRef = useRef<(() => void)[]>([]);
  const ensuredCandidateUidsRef = useRef<Set<string>>(new Set());
  const seededDefaultEmployerRef = useRef(false);
  const syncedIquegamiEmailRef = useRef(false);
  const seenNotificationIdsRef = useRef<Set<string>>(new Set());
  const notificationsInitializedRef = useRef(false);

  const setActiveTab = useCallback((tab: ActiveTab, blogSlug: string | null = null) => {
    activeTabRef.current = tab;
    setActiveTabState(tab);
    setSelectedBlogSlug(tab === 'blog' ? blogSlug : null);
    setSelectedJobSlugOrId(null);
    setActiveSeoJobId(null);
    if (typeof window !== 'undefined') {
      const target =
        tab === 'inicio'
          ? '/'
          : tab === 'blog' && blogSlug
            ? `/blog/${encodeURIComponent(blogSlug)}`
            : `/${tab}`;
      const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
      if (current !== target) {
        window.history.replaceState(null, '', target);
      }
    }
  }, []);

  // Core synchronized Firestore states (hydrated synchronously from SSR state / local cache)
  const [initialPublicCatalog] = useState(() => readHydratedPublicCatalog());
  const [initialBlogState] = useState(() => readHydratedBlogOverrides());
  const [rawJobs, setRawJobs] = useState<Job[]>(() => initialPublicCatalog.jobs);
  const [publicCompanies, setPublicCompanies] = useState<PublicCompany[]>(
    () => initialPublicCatalog.publicCompanies
  );
  const [candidate, setCandidate] = useState<CandidateProfile | null>(null);
  const [resumes, setResumes] = useState<ResumeRecord[]>([]);
  const [employers, setEmployers] = useState<EmployerAccount[]>([]);
  const [activeEmployer, setActiveEmployer] = useState<EmployerAccount | null>(null);
  const [resumeControls, setResumeControls] = useState<EmployerResumeControl[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [allCandidates, setAllCandidates] = useState<CandidateProfile[]>([]);
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);
  const [toastNotifications, setToastNotifications] = useState<NotificationRecord[]>([]);
  const [cloudBlogPosts, setCloudBlogPosts] = useState<BlogArticle[]>(
    () => initialBlogState.blogOverrides
  );
  const [blogQuotaError, setBlogQuotaError] = useState<string | null>(null);
  const [loadingJobs, setLoadingJobs] = useState(() => initialPublicCatalog.jobs.length === 0);
  const [publicJobsError, setPublicJobsError] = useState<string | null>(null);
  const [retryJobsTrigger, setRetryJobsTrigger] = useState(0);
  const wasRhModeRef = useRef(false);
  const publicCatalogLoadedOnceRef = useRef(initialPublicCatalog.isFresh);
  const blogLoadedKeyRef = useRef<string | null>(
    initialBlogState.isFresh ? 'public-fresh' : null
  );

  // Filter states for public jobs board
  const [searchQuery, setSearchQuery] = useState(
    () => readInitialDeepLinkParams().searchQuery || ''
  );
  const [selectedCity, setSelectedCity] = useState('Todas');
  const [selectedCategory, setSelectedCategory] = useState('Todas');
  const [selectedContract, setSelectedContract] = useState('Todos');
  const [selectedModality, setSelectedModality] = useState('Todas');
  const [selectedCompanyFilter, setSelectedCompanyFilter] = useState<string | null>(null);
  const [selectedCareerCompany, setSelectedCareerCompany] = useState<string | null>(null);
  const [selectedJobSlugOrId, setSelectedJobSlugOrId] = useState<string | null>(
    () => readInitialDeepLinkParams().jobId
  );
  const [jobBackOrigin, setJobBackOrigin] = useState<
    'inicio' | 'vagas' | 'empresas' | { company: string }
  >('vagas');
  const [activeSeoJobId, setActiveSeoJobId] = useState<string | null>(
    () => readInitialDeepLinkParams().jobId
  );
  const [pendingCompanySlug, setPendingCompanySlug] = useState<string | null>(
    () => readInitialDeepLinkParams().companySlug
  );
  const [pendingReturnJobId, setPendingReturnJobId] = useState<string | null>(null);

  const clearSubscriptions = useCallback(() => {
    for (const unsub of unsubsRef.current) {
      try {
        unsub();
      } catch {
        // ignore cleanup error
      }
    }
    unsubsRef.current = [];
  }, []);

  // Hash, pathname & query deep-link navigation listener
  useEffect(() => {
    const onLocationChange = () => {
      const { jobId, companySlug } = readInitialDeepLinkParams();
      if (jobId) {
        setSelectedCareerCompany(null);
        setSelectedJobSlugOrId(jobId);
        setActiveSeoJobId(jobId);
        activeTabRef.current = 'vagas';
        setActiveTabState('vagas');
        return;
      }
      if (companySlug) {
        setSelectedJobSlugOrId(null);
        setActiveSeoJobId(null);
        setPendingCompanySlug(companySlug);
        return;
      }
      setSelectedJobSlugOrId(null);
      setActiveSeoJobId(null);
      setSelectedCareerCompany(null);
      const next = getTabFromLocation();
      const nextBlogSlug = getBlogSlugFromLocation();
      setSelectedBlogSlug(next === 'blog' ? nextBlogSlug : null);
      if (next !== activeTabRef.current) {
        activeTabRef.current = next;
        setActiveTabState(next);
      }
    };
    window.addEventListener('hashchange', onLocationChange);
    window.addEventListener('popstate', onLocationChange);
    return () => {
      window.removeEventListener('hashchange', onLocationChange);
      window.removeEventListener('popstate', onLocationChange);
    };
  }, []);

  // Public data is hydrated via SSR / Firestore queries on demand without mount-time seeding writes.

  // Auth state listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (!user) {
        setPortalRole({ isSiteAdmin: false, isEmployer: false, isCandidate: false });
        setCheckingAdmin(false);
        setCandidate(null);
        setResumes([]);
        setApplications([]);
        setEmployers([]);
        setActiveEmployer(null);
        setResumeControls([]);
        setAllCandidates([]);
        setNotifications([]);
        setToastNotifications([]);
        seenNotificationIdsRef.current.clear();
        notificationsInitializedRef.current = false;
        setAuthReady(true);
        return;
      }

      setCheckingAdmin(true);
      try {
        const role = await checkUserPortalRole(user);
        setPortalRole(role);
      } catch {
        setPortalRole({ isSiteAdmin: false, isEmployer: false, isCandidate: false });
      } finally {
        setCheckingAdmin(false);
        setAuthReady(true);
      }
    });

    return () => unsubscribe();
  }, []);

  const canAccessRh = portalRole.isSiteAdmin || portalRole.isEmployer;
  const isCompanyOnly =
    Boolean(firebaseUser) && !checkingAdmin && portalRole.isEmployer && !portalRole.isSiteAdmin;
  const isCandidateOnly =
    Boolean(firebaseUser) && !checkingAdmin && !portalRole.isEmployer && !portalRole.isSiteAdmin;

  // Redirect from rh-login automatically once an admin or company signs in
  useEffect(() => {
    if (authReady && !checkingAdmin && firebaseUser && canAccessRh && activeTab === 'rh-login') {
      setEmployerInitialMode('manage');
      setActiveTab('empresa');
    }
  }, [authReady, checkingAdmin, firebaseUser, canAccessRh, activeTab, setActiveTab]);

  const isRhMode = Boolean(firebaseUser && canAccessRh) && activeTab === 'empresa';

  // Public companies & jobs one-time fetch when outside authenticated RH dashboard (respects fresh SSR/cache)
  useEffect(() => {
    const returningFromRh = wasRhModeRef.current && !isRhMode;
    wasRhModeRef.current = isRhMode;
    if (isRhMode) return;

    let cancelled = false;
    const forceFetch = retryJobsTrigger > 0 || returningFromRh || !publicCatalogLoadedOnceRef.current;

    if (!forceFetch) {
      setLoadingJobs(false);
      return;
    }

    publicCatalogLoadedOnceRef.current = true;
    setPublicJobsError(null);

    const loadPublicCatalog = async () => {
      try {
        const [jobsSnap, companiesSnap] = await Promise.all([
          getDocs(query(collection(db, 'jobs'), where('status', '==', 'Ativa'), limit(150))),
          getDocs(query(collection(db, 'publicCompanies'), limit(120))),
        ]);
        if (cancelled) return;

        const jobsList = jobsSnap.docs
          .map((d) => mapJobDoc(d.id, d.data()))
          .sort((a, b) => {
            if (a.featured !== b.featured) return a.featured ? -1 : 1;
            return b.createdAt.localeCompare(a.createdAt);
          });
        const companiesList = companiesSnap.docs
          .map((d) => mapPublicCompanyDoc(d.id, d.data()))
          .filter(
            (c) =>
              !c.companyName.trim().toLowerCase().includes('confidencial') &&
              !c.id.toLowerCase().includes('confidencial')
          )
          .sort((a, b) => a.companyName.localeCompare(b.companyName, 'pt-BR'));

        setRawJobs(jobsList);
        setPublicCompanies(companiesList);
        persistPublicCatalogCache({ jobs: jobsList, publicCompanies: companiesList });
        setPublicJobsError(null);
      } catch {
        if (cancelled) return;
        setPublicJobsError((prev) =>
          rawJobs.length > 0
            ? prev
            : 'Não foi possível carregar as vagas agora. Verifique sua conexão e tente novamente.'
        );
      } finally {
        if (!cancelled) {
          setLoadingJobs(false);
        }
      }
    };

    void loadPublicCatalog();
    return () => {
      cancelled = true;
    };
  }, [isRhMode, retryJobsTrigger]);

  // Blog posts loader: respects fresh SSR/localStorage cache for visitors; admin loads full drafts + live updates once
  useEffect(() => {
    if (!authReady || checkingAdmin) return;
    const isAdminUser = portalRole.isSiteAdmin;
    const fetchKey = isAdminUser ? 'admin' : 'public';

    if (blogLoadedKeyRef.current === fetchKey) return;
    if (!isAdminUser && blogLoadedKeyRef.current === 'public-fresh') return;

    let cancelled = false;
    const blogQuery = isAdminUser
      ? query(collection(db, 'blogPosts'), limit(100))
      : query(collection(db, 'blogPosts'), where('published', '==', true), limit(100));

    const loadBlogPosts = async () => {
      try {
        const snap = await getDocs(blogQuery);
        if (cancelled) return;
        const fetched = snap.docs.map((d) => mapBlogPostDoc(d.id, d.data()));
        blogLoadedKeyRef.current = fetchKey;
        setBlogQuotaError(null);
        setCloudBlogPosts((prev) => {
          // Preserve any fresher local/optimistic cover overrides saved during this session
          const bySlug = new Map<string, BlogArticle>();
          for (const item of prev) {
            bySlug.set(item.slug.toLowerCase(), item);
          }
          for (const item of fetched) {
            const key = item.slug.toLowerCase();
            const existing = bySlug.get(key);
            if (
              existing &&
              existing.cloudUpdatedAt &&
              item.cloudUpdatedAt &&
              existing.cloudUpdatedAt > item.cloudUpdatedAt
            ) {
              continue;
            }
            bySlug.set(key, item);
          }
          const merged = Array.from(bySlug.values());
          persistBlogOverridesCache(merged);
          return merged;
        });
      } catch (err) {
        if (cancelled) return;
        if (isFirestoreQuotaError(err)) {
          setBlogQuotaError(
            'A cota diária gratuita de leituras do Firestore foi atingida hoje (redefine à meia-noite no horário do Pacífico). As capas que você enviar agora são salvas e exibidas imediatamente aqui no navegador.'
          );
        }
      }
    };

    void loadBlogPosts();
    return () => {
      cancelled = true;
    };
  }, [authReady, checkingAdmin, portalRole.isSiteAdmin]);

  const adminBlogArticles = useMemo(
    () => mergeBlogArticles(cloudBlogPosts, true),
    [cloudBlogPosts]
  );

  const publicBlogArticles = useMemo(
    () => mergeBlogArticles(cloudBlogPosts, false),
    [cloudBlogPosts]
  );

  // Real-time Firestore listeners (strictly scoped by role and active view)
  useEffect(() => {
    clearSubscriptions();

    if (!authReady) return;

    const unsubs: (() => void)[] = [];

    if (isRhMode && firebaseUser) {
      const isSiteAdmin = portalRole.isSiteAdmin;

      const jobsRef = isSiteAdmin
        ? collection(db, 'jobs')
        : query(collection(db, 'jobs'), where('createdByUid', '==', firebaseUser.uid));

      unsubs.push(
        onSnapshot(
          jobsRef,
          (snap) => {
            const list = snap.docs
              .map((d) => mapJobDoc(d.id, d.data()))
              .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
            setRawJobs(list);
            setLoadingJobs(false);
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'jobs')
        )
      );

      if (isSiteAdmin) {
        unsubs.push(
          onSnapshot(
            collection(db, 'resumes'),
            (snap) => {
              const list = snap.docs
                .map((d) => mapResumeDoc(d.id, d.data()))
                .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
              setResumes(list);
            },
            (err) => handleFirestoreError(err, OperationType.LIST, 'resumes')
          )
        );
      } else {
        setResumes([]);
      }

      const appsRef = isSiteAdmin
        ? collection(db, 'applications')
        : query(collection(db, 'applications'), where('jobOwnerUid', '==', firebaseUser.uid));

      unsubs.push(
        onSnapshot(
          appsRef,
          (snap) => {
            const list = snap.docs
              .map((d) => mapApplicationDoc(d.id, d.data()))
              .sort((a, b) => b.appliedAt.localeCompare(a.appliedAt));
            setApplications(list);
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'applications')
        )
      );

      const employersRef = isSiteAdmin
        ? collection(db, 'employers')
        : query(collection(db, 'employers'), where('createdByUid', '==', firebaseUser.uid));

      unsubs.push(
        onSnapshot(
          employersRef,
          (snap) => {
            const list = snap.docs
              .map((d) => mapEmployerDoc(d.id, d.data()))
              .filter(
                (e) =>
                  !e.companyName.trim().toLowerCase().includes('confidencial') &&
                  !e.id.toLowerCase().includes('confidencial')
              )
              .sort((a, b) => a.companyName.localeCompare(b.companyName, 'pt-BR'));
            setEmployers(list);
            setActiveEmployer((prev) => {
              if (prev && list.some((e) => e.id === prev.id)) {
                return list.find((e) => e.id === prev.id) ?? list[0] ?? null;
              }
              const userOwned = list.find((e) => e.createdByUid === firebaseUser.uid);
              return userOwned ?? list[0] ?? null;
            });

            // Do not auto-seed default employer, allowing companies to be created and deleted on demand
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'employers')
        )
      );

      const controlsRef = isSiteAdmin
        ? collection(db, 'employerResumeControls')
        : query(
            collection(db, 'employerResumeControls'),
            where('employerOwnerUid', '==', firebaseUser.uid)
          );

      unsubs.push(
        onSnapshot(
          controlsRef,
          (snap) => {
            const list = snap.docs.map((d) => mapEmployerResumeControlDoc(d.id, d.data()));
            setResumeControls(list);
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'employerResumeControls')
        )
      );

      if (isSiteAdmin) {
        unsubs.push(
          onSnapshot(
            collection(db, 'candidates'),
            (snap) => {
              const list = snap.docs
                .map((d) => mapCandidateDoc(d.id, d.data()))
                .sort((a, b) => a.fullName.localeCompare(b.fullName, 'pt-BR'));
              setAllCandidates(list);
            },
            (err) => handleFirestoreError(err, OperationType.LIST, 'candidates')
          )
        );
      } else {
        setAllCandidates([]);
      }

      notificationsInitializedRef.current = false;
      seenNotificationIdsRef.current.clear();
      const rhNotificationsRef = isSiteAdmin
        ? collection(db, 'notifications')
        : query(collection(db, 'notifications'), where('recipientUid', '==', firebaseUser.uid));

      unsubs.push(
        onSnapshot(
          rhNotificationsRef,
          (snap) => {
            const list = snap.docs
              .map((d) => mapNotificationDoc(d.id, d.data()))
              .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
            setNotifications(list);

            if (!notificationsInitializedRef.current) {
              for (const n of list) seenNotificationIdsRef.current.add(n.id);
              notificationsInitializedRef.current = true;
            } else {
              const incomingToasts = list.filter(
                (n) =>
                  n.recipientRole === 'rh' &&
                  !n.read &&
                  !seenNotificationIdsRef.current.has(n.id)
              );
              for (const n of list) seenNotificationIdsRef.current.add(n.id);
              if (incomingToasts.length > 0) {
                setToastNotifications((prev) => [...incomingToasts, ...prev].slice(0, 4));
              }
            }
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'notifications')
        )
      );
    } else {
      // Public & Candidate Mode (jobs listener runs in dedicated immediate effect above)
      setEmployers([]);
      setActiveEmployer(null);
      setResumeControls([]);
      setAllCandidates([]);

      if (firebaseUser && !checkingAdmin && !portalRole.isEmployer && !portalRole.isSiteAdmin) {
        const candidatePath = `candidates/${firebaseUser.uid}`;
        unsubs.push(
          onSnapshot(
            doc(db, 'candidates', firebaseUser.uid),
            (snap) => {
              if (snap.exists()) {
                setCandidate(mapCandidateDoc(snap.id, snap.data()));
              } else if (
                (activeTabRef.current === 'candidato' || activeTabRef.current === 'curriculos') &&
                !ensuredCandidateUidsRef.current.has(firebaseUser.uid)
              ) {
                ensuredCandidateUidsRef.current.add(firebaseUser.uid);
                void ensureCandidateProfileDoc(firebaseUser).then((created) => {
                  setCandidate(created);
                });
              }
            },
            (err) => handleFirestoreError(err, OperationType.GET, candidatePath)
          )
        );

        const myResumesQuery = query(
          collection(db, 'resumes'),
          where('ownerUid', '==', firebaseUser.uid)
        );
        unsubs.push(
          onSnapshot(
            myResumesQuery,
            (snap) => {
              const list = snap.docs
                .map((d) => mapResumeDoc(d.id, d.data()))
                .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
              setResumes(list);
            },
            (err) => handleFirestoreError(err, OperationType.LIST, 'resumes')
          )
        );

        const myAppsQuery = query(
          collection(db, 'applications'),
          where('ownerUid', '==', firebaseUser.uid)
        );
        unsubs.push(
          onSnapshot(
            myAppsQuery,
            (snap) => {
              const list = snap.docs
                .map((d) => mapApplicationDoc(d.id, d.data()))
                .sort((a, b) => b.appliedAt.localeCompare(a.appliedAt));
              setApplications(list);
            },
            (err) => handleFirestoreError(err, OperationType.LIST, 'applications')
          )
        );

        notificationsInitializedRef.current = false;
        seenNotificationIdsRef.current.clear();
        const myNotificationsQuery = query(
          collection(db, 'notifications'),
          where('recipientRole', '==', 'candidate'),
          where('recipientUid', '==', firebaseUser.uid)
        );
        unsubs.push(
          onSnapshot(
            myNotificationsQuery,
            (snap) => {
              const list = snap.docs
                .map((d) => mapNotificationDoc(d.id, d.data()))
                .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
              setNotifications(list);

              if (!notificationsInitializedRef.current) {
                for (const n of list) seenNotificationIdsRef.current.add(n.id);
                notificationsInitializedRef.current = true;
              } else {
                const incomingToasts = list.filter(
                  (n) => !n.read && !seenNotificationIdsRef.current.has(n.id)
                );
                for (const n of list) seenNotificationIdsRef.current.add(n.id);
                if (incomingToasts.length > 0) {
                  setToastNotifications((prev) => [...incomingToasts, ...prev].slice(0, 4));
                }
              }
            },
            (err) => handleFirestoreError(err, OperationType.LIST, 'notifications')
          )
        );
      } else if (firebaseUser && !checkingAdmin && portalRole.isEmployer) {
        // Registered companies & admin browsing public tabs: never create/load candidate resumes or applications
        setCandidate(null);
        setResumes([]);
        setApplications([]);
        notificationsInitializedRef.current = false;
        seenNotificationIdsRef.current.clear();
        const companyPublicNotificationsQuery = query(
          collection(db, 'notifications'),
          where('recipientUid', '==', firebaseUser.uid)
        );
        unsubs.push(
          onSnapshot(
            companyPublicNotificationsQuery,
            (snap) => {
              const list = snap.docs
                .map((d) => mapNotificationDoc(d.id, d.data()))
                .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
              setNotifications(list);
            },
            (err) => handleFirestoreError(err, OperationType.LIST, 'notifications')
          )
        );
      } else {
        setCandidate(null);
        setResumes([]);
        setApplications([]);
        setNotifications([]);
        setToastNotifications([]);
      }
    }

    unsubsRef.current = unsubs;
    return () => {
      clearSubscriptions();
    };
  }, [
    authReady,
    checkingAdmin,
    isRhMode,
    portalRole.isSiteAdmin,
    portalRole.isEmployer,
    firebaseUser,
    clearSubscriptions,
    retryJobsTrigger,
  ]);

  const ranConfidentialMigrationRef = useRef(false);
  useEffect(() => {
    if (!authReady || ranConfidentialMigrationRef.current) return;
    const hasConfidentialJobs = rawJobs.some(
      (j) =>
        j.company.toLowerCase().includes('confidencial') ||
        j.title.toLowerCase().includes('confidencial')
    );
    const hasConfidentialCompanies =
      publicCompanies.some((c) => c.companyName.toLowerCase().includes('confidencial')) ||
      employers.some((e) => e.companyName.toLowerCase().includes('confidencial'));

    if (hasConfidentialJobs || hasConfidentialCompanies) {
      ranConfidentialMigrationRef.current = true;
      void migrateConfidencialJobsToRhOlimpia(firebaseUser?.uid);
    }
  }, [authReady, rawJobs, publicCompanies, employers, firebaseUser]);

  const ranAdminDataRepairRef = useRef(false);
  useEffect(() => {
    if (!authReady || checkingAdmin || !portalRole.isSiteAdmin || ranAdminDataRepairRef.current) {
      return;
    }
    ranAdminDataRepairRef.current = true;
    void repairPublishedJobsAndCompaniesByAdmin();
  }, [authReady, checkingAdmin, portalRole.isSiteAdmin]);

  const publicCompanyByName = useMemo(() => {
    const map = new Map<string, PublicCompany>();
    for (const pc of publicCompanies) {
      map.set(pc.companyName.trim().toLowerCase(), pc);
    }
    return map;
  }, [publicCompanies]);

  const allJobs = useMemo(() => {
    const enrichJobBranding = (job: Job) => {
      const isConfidential =
        job.company.trim().toLowerCase().includes('confidencial') ||
        job.title.trim().toLowerCase().includes('confidencial');
      const resolvedCompany = isConfidential ? 'RH Olímpia' : job.company;
      const pc =
        publicCompanies.find((c) => c.id === job.employerId) ??
        publicCompanyByName.get(resolvedCompany.trim().toLowerCase());
      return {
        ...job,
        company: resolvedCompany,
        companySector: isConfidential ? 'Comércio e Serviços' : job.companySector,
        companyVerified: isConfidential ? true : job.companyVerified,
        companyLogoUrl: isConfidential
          ? PORTAL_BRAND.logoPath
          : (job.companyLogoUrl || pc?.logoUrl),
        companyProfilePhotoUrl: isConfidential
          ? undefined
          : (job.companyProfilePhotoUrl || pc?.profilePhotoUrl),
      };
    };

    if (isRhMode) {
      const appCounts = new Map<string, number>();
      for (const app of applications) {
        appCounts.set(app.jobId, (appCounts.get(app.jobId) ?? 0) + 1);
      }
      return rawJobs.map((job) =>
        enrichJobBranding({
          ...job,
          applicantsCount: appCounts.get(job.id) ?? 0,
        })
      );
    }
    return rawJobs.map((job) =>
      enrichJobBranding({
        ...job,
        applicantsCount: 0,
        viewsCount: 0,
      })
    );
  }, [rawJobs, applications, isRhMode, publicCompanies, publicCompanyByName]);

  const activePublicJobs = useMemo(
    () => allJobs.filter((job) => job.status === 'Ativa'),
    [allJobs]
  );

  const companies = useMemo<CompanySummary[]>(() => {
    const compMap = new Map<string, CompanySummary>();
    for (const job of activePublicJobs) {
      const key = job.company.trim().toLowerCase();
      const ex = compMap.get(key);
      if (ex) {
        ex.openJobsCount += 1;
        ex.totalApplicants += job.applicantsCount;
        if (!ex.categories.includes(job.category)) ex.categories.push(job.category);
        if (!ex.logoUrl && job.companyLogoUrl) ex.logoUrl = job.companyLogoUrl;
        if (!ex.profilePhotoUrl && job.companyProfilePhotoUrl) {
          ex.profilePhotoUrl = job.companyProfilePhotoUrl;
        }
      } else {
        const pc = publicCompanyByName.get(key);
        compMap.set(key, {
          name: job.company,
          sector: job.companySector,
          city: job.city,
          verified: job.companyVerified,
          openJobsCount: 1,
          totalApplicants: job.applicantsCount,
          categories: [job.category],
          logoUrl: job.companyLogoUrl || pc?.logoUrl,
          profilePhotoUrl: job.companyProfilePhotoUrl || pc?.profilePhotoUrl,
        });
      }
    }
    return Array.from(compMap.values()).sort((a, b) => b.openJobsCount - a.openJobsCount);
  }, [activePublicJobs, publicCompanyByName]);

  useEffect(() => {
    if (!pendingCompanySlug) return;
    const matchFromPublic = publicCompanies.find(
      (c) => c.slug === pendingCompanySlug || slugifyCompany(c.companyName) === pendingCompanySlug
    );
    const matchFromJobs = companies.find(
      (c) => slugifyCompany(c.name) === pendingCompanySlug
    );
    const matchFromEmployers = employers.find(
      (e) => e.slug === pendingCompanySlug || slugifyCompany(e.companyName) === pendingCompanySlug
    );
    const resolvedName =
      matchFromPublic?.companyName || matchFromJobs?.name || matchFromEmployers?.companyName;
    if (resolvedName) {
      setSelectedCareerCompany(resolvedName);
      setPendingCompanySlug(null);
    }
  }, [pendingCompanySlug, publicCompanies, companies, employers]);

  const resolvedSelectedJob = useMemo(() => {
    if (!selectedJobSlugOrId) return null;
    return findJobBySlugOrId(selectedJobSlugOrId, activePublicJobs);
  }, [selectedJobSlugOrId, activePublicJobs]);

  useEffect(() => {
    syncSeoMetadata({
      activeTab,
      selectedCareerCompany,
      deepLinkJobId: activeSeoJobId || selectedJobSlugOrId,
      selectedBlogSlug,
      jobs: activePublicJobs,
      publicCompanies,
      blogArticles: publicBlogArticles,
    });
  }, [
    activeTab,
    selectedCareerCompany,
    activeSeoJobId,
    selectedJobSlugOrId,
    selectedBlogSlug,
    activePublicJobs,
    publicCompanies,
    publicBlogArticles,
  ]);

  const employerStats = useMemo<EmployerStats | null>(() => {
    if (!isRhMode) return null;
    return {
      activeJobs: allJobs.filter((j) => j.status === 'Ativa').length,
      pausedJobs: allJobs.filter((j) => j.status === 'Pausada').length,
      totalViews: allJobs.reduce((acc, j) => acc + j.viewsCount, 0),
      totalApplications: applications.length,
      interviewsScheduled: applications.filter((a) => a.status === 'Entrevista').length,
      hiredCount: applications.filter((a) => a.status === 'Selecionado').length,
    };
  }, [isRhMode, allJobs, applications]);

  const candidateResumes = useMemo(() => {
    if (!candidate) return [];
    return resumes.filter((r) => r.candidateId === candidate.id);
  }, [resumes, candidate]);

  const pendingApplyJob = useMemo(() => {
    if (!pendingReturnJobId) return null;
    const found = activePublicJobs.find((j) => j.id === pendingReturnJobId);
    return found ? { id: found.id, title: found.title, company: found.company } : null;
  }, [pendingReturnJobId, activePublicJobs]);

  const availableJobCategories = useMemo(() => {
    const seen = new Set<string>();
    const activeCats: string[] = [];
    for (const job of activePublicJobs) {
      const cat = job.category.trim();
      if (cat.length >= 2 && !seen.has(cat.toLowerCase())) {
        seen.add(cat.toLowerCase());
        activeCats.push(cat);
      }
    }
    activeCats.sort((a, b) => a.localeCompare(b, 'pt-BR'));
    return ['Todas', ...activeCats];
  }, [activePublicJobs]);

  const availableHeroCities = useMemo(() => {
    const seen = new Set<string>();
    const activeCities: string[] = [];
    for (const job of activePublicJobs) {
      const city = String(job.city || '').trim();
      if (city.length >= 2 && !seen.has(city.toLowerCase())) {
        seen.add(city.toLowerCase());
        activeCities.push(city);
      }
    }
    activeCities.sort((a, b) => a.localeCompare(b, 'pt-BR'));
    return ['Todas', ...activeCities];
  }, [activePublicJobs]);

  const heroQuickSearchTerms = useMemo(() => {
    if (activePublicJobs.length === 0) return [];
    const terms: string[] = [];
    const seen = new Set<string>();
    const addIfMatches = (term: string) => {
      const clean = term.trim();
      if (!clean) return;
      const key = clean.toLowerCase();
      if (seen.has(key)) return;
      const hasMatch = activePublicJobs.some(
        (j) =>
          j.title.toLowerCase().includes(key) ||
          j.category.toLowerCase().includes(key) ||
          j.company.toLowerCase().includes(key)
      );
      if (hasMatch) {
        seen.add(key);
        terms.push(clean);
      }
    };

    for (const candidateTerm of [
      'Operador de Caixa',
      'Padeiro',
      'Jovem Aprendiz',
      'Espetaria',
      'Repositor',
      'Atendente',
      'Administrativo',
      'Logística',
    ]) {
      addIfMatches(candidateTerm);
      if (terms.length >= 4) break;
    }

    if (terms.length < 4) {
      for (const job of activePublicJobs) {
        addIfMatches(job.title);
        if (terms.length >= 4) break;
      }
    }

    return terms;
  }, [activePublicJobs]);

  const filteredPublicJobs = useMemo(() => {
    return activePublicJobs.filter((job) => {
      if (selectedCompanyFilter && job.company !== selectedCompanyFilter) return false;
      if (selectedCity !== 'Todas' && job.city !== selectedCity) return false;
      if (selectedCategory !== 'Todas' && job.category !== selectedCategory) return false;
      if (selectedContract !== 'Todos' && job.contractType !== selectedContract) return false;
      if (selectedModality !== 'Todas' && job.modality !== selectedModality) return false;
      if (searchQuery.trim()) {
        const q = normalizeSearchText(searchQuery);
        const haystack = normalizeSearchText(
          [
            job.title,
            job.company,
            job.hiringCompany,
            job.description,
            job.category,
            job.city,
            job.neighborhood,
            ...(job.requirements || []),
            ...(job.responsibilities || []),
            ...(job.benefits || []),
          ].join(' ')
        );
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [
    activePublicJobs,
    selectedCompanyFilter,
    selectedCity,
    selectedCategory,
    selectedContract,
    selectedModality,
    searchQuery,
  ]);

  const ensureSignedInUser = useCallback(async (): Promise<{ user?: User; error?: string }> => {
    if (auth.currentUser) {
      return { user: auth.currentUser };
    }
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      return { user: cred.user };
    } catch (err) {
      return { error: getAuthErrorMessage(err) };
    }
  }, []);

  const handleSignInGoogle = useCallback(async (): Promise<{ ok: boolean; error?: string }> => {
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const role = await checkUserPortalRole(cred.user);
      setPortalRole(role);
      if (
        cred.user &&
        !role.isEmployer &&
        !role.isSiteAdmin &&
        activeTabRef.current !== 'rh-login' &&
        activeTabRef.current !== 'empresa'
      ) {
        await ensureCandidateProfileDoc(cred.user);
      }
      return { ok: true };
    } catch (err) {
      return { ok: false, error: getAuthErrorMessage(err) };
    }
  }, []);

  const handleSwitchGoogleAccount = useCallback(async (): Promise<{
    ok: boolean;
    error?: string;
  }> => {
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const role = await checkUserPortalRole(cred.user);
      setPortalRole(role);
      return { ok: true };
    } catch (err) {
      return { ok: false, error: getAuthErrorMessage(err) };
    }
  }, []);

  const handleSignOutAll = useCallback(async () => {
    clearSubscriptions();
    try {
      await signOut(auth);
    } catch {
      // ignore signout error
    }
  }, [clearSubscriptions]);

  const handleNavigate = (tab: ActiveTab) => {
    setSelectedCareerCompany(null);
    setSelectedJobSlugOrId(null);
    if (tab === 'empresa') {
      if (!firebaseUser || !canAccessRh) {
        setActiveTab('rh-login');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      setEmployerInitialMode('manage');
      setActiveTab('empresa');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenRhAccess = () => {
    setSelectedCareerCompany(null);
    setSelectedJobSlugOrId(null);
    if (firebaseUser && canAccessRh) {
      setEmployerInitialMode('manage');
      setActiveTab('empresa');
    } else {
      setActiveTab('rh-login');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExitRh = async () => {
    clearSubscriptions();
    setSelectedCareerCompany(null);
    setSelectedJobSlugOrId(null);
    setActiveTab('vagas');
    await handleSignOutAll();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogoutCandidate = async () => {
    await handleSignOutAll();
  };

  const handleHeroSearch = (queryText: string, cityVal: string) => {
    setSelectedCareerCompany(null);
    setSelectedJobSlugOrId(null);
    setSearchQuery(queryText);
    setSelectedCity(cityVal);
    setSelectedCompanyFilter(null);
  };

  const handleSelectCity = (cityVal: string) => {
    setSelectedCareerCompany(null);
    setSelectedJobSlugOrId(null);
    setSelectedCity(cityVal);
    setSelectedCompanyFilter(null);
    setActiveTab('vagas');
    setTimeout(() => {
      document.getElementById('mural-vagas')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  };

  const handleSelectCompany = (companyName: string) => {
    setSelectedJobSlugOrId(null);
    setActiveSeoJobId(null);
    setSelectedCareerCompany(companyName);
    syncUrlDeepLink({ companySlug: slugifyCompany(companyName), pushHistory: true });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenJobPage = useCallback(
    (job: Job, origin?: 'inicio' | 'vagas' | 'empresas' | { company: string }) => {
      setSelectedCareerCompany(null);
      setSelectedJobSlugOrId(job.id);
      setActiveSeoJobId(job.id);
      setJobBackOrigin(
        origin ??
          (activeTabRef.current === 'inicio'
            ? 'inicio'
            : activeTabRef.current === 'empresas'
              ? 'empresas'
              : 'vagas')
      );
      setActiveTabState('vagas');
      activeTabRef.current = 'vagas';
      syncUrlDeepLink({
        jobId: job.id,
        jobTitle: job.title,
        jobCity: job.city,
        pushHistory: true,
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCity('Todas');
    setSelectedCategory('Todas');
    setSelectedContract('Todos');
    setSelectedModality('Todas');
    setSelectedCompanyFilter(null);
  };

  // Candidate Area Handlers (strictly blocked for company accounts)
  const handleSaveProfile = async (
    profile: Omit<CandidateProfile, 'id' | 'updatedAt'>
  ): Promise<{ ok: boolean; error?: string }> => {
    const user = auth.currentUser;
    if (!user) {
      return { ok: false, error: 'Entre com sua conta Google para salvar seu perfil.' };
    }
    if (isCompanyOnly) {
      return {
        ok: false,
        error: 'Contas empresariais não possuem perfil de candidato nem currículo. Utilize a Área da Empresa para gerenciar vagas.',
      };
    }
    if (profile.fullName.trim().length < 2 || profile.email.trim().length < 5) {
      return { ok: false, error: 'Informe nome completo e e-mail válidos.' };
    }
    try {
      await updateCandidateProfileDoc(user.uid, profile);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Não foi possível salvar suas preferências na nuvem.' };
    }
  };

  const handleToggleSaveJob = async (jobId: string) => {
    if (isCompanyOnly) return;
    const res = await ensureSignedInUser();
    if (!res.user) return;
    const role = await checkUserPortalRole(res.user);
    setPortalRole(role);
    if (role.isEmployer && !role.isSiteAdmin) return;
    const ensured = await ensureCandidateProfileDoc(res.user);
    await toggleSavedJobDoc(res.user.uid, candidate?.savedJobIds ?? ensured.savedJobIds ?? [], jobId);
  };

  const handleSubmitApplication = async (payload: {
    jobId: string;
    candidateName: string;
    candidateEmail: string;
    candidatePhone: string;
    candidateCity: string;
    desiredRole: string;
    summary: string;
    skills: string[];
    coverNote: string;
    resumeId?: string;
  }): Promise<{ ok: boolean; error?: string }> => {
    if (isCompanyOnly) {
      return {
        ok: false,
        error: 'Contas empresariais não podem se candidatar a vagas nem cadastrar currículo. Utilize a Área da Empresa apenas para anunciar vagas.',
      };
    }
    if (payload.candidateName.trim().length < 2 || payload.candidateEmail.trim().length < 5) {
      return { ok: false, error: 'Informe nome completo e e-mail válidos para enviar.' };
    }
    const authRes = await ensureSignedInUser();
    if (!authRes.user) {
      return {
        ok: false,
        error:
          authRes.error || 'Entre com sua conta Google para enviar sua candidatura e acompanhar nos seus dispositivos.',
      };
    }

    const role = await checkUserPortalRole(authRes.user);
    setPortalRole(role);
    if (role.isEmployer && !role.isSiteAdmin) {
      return {
        ok: false,
        error: 'Contas empresariais não podem se candidatar a vagas. Utilize a Área da Empresa para cadastrar e gerenciar suas vagas.',
      };
    }

    try {
      const selectedResume =
        (payload.resumeId
          ? resumes.find(
              (r) => r.id === payload.resumeId && r.candidateId === authRes.user!.uid
            )
          : undefined) ??
        resumes.find((r) => r.candidateId === authRes.user!.uid && r.isDefault) ??
        resumes.find((r) => r.candidateId === authRes.user!.uid) ??
        (await getCandidateDefaultResumeDoc(authRes.user.uid));

      if (!selectedResume) {
        return {
          ok: false,
          error: 'Para se candidatar a uma vaga, você deve cadastrar e salvar seu currículo primeiro.',
        };
      }

      await ensureCandidateProfileDoc(authRes.user, {
        fullName: payload.candidateName,
        phone: payload.candidatePhone,
        city: payload.candidateCity,
      });
      return await createApplicationDoc(authRes.user.uid, {
        ...payload,
        resumeId: selectedResume.id,
        resume: selectedResume,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message.toLowerCase() : String(err).toLowerCase();
      if (msg.includes('quota exceeded') || msg.includes('resource-exhausted')) {
        return {
          ok: false,
          error: 'Limite diário do servidor atingido temporariamente. Tente novamente mais tarde.',
        };
      }
      if (msg.includes('offline') || msg.includes('unavailable') || msg.includes('network')) {
        return {
          ok: false,
          error: 'Sem conexão estável com o servidor. Verifique sua internet e tente novamente.',
        };
      }
      if (msg.includes('permission') || msg.includes('insufficient')) {
        return {
          ok: false,
          error: 'Permissão recusada ao gravar candidatura. Verifique sua conta Google ou tente entrar novamente.',
        };
      }
      return { ok: false, error: 'Erro ao registrar candidatura na nuvem.' };
    }
  };

  const handleWithdrawApplication = async (applicationId: string) => {
    if (isCompanyOnly) return;
    await deleteApplicationDoc(applicationId);
  };

  // Resume Control Handlers (strictly blocked for company accounts)
  const handleCreateResume = async (
    payload: Omit<ResumeRecord, 'id' | 'updatedAt'>
  ): Promise<{ ok: boolean; resume?: ResumeRecord; error?: string }> => {
    if (isCompanyOnly) {
      return {
        ok: false,
        error: 'Contas empresariais não podem criar currículo. Utilize apenas a Área da Empresa para publicar vagas.',
      };
    }
    if (payload.fullName.trim().length < 2) {
      return { ok: false, error: 'Informe seu nome completo (mínimo 2 caracteres).' };
    }
    if (payload.email.trim().length < 5 || !payload.email.includes('@')) {
      return { ok: false, error: 'Informe um e-mail válido.' };
    }
    if (payload.city.trim().length < 2) {
      return { ok: false, error: 'Selecione a cidade de residência.' };
    }

    const authRes = await ensureSignedInUser();
    if (!authRes.user) {
      return {
        ok: false,
        error:
          authRes.error ||
          'Entre com sua conta Google para salvar seu currículo em todos os dispositivos.',
      };
    }

    const role = await checkUserPortalRole(authRes.user);
    setPortalRole(role);
    if (role.isEmployer && !role.isSiteAdmin) {
      return {
        ok: false,
        error: 'Esta conta Google pertence a uma empresa. Contas de empresas não podem fazer currículo, apenas cadastrar vagas.',
      };
    }

    try {
      await ensureCandidateProfileDoc(authRes.user, {
        fullName: payload.fullName,
        phone: payload.phone,
        city: payload.city,
      });
      const created = await createResumeDoc(authRes.user.uid, payload, resumes);
      return { ok: true, resume: created };
    } catch (err) {
      let detail = '';
      try {
        const parsed = err instanceof Error ? JSON.parse(err.message) : null;
        if (parsed?.error) {
          const whereInfo = parsed?.path ? ` [${parsed.operationType || 'write'}: ${parsed.path}]` : '';
          detail = ` (${String(parsed.error)}${whereInfo})`;
        }
      } catch {
        if (err instanceof Error && err.message) detail = ` (${err.message})`;
      }
      return { ok: false, error: `Não foi possível salvar seu currículo na nuvem.${detail}` };
    }
  };

  const handleUpdateResume = async (
    id: string,
    patch: Partial<Omit<ResumeRecord, 'id' | 'candidateId' | 'updatedAt'>>
  ): Promise<{ ok: boolean; error?: string }> => {
    if (isCompanyOnly) {
      return {
        ok: false,
        error: 'Contas empresariais não podem editar currículo. Utilize apenas o painel de vagas.',
      };
    }
    if (patch.fullName !== undefined && patch.fullName.trim().length < 2) {
      return { ok: false, error: 'Informe seu nome completo (mínimo 2 caracteres).' };
    }
    if (patch.email !== undefined && (patch.email.trim().length < 5 || !patch.email.includes('@'))) {
      return { ok: false, error: 'Informe um e-mail válido.' };
    }
    const user = auth.currentUser;
    if (!user) {
      return { ok: false, error: 'Entre com sua conta Google para atualizar seu currículo.' };
    }

    try {
      await updateResumeDoc(user.uid, id, patch, resumes);
      return { ok: true };
    } catch (err) {
      let detail = '';
      try {
        const parsed = err instanceof Error ? JSON.parse(err.message) : null;
        if (parsed?.error) {
          const whereInfo = parsed?.path ? ` [${parsed.operationType || 'write'}: ${parsed.path}]` : '';
          detail = ` (${String(parsed.error)}${whereInfo})`;
        }
      } catch {
        if (err instanceof Error && err.message) detail = ` (${err.message})`;
      }
      return { ok: false, error: `Erro ao atualizar currículo na nuvem.${detail}` };
    }
  };

  const handleDeleteResume = async (id: string) => {
    if (isCompanyOnly) return;
    await deleteResumeDoc(id);
  };

  // RH-Only Employer Area Handlers (strictly blocked for candidate accounts)
  const handleAuthEmployer = async (payload: {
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
  }): Promise<{ ok: boolean; error?: string }> => {
    if (isCandidateOnly) {
      return {
        ok: false,
        error: 'Contas de candidatos não têm acesso para criar empresa ou publicar vagas. Utilize uma conta Google corporativa separada.',
      };
    }

    let currentUser = firebaseUser;

    if (!currentUser) {
      try {
        const cred = await signInWithPopup(auth, googleProvider);
        currentUser = cred.user;
        setFirebaseUser(currentUser);
      } catch {
        return {
          ok: false,
          error: 'Conecte sua conta Google para autenticar e vincular a nova empresa.',
        };
      }
    }

    const role = await checkUserPortalRole(currentUser);
    setPortalRole(role);
    if (!role.isSiteAdmin && !role.isEmployer && role.isCandidate) {
      return {
        ok: false,
        error: 'Esta conta Google está cadastrada como candidato. Candidatos não podem criar empresas nem publicar vagas.',
      };
    }

    if (payload.companyName.trim().length < 2 || payload.contactEmail.trim().length < 5) {
      return { ok: false, error: 'Informe o nome da empresa e um e-mail válido.' };
    }
    try {
      const emp = await registerNewCompanyAccount(currentUser, payload, employers);
      setPortalRole({ isSiteAdmin: role.isSiteAdmin, isEmployer: true, isCandidate: false });
      setActiveEmployer(emp);
      setEmployers((prev) => [emp, ...prev.filter((e) => e.id !== emp.id)]);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Erro ao cadastrar empresa na nuvem.' };
    }
  };

  const handleUpdateEmployer = async (
    id: string,
    patch: Partial<Omit<EmployerAccount, 'id' | 'updatedAt'>>
  ): Promise<{ ok: boolean; error?: string }> => {
    if (!firebaseUser || !canAccessRh) {
      return { ok: false, error: 'Acesso restrito a empresas cadastradas ou administrador.' };
    }
    const targetEmp = employers.find((e) => e.id === id);
    if (!portalRole.isSiteAdmin && targetEmp && targetEmp.createdByUid !== firebaseUser.uid) {
      return {
        ok: false,
        error: 'Acesso negado: cada empresa só pode editar seu próprio cadastro.',
      };
    }
    if (patch.companyName !== undefined && patch.companyName.trim().length < 2) {
      return { ok: false, error: 'Informe o nome da empresa/unidade.' };
    }
    const safePatch = portalRole.isSiteAdmin
      ? patch
      : (({ verified: _v, createdByUid: _c, ...rest }) => rest)(patch);
    try {
      await updateEmployerDoc(id, safePatch);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Erro ao atualizar dados da unidade.' };
    }
  };

  const handleCreateJob = async (
    payload: Parameters<React.ComponentProps<typeof EmployerAreaView>['onCreateJob']>[0]
  ): Promise<{ ok: boolean; error?: string }> => {
    if (!firebaseUser || !canAccessRh) {
      return { ok: false, error: 'Apenas empresas cadastradas ou RH autorizado podem publicar vagas.' };
    }
    if (payload.title.trim().length < 2 || payload.company.trim().length < 2) {
      return { ok: false, error: 'Informe o título da vaga e o nome da empresa.' };
    }
    if (!payload.category || payload.category.trim().length < 2) {
      return { ok: false, error: 'Selecione ou cadastre um departamento válido (mínimo 2 caracteres).' };
    }
    if (payload.description.trim().length < 10) {
      return { ok: false, error: 'Descreva a vaga com pelo menos 10 caracteres.' };
    }
    try {
      await createJobDoc(firebaseUser.uid, {
        ...payload,
        companyVerified: Boolean(activeEmployer?.verified),
        employerId: payload.employerId ?? activeEmployer?.id,
        companyLogoUrl: payload.companyLogoUrl ?? activeEmployer?.logoUrl,
        companyProfilePhotoUrl: payload.companyProfilePhotoUrl ?? activeEmployer?.profilePhotoUrl,
      });
      return { ok: true };
    } catch {
      return { ok: false, error: 'Erro ao publicar vaga na nuvem.' };
    }
  };

  const canCompanyManageJob = useCallback(
    (job: Job | undefined): boolean => {
      if (!firebaseUser || !canAccessRh || !job) return false;
      if (portalRole.isSiteAdmin) return true;
      if (job.createdByUid !== firebaseUser.uid) return false;
      if (activeEmployer) {
        if (job.employerId) {
          return job.employerId === activeEmployer.id;
        }
        return job.company.trim().toLowerCase() === activeEmployer.companyName.trim().toLowerCase();
      }
      return true;
    },
    [firebaseUser, canAccessRh, portalRole.isSiteAdmin, activeEmployer]
  );

  const handleUpdateJob = async (
    jobId: string,
    payload: JobUpdatePayload
  ): Promise<{ ok: boolean; error?: string }> => {
    if (!firebaseUser || !canAccessRh) {
      return { ok: false, error: 'Apenas empresas cadastradas ou RH autorizado podem editar vagas.' };
    }
    const targetJob = allJobs.find((j) => j.id === jobId);
    if (!canCompanyManageJob(targetJob)) {
      return {
        ok: false,
        error: 'Acesso negado: cada empresa só pode editar vagas cadastradas por ela.',
      };
    }
    if (payload.title.trim().length < 2) {
      return { ok: false, error: 'Informe o título da vaga (mínimo 2 caracteres).' };
    }
    if (!payload.category || payload.category.trim().length < 2) {
      return { ok: false, error: 'Selecione ou cadastre um departamento válido (mínimo 2 caracteres).' };
    }
    if (payload.description.trim().length < 10) {
      return { ok: false, error: 'Descreva a vaga com pelo menos 10 caracteres.' };
    }
    try {
      await updateJobDoc(jobId, payload);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Erro ao atualizar a vaga na nuvem.' };
    }
  };

  const handleUpdateJobStatus = async (jobId: string, status: JobStatus) => {
    const targetJob = allJobs.find((j) => j.id === jobId);
    if (!canCompanyManageJob(targetJob)) return;
    await updateJobStatusDoc(jobId, status);
  };

  const handleDeleteJob = async (jobId: string) => {
    const targetJob = allJobs.find((j) => j.id === jobId);
    if (!canCompanyManageJob(targetJob)) return;
    await deleteJobDoc(jobId);
  };

  const handleUpdateApplication = async (
    appId: string,
    status: ApplicationStatus,
    recruiterNote: string
  ) => {
    if (!firebaseUser || !canAccessRh) return;
    if (!portalRole.isSiteAdmin) {
      const targetApp = applications.find((a) => a.id === appId);
      const targetJob = targetApp ? allJobs.find((j) => j.id === targetApp.jobId) : undefined;
      const ownsApp =
        targetApp?.jobOwnerUid === firebaseUser.uid || canCompanyManageJob(targetJob);
      if (!ownsApp) return;
    }
    await updateApplicationDoc(appId, status, recruiterNote);
  };

  const handleSaveEmployerResumeControl = async (
    resumeId: string,
    patch: {
      employerId: string;
      applicationId?: string;
      stage?: EmployerResumeStage;
      note?: string;
      favorite?: boolean;
      linkedJobId?: string;
    }
  ): Promise<{ ok: boolean; error?: string }> => {
    if (!firebaseUser || !canAccessRh) {
      return { ok: false, error: 'Acesso restrito a empresas cadastradas.' };
    }
    const matchingApp =
      (patch.applicationId
        ? applications.find(
            (a) =>
              a.id === patch.applicationId &&
              (portalRole.isSiteAdmin || a.jobOwnerUid === firebaseUser.uid)
          )
        : undefined) ??
      applications.find(
        (a) =>
          (portalRole.isSiteAdmin || a.jobOwnerUid === firebaseUser.uid) &&
          (a.resumeId === resumeId || a.ownerUid === resumeId || a.id === resumeId)
      );

    if (!portalRole.isSiteAdmin) {
      const targetEmp = employers.find((e) => e.id === patch.employerId);
      if (targetEmp && targetEmp.createdByUid !== firebaseUser.uid) {
        return { ok: false, error: 'Acesso negado a esta empresa.' };
      }
      if (!matchingApp) {
        return {
          ok: false,
          error: 'Apenas currículos enviados para vagas da sua empresa podem ser avaliados.',
        };
      }
    }
    try {
      await saveEmployerResumeControlDoc(firebaseUser.uid, resumeId, {
        ...patch,
        applicationId: matchingApp?.id || patch.applicationId,
        employerOwnerUid: firebaseUser.uid,
        companyName: activeEmployer?.companyName,
      });
      return { ok: true };
    } catch {
      return { ok: false, error: 'Erro ao atualizar controle do currículo.' };
    }
  };

  const handleInviteResumeToJob = async (payload: {
    employerId: string;
    resumeId: string;
    jobId: string;
    applicationId?: string;
    resumeData?: ResumeRecord;
    note?: string;
  }): Promise<{ ok: boolean; alreadyApplied?: boolean; error?: string }> => {
    if (!firebaseUser || !canAccessRh) {
      return { ok: false, error: 'Acesso restrito a empresas cadastradas.' };
    }
    const resume = payload.resumeData ?? resumes.find((r) => r.id === payload.resumeId);
    const job = allJobs.find((j) => j.id === payload.jobId);
    if (!resume || !job) {
      return { ok: false, error: 'Currículo ou vaga não encontrados.' };
    }
    if (!canCompanyManageJob(job)) {
      return { ok: false, error: 'Selecione uma vaga pertencente à sua empresa.' };
    }
    const matchingApp =
      (payload.applicationId
        ? applications.find(
            (a) =>
              a.id === payload.applicationId &&
              (portalRole.isSiteAdmin || a.jobOwnerUid === firebaseUser.uid)
          )
        : undefined) ??
      applications.find(
        (a) =>
          (portalRole.isSiteAdmin || a.jobOwnerUid === firebaseUser.uid) &&
          (a.resumeId === payload.resumeId || a.ownerUid === resume.candidateId)
      );
    if (!portalRole.isSiteAdmin && !matchingApp) {
      return {
        ok: false,
        error: 'Apenas currículos enviados para vagas da sua empresa podem ser vinculados.',
      };
    }
    try {
      const res = await inviteResumeToJobDoc(firebaseUser.uid, {
        employerId: payload.employerId,
        employerOwnerUid: firebaseUser.uid,
        applicationId: matchingApp?.id || payload.applicationId,
        resume,
        job,
        note: payload.note,
      });
      return { ok: true, alreadyApplied: res.alreadyApplied };
    } catch {
      return { ok: false, error: 'Erro ao vincular currículo à vaga.' };
    }
  };

  const handleDeleteEmployer = async (id: string) => {
    if (!portalRole.isSiteAdmin) return;
    await deleteEmployerDoc(id);
  };

  const handleDeleteAllEmployers = async () => {
    if (!portalRole.isSiteAdmin) return;
    await deleteAllEmployersDoc();
  };

  const handleDeleteCandidateByAdmin = async (candidateId: string) => {
    if (!firebaseUser || !portalRole.isSiteAdmin) return;
    await deleteCandidateDoc(candidateId);
  };

  const handleUpdateResumeAdmin = async (
    resumeId: string,
    patch: {
      visibility?: 'Público' | 'Privado';
      reviewStatus?: 'Disponível' | 'Em processo' | 'Contratado';
    }
  ) => {
    if (!firebaseUser || !portalRole.isSiteAdmin) return;
    await updateResumeStatusByAdminDoc(resumeId, patch);
  };

  const handleDeleteResumeByAdmin = async (resumeId: string) => {
    if (!firebaseUser || !portalRole.isSiteAdmin) return;
    await deleteResumeDoc(resumeId);
  };

  const handleDeleteApplicationByAdmin = async (appId: string) => {
    if (!firebaseUser || !portalRole.isSiteAdmin) return;
    await deleteApplicationDoc(appId);
  };

  const handleSaveBlogPost = useCallback(
    async (
      payload: Omit<BlogArticle, 'isCloudSaved'>
    ): Promise<{ ok: boolean; article?: BlogArticle; error?: string }> => {
      if (!firebaseUser || !portalRole.isSiteAdmin) {
        return { ok: false, error: 'Apenas o administrador do site pode gerenciar artigos do blog.' };
      }
      try {
        const article = await saveBlogPostDoc(firebaseUser.uid, payload);
        setCloudBlogPosts((prev) => {
          const slugLower = article.slug.toLowerCase();
          const next = [
            ...prev.filter((item) => item.slug.toLowerCase() !== slugLower),
            article,
          ];
          persistBlogOverridesCache(next);
          return next;
        });
        setBlogQuotaError(null);
        return { ok: true, article };
      } catch (err) {
        if (isFirestoreQuotaError(err)) {
          const quotaMsg =
            'Limite diário de uso do Firestore atingido no momento (redefine à meia-noite no horário do Pacífico). Tente novamente após o reset ou faça upgrade do plano no Firebase Console.';
          setBlogQuotaError(quotaMsg);
          return { ok: false, error: quotaMsg };
        }
        let msg = 'Erro ao salvar artigo na nuvem.';
        if (err instanceof Error) {
          try {
            const parsed = JSON.parse(err.message) as { error?: string };
            msg = parsed.error || err.message;
          } catch {
            msg = err.message;
          }
        }
        return { ok: false, error: msg };
      }
    },
    [firebaseUser, portalRole.isSiteAdmin]
  );

  const handleDeleteBlogPost = useCallback(
    async (slug: string): Promise<{ ok: boolean; error?: string }> => {
      if (!firebaseUser || !portalRole.isSiteAdmin) {
        return { ok: false, error: 'Apenas o administrador do site pode remover artigos do blog.' };
      }
      try {
        await deleteBlogPostDoc(slug);
        setCloudBlogPosts((prev) => {
          const slugLower = slug.toLowerCase();
          const next = prev.filter((item) => item.slug.toLowerCase() !== slugLower);
          persistBlogOverridesCache(next);
          return next;
        });
        return { ok: true };
      } catch (err) {
        const msg = isFirestoreQuotaError(err)
          ? 'Limite diário de uso do Firestore atingido no momento. Tente novamente após o reset diário.'
          : err instanceof Error
            ? err.message
            : 'Erro ao remover artigo do blog.';
        return { ok: false, error: msg };
      }
    },
    [firebaseUser, portalRole.isSiteAdmin]
  );

  // Real-time notification actions
  const headerNotifications = useMemo(
    () =>
      isRhMode || isCompanyOnly
        ? notifications.filter((n) => n.recipientRole === 'rh')
        : notifications,
    [isRhMode, isCompanyOnly, notifications]
  );

  const handleMarkNotificationRead = useCallback(async (id: string) => {
    setToastNotifications((prev) => prev.filter((t) => t.id !== id));
    await markNotificationReadDoc(id);
  }, []);

  const handleMarkAllNotificationsRead = useCallback(async () => {
    const unreadIds = headerNotifications.filter((n) => !n.read).map((n) => n.id);
    setToastNotifications([]);
    await markAllNotificationsReadDoc(unreadIds);
  }, [headerNotifications]);

  const handleDeleteNotification = useCallback(async (id: string) => {
    setToastNotifications((prev) => prev.filter((t) => t.id !== id));
    await deleteNotificationDoc(id);
  }, []);

  const handleOpenNotificationsCenter = useCallback(() => {
    if (isRhMode || isCompanyOnly) {
      setEmployerInitialMode('notificacoes');
      setActiveTab('empresa');
    } else {
      setCandidateInitialSubTab('notificacoes');
      setActiveTab('candidato');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [isRhMode, isCompanyOnly, setActiveTab]);

  const handleSendTestNotification = useCallback(
    async (payload: {
      targetRole: 'candidate' | 'rh';
      recipientName: string;
      recipientEmail: string;
      recipientPhone: string;
      title: string;
      message: string;
    }): Promise<{ ok: boolean; error?: string }> => {
      if (!firebaseUser || !portalRole.isSiteAdmin) {
        return {
          ok: false,
          error: 'Apenas o administrador do site pode enviar notificações gerais ou para empresas.',
        };
      }
      const createdId = await sendTestNotificationDoc(firebaseUser.uid, payload);
      return createdId
        ? { ok: true }
        : { ok: false, error: 'Não foi possível registrar a notificação.' };
    },
    [firebaseUser, portalRole.isSiteAdmin]
  );

  const handleSendAdminBroadcast = useCallback(
    async (payload: {
      audience:
        | 'all_candidates'
        | 'incomplete_resumes'
        | 'specific_candidate'
        | 'all_employers'
        | 'specific_employer';
      targetUid?: string;
      title: string;
      message: string;
    }): Promise<{ ok: boolean; sentCount?: number; error?: string }> => {
      if (!firebaseUser || !portalRole.isSiteAdmin) {
        return {
          ok: false,
          error: 'Apenas o administrador do site pode enviar mensagens para empresas e candidatos.',
        };
      }
      if (payload.title.trim().length < 2 || payload.message.trim().length < 2) {
        return { ok: false, error: 'Informe um título e uma mensagem válidos (mínimo 2 caracteres).' };
      }

      // Build unified candidate directory combining CandidateProfile and Resume owners
      const candidateMap = new Map<
        string,
        { uid: string; name: string; phone: string; maxCompleteness: number }
      >();
      const resumesByUid = new Map<string, ResumeRecord[]>();
      for (const r of resumes) {
        if (!r.candidateId) continue;
        const list = resumesByUid.get(r.candidateId) ?? [];
        list.push(r);
        resumesByUid.set(r.candidateId, list);
      }

      for (const c of allCandidates) {
        const candResumes = resumesByUid.get(c.id) ?? [];
        const maxCompleteness =
          candResumes.length === 0
            ? 0
            : Math.max(...candResumes.map((r) => computeResumeCompleteness(r)));
        candidateMap.set(c.id, {
          uid: c.id,
          name: c.fullName || 'Candidato',
          phone: c.phone || candResumes[0]?.phone || '',
          maxCompleteness,
        });
      }
      for (const [uid, list] of resumesByUid.entries()) {
        if (candidateMap.has(uid)) continue;
        const maxCompleteness = Math.max(...list.map((r) => computeResumeCompleteness(r)));
        candidateMap.set(uid, {
          uid,
          name: list[0]?.fullName || 'Candidato',
          phone: list[0]?.phone || '',
          maxCompleteness,
        });
      }

      const recipients: AdminNotificationRecipient[] = [];
      if (payload.audience === 'all_candidates') {
        for (const c of candidateMap.values()) {
          recipients.push({ uid: c.uid, role: 'candidate', name: c.name, phone: c.phone });
        }
      } else if (payload.audience === 'incomplete_resumes') {
        for (const c of candidateMap.values()) {
          if (c.maxCompleteness < 80) {
            recipients.push({ uid: c.uid, role: 'candidate', name: c.name, phone: c.phone });
          }
        }
      } else if (payload.audience === 'specific_candidate') {
        if (!payload.targetUid) {
          return { ok: false, error: 'Selecione um candidato para enviar a mensagem.' };
        }
        const target = candidateMap.get(payload.targetUid);
        if (!target) {
          return { ok: false, error: 'Candidato selecionado não encontrado.' };
        }
        recipients.push({
          uid: target.uid,
          role: 'candidate',
          name: target.name,
          phone: target.phone,
        });
      } else if (payload.audience === 'all_employers') {
        for (const emp of employers) {
          if (!emp.createdByUid) continue;
          recipients.push({
            uid: emp.createdByUid,
            role: 'rh',
            name: emp.companyName,
            phone: emp.contactPhone,
          });
        }
      } else if (payload.audience === 'specific_employer') {
        const targetEmp = employers.find(
          (e) => e.id === payload.targetUid || e.createdByUid === payload.targetUid
        );
        if (!targetEmp || !targetEmp.createdByUid) {
          return { ok: false, error: 'Selecione uma empresa cadastrada válida.' };
        }
        recipients.push({
          uid: targetEmp.createdByUid,
          role: 'rh',
          name: targetEmp.companyName,
          phone: targetEmp.contactPhone,
        });
      }

      if (recipients.length === 0) {
        return {
          ok: false,
          error: 'Nenhum destinatário encontrado para o público selecionado.',
        };
      }

      try {
        const { sentCount } = await sendAdminNotificationsBatchDoc(firebaseUser.uid, recipients, {
          title: payload.title,
          message: payload.message,
          eventType: 'admin_announcement',
        });
        return { ok: true, sentCount };
      } catch {
        return { ok: false, error: 'Não foi possível enviar as notificações no momento.' };
      }
    },
    [firebaseUser, portalRole.isSiteAdmin, allCandidates, resumes, employers]
  );

  const handleNotifyApplicant = useCallback(
    async (payload: {
      applicationId: string;
      title: string;
      message: string;
      eventType?: 'application_status' | 'resume_stage' | 'resume_invited';
    }): Promise<{ ok: boolean; error?: string }> => {
      if (!firebaseUser || !canAccessRh) {
        return { ok: false, error: 'Acesso restrito a empresas cadastradas ou administrador.' };
      }
      const targetApp = applications.find((a) => a.id === payload.applicationId);
      if (!targetApp) {
        return { ok: false, error: 'Candidatura não encontrada.' };
      }
      if (!portalRole.isSiteAdmin && targetApp.jobOwnerUid !== firebaseUser.uid) {
        return {
          ok: false,
          error:
            'Empresas só podem enviar notificações para candidatos que se candidataram às suas vagas.',
        };
      }
      if (!targetApp.ownerUid) {
        return {
          ok: false,
          error: 'Esta candidatura não possui conta de candidato vinculada.',
        };
      }
      const createdId = await sendCompanyApplicantNotificationDoc({
        actorUid: firebaseUser.uid,
        applicationId: targetApp.id,
        jobId: targetApp.jobId,
        candidateUid: targetApp.ownerUid,
        candidateName: targetApp.candidateName,
        candidatePhone: targetApp.candidatePhone,
        title: payload.title,
        message: payload.message,
        eventType: payload.eventType ?? 'application_status',
      });
      return createdId
        ? { ok: true }
        : { ok: false, error: 'Não foi possível enviar a notificação ao candidato.' };
    },
    [firebaseUser, canAccessRh, applications, portalRole.isSiteAdmin]
  );

  const handleSendManualWhatsappNotification = useCallback(
    async (payload: {
      candidateId: string;
      candidateName: string;
      candidatePhone: string;
      title: string;
      message: string;
      relatedJobId?: string;
      relatedApplicationId?: string;
    }): Promise<{ ok: boolean; error?: string }> => {
      if (!firebaseUser || !canAccessRh) {
        return { ok: false, error: 'Acesso restrito a empresas cadastradas ou RH.' };
      }
      const matchingApp =
        (payload.relatedApplicationId
          ? applications.find(
              (a) =>
                a.id === payload.relatedApplicationId &&
                (portalRole.isSiteAdmin || a.jobOwnerUid === firebaseUser.uid)
            )
          : undefined) ??
        applications.find(
          (a) =>
            (portalRole.isSiteAdmin || a.jobOwnerUid === firebaseUser.uid) &&
            a.ownerUid === payload.candidateId &&
            (!payload.relatedJobId || a.jobId === payload.relatedJobId)
        );

      if (!portalRole.isSiteAdmin && !matchingApp) {
        return {
          ok: false,
          error:
            'Empresas só podem enviar notificações para candidatos que se candidataram às suas vagas.',
        };
      }

      const createdId = await sendManualWhatsappNotification({
        ...payload,
        relatedApplicationId: matchingApp?.id || payload.relatedApplicationId,
        relatedJobId: matchingApp?.jobId || payload.relatedJobId,
      });
      return createdId
        ? { ok: true }
        : { ok: false, error: 'Não foi possível disparar a mensagem via WhatsApp.' };
    },
    [firebaseUser, canAccessRh, applications, portalRole.isSiteAdmin]
  );


  useEffect(() => {
    if (toastNotifications.length === 0) return;
    const timer = window.setTimeout(() => {
      setToastNotifications((prev) => prev.slice(0, -1));
    }, 8000);
    return () => window.clearTimeout(timer);
  }, [toastNotifications]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 print:min-h-0 print:block print:bg-white">
      <Header
        activeTab={activeTab}
        isRhMode={isRhMode}
        isSiteAdmin={portalRole.isSiteAdmin}
        canAccessRh={canAccessRh}
        isCompanyOnly={isCompanyOnly}
        isCandidateOnly={isCandidateOnly}
        isAuthenticated={Boolean(firebaseUser)}
        firebaseUser={firebaseUser}
        candidate={candidate}
        activeEmployer={activeEmployer}
        portalRole={portalRole}
        notifications={headerNotifications}
        onMarkNotificationRead={handleMarkNotificationRead}
        onMarkAllNotificationsRead={handleMarkAllNotificationsRead}
        onOpenNotificationsCenter={handleOpenNotificationsCenter}
        onNavigate={handleNavigate}
        onRegisterResumeClick={() => handleNavigate('curriculos')}
        onExitRh={handleExitRh}
        onSignOut={handleSignOutAll}
        onSignIn={handleSignInGoogle}
      />

      <main className="flex-1 print:flex-none">
        {selectedCareerCompany ? (
          <CompanyCareerPageView
            key={selectedCareerCompany}
            companyName={selectedCareerCompany}
            employers={employers}
            publicCompanies={publicCompanies}
            jobs={activePublicJobs}
            onBack={() => {
              setSelectedCareerCompany(null);
              const targetTab = activeTabRef.current || 'empresas';
              const fallbackPath = targetTab === 'inicio' ? '/' : `/${targetTab}`;
              if (typeof window !== 'undefined') {
                window.history.replaceState(null, '', fallbackPath);
              }
            }}
            onSelectJob={(job) => handleOpenJobPage(job, { company: selectedCareerCompany })}
            onApplyJob={(job) => handleOpenJobPage(job, { company: selectedCareerCompany })}
          />
        ) : selectedJobSlugOrId ? (
          <JobDetailPageView
            job={resolvedSelectedJob}
            allActiveJobs={activePublicJobs}
            publicCompanies={publicCompanies}
            loading={loadingJobs}
            backLabel={
              typeof jobBackOrigin === 'object'
                ? `Voltar para ${jobBackOrigin.company}`
                : jobBackOrigin === 'inicio'
                  ? 'Voltar para Início'
                  : jobBackOrigin === 'empresas'
                    ? 'Voltar ao Guia de Empresas'
                    : 'Voltar ao Mural de Vagas'
            }
            candidate={candidate}
            isCompanyOnly={isCompanyOnly}
            applications={applications}
            candidateResumes={candidateResumes}
            onBack={() => {
              setSelectedJobSlugOrId(null);
              setActiveSeoJobId(null);
              if (typeof jobBackOrigin === 'object') {
                handleSelectCompany(jobBackOrigin.company);
              } else {
                setActiveTab(jobBackOrigin);
              }
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onExploreAllJobs={() => {
              setSelectedJobSlugOrId(null);
              setActiveSeoJobId(null);
              setActiveTab('vagas');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSelectJob={(job) => handleOpenJobPage(job, jobBackOrigin)}
            onSelectCompany={handleSelectCompany}
            onGoToCompanyArea={() => handleNavigate('empresa')}
            onGoToResume={() => handleNavigate('candidato')}
            onGoToResumes={(pendingJobId) => {
              if (pendingJobId) setPendingReturnJobId(pendingJobId);
              handleNavigate('curriculos');
            }}
            onToggleSaveJob={handleToggleSaveJob}
            onSignInGoogle={handleSignInGoogle}
            onSubmitApplication={handleSubmitApplication}
          />
        ) : (
          <div>
            {activeTab === 'inicio' && (
              <HomeLandingView
                jobs={activePublicJobs}
                loadingJobs={loadingJobs}
                onSelectJob={(job) => handleOpenJobPage(job, 'inicio')}
                onNavigate={(tab) => handleNavigate(tab)}
                blogArticles={publicBlogArticles}
                onOpenBlogArticle={(slug) => {
                  setSelectedCareerCompany(null);
                  setActiveTab('blog', slug);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onAuthEmployer={handleAuthEmployer}
                employers={employers}
                publicCompanies={publicCompanies}
                companies={companies}
                onSelectCompany={handleSelectCompany}
                activeEmployer={activeEmployer}
                onSelectEmployer={(emp) => setActiveEmployer(emp)}
                isAdmin={canAccessRh}
                isCompanyOnly={isCompanyOnly}
                isCandidateOnly={isCandidateOnly}
                firebaseUser={firebaseUser}
                onOpenRhAccess={() => handleNavigate('rh-login')}
              />
            )}

            {activeTab === 'vagas' && (
              <>
                <HeroSection
                  searchQuery={searchQuery}
                  selectedCity={selectedCity}
                  onSearchSubmit={handleHeroSearch}
                  openJobsCount={activePublicJobs.length}
                  companiesCount={companies.length}
                  loading={loadingJobs}
                  availableCities={availableHeroCities}
                  quickSearchTerms={heroQuickSearchTerms}
                />

                <JobsBoard
                  jobs={filteredPublicJobs}
                  allActiveJobs={activePublicJobs}
                  availableCategories={availableJobCategories}
                  publicCompanies={publicCompanies}
                  totalPortalJobs={activePublicJobs.length}
                  loading={loadingJobs}
                  jobsError={publicJobsError}
                  onRetryLoadJobs={() => {
                    setLoadingJobs(true);
                    setPublicJobsError(null);
                    setRetryJobsTrigger((n) => n + 1);
                  }}
                  searchQuery={searchQuery}
                  selectedCity={selectedCity}
                  selectedCategory={selectedCategory}
                  selectedContract={selectedContract}
                  selectedModality={selectedModality}
                  selectedCompanyFilter={selectedCompanyFilter}
                  onQueryChange={setSearchQuery}
                  onCityChange={setSelectedCity}
                  onCategoryChange={setSelectedCategory}
                  onContractChange={setSelectedContract}
                  onModalityChange={setSelectedModality}
                  onClearCompanyFilter={() => setSelectedCompanyFilter(null)}
                  onResetAllFilters={handleResetFilters}
                  candidate={candidate}
                  isCompanyOnly={isCompanyOnly}
                  onGoToCompanyArea={() => handleNavigate('empresa')}
                  applications={applications}
                  onGoToResumes={(pendingJobId) => {
                    if (pendingJobId) setPendingReturnJobId(pendingJobId);
                    handleNavigate('curriculos');
                  }}
                  onToggleSaveJob={handleToggleSaveJob}
                  onOpenJob={(job) => handleOpenJobPage(job, 'vagas')}
                  onSelectCompany={handleSelectCompany}
                />

                <div className="border-t border-slate-200 bg-white">
                  <SectorsAndCompanies
                    employers={employers}
                    publicCompanies={publicCompanies}
                    companies={companies}
                    firebaseUser={firebaseUser}
                    canRegisterCompany={!isCandidateOnly && !isCompanyOnly}
                    onSelectCompany={handleSelectCompany}
                    onNavigate={(tab) => handleNavigate(tab)}
                    onAuthEmployer={handleAuthEmployer}
                  />
                </div>
              </>
            )}

            {activeTab === 'empresas' && (
              <CompaniesDirectoryView
                jobs={activePublicJobs}
                publicCompanies={publicCompanies}
                employers={employers}
                loading={loadingJobs}
                firebaseUser={firebaseUser}
                canRegisterCompany={!isCandidateOnly && !isCompanyOnly}
                showRhAccess={!isCandidateOnly}
                isCompanyOnly={isCompanyOnly}
                onSelectCompany={handleSelectCompany}
                onSelectJob={(job) => handleOpenJobPage(job, 'empresas')}
                onNavigateBoard={() => handleNavigate('vagas')}
                onNavigateRh={() => handleNavigate(canAccessRh ? 'empresa' : 'rh-login')}
                onAuthEmployer={handleAuthEmployer}
              />
            )}

            {activeTab === 'candidato' && (
              <CandidateAreaView
                candidate={candidate}
                isCompanyOnly={isCompanyOnly}
                onGoToCompanyArea={() => handleNavigate('empresa')}
                applications={applications}
                jobs={activePublicJobs}
                resumesCount={candidateResumes.length}
                notifications={notifications}
                initialSubTab={candidateInitialSubTab}
                onMarkNotificationRead={handleMarkNotificationRead}
                onMarkAllNotificationsRead={handleMarkAllNotificationsRead}
                onDeleteNotification={handleDeleteNotification}
                onSignInGoogle={handleSignInGoogle}
                onSaveProfile={handleSaveProfile}
                onWithdrawApplication={handleWithdrawApplication}
                onToggleSaveJob={handleToggleSaveJob}
                onApplySavedJob={async (job) => {
                  if (isCompanyOnly) {
                    return {
                      ok: false,
                      error: 'Contas empresariais não podem se candidatar a vagas.',
                    };
                  }
                  if (!candidate) return { ok: false, error: 'Entre com sua conta Google primeiro.' };
                  if (candidateResumes.length === 0) {
                    return {
                      ok: false,
                      error: 'Para se candidatar a uma vaga, cadastre e salve seu currículo primeiro.',
                    };
                  }
                  const defResume = candidateResumes.find((r) => r.isDefault) ?? candidateResumes[0];
                  return handleSubmitApplication({
                    jobId: job.id,
                    candidateName: defResume.fullName || candidate.fullName,
                    candidateEmail: defResume.email || candidate.email,
                    candidatePhone: defResume.phone || candidate.phone,
                    candidateCity: defResume.city || candidate.city,
                    desiredRole: defResume.desiredRole || candidate.desiredRole || job.title,
                    summary: defResume.summary || candidate.summary,
                    skills: defResume.skills || candidate.skills,
                    coverNote: '',
                    resumeId: defResume.id,
                  });
                }}
                onExploreJobs={() => handleNavigate('vagas')}
                onOpenResumeControl={() => handleNavigate('curriculos')}
                onLogoutCandidate={handleLogoutCandidate}
              />
            )}

            {activeTab === 'curriculos' && (
              <ResumeControlView
                candidate={candidate}
                isCompanyOnly={isCompanyOnly}
                onGoToCompanyArea={() => handleNavigate('empresa')}
                onGoToPublicBoard={() => handleNavigate('vagas')}
                isAuthenticated={Boolean(firebaseUser)}
                resumes={resumes}
                onCreateResume={handleCreateResume}
                onUpdateResume={handleUpdateResume}
                onDeleteResume={handleDeleteResume}
                onOpenCandidateAuth={() => handleNavigate('candidato')}
                onSignInGoogle={handleSignInGoogle}
                pendingApplyJob={pendingApplyJob}
                onReturnToPendingJob={() => {
                  if (pendingReturnJobId) {
                    const targetId = pendingReturnJobId;
                    const foundJob = activePublicJobs.find((j) => j.id === targetId);
                    setPendingReturnJobId(null);
                    setSelectedJobSlugOrId(targetId);
                    setActiveSeoJobId(targetId);
                    setJobBackOrigin('vagas');
                    setActiveTabState('vagas');
                    activeTabRef.current = 'vagas';
                    syncUrlDeepLink({
                      jobId: targetId,
                      jobTitle: foundJob?.title,
                      jobCity: foundJob?.city,
                      pushHistory: true,
                    });
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                }}
              />
            )}

            {activeTab === 'blog' && (
              <BlogView
                selectedSlug={selectedBlogSlug}
                articles={portalRole.isSiteAdmin ? adminBlogArticles : publicBlogArticles}
                onSelectArticle={(slug) => {
                  setSelectedCareerCompany(null);
                  setActiveTab('blog', slug);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onBackHome={() => handleNavigate('inicio')}
                onExploreJobs={() => handleNavigate('vagas')}
                onOpenResume={() => handleNavigate('curriculos')}
                isCompanyOnly={isCompanyOnly}
                isSiteAdmin={portalRole.isSiteAdmin}
                onManageBlog={() => {
                  setPendingBlogEditSlug(null);
                  setEmployerInitialMode('blog');
                  setActiveTab('empresa');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onEditArticle={(slug) => {
                  setPendingBlogEditSlug(slug);
                  setEmployerInitialMode('blog');
                  setActiveTab('empresa');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            )}

            {activeTab === 'sobre' && (
              <AboutView
                onBack={() => handleNavigate('inicio')}
                onNavigate={handleNavigate}
                openJobsCount={activePublicJobs.length}
                companiesCount={companies.length}
              />
            )}

            {activeTab === 'privacidade' && (
              <PrivacyPolicyView onBack={() => handleNavigate('vagas')} />
            )}

            {activeTab === 'termos' && (
              <TermsOfUseView
                onBack={() => handleNavigate('vagas')}
                onOpenPrivacy={() => handleNavigate('privacidade')}
              />
            )}

            {activeTab === 'fale-conosco' && (
              <ContactView
                onBack={() => handleNavigate('vagas')}
                onOpenPrivacy={() => handleNavigate('privacidade')}
                onOpenTerms={() => handleNavigate('termos')}
                defaultName={
                  candidate?.fullName ||
                  activeEmployer?.contactName ||
                  firebaseUser?.displayName ||
                  ''
                }
                defaultEmail={
                  candidate?.email ||
                  activeEmployer?.contactEmail ||
                  firebaseUser?.email ||
                  ''
                }
                defaultPhone={candidate?.phone || activeEmployer?.contactPhone || ''}
              />
            )}

            {activeTab === 'rh-login' && (
              <RhAccessView
                firebaseUser={firebaseUser}
                authReady={authReady && !checkingAdmin}
                isAdmin={canAccessRh}
                onSignInGoogle={handleSwitchGoogleAccount}
                onSignOut={handleSignOutAll}
                onBackToPublic={() => handleNavigate('vagas')}
                onAuthEmployer={handleAuthEmployer}
                onCompanyRegistered={() => {
                  setEmployerInitialMode('manage');
                  setActiveTab('empresa');
                }}
              />
            )}

            {activeTab === 'empresa' &&
              (!authReady || checkingAdmin ? (
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
                  <div className="h-48 bg-white border border-slate-200 rounded-xl animate-pulse" />
                </div>
              ) : firebaseUser && canAccessRh ? (
                <EmployerAreaView
                  initialMode={employerInitialMode}
                  isSiteAdmin={portalRole.isSiteAdmin}
                  currentUserUid={firebaseUser.uid}
                  activeEmployer={activeEmployer}
                  employers={employers}
                  companiesDirectory={companies}
                  jobs={allJobs}
                  applications={applications}
                  resumes={resumes}
                  resumeControls={resumeControls}
                  stats={employerStats}
                  notifications={notifications}
                  onMarkNotificationRead={handleMarkNotificationRead}
                  onMarkAllNotificationsRead={handleMarkAllNotificationsRead}
                  onDeleteNotification={handleDeleteNotification}
                  onSendTestNotification={
                    portalRole.isSiteAdmin ? handleSendTestNotification : undefined
                  }
                  onSendAdminBroadcast={
                    portalRole.isSiteAdmin ? handleSendAdminBroadcast : undefined
                  }
                  onNotifyApplicant={handleNotifyApplicant}
                  onSelectEmployer={(emp) => setActiveEmployer(emp)}
                  onAuthEmployer={handleAuthEmployer}
                  onUpdateEmployer={handleUpdateEmployer}
                  onCreateJob={handleCreateJob}
                  onUpdateJob={handleUpdateJob}
                  onUpdateJobStatus={handleUpdateJobStatus}
                  onDeleteJob={handleDeleteJob}
                  onUpdateApplication={handleUpdateApplication}
                  onSaveResumeControl={handleSaveEmployerResumeControl}
                  onInviteResumeToJob={handleInviteResumeToJob}
                  onViewPublicBoard={() => handleNavigate('vagas')}
                  onFilterByCompanyPublic={handleSelectCompany}
                  onFilterByCityPublic={handleSelectCity}
                  allCandidates={portalRole.isSiteAdmin ? allCandidates : []}
                  onDeleteCandidate={
                    portalRole.isSiteAdmin ? handleDeleteCandidateByAdmin : undefined
                  }
                  onUpdateResumeAdmin={
                    portalRole.isSiteAdmin ? handleUpdateResumeAdmin : undefined
                  }
                  onDeleteResumeAdmin={
                    portalRole.isSiteAdmin ? handleDeleteResumeByAdmin : undefined
                  }
                  onDeleteApplicationAdmin={
                    portalRole.isSiteAdmin ? handleDeleteApplicationByAdmin : undefined
                  }
                  onDeleteEmployer={portalRole.isSiteAdmin ? handleDeleteEmployer : undefined}
                  onDeleteAllEmployers={portalRole.isSiteAdmin ? handleDeleteAllEmployers : undefined}
                  onMigrateConfidentialJobs={
                    portalRole.isSiteAdmin
                      ? () => migrateConfidencialJobsToRhOlimpia(firebaseUser.uid)
                      : undefined
                  }
                  onSendManualWhatsappNotification={handleSendManualWhatsappNotification}
                  blogArticles={portalRole.isSiteAdmin ? adminBlogArticles : publicBlogArticles}
                  blogSyncWarning={portalRole.isSiteAdmin ? blogQuotaError : null}
                  initialBlogEditSlug={pendingBlogEditSlug}
                  onClearInitialBlogEditSlug={() => setPendingBlogEditSlug(null)}
                  onSaveBlogPost={portalRole.isSiteAdmin ? handleSaveBlogPost : undefined}
                  onDeleteBlogPost={portalRole.isSiteAdmin ? handleDeleteBlogPost : undefined}
                  onPreviewBlogArticle={(slug) => {
                    setSelectedCareerCompany(null);
                    setActiveTab('blog', slug);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                />
              ) : (
                <RhAccessView
                  firebaseUser={firebaseUser}
                  authReady={authReady && !checkingAdmin}
                  isAdmin={canAccessRh}
                  onSignInGoogle={handleSwitchGoogleAccount}
                  onSignOut={handleSignOutAll}
                  onBackToPublic={() => handleNavigate('vagas')}
                  onAuthEmployer={handleAuthEmployer}
                  onCompanyRegistered={() => {
                    setEmployerInitialMode('manage');
                    setActiveTab('empresa');
                  }}
                />
              ))}
          </div>
        )}
      </main>

      <NotificationToast
        toasts={toastNotifications}
        onDismiss={(id) => setToastNotifications((prev) => prev.filter((t) => t.id !== id))}
        onOpenNotifications={(ntf) => {
          setToastNotifications((prev) => prev.filter((t) => t.id !== ntf.id));
          void handleMarkNotificationRead(ntf.id);
          handleOpenNotificationsCenter();
        }}
      />

      <Footer
        onNavigate={handleNavigate}
        onOpenRhAccess={handleOpenRhAccess}
        onOpenCookiePreferences={() => setOpenCookiePreferences(true)}
        isCompanyOnly={isCompanyOnly}
        isCandidateOnly={isCandidateOnly}
      />

      <LgpdConsentBanner
        forceOpen={openCookiePreferences}
        onCloseForceOpen={() => setOpenCookiePreferences(false)}
        onOpenPrivacy={() => handleNavigate('privacidade')}
      />

      <MobileBottomNav
        activeTab={activeTab}
        isRhMode={isRhMode}
        isCompanyOnly={isCompanyOnly}
        unreadNotificationsCount={headerNotifications.filter((n) => !n.read).length}
        onNavigate={handleNavigate}
        onExitRh={handleExitRh}
      />
    </div>
  );
}
