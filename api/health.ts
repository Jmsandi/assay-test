import { resolveAssayConfig, type VercelRequest, type VercelResponse } from './_proxy.js';

export default function handler(req: VercelRequest, res: VercelResponse) {
  const { baseUrl, apiKey } = resolveAssayConfig(req);
  res.status(200).json({
    ok: true,
    hasEnvConfig: Boolean(baseUrl && apiKey),
  });
}
