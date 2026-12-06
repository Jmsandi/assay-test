import { resolveAssayConfig, type VercelRequest, type VercelResponse } from './_proxy.js';

export default function handler(_req: VercelRequest, res: VercelResponse) {
  const { apiKey } = resolveAssayConfig();
  res.status(200).json({
    ok: true,
    configured: Boolean(apiKey),
  });
}
