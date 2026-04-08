# CRM Integration Architecture

## Overview

The website integrates with the AYU-x CRM using **Option B — Existing CRM form post action**.

The CRM already uses a **Google Apps Script Web App** as its backend/database.
This website's API route (`/api/submit`) reuses that same endpoint, keeping
all data in one place without requiring a new database.

---

## Data Flow

```
Customer Browser
      │
      │  POST /api/submit (JSON)
      ▼
Next.js API Route (/app/api/submit/route.ts)
      │
      │  1. Validate payload (Zod)
      │  2. Build CRM-compatible record
      │  3. GET current data from Google Sheets
      │  4. Append new record
      │  5. POST updated data back to Google Sheets
      ▼
Google Apps Script Endpoint
      │
      ▼
Google Sheets (same sheet used by CRM)
      │
      ▼
AYU-x CRM (reads from same Google Sheet)
```

---

## Google Apps Script Endpoint

| Method | URL | Purpose |
|--------|-----|---------|
| GET  | `GS_WEBHOOK_URL` | Returns `{ ok, residents[], records[] }` |
| POST | `GS_WEBHOOK_URL` | Body: `{ residents[], records[] }` — replaces all data |

The URL is set in the CRM under **Settings → ตั้งค่า Google Sheets**.

---

## Security Considerations

| Risk | Mitigation |
|------|------------|
| Exposing GS URL to client | `GS_WEBHOOK_URL` is a server-only env var (no `NEXT_PUBLIC_` prefix) |
| Spam submissions | `SUBMIT_SECRET_TOKEN` header check (optional but recommended) |
| Malformed input | Full Zod validation before any CRM call |
| Race condition on concurrent saves | Fetch-merge-push cycle; acceptable for low-volume use. Add Redis lock if needed. |
| Resident ID enumeration via token | Tokens are base64(id) — not cryptographically secure. For higher security, use signed JWTs with an expiry. |

---

## Generating QR Codes for Residents

Each resident can have a unique QR code that pre-fills their identity in the form.

### Step 1 — Generate a token
```javascript
// In your CRM or a simple script:
const token = btoa(residentId); // e.g. btoa("r1") === "cjE="
```

### Step 2 — Build the URL
```
https://your-feedback-site.com/?token=cjE=           // active channel
https://your-feedback-site.com/?token=cjE=&discharge=1  // discharge / passive
```

### Step 3 — Generate QR
Use any QR generator (e.g. qrcode.app, qr-code-generator.com) with the URL above.

---

## Adding a New Resident to the Token System

Residents are resolved server-side by fetching the live CRM data.
No code changes needed — just use the resident's `id` field from the CRM.

---

## Extending the Integration

If the Google Apps Script endpoint is replaced or unavailable, you can switch to:

- **Option C (Middleware)**: Replace `lib/crm.ts` with a call to a different API
- **Option D (Webhook)**: Replace `appendRecordToCRM` with a webhook POST to any system

The separation of `lib/crm.ts` from the API route means the integration layer
can be swapped without touching the form or UI code.
