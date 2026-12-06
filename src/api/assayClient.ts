import type {
  ApiErrorPayload,
  AssayApiConfig,
  CreatedSession,
  OnboardingUser,
  Session,
} from './types';

const CONFIG_STORAGE_KEY = 'leonepay.assay.config.v1';
const SESSION_STORAGE_KEY = 'leonepay.assay.active_session.v1';

export const DEFAULT_CONFIG: AssayApiConfig = {
  mode: 'demo',
  baseUrl: '',
  apiKey: '',
};

export function loadApiConfig(): AssayApiConfig {
  try {
    const raw = localStorage.getItem(CONFIG_STORAGE_KEY);
    if (!raw) return DEFAULT_CONFIG;
    const parsed = JSON.parse(raw) as Partial<AssayApiConfig>;
    return {
      mode: parsed.mode === 'live' ? 'live' : 'demo',
      baseUrl: typeof parsed.baseUrl === 'string' ? parsed.baseUrl : '',
      apiKey: typeof parsed.apiKey === 'string' ? parsed.apiKey : '',
    };
  } catch {
    return DEFAULT_CONFIG;
  }
}

export function saveApiConfig(config: AssayApiConfig): void {
  localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(config));
}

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

function buildHeaders(config: AssayApiConfig, includeIdempotency = false): HeadersInit {
  const headers: Record<string, string> = {
    Accept: 'application/json',
  };
  if (config.baseUrl.trim()) {
    headers['x-assay-base-url'] = config.baseUrl.trim();
  }
  if (config.apiKey.trim()) {
    headers['x-assay-api-key'] = config.apiKey.trim();
  }
  if (includeIdempotency) {
    headers['Idempotency-Key'] = makeIdempotencyKey();
  }
  return headers;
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

// --- Demo mode in-memory simulation ---
const demoSessions = new Map<
  string,
  { session: Session; submittedAt?: number }
>();

function makeUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return '00000000-0000-4000-8000-000000000000'.replace(/[0]/g, () =>
    Math.floor(Math.random() * 16).toString(16)
  );
}

export async function createVerificationSession(
  config: AssayApiConfig,
  customerReference: string
): Promise<CreatedSession> {
  if (config.mode === 'demo') {
    await new Promise((r) => setTimeout(r, 450));
    const id = `ses_${makeUuid()}`;
    const now = new Date();
    const expires = new Date(now.getTime() + 15 * 60 * 1000);
    const session: Session = {
      id,
      status: 'created',
      attempt: 1,
      decision: '',
      risk_score: 0,
      reasons: [],
      created_at: now.toISOString(),
    };
    demoSessions.set(id, { session });
    return {
      session,
      capture_token: `cap_demo_${Math.random().toString(36).slice(2)}`,
      capture_expires_at: expires.toISOString(),
      challenge: {
        id: `chl_${makeUuid()}`,
        action: 'head_turn_both',
      },
    };
  }

  const res = await fetch('/api/sessions', {
    method: 'POST',
    headers: {
      ...buildHeaders(config, true),
      'Content-Type': 'application/json',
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

export async function uploadSessionDocuments(
  config: AssayApiConfig,
  sessionId: string,
  frontBlob: Blob,
  backBlob: Blob
): Promise<void> {
  if (config.mode === 'demo') {
    await new Promise((r) => setTimeout(r, 550));
    return;
  }

  const form = new FormData();
  form.append('front', frontBlob, 'id-front.jpg');
  form.append('back', backBlob, 'id-back.jpg');

  const res = await fetch(`/api/sessions/${encodeURIComponent(sessionId)}/documents`, {
    method: 'POST',
    headers: buildHeaders(config, true),
    body: form,
  });

  if (!res.ok) {
    throw await parseError(res);
  }
}

export async function uploadSessionSelfie(
  config: AssayApiConfig,
  sessionId: string,
  selfieBlob: Blob
): Promise<void> {
  if (config.mode === 'demo') {
    await new Promise((r) => setTimeout(r, 550));
    return;
  }

  const form = new FormData();
  form.append('selfie', selfieBlob, 'selfie.jpg');

  const res = await fetch(`/api/sessions/${encodeURIComponent(sessionId)}/selfie`, {
    method: 'POST',
    headers: buildHeaders(config, true),
    body: form,
  });

  if (!res.ok) {
    throw await parseError(res);
  }
}

export async function submitVerificationSession(
  config: AssayApiConfig,
  sessionId: string
): Promise<void> {
  if (config.mode === 'demo') {
    await new Promise((r) => setTimeout(r, 400));
    const entry = demoSessions.get(sessionId);
    if (entry) {
      entry.submittedAt = Date.now();
      entry.session = {
        ...entry.session,
        status: 'processing',
        assurance: 'web',
      };
    }
    return;
  }

  const res = await fetch(`/api/sessions/${encodeURIComponent(sessionId)}/submit`, {
    method: 'POST',
    headers: {
      ...buildHeaders(config, true),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      consent_version: 'v1.0',
      consent_accepted: true,
    }),
  });

  if (!res.ok) {
    throw await parseError(res);
  }
}

export async function getVerificationSession(
  config: AssayApiConfig,
  sessionId: string
): Promise<Session> {
  if (config.mode === 'demo') {
    await new Promise((r) => setTimeout(r, 350));
    const entry = demoSessions.get(sessionId);
    if (!entry) {
      return {
        id: sessionId,
        status: 'decided',
        attempt: 1,
        decision: 'approve',
        risk_score: 12,
        reasons: [],
        assurance: 'web',
        created_at: new Date().toISOString(),
      };
    }

    const elapsed = entry.submittedAt ? Date.now() - entry.submittedAt : 0;
    if (elapsed > 2200) {
      entry.session = {
        ...entry.session,
        status: 'decided',
        decision: 'approve',
        risk_score: 14,
        reasons: [],
        assurance: 'web',
      };
    }
    return entry.session;
  }

  const res = await fetch(`/api/sessions/${encodeURIComponent(sessionId)}`, {
    method: 'GET',
    headers: buildHeaders(config, false),
  });

  if (!res.ok) {
    throw await parseError(res);
  }
  return (await res.json()) as Session;
}
