# LeonePay — Assay KYC Fintech PWA

A standalone, mobile-responsive Progressive Web App (PWA) simulating a fintech onboarding flow (**LeonePay**) integrated with the **Assay** identity verification API.

- **No login required:** Users enter their **First Name** and **Surname** and proceed directly to KYC verification.
- **Demo Mode & Live Assay API:** Works out of the box in **Demo Mode** for UI/UX testing, and switches to **Live Assay API** once you generate your personal Partner API key.
- **Vercel-ready:** Includes serverless proxy routes (`/api/sessions*`) so your Partner API key and Assay Base URL work cleanly without browser CORS issues.

## Local Development

```sh
cd fintech-pwa
npm install
npm run dev
```

## Deploy to Vercel

1. Import this repository in Vercel and set the **Root Directory** to `fintech-pwa`.
2. Deploy!
3. Open **API Setup** in the app header to paste your **Assay API Base URL** and **Partner API Key** (or set `ASSAY_API_BASE_URL` and `ASSAY_API_KEY` as Vercel Environment Variables).
