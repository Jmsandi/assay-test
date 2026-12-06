import type { IncomingMessage, ServerResponse } from 'node:http';

export interface VercelRequest extends IncomingMessage {
  query: Record<string, string | string[] | undefined>;
  body?: unknown;
}

export interface VercelResponse extends ServerResponse {
  status(code: number): VercelResponse;
  json(body: unknown): void;
  send(body: unknown): void;
}

export function resolveAssayConfig(req: VercelRequest) {
  const headerBaseUrl = req.headers['x-assay-base-url'];
  const headerApiKey = req.headers['x-assay-api-key'];

  const baseUrl = (
    (Array.isArray(headerBaseUrl) ? headerBaseUrl[0] : headerBaseUrl) ||
    process.env.ASSAY_API_BASE_URL ||
    ''
  )
    .trim()
    .replace(/\/+$/, '');

  const apiKey = (
    (Array.isArray(headerApiKey) ? headerApiKey[0] : headerApiKey) ||
    process.env.ASSAY_API_KEY ||
    ''
  ).trim();

  return { baseUrl, apiKey };
}

export function readRawBody(req: IncomingMessage): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer | string) => {
      chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

export async function forwardToAssay(
  req: VercelRequest,
  res: VercelResponse,
  upstreamPath: string
) {
  const { baseUrl, apiKey } = resolveAssayConfig(req);

  if (!baseUrl || !apiKey) {
    res.status(400).json({
      title: 'Assay API not configured',
      detail:
        'Provide your Assay API Base URL and Partner API Key in the app settings (gear icon) or via Vercel environment variables (ASSAY_API_BASE_URL, ASSAY_API_KEY).',
    });
    return;
  }

  let targetUrl: string;
  try {
    const parsed = new URL(`${baseUrl}${upstreamPath}`);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      throw new Error('Invalid protocol');
    }
    targetUrl = parsed.toString();
  } catch {
    res.status(400).json({
      title: 'Invalid Assay API Base URL',
      detail: 'Please check that your Assay API Base URL is a valid https:// URL.',
    });
    return;
  }

  const headers: Record<string, string> = {
    Authorization: `Bearer ${apiKey}`,
    Accept: 'application/json',
  };

  const contentType = req.headers['content-type'];
  if (typeof contentType === 'string') {
    headers['Content-Type'] = contentType;
  }

  const idempotencyKey = req.headers['idempotency-key'];
  if (typeof idempotencyKey === 'string' && idempotencyKey.trim()) {
    headers['Idempotency-Key'] = idempotencyKey.trim();
  }

  const method = (req.method || 'GET').toUpperCase();
  let body: BodyInit | undefined;
  if (method !== 'GET' && method !== 'HEAD') {
    if (req.body !== undefined && typeof req.body !== 'string' && !Buffer.isBuffer(req.body)) {
      body = JSON.stringify(req.body);
      if (!headers['Content-Type']) {
        headers['Content-Type'] = 'application/json';
      }
    } else if (typeof req.body === 'string') {
      body = req.body;
    } else if (Buffer.isBuffer(req.body)) {
      body = new Uint8Array(req.body);
    } else {
      const raw = await readRawBody(req);
      if (raw.length > 0) {
        body = new Uint8Array(raw);
      }
    }
  }

  try {
    const upstream = await fetch(targetUrl, {
      method,
      headers,
      body,
    });

    const text = await upstream.text();
    const respContentType = upstream.headers.get('content-type') || 'application/json';
    res.setHeader('Content-Type', respContentType);

    const requestId = upstream.headers.get('x-request-id');
    if (requestId) {
      res.setHeader('X-Request-ID', requestId);
    }

    res.status(upstream.status).send(text);
  } catch (err) {
    res.status(502).json({
      title: 'Upstream request failed',
      detail: err instanceof Error ? err.message : 'Unable to reach Assay API.',
    });
  }
}
