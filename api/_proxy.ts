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

const DEFAULT_ASSAY_BASE_URL = 'https://assay.geneline-x.net';

export function resolveAssayConfig() {
  const baseUrl = (
    process.env.ASSAY_API_BASE_URL ||
    process.env.API_BASE_URL ||
    DEFAULT_ASSAY_BASE_URL
  )
    .trim()
    .replace(/\/+$/, '');

  const apiKey = (
    process.env.ASSAY_API_KEY ||
    process.env.API_KEY ||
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
  const { baseUrl, apiKey } = resolveAssayConfig();

  if (!apiKey) {
    res.status(500).json({
      title: 'Assay API key not configured on Vercel',
      detail:
        'Set ASSAY_API_KEY (or API_KEY) in your Vercel project Environment Variables and redeploy.',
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
    res.status(500).json({
      title: 'Invalid Assay API Base URL',
      detail: 'Check ASSAY_API_BASE_URL in your Vercel Environment Variables.',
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
    if (
      req.body !== undefined &&
      typeof req.body !== 'string' &&
      !Buffer.isBuffer(req.body)
    ) {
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
    const respContentType =
      upstream.headers.get('content-type') || 'application/json';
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
