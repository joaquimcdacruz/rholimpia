import crypto from 'crypto';

export type SessionPayload =
  | {
      role: 'rh';
      exp: number;
    }
  | {
      role: 'candidate';
      candidateId: string;
      email: string;
      exp: number;
    };

const SESSION_SECRET =
  process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');

const SESSION_TTL_MS = 24 * 60 * 60 * 1000;

function toBase64Url(input: Buffer | string): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function fromBase64Url(input: string): Buffer {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + '='.repeat(padLen), 'base64');
}

export function signSessionToken(
  payload: Omit<Extract<SessionPayload, { role: 'rh' }>, 'exp'> | Omit<Extract<SessionPayload, { role: 'candidate' }>, 'exp'>
): string {
  const fullPayload: SessionPayload = {
    ...payload,
    exp: Date.now() + SESSION_TTL_MS,
  } as SessionPayload;

  const encoded = toBase64Url(JSON.stringify(fullPayload));
  const sig = toBase64Url(
    crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest()
  );
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string | undefined | null): SessionPayload | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [encoded, providedSig] = parts;
  if (!encoded || !providedSig) return null;

  const expectedSig = toBase64Url(
    crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest()
  );

  const a = Buffer.from(providedSig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const parsed = JSON.parse(fromBase64Url(encoded).toString('utf-8')) as SessionPayload;
    if (!parsed || typeof parsed.exp !== 'number' || parsed.exp < Date.now()) {
      return null;
    }
    if (parsed.role === 'rh') return parsed;
    if (parsed.role === 'candidate' && parsed.candidateId && parsed.email) return parsed;
    return null;
  } catch {
    return null;
  }
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;

  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHex, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export function verifyRhPasscode(input: string, storedHash?: string | null): boolean {
  const trimmed = input.trim();
  if (!trimmed) return false;

  const envCode = process.env.RH_ACCESS_CODE?.trim();
  if (envCode) {
    const a = crypto.createHash('sha256').update(trimmed).digest();
    const b = crypto.createHash('sha256').update(envCode).digest();
    return crypto.timingSafeEqual(a, b);
  }

  if (storedHash) {
    return verifyPassword(trimmed, storedHash);
  }

  return false;
}
