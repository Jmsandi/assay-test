import { forwardToAssay, type VercelRequest, type VercelResponse } from '../../_proxy.js';

const ALLOWED_ACTIONS = new Set(['documents', 'selfie', 'submit', 'retake', 'abandon']);

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const id = Array.isArray(req.query.id) ? req.query.id[0] : req.query.id;
  const action = Array.isArray(req.query.action) ? req.query.action[0] : req.query.action;

  if (!id || !/^ses_[0-9a-f-]+$/i.test(id)) {
    res.status(400).json({ title: 'Invalid session ID' });
    return;
  }
  if (!action || !ALLOWED_ACTIONS.has(action)) {
    res.status(404).json({ title: 'Unknown session action' });
    return;
  }
  if (req.method !== 'POST') {
    res.status(405).json({ title: 'Method not allowed' });
    return;
  }

  await forwardToAssay(req, res, `/v1/sessions/${encodeURIComponent(id)}/${action}`);
}
