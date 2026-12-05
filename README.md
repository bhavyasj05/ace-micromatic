# Ace Micromatic Group – Order Management Access Portal

Official corporate web portal for Ace Micromatic Group employees to:
- Download the **POP Mobile Application** (direct APK link + scannable QR code)
- Open the **OMS Web Application** in a new browser tab
- Submit **New Login Credentials Requests** through a built-in form with automated backend email notifications

## Project Structure

```text
ace-micromatic-order-portal/
├── .env.example          # Environment configuration template (no secrets)
├── package.json          # Root orchestration scripts
├── client/               # React + Vite + Tailwind CSS + Lucide + qrcode.react
└── server/               # Node.js + Express + Resend / SMTP backend API
```

## Prerequisites

- Node.js 20+ (tested on Node v24)
- npm 10+
- An approved email delivery provider: **Resend** (`RESEND_API_KEY`) or a company-approved **SMTP** relay

## Local Setup

1. **Install dependencies**

   ```bash
   npm install
   npm --prefix server install
   npm --prefix client install
   ```

2. **Configure environment variables**

   Copy `.env.example` to `.env` in the project root and populate the required values:

   ```bash
   cp .env.example .env
   ```

   Key variables:
   - `ADMIN_EMAIL`: Administrator email address that receives new login requests.
   - `FROM_EMAIL`: Verified sender address (e.g. `Order Management Portal <no-reply@acemicromatic.com>`).
   - `ALLOWED_COMPANY_EMAIL_DOMAINS`: Comma-separated list of approved company email domains (e.g. `acemicromatic.com`).
   - `ALLOWED_ORIGINS`: Comma-separated approved frontend URLs for CORS (e.g. `http://localhost:5173` in local dev, `https://your-portal-domain.com` in production).
   - `EMAIL_PROVIDER`: `resend` or `smtp`.
   - `RESEND_API_KEY` (when using Resend) or `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS` (when using SMTP).
   - Optional official support contact details: `SUPPORT_TEAM_NAME`, `SUPPORT_EMAIL`, `SUPPORT_PHONE`, `SUPPORT_HOURS`.

3. **Run development servers**

   ```bash
   npm run dev
   ```

   - Frontend (Vite): `http://localhost:5173`
   - Backend (Express): `http://localhost:5000` (Vite proxies `/api/*` requests to `:5000`)

4. **Run tests & production build check**

   ```bash
   npm test
   npm run build
   ```

## Production Deployment

### Option A: Deploy to Netlify (GitHub + Netlify Functions)

This repository includes [netlify.toml](netlify.toml) and [netlify/functions/api.js](netlify/functions/api.js) configured to deploy the Vite React frontend (`client/dist`) and Express API (`/api/*`) together on Netlify.

1. Push this repository to GitHub (`git commit` + `gh repo create ... --push`).
2. Import the GitHub repository in Netlify (`https://app.netlify.com/start`) or deploy via Netlify CLI:
   ```bash
   npx netlify login
   npx netlify init
   npx netlify deploy --prod
   ```
3. Add your Environment Variables in Netlify (**Site configuration → Environment variables**):
   - `ADMIN_EMAIL` (`Poorchandran@acemicromatic.com`)
   - `FROM_EMAIL`
   - `ALLOWED_COMPANY_EMAIL_DOMAINS` (`acemicromatic.com`)
   - `EMAIL_PROVIDER` (`resend` or `smtp`) and your `RESEND_API_KEY` or `SMTP_*` credentials
   - Optional: `ALLOWED_ORIGINS` (your custom domain if any; Netlify `URL` / `DEPLOY_PRIME_URL` and same-host origins are allowed automatically), `SUPPORT_TEAM_NAME`, `SUPPORT_EMAIL`, `SUPPORT_PHONE`, `SUPPORT_HOURS`.

### Option B: Single Node.js Service (Recommended for Internal Hosting)

1. Build the React frontend:
   ```bash
   npm run build
   ```
   The Express server automatically serves `client/dist/` when present.

2. Set production environment variables on your host:
   - `NODE_ENV=production`
   - `PORT=5000` (or reverse-proxy target port)
   - `TRUST_PROXY=true` (when deployed behind Nginx, IIS, Cloudflare, or a load balancer)
   - `ALLOWED_ORIGINS=https://your-portal-domain.com`
   - `ADMIN_EMAIL`, `FROM_EMAIL`, `ALLOWED_COMPANY_EMAIL_DOMAINS`, and email provider credentials (`RESEND_API_KEY` or SMTP variables)

3. Start the server behind HTTPS (via Nginx/Caddy/Reverse Proxy or managed TLS):
   ```bash
   npm start
   ```

### Option B: Split Frontend + Backend Hosting

1. Deploy `server/` on your Node.js host with `ALLOWED_ORIGINS` set to your frontend HTTPS origin.
2. Build `client/` with `VITE_API_BASE_URL=https://api.your-portal-domain.com` and deploy `client/dist/` to your static web host over HTTPS.

## API Reference

- `GET /api/health` – Service health check
- `GET /api/portal-config` – Returns public allowed company email domains and configured support contact metadata
- `POST /api/access-request` – Validates, sanitizes, and deduplicates login requests; records IST timestamp and unique Request ID; sends administrator notification email (with employee Reply-To) and employee confirmation email

## Security Notes

- Email API keys and SMTP credentials remain strictly on the backend.
- Strict server-side validation enforces mandatory fields, approved email domains, and valid TCD/MCD plant combinations (`TCD`: `P001`, `P002`, `P003`, `P004`, `P500`; `MCD`: `P100`, `P104`, `P500`).
- Protected with `helmet`, `cors` origin allowlisting, `express-rate-limit`, honeypot anti-spam filtering, and duplicate-submission throttling.
- No employee passwords are collected, and no credentials are automatically provisioned.
