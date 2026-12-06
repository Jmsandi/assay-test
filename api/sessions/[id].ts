import { forwardToAssay, type VercelRequest, type VercelResponse } from '../_proxy.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const id = Array.isArray(req.query.id) ? req.query.id[0] : req.query.id;
  if (!id || !/^ses_[0-9a-f-]+$/i.test(id)) {
    res.status(400).json({ title: 'Invalid session ID' });
    return;
  }
  if (req.method !== 'GET') {
    res.status(405).json({ title: 'Method not allowed' });
    return;
  }
  await forwardToAssay(req, res, `/v1/sessions/${encodeURIComponent(id)}`);
}
