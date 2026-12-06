import type {
  ApiErrorPayload,
  CreatedSession,
  OnboardingUser,
  Session,
} from './types';

const SESSION_STORAGE_KEY = 'leonepay.assay.active_session.v1';

export function loadSavedSession(): {
  user: OnboardingUser;
  created: CreatedSession;
} | null {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function saveActiveSession(
  user: OnboardingUser,
  created: CreatedSession | null
): void {
  if (!created) {
    localStorage.removeItem(SESSION_STORAGE_KEY);
    return;
  }
  localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify({ user, created }));
}

export function buildCustomerReference(firstName: string, surname: string): string {
  const slug = `${firstName}_${surname}`
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_.-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 48);
  const rand = Math.random().toString(36).slice(2, 8);
  return `lp_${slug || 'user'}_${rand}`;
}

function makeIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `idem_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

async function parseError(res: Response): Promise<Error> {
  try {
    const data = (await res.json()) as ApiErrorPayload;
    const msg = data.detail || data.title || `Request failed (${res.status})`;
    return new Error(msg);
  } catch {
    return new Error(`Request failed (${res.status})`);
  }
}

export async function createVerificationSession(
  customerReference: string
): Promise<CreatedSession> {
  const res = await fetch('/api/sessions', {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      'Idempotency-Key': makeIdempotencyKey(),
    },
    body: JSON.stringify({
      customer_reference: customerReference,
    }),
  });

  if (!res.ok) {
    throw await parseError(res);
  }
  return (await res.json()) as CreatedSession;
}

export async function getVerificationSession(sessionId: string): Promise<Session> {
  const res = await fetch(`/api/sessions/${encodeURIComponent(sessionId)}`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  if (!res.ok) {
    throw await parseError(res);
  }
  return (await res.json()) as Session;
}
