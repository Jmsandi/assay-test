# LeonePay — Assay KYC Fintech PWA

A standalone, mobile-responsive Progressive Web App (PWA) simulating a fintech onboarding flow (**LeonePay**) integrated with **Assay** identity verification.

- **No login required:** Users enter their **First Name** and **Surname** and proceed directly to KYC verification.
- **Assay Capture UI:** Launches the official Assay Capture UI (`assay.js` / `capture_url`) for document and liveness capture, then polls `GET /v1/sessions/{id}` for the decision.
- **Server-side API key on Vercel:** All Assay API calls are routed through Vercel serverless functions (`/api/sessions*`) using Vercel Environment Variables.

## Vercel Environment Variables

Set these in your Vercel project settings:

- `ASSAY_API_KEY` (or `API_KEY`): Your Assay Partner API key
- `ASSAY_API_BASE_URL` (or `API_BASE_URL`, optional): Defaults to `https://assay.geneline-x.net`

## Local Development

```sh
npm install
npm run build
```
