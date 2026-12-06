import { forwardToAssay, type VercelRequest, type VercelResponse } from './_proxy.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.status(405).json({ title: 'Method not allowed' });
    return;
  }
  await forwardToAssay(req, res, '/v1/sessions');
}
