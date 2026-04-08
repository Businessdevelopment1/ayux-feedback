# AYU-x Feedback Website

A customer-facing NPS & feedback questionnaire website for **AYU-x Nursing Home**.
Built with Next.js 14, Tailwind CSS, and integrated directly with the existing AYU-x CRM via its Google Sheets backend.

---

## Project Overview

Customers (residents' family members) scan a QR code or visit a link and fill in:
- **NPS Score** (0-10) — likelihood to recommend
- **Care ratings** (1-5) — health care, food, cleanliness, activities
- **Communication ratings** (1-5) — family updates, staff responsiveness
- **Free-text feedback** — positives and improvement suggestions
- **Discharge feedback** (conditional) — reason and category for leaving

Submissions are appended directly to the existing CRM Google Sheet, so the
CRM dashboard picks them up automatically on the next sync.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14 (App Router), React 18 |
| Styling | Tailwind CSS 3 |
| Validation | Zod + React Hook Form |
| Backend | Next.js API Routes (Node.js) |
| Database | Google Sheets (via existing Apps Script endpoint) |
| Language | TypeScript |

---

## File Structure

```
ayux-feedback/
├── app/
│   ├── layout.tsx              Root layout, meta tags, footer
│   ├── globals.css             Tailwind + custom utility classes
│   ├── page.tsx                Main feedback form (customer-facing)
│   ├── thank-you/
│   │   └── page.tsx            Confirmation page after submission
│   └── api/
│       └── submit/
│           └── route.ts        POST handler → Google Sheets integration
│
├── components/
│   ├── NPSScore.tsx            0-10 NPS score button grid
│   ├── RatingGrid.tsx          1-5 rating rows (care & communication)
│   ├── FormSection.tsx         Labelled section wrapper
│   └── ProgressBar.tsx         Form progress indicator
│
├── lib/
│   ├── types.ts                TypeScript interfaces (mirrors CRM data model)
│   ├── validation.ts           Zod schema for form input
│   └── crm.ts                  Google Sheets integration logic
│
├── docs/
│   ├── field-mapping.md        CRM field ↔ website field mapping table
│   └── integration.md          Architecture & QR code generation guide
│
├── .env.example                Environment variable template
├── .gitignore
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

---

## Setup Instructions

### Prerequisites
- Node.js 18+
- npm or yarn
- The Google Apps Script URL from your CRM (Settings page)

### 1. Clone the repo
```bash
git clone https://github.com/YOUR_ORG/ayux-feedback.git
cd ayux-feedback
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment variables
```bash
cp .env.example .env.local
# Then edit .env.local with your values:
```

| Variable | Required | Description |
|----------|----------|-------------|
| `GS_WEBHOOK_URL` | ✅ | Google Apps Script URL from CRM Settings |
| `SUBMIT_SECRET_TOKEN` | Recommended | Random string to protect the submit endpoint |
| `ALLOWED_ORIGINS` | Production | Comma-separated allowed CORS origins |
| `NEXT_PUBLIC_APP_URL` | ✅ | Public URL of this website |
| `NEXT_PUBLIC_CLINIC_NAME` | — | Displayed name (default: AYU-x Nursing Home) |

### 4. Run locally
```bash
npm run dev
# Open http://localhost:3000
```

### 5. Build for production
```bash
npm run build
npm start
```

---

## Deployment

### Vercel (Recommended)
```bash
npm install -g vercel
vercel
# Follow prompts; add env vars in Vercel dashboard
```

### Other Node.js hosts (Railway, Render, etc.)
- Set all env vars from `.env.example` in your host dashboard
- Run `npm run build && npm start`
- Ensure port `3000` (or `PORT` env var) is exposed

### Static export is NOT supported
The API route (`/api/submit`) requires a Node.js server.

---

## QR Code Generation

To generate a QR code pre-linked to a specific resident:

```javascript
// Generate token (run in Node.js or browser console)
const residentId = "r1"; // Use the resident's id from the CRM
const token = Buffer.from(residentId).toString("base64");
// token = "cjE="

// Build URL
const url = `https://your-site.com/?token=${token}`;
// For discharge QR: ?token=cjE=&discharge=1
```

Then use any QR generator to turn the URL into a QR code.

---

## Integration Flow

```
Customer fills form → POST /api/submit
  → Zod validates input
  → Build CRM record (auto-compute: group, esc, status, recorder, date)
  → GET current data from Google Sheets
  → Append new record
  → POST updated data to Google Sheets
  → Redirect to /thank-you
```

See `docs/integration.md` for full architecture details.

---

## Security Notes

- `GS_WEBHOOK_URL` is never exposed to the browser (server-only env var)
- Set `SUBMIT_SECRET_TOKEN` in production to prevent spam
- Form submissions are validated server-side with Zod before any CRM call
- The site is `noindex, nofollow` by default — not indexed by search engines
- URL tokens are base64-encoded resident IDs (obfuscation only). For stronger security, replace with signed JWTs with expiry (see `lib/crm.ts`)
- The fetch-merge-push cycle has a theoretical race condition under high concurrency. For a nursing home volume (<100 submissions/month) this is acceptable

---

## Assumptions & Limitations

1. The Google Apps Script endpoint is the same URL found in the CRM Settings page
2. The endpoint accepts full `{ residents, records }` replacement (not append-only)
3. Resident IDs in URL tokens are the same IDs used in the CRM `db.residents` array
4. A single Google Sheet serves both the CRM and this website (no separate DB needed)
5. Submissions without a token create a "guest" resident entry in the CRM — link manually
6. No authentication is required for customers to fill in the form (by design)
7. The form is in Thai language to match the CRM and target audience

---

## Open Items (Things to configure before going live)

- [ ] Set `GS_WEBHOOK_URL` to your actual Apps Script URL
- [ ] Set `SUBMIT_SECRET_TOKEN` to a random secure string
- [ ] Set `ALLOWED_ORIGINS` to your production domain
- [ ] Generate per-resident QR codes using the token system
- [ ] Add your domain to Google Apps Script CORS whitelist (if applicable)
- [ ] Test end-to-end: submit form → verify record appears in CRM
- [ ] Optional: add Google Analytics or Plausible for submission tracking
- [ ] Optional: replace base64 tokens with signed JWTs for better security
