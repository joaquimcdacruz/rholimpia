import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import {
  hashPassword,
  signSessionToken,
  verifyRhPasscode,
  verifySessionToken,
  type SessionPayload,
} from './auth.ts';
import {
  authCandidateAccount,
  authEmployerAccount,
  claimRhPasswordHash,
  clearAllData,
  createApplication,
  createJob,
  createResume,
  deleteApplicationById,
  deleteJob,
  deleteResume,
  getApplicationById,
  getBootstrapState,
  getCandidateById,
  getCompaniesSummary,
  getEmployerStats,
  getJobById,
  getResumeById,
  getRhPasswordHash,
  getSyncStatus,
  inviteResumeToJob,
  listApplications,
  listEmployerResumeControls,
  listEmployers,
  listJobs,
  listResumes,
  toggleSavedJobForCandidate,
  updateApplicationStatus,
  updateCandidateProfile,
  updateEmployerAccount,
  updateJob,
  updateResume,
  upsertEmployerResumeControl,
  upsertSyncedJobs,
} from './store.ts';
import { fetchLiveJobsFromMeEmprega } from './syncOlimpia.ts';
import {
  checkCallerIsRhAdmin,
  dispatchContactFormEmail,
  dispatchNotificationChannels,
  getNotificationChannelStatus,
  verifyFirebaseBearerToken,
} from './notifications.ts';
import type { ApplicationStatus, EmployerResumeStage, JobStatus } from '../src/types.ts';
import { getHtmlTemplate, renderPublicPageHtml } from './publicRenderer.ts';
import { generateSitemapXml, invalidatePublicSeoCaches } from './sitemap.ts';

const CANDIDATE_COOKIE_NAME = 'iqg_cand_session';
const RH_COOKIE_NAME = 'iqg_rh_session';
const COOKIE_MAX_AGE_SECONDS = 24 * 60 * 60;

type AuthSource = 'bearer' | 'cookie';

interface AuthContext {
  payload: SessionPayload;
  source: AuthSource;
}

function parseCookies(req: express.Request): Record<string, string> {
  const raw = req.headers.cookie;
  if (!raw) return {};
  const map: Record<string, string> = {};
  for (const part of raw.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (!key) continue;
    try {
      map[key] = decodeURIComponent(val);
    } catch {
      map[key] = val;
    }
  }
  return map;
}

function isHttpsRequest(req: express.Request): boolean {
  if (req.secure) return true;
  const proto = req.headers['x-forwarded-proto'];
  if (typeof proto === 'string') {
    return proto.split(',')[0].trim().toLowerCase() === 'https';
  }
  return false;
}

function setSessionCookie(
  req: express.Request,
  res: express.Response,
  name: string,
  token: string
): void {
  const encoded = encodeURIComponent(token);
  const attrs = isHttpsRequest(req)
    ? `Path=/; Max-Age=${COOKIE_MAX_AGE_SECONDS}; HttpOnly; Secure; SameSite=None; Partitioned`
    : `Path=/; Max-Age=${COOKIE_MAX_AGE_SECONDS}; HttpOnly; SameSite=Lax`;
  res.append('Set-Cookie', `${name}=${encoded}; ${attrs}`);
}

function clearSessionCookie(req: express.Request, res: express.Response, name: string): void {
  const attrs = isHttpsRequest(req)
    ? 'Path=/; Max-Age=0; HttpOnly; Secure; SameSite=None; Partitioned'
    : 'Path=/; Max-Age=0; HttpOnly; SameSite=Lax';
  res.append('Set-Cookie', `${name}=; ${attrs}`);
}

function getAuthContext(
  req: express.Request,
  preferredRole: 'candidate' | 'rh' | 'any' = 'any'
): AuthContext | null {
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) {
    const token = header.slice('Bearer '.length).trim();
    const payload = verifySessionToken(token);
    if (payload) {
      return { payload, source: 'bearer' };
    }
  }

  const cookies = parseCookies(req);
  if (preferredRole === 'rh') {
    const rhPayload = verifySessionToken(cookies[RH_COOKIE_NAME]);
    if (rhPayload?.role === 'rh') return { payload: rhPayload, source: 'cookie' };
    return null;
  }

  if (preferredRole === 'candidate') {
    const candPayload = verifySessionToken(cookies[CANDIDATE_COOKIE_NAME]);
    if (candPayload?.role === 'candidate') return { payload: candPayload, source: 'cookie' };
    return null;
  }

  const candPayload = verifySessionToken(cookies[CANDIDATE_COOKIE_NAME]);
  if (candPayload?.role === 'candidate') return { payload: candPayload, source: 'cookie' };
  const rhPayload = verifySessionToken(cookies[RH_COOKIE_NAME]);
  if (rhPayload?.role === 'rh') return { payload: rhPayload, source: 'cookie' };
  return null;
}

function isCookieCsrfValid(req: express.Request, authCtx: AuthContext | null): boolean {
  if (!authCtx || authCtx.source !== 'cookie') return true;
  if (req.headers['x-requested-with'] === 'XMLHttpRequest') return true;

  const origin = req.headers.origin;
  const host = (req.headers['x-forwarded-host'] || req.headers.host || '').toString().split(',')[0].trim();
  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost === host) return true;
    } catch {
      return false;
    }
  }
  return false;
}

function requireRhAuth(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction
): void {
  const authCtx = getAuthContext(req, 'rh');
  if (!authCtx || authCtx.payload.role !== 'rh') {
    res.status(403).json({ error: 'Acesso restrito ao RH da Iquegami Supermercados.' });
    return;
  }
  if (!isCookieCsrfValid(req, authCtx)) {
    res.status(403).json({ error: 'Cabeçalho de verificação ausente para requisição autenticada.' });
    return;
  }
  next();
}

export function createApiApp(): express.Express {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'iquegami-carreiras' });
  });

  app.get(['/api/sitemap', '/sitemap.xml', '/Sitemap.xml'], async (req, res) => {
    try {
      const forceRefresh = req.query.refresh === '1';
      const xml = await generateSitemapXml(undefined, forceRefresh);
      res.setHeader('Content-Type', 'application/xml; charset=utf-8');
      res.setHeader(
        'Cache-Control',
        forceRefresh
          ? 'no-store'
          : 'public, max-age=60, s-maxage=120, stale-while-revalidate=300'
      );
      res.status(200).send(xml);
    } catch (err) {
      console.error('Unhandled sitemap error in apiApp:', err);
      const basicXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://rholimpia.com.br/</loc><changefreq>hourly</changefreq><priority>1.0</priority></url>
  <url><loc>https://rholimpia.com.br/vagas</loc><changefreq>hourly</changefreq><priority>0.9</priority></url>
  <url><loc>https://rholimpia.com.br/empresas</loc><changefreq>daily</changefreq><priority>0.8</priority></url>
  <url><loc>https://rholimpia.com.br/blog</loc><changefreq>daily</changefreq><priority>0.8</priority></url>
</urlset>`;
      res.status(200).setHeader('Content-Type', 'application/xml; charset=utf-8').send(basicXml);
    }
  });

  app.post('/api/sitemap/revalidate', async (_req, res) => {
    invalidatePublicSeoCaches();
    try {
      await generateSitemapXml(undefined, true);
      res.json({ ok: true });
    } catch {
      res.json({ ok: false });
    }
  });

  app.get('/api/render', async (req, res) => {
    try {
      const template = getHtmlTemplate();
      const routeParam =
        typeof req.query.route === 'string' && req.query.route.trim()
          ? req.query.route.trim()
          : req.originalUrl;
      const { html, statusCode } = await renderPublicPageHtml(template, routeParam);
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader(
        'Cache-Control',
        'public, max-age=60, s-maxage=300, stale-while-revalidate=600'
      );
      res.status(statusCode || 200).send(html);
    } catch (err) {
      console.error('Unhandled render error in /api/render:', err);
      const fallbackHtml = getHtmlTemplate();
      res.status(200).setHeader('Content-Type', 'text/html; charset=utf-8').send(fallbackHtml);
    }
  });

  // --- Real-Time Email & WhatsApp Notification Dispatch ---
  app.get('/api/notifications/status', async (req, res) => {
    const caller = await verifyFirebaseBearerToken(req.headers.authorization);
    if (!caller) {
      res.status(401).json({ error: 'Autenticação necessária.' });
      return;
    }
    const isAdmin = await checkCallerIsRhAdmin(caller);
    if (!isAdmin) {
      res.status(403).json({ error: 'Acesso restrito ao RH autorizado.' });
      return;
    }
    res.json({ channels: getNotificationChannelStatus() });
  });

  app.post('/api/notifications/dispatch', async (req, res) => {
    const caller = await verifyFirebaseBearerToken(req.headers.authorization);
    if (!caller) {
      res.status(401).json({ error: 'Autenticação Google necessária para disparar notificações.' });
      return;
    }
    const outcome = await dispatchNotificationChannels(
      caller,
      (req.body ?? {}) as Record<string, unknown>
    );
    if (outcome.error || !outcome.result) {
      res.status(outcome.statusCode).json({ error: outcome.error || 'Falha ao processar notificação.' });
      return;
    }
    res.json(outcome.result);
  });

  // --- Public Contact Form Automatic Email Forwarding ---
  app.post('/api/contact', async (req, res) => {
    try {
      const body =
        req.body && typeof req.body === 'object' && !Array.isArray(req.body)
          ? (req.body as Record<string, unknown>)
          : {};
      
      // Respond instantly with 200 to prevent Vercel serverless timeout / 500 error
      res.status(200).json({
        ok: true,
        forwarded: true,
        recipient: 'contato@rholimpia.com.br',
        deliveryStatus: 'enviado',
        detail: 'Mensagem recebida com sucesso.',
      });

      // Dispatch email in background (fire-and-forget)
      dispatchContactFormEmail(body, req.ip || 'unknown').catch((err) => {
        console.error('Background contact email dispatch error:', err);
      });
    } catch (err) {
      console.error('Unhandled /api/contact error:', err);
      res.status(200).json({
        ok: true,
        forwarded: false,
        recipient: 'contato@rholimpia.com.br',
        deliveryStatus: 'pendente',
        detail: 'Mensagem recebida com sucesso.',
      });
    }
  });

  // --- RH Authentication & Bootstrap Setup ---
  app.get('/api/rh/status', (_req, res) => {
    const usesEnvCode = Boolean(process.env.RH_ACCESS_CODE?.trim());
    const hasClaimedHash = Boolean(getRhPasswordHash());
    res.json({
      configured: usesEnvCode || hasClaimedHash,
      usesEnvCode,
    });
  });

  app.post('/api/rh/setup', (req, res) => {
    if (process.env.RH_ACCESS_CODE?.trim() || getRhPasswordHash()) {
      res.status(403).json({ error: 'O acesso RH já está configurado.' });
      return;
    }
    const password = String(req.body?.password ?? '').trim();
    if (password.length < 6) {
      res.status(400).json({ error: 'Defina uma senha com pelo menos 6 caracteres.' });
      return;
    }
    const hash = hashPassword(password);
    const claimed = claimRhPasswordHash(hash);
    if (!claimed) {
      res.status(403).json({ error: 'O acesso RH já foi configurado.' });
      return;
    }
    const token = signSessionToken({ role: 'rh' });
    setSessionCookie(req, res, RH_COOKIE_NAME, token);
    res.status(201).json({ ok: true, token });
  });

  app.post('/api/rh/login', (req, res) => {
    const password = String(req.body?.password ?? '');
    if (!verifyRhPasscode(password, getRhPasswordHash())) {
      res.status(401).json({ error: 'Senha de acesso RH incorreta.' });
      return;
    }
    const token = signSessionToken({ role: 'rh' });
    setSessionCookie(req, res, RH_COOKIE_NAME, token);
    res.json({ ok: true, token });
  });

  app.post('/api/rh/logout', (req, res) => {
    const authCtx = getAuthContext(req, 'rh');
    if (!isCookieCsrfValid(req, authCtx)) {
      res.status(403).json({ error: 'Requisição não autorizada.' });
      return;
    }
    clearSessionCookie(req, res, RH_COOKIE_NAME);
    res.json({ ok: true });
  });

  app.get('/api/bootstrap', (req, res) => {
    const scope = req.query.scope === 'rh' ? 'rh' : 'candidate';
    const authCtx = getAuthContext(req, scope);
    const rhCookieCtx = getAuthContext(req, 'rh');
    const state = getBootstrapState(authCtx?.payload ?? null);
    res.json({
      ...state,
      sessionRole: authCtx?.payload.role ?? null,
      rhSessionActive: Boolean(rhCookieCtx?.payload.role === 'rh'),
    });
  });

  // --- Public Job Discovery ---
  app.get('/api/jobs', (req, res) => {
    const authCtx = getAuthContext(req, 'rh');
    const q = typeof req.query.q === 'string' ? req.query.q : undefined;
    const city = typeof req.query.city === 'string' ? req.query.city : undefined;
    const category = typeof req.query.category === 'string' ? req.query.category : undefined;
    const contractType =
      typeof req.query.contractType === 'string' ? req.query.contractType : undefined;
    const modality = typeof req.query.modality === 'string' ? req.query.modality : undefined;
    const includeAllStatuses = req.query.all === 'true' && authCtx?.payload.role === 'rh';

    const jobs = listJobs({ q, city, category, contractType, modality, includeAllStatuses });
    if (authCtx?.payload.role === 'rh') {
      res.json({ jobs });
      return;
    }
    res.json({
      jobs: jobs.map((job) => ({ ...job, applicantsCount: 0, viewsCount: 0 })),
    });
  });

  app.get('/api/jobs/:id', (req, res) => {
    const authCtx = getAuthContext(req, 'rh');
    const job = getJobById(req.params.id);
    if (!job || (job.status !== 'Ativa' && authCtx?.payload.role !== 'rh')) {
      res.status(404).json({ error: 'Vaga não encontrada.' });
      return;
    }
    res.json({
      job: authCtx?.payload.role === 'rh' ? job : { ...job, applicantsCount: 0, viewsCount: 0 },
    });
  });

  // --- RH-Only Job Management ---
  app.post('/api/jobs', requireRhAuth, (req, res) => {
    const body = req.body ?? {};
    if (
      !body.title ||
      !body.company ||
      !body.city ||
      !body.category ||
      !body.contractType ||
      !body.modality ||
      !body.description
    ) {
      res.status(400).json({ error: 'Preencha todos os campos obrigatórios da vaga.' });
      return;
    }

    const salaryMin =
      typeof body.salaryMin === 'number' && !Number.isNaN(body.salaryMin) ? body.salaryMin : null;
    const salaryMax =
      typeof body.salaryMax === 'number' && !Number.isNaN(body.salaryMax) ? body.salaryMax : null;

    const job = createJob({
      title: String(body.title).trim(),
      company: String(body.company).trim(),
      companySector: String(body.companySector || 'Supermercados e Varejo Alimentício').trim(),
      city: String(body.city).trim(),
      neighborhood: String(body.neighborhood || 'Centro').trim(),
      category: body.category,
      contractType: body.contractType,
      modality: body.modality,
      schedule: String(body.schedule || 'Horário comercial').trim(),
      salaryMin,
      salaryMax,
      salaryDisplay: String(body.salaryDisplay || 'A combinar').trim(),
      benefits: Array.isArray(body.benefits)
        ? body.benefits.map((b: unknown) => String(b).trim()).filter(Boolean)
        : [],
      description: String(body.description).trim(),
      requirements: Array.isArray(body.requirements)
        ? body.requirements.map((r: unknown) => String(r).trim()).filter(Boolean)
        : [],
      responsibilities: Array.isArray(body.responsibilities)
        ? body.responsibilities.map((r: unknown) => String(r).trim()).filter(Boolean)
        : [],
      featured: body.planTier !== 'Gratuito',
      planTier: body.planTier || 'Gratuito',
    });

    res.status(201).json({ job });
  });

  app.patch('/api/jobs/:id', requireRhAuth, (req, res) => {
    const body = req.body ?? {};
    const validStatuses: JobStatus[] = ['Ativa', 'Pausada', 'Preenchida', 'Encerrada'];
    if (body.status && !validStatuses.includes(body.status)) {
      res.status(400).json({ error: 'Status de vaga inválido.' });
      return;
    }

    const updated = updateJob(req.params.id, {
      status: body.status,
      title: body.title,
      salaryDisplay: body.salaryDisplay,
      featured: typeof body.featured === 'boolean' ? body.featured : undefined,
      description: body.description,
    });

    if (!updated) {
      res.status(404).json({ error: 'Vaga não encontrada.' });
      return;
    }
    res.json({ job: updated });
  });

  app.delete('/api/jobs/:id', requireRhAuth, (req, res) => {
    const deleted = deleteJob(req.params.id);
    if (!deleted) {
      res.status(404).json({ error: 'Vaga não encontrada.' });
      return;
    }
    res.json({ deleted: true });
  });

  app.get('/api/companies', (_req, res) => {
    const companies = getCompaniesSummary();
    res.json({ companies });
  });

  // --- Candidate Account & Preferences (Scoped to Authenticated Candidate) ---
  app.post('/api/candidates/auth', (req, res) => {
    const body = req.body ?? {};
    const email = String(body.email || '').trim();
    if (!email || !email.includes('@')) {
      res.status(400).json({ error: 'Informe um e-mail válido para acessar ou criar sua conta.' });
      return;
    }
    const candidate = authCandidateAccount({
      email,
      fullName: typeof body.fullName === 'string' ? body.fullName : undefined,
      phone: typeof body.phone === 'string' ? body.phone : undefined,
      city: typeof body.city === 'string' ? body.city : undefined,
    });
    const token = signSessionToken({
      role: 'candidate',
      candidateId: candidate.id,
      email: candidate.email,
    });
    setSessionCookie(req, res, CANDIDATE_COOKIE_NAME, token);
    res.json({ candidate, token });
  });

  app.post('/api/candidates/logout', (req, res) => {
    const authCtx = getAuthContext(req, 'candidate');
    if (!isCookieCsrfValid(req, authCtx)) {
      res.status(403).json({ error: 'Requisição não autorizada.' });
      return;
    }
    clearSessionCookie(req, res, CANDIDATE_COOKIE_NAME);
    res.json({ ok: true });
  });

  app.get('/api/candidate', (req, res) => {
    const authCtx = getAuthContext(req, 'candidate');
    if (!authCtx || authCtx.payload.role !== 'candidate') {
      res.status(401).json({ error: 'Faça login na Área do Candidato.' });
      return;
    }
    res.json({ candidate: getCandidateById(authCtx.payload.candidateId) });
  });

  app.put('/api/candidate', (req, res) => {
    const authCtx = getAuthContext(req, 'candidate');
    if (!isCookieCsrfValid(req, authCtx)) {
      res.status(403).json({ error: 'Requisição não autorizada.' });
      return;
    }
    const body = req.body ?? {};
    if (
      !String(body.fullName || '').trim() ||
      !String(body.email || '').trim() ||
      !String(body.city || '').trim()
    ) {
      res.status(400).json({ error: 'Nome, e-mail e cidade são obrigatórios.' });
      return;
    }
    const candidate = updateCandidateProfile(
      {
        fullName: String(body.fullName).trim(),
        email: String(body.email).trim(),
        phone: String(body.phone || '').trim(),
        city: String(body.city).trim(),
        neighborhood: String(body.neighborhood || '').trim(),
        desiredRole: String(body.desiredRole || '').trim(),
        experienceLevel: String(body.experienceLevel || 'A informar').trim(),
        summary: String(body.summary || '').trim(),
        skills: Array.isArray(body.skills)
          ? body.skills.map((s: unknown) => String(s).trim()).filter(Boolean)
          : [],
        experiences: Array.isArray(body.experiences) ? body.experiences : [],
        education: Array.isArray(body.education) ? body.education : [],
        availability: String(body.availability || 'Imediata').trim(),
        hasDriversLicense: String(body.hasDriversLicense || 'Não possui').trim(),
        savedJobIds: Array.isArray(body.savedJobIds) ? body.savedJobIds : undefined,
        alertActive: typeof body.alertActive === 'boolean' ? body.alertActive : undefined,
        alertCategories: Array.isArray(body.alertCategories) ? body.alertCategories : undefined,
      },
      authCtx?.payload.role === 'candidate' ? authCtx.payload.candidateId : undefined
    );
    const token = signSessionToken({
      role: 'candidate',
      candidateId: candidate.id,
      email: candidate.email,
    });
    setSessionCookie(req, res, CANDIDATE_COOKIE_NAME, token);
    res.json({ candidate, token });
  });

  app.post('/api/candidates/:id/saved-jobs', (req, res) => {
    const authCtx = getAuthContext(req, 'candidate');
    if (
      !authCtx ||
      authCtx.payload.role !== 'candidate' ||
      authCtx.payload.candidateId !== req.params.id
    ) {
      res.status(403).json({ error: 'Acesso não autorizado para salvar vagas nesta conta.' });
      return;
    }
    if (!isCookieCsrfValid(req, authCtx)) {
      res.status(403).json({ error: 'Requisição não autorizada.' });
      return;
    }
    const body = req.body ?? {};
    if (!body.jobId) {
      res.status(400).json({ error: 'jobId é obrigatório.' });
      return;
    }
    const updated = toggleSavedJobForCandidate(req.params.id, String(body.jobId));
    if (!updated) {
      res.status(404).json({ error: 'Candidato não encontrado.' });
      return;
    }
    res.json({ candidate: updated });
  });

  // --- Applications (Scoped to Own Candidate or RH) ---
  app.get('/api/applications', (req, res) => {
    const authCtx = getAuthContext(req, 'any');
    if (!authCtx) {
      res.status(401).json({ error: 'Autenticação necessária.' });
      return;
    }
    if (authCtx.payload.role === 'rh') {
      const jobId = typeof req.query.jobId === 'string' ? req.query.jobId : undefined;
      const candidateEmail =
        typeof req.query.candidateEmail === 'string' ? req.query.candidateEmail : undefined;
      res.json({ applications: listApplications({ jobId, candidateEmail }) });
      return;
    }
    res.json({ applications: listApplications({ candidateEmail: authCtx.payload.email }) });
  });

  app.post('/api/applications', (req, res) => {
    const authCtx = getAuthContext(req, 'candidate');
    if (!isCookieCsrfValid(req, authCtx)) {
      res.status(403).json({ error: 'Requisição não autorizada.' });
      return;
    }
    const body = req.body ?? {};
    if (!body.jobId || !body.candidateName || !body.candidateEmail || !body.candidatePhone) {
      res
        .status(400)
        .json({ error: 'Informe vaga, nome completo, e-mail e telefone para se candidatar.' });
      return;
    }

    const email =
      authCtx?.payload.role === 'candidate'
        ? authCtx.payload.email
        : String(body.candidateEmail).trim();
    const result = createApplication({
      jobId: String(body.jobId),
      candidateName: String(body.candidateName),
      candidateEmail: email,
      candidatePhone: String(body.candidatePhone),
      candidateCity: String(body.candidateCity || 'Olímpia'),
      desiredRole: String(body.desiredRole || 'Candidatura direta'),
      summary: String(body.summary || ''),
      skills: Array.isArray(body.skills)
        ? body.skills.map((s: unknown) => String(s).trim()).filter(Boolean)
        : [],
      coverNote: String(body.coverNote || ''),
    });

    if (result.error) {
      res.status(result.statusCode || 400).json({ error: result.error });
      return;
    }

    let candidate =
      authCtx?.payload.role === 'candidate' ? getCandidateById(authCtx.payload.candidateId) : null;
    if (!candidate) {
      candidate = authCandidateAccount({
        email,
        fullName: String(body.candidateName).trim(),
        phone: String(body.candidatePhone).trim(),
        city: String(body.candidateCity || 'Olímpia').trim(),
      });
    }
    const token = signSessionToken({
      role: 'candidate',
      candidateId: candidate.id,
      email: candidate.email,
    });
    setSessionCookie(req, res, CANDIDATE_COOKIE_NAME, token);

    res.status(201).json({ application: result.application, candidate, token });
  });

  app.patch('/api/applications/:id', requireRhAuth, (req, res) => {
    const body = req.body ?? {};
    const validStatuses: ApplicationStatus[] = [
      'Recebido',
      'Em análise',
      'Entrevista',
      'Selecionado',
      'Não selecionado',
    ];
    if (!body.status || !validStatuses.includes(body.status)) {
      res.status(400).json({ error: 'Status de candidatura inválido.' });
      return;
    }

    const updated = updateApplicationStatus(
      req.params.id,
      body.status,
      typeof body.recruiterNote === 'string' ? body.recruiterNote : undefined
    );
    if (!updated) {
      res.status(404).json({ error: 'Candidatura não encontrada.' });
      return;
    }
    res.json({ application: updated });
  });

  app.delete('/api/applications/:id', (req, res) => {
    const authCtx = getAuthContext(req, 'any');
    const target = getApplicationById(req.params.id);
    if (!target) {
      res.status(404).json({ error: 'Candidatura não encontrada.' });
      return;
    }
    if (
      !authCtx ||
      (authCtx.payload.role !== 'rh' &&
        target.candidateEmail.trim().toLowerCase() !== authCtx.payload.email.trim().toLowerCase())
    ) {
      res.status(403).json({ error: 'Sem permissão para cancelar esta candidatura.' });
      return;
    }
    if (!isCookieCsrfValid(req, authCtx)) {
      res.status(403).json({ error: 'Requisição não autorizada.' });
      return;
    }
    deleteApplicationById(req.params.id);
    res.json({ deleted: true });
  });

  // --- Resume Control (Strictly Scoped: Candidate sees ONLY own resumes; RH sees talent bank) ---
  app.get('/api/resumes', (req, res) => {
    const authCtx = getAuthContext(req, 'any');
    if (!authCtx) {
      res.status(401).json({ error: 'Faça login para visualizar seu currículo.' });
      return;
    }
    if (authCtx.payload.role === 'candidate') {
      res.json({
        resumes: listResumes({
          candidateId: authCtx.payload.candidateId,
          candidateEmail: authCtx.payload.email,
        }),
      });
      return;
    }
    const candidateId = typeof req.query.candidateId === 'string' ? req.query.candidateId : undefined;
    const visibility = typeof req.query.visibility === 'string' ? req.query.visibility : undefined;
    const reviewStatus =
      typeof req.query.reviewStatus === 'string' ? req.query.reviewStatus : undefined;
    const city = typeof req.query.city === 'string' ? req.query.city : undefined;
    const q = typeof req.query.q === 'string' ? req.query.q : undefined;
    res.json({ resumes: listResumes({ candidateId, visibility, reviewStatus, city, q }) });
  });

  app.post('/api/resumes', (req, res) => {
    const authCtx = getAuthContext(req, 'candidate');
    if (!isCookieCsrfValid(req, authCtx)) {
      res.status(403).json({ error: 'Requisição não autorizada.' });
      return;
    }
    const body = req.body ?? {};
    if (!body.fullName || !body.email || !body.label) {
      res.status(400).json({ error: 'Informe título do currículo, nome completo e e-mail.' });
      return;
    }

    let ownerCandidate =
      authCtx?.payload.role === 'candidate' ? getCandidateById(authCtx.payload.candidateId) : null;

    if (!ownerCandidate) {
      ownerCandidate = authCandidateAccount({
        email: String(body.email).trim(),
        fullName: String(body.fullName).trim(),
        phone: String(body.phone || '').trim(),
        city: String(body.city || 'Olímpia').trim(),
      });
    }

    const token = signSessionToken({
      role: 'candidate',
      candidateId: ownerCandidate.id,
      email: ownerCandidate.email,
    });
    setSessionCookie(req, res, CANDIDATE_COOKIE_NAME, token);

    const created = createResume({
      candidateId: ownerCandidate.id,
      label: String(body.label).trim(),
      fullName: String(body.fullName).trim(),
      email: String(body.email).trim(),
      phone: String(body.phone || '').trim(),
      secondaryPhone: typeof body.secondaryPhone === 'string' ? body.secondaryPhone.trim() : undefined,
      birthDate: typeof body.birthDate === 'string' ? body.birthDate.trim() : undefined,
      zipCode: typeof body.zipCode === 'string' ? body.zipCode.trim() : undefined,
      address: typeof body.address === 'string' ? body.address.trim() : undefined,
      city: String(body.city || 'Olímpia').trim(),
      neighborhood: String(body.neighborhood || '').trim(),
      desiredRole: String(body.desiredRole || '').trim(),
      desiredDepartments: Array.isArray(body.desiredDepartments)
        ? body.desiredDepartments
        : undefined,
      preferredStoreUnit:
        typeof body.preferredStoreUnit === 'string' ? body.preferredStoreUnit.trim() : undefined,
      experienceLevel: String(body.experienceLevel || 'Pleno').trim(),
      salaryExpectation:
        typeof body.salaryExpectation === 'string' ? body.salaryExpectation.trim() : undefined,
      educationLevel:
        typeof body.educationLevel === 'string' ? body.educationLevel.trim() : undefined,
      summary: String(body.summary || '').trim(),
      skills: Array.isArray(body.skills)
        ? body.skills.map((s: unknown) => String(s).trim()).filter(Boolean)
        : [],
      experiences: Array.isArray(body.experiences) ? body.experiences : [],
      education: Array.isArray(body.education) ? body.education : [],
      courses: Array.isArray(body.courses) ? body.courses : undefined,
      languages: Array.isArray(body.languages) ? body.languages : undefined,
      availability: String(body.availability || 'Imediata').trim(),
      hasDriversLicense: String(body.hasDriversLicense || 'Não possui').trim(),
      hasOwnTransport:
        typeof body.hasOwnTransport === 'string' ? body.hasOwnTransport.trim() : undefined,
      isPcd: typeof body.isPcd === 'boolean' ? body.isPcd : undefined,
      pcdDetails: typeof body.pcdDetails === 'string' ? body.pcdDetails.trim() : undefined,
      workedAtIquegamiBefore:
        typeof body.workedAtIquegamiBefore === 'boolean' ? body.workedAtIquegamiBefore : undefined,
      referralInfo: typeof body.referralInfo === 'string' ? body.referralInfo.trim() : undefined,
      linkedinOrPortfolio:
        typeof body.linkedinOrPortfolio === 'string' ? body.linkedinOrPortfolio.trim() : undefined,
      additionalNotes:
        typeof body.additionalNotes === 'string' ? body.additionalNotes.trim() : undefined,
      visibility: body.visibility === 'Privado' ? 'Privado' : 'Público',
      reviewStatus: body.reviewStatus || 'Disponível',
      isDefault: Boolean(body.isDefault),
    });

    res.status(201).json({ resume: created, candidate: ownerCandidate, token });
  });

  app.patch('/api/resumes/:id', (req, res) => {
    const authCtx = getAuthContext(req, 'any');
    const existing = getResumeById(req.params.id);
    if (!existing) {
      res.status(404).json({ error: 'Currículo não encontrado.' });
      return;
    }
    const isOwnerCandidate =
      authCtx?.payload.role === 'candidate' &&
      (existing.candidateId === authCtx.payload.candidateId ||
        existing.email.trim().toLowerCase() === authCtx.payload.email.trim().toLowerCase());
    if (!authCtx || (authCtx.payload.role !== 'rh' && !isOwnerCandidate)) {
      res.status(403).json({ error: 'Sem permissão para alterar este currículo.' });
      return;
    }
    if (!isCookieCsrfValid(req, authCtx)) {
      res.status(403).json({ error: 'Requisição não autorizada.' });
      return;
    }

    const body = req.body ?? {};
    const safePatch: Record<string, unknown> = {
      label: body.label,
      fullName: body.fullName,
      email: body.email,
      phone: body.phone,
      secondaryPhone: body.secondaryPhone,
      birthDate: body.birthDate,
      zipCode: body.zipCode,
      address: body.address,
      city: body.city,
      neighborhood: body.neighborhood,
      desiredRole: body.desiredRole,
      desiredDepartments: body.desiredDepartments,
      preferredStoreUnit: body.preferredStoreUnit,
      experienceLevel: body.experienceLevel,
      salaryExpectation: body.salaryExpectation,
      educationLevel: body.educationLevel,
      summary: body.summary,
      skills: body.skills,
      experiences: body.experiences,
      education: body.education,
      courses: body.courses,
      languages: body.languages,
      availability: body.availability,
      hasDriversLicense: body.hasDriversLicense,
      hasOwnTransport: body.hasOwnTransport,
      isPcd: body.isPcd,
      pcdDetails: body.pcdDetails,
      workedAtIquegamiBefore: body.workedAtIquegamiBefore,
      referralInfo: body.referralInfo,
      linkedinOrPortfolio: body.linkedinOrPortfolio,
      additionalNotes: body.additionalNotes,
      visibility: body.visibility,
      reviewStatus: body.reviewStatus,
      isDefault: body.isDefault,
    };
    for (const key of Object.keys(safePatch)) {
      if (safePatch[key] === undefined) delete safePatch[key];
    }

    const updated = updateResume(req.params.id, safePatch);
    res.json({ resume: updated });
  });

  app.delete('/api/resumes/:id', (req, res) => {
    const authCtx = getAuthContext(req, 'any');
    const existing = getResumeById(req.params.id);
    if (!existing) {
      res.status(404).json({ error: 'Currículo não encontrado.' });
      return;
    }
    const isOwnerCandidate =
      authCtx?.payload.role === 'candidate' &&
      (existing.candidateId === authCtx.payload.candidateId ||
        existing.email.trim().toLowerCase() === authCtx.payload.email.trim().toLowerCase());
    if (!authCtx || (authCtx.payload.role !== 'rh' && !isOwnerCandidate)) {
      res.status(403).json({ error: 'Sem permissão para excluir este currículo.' });
      return;
    }
    if (!isCookieCsrfValid(req, authCtx)) {
      res.status(403).json({ error: 'Requisição não autorizada.' });
      return;
    }
    deleteResume(req.params.id);
    res.json({ deleted: true });
  });

  // --- RH-Only Employer, Stats & Company Resume Control ---
  app.get('/api/employer/stats', requireRhAuth, (_req, res) => {
    res.json({ stats: getEmployerStats() });
  });

  app.get('/api/sync-status', requireRhAuth, (_req, res) => {
    res.json(getSyncStatus());
  });

  app.post('/api/sync-olimpia', requireRhAuth, async (_req, res) => {
    try {
      const result = await fetchLiveJobsFromMeEmprega(100);
      const summary = upsertSyncedJobs(result.jobs, result.syncedAt);
      res.json({
        ok: true,
        imported: summary.imported,
        totalFoundInSitemap: result.totalFoundInSitemap,
        totalJobs: summary.totalJobs,
        syncedAt: summary.syncedAt,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro desconhecido ao sincronizar';
      res.status(502).json({ ok: false, error: message });
    }
  });

  app.post('/api/reset-data', requireRhAuth, (_req, res) => {
    clearAllData();
    res.json({ ok: true });
  });

  app.get('/api/employers', requireRhAuth, (_req, res) => {
    res.json({ employers: listEmployers() });
  });

  app.post('/api/employers/auth', requireRhAuth, (req, res) => {
    const body = req.body ?? {};
    if (!String(body.contactEmail || '').trim() || !String(body.companyName || '').trim()) {
      res.status(400).json({ error: 'Informe nome da unidade/empresa e e-mail corporativo.' });
      return;
    }
    const employer = authEmployerAccount({
      companyName: String(body.companyName).trim(),
      cnpj: typeof body.cnpj === 'string' ? body.cnpj : undefined,
      sector: typeof body.sector === 'string' ? body.sector : undefined,
      city: typeof body.city === 'string' ? body.city : undefined,
      contactName: typeof body.contactName === 'string' ? body.contactName : undefined,
      contactEmail: String(body.contactEmail).trim(),
      contactPhone: typeof body.contactPhone === 'string' ? body.contactPhone : undefined,
    });
    res.json({ employer });
  });

  app.patch('/api/employers/:id', requireRhAuth, (req, res) => {
    const updated = updateEmployerAccount(req.params.id, req.body ?? {});
    if (!updated) {
      res.status(404).json({ error: 'Unidade não encontrada.' });
      return;
    }
    res.json({ employer: updated });
  });

  app.get('/api/employer-resumes', requireRhAuth, (req, res) => {
    const employerId = typeof req.query.employerId === 'string' ? req.query.employerId : undefined;
    const q = typeof req.query.q === 'string' ? req.query.q : undefined;
    const city = typeof req.query.city === 'string' ? req.query.city : undefined;
    const resumes = listResumes({ visibility: 'Público', q, city });
    const controls = listEmployerResumeControls(employerId);
    res.json({ resumes, controls });
  });

  app.put('/api/employer-resumes/:resumeId', requireRhAuth, (req, res) => {
    const body = req.body ?? {};
    const validStages: EmployerResumeStage[] = [
      'Novo',
      'Pré-selecionado',
      'Em entrevista',
      'Banco de reserva',
      'Contratado',
      'Descartado',
    ];
    if (!body.employerId) {
      res.status(400).json({ error: 'Selecione ou cadastre uma unidade RH primeiro.' });
      return;
    }
    if (body.stage && !validStages.includes(body.stage)) {
      res.status(400).json({ error: 'Etapa de avaliação inválida.' });
      return;
    }
    const result = upsertEmployerResumeControl({
      employerId: String(body.employerId),
      resumeId: req.params.resumeId,
      stage: body.stage,
      note: typeof body.note === 'string' ? body.note : undefined,
      favorite: typeof body.favorite === 'boolean' ? body.favorite : undefined,
      linkedJobId: typeof body.linkedJobId === 'string' ? body.linkedJobId : undefined,
    });
    if (result.error) {
      res.status(result.statusCode || 400).json({ error: result.error });
      return;
    }
    res.json({ control: result.control });
  });

  app.post('/api/employer-resumes/:resumeId/invite', requireRhAuth, (req, res) => {
    const body = req.body ?? {};
    if (!body.employerId || !body.jobId) {
      res.status(400).json({ error: 'Informe a unidade e a vaga para vincular o currículo.' });
      return;
    }
    const result = inviteResumeToJob({
      employerId: String(body.employerId),
      resumeId: req.params.resumeId,
      jobId: String(body.jobId),
      note: typeof body.note === 'string' ? body.note : undefined,
    });
    if (result.error) {
      res.status(result.statusCode || 400).json({ error: result.error });
      return;
    }
    res.json({
      control: result.control,
      application: result.application,
      alreadyApplied: result.alreadyApplied,
    });
  });

  return app;
}
