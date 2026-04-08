// ─────────────────────────────────────────────────────────────
// POST /api/submit
//
// Accepts a feedback form submission, validates it, builds a
// CRM-compatible record, and appends it to Google Sheets via
// the Apps Script endpoint.
//
// Security measures:
//   - Input validated with Zod before any processing
//   - GS_WEBHOOK_URL never exposed to the client
//   - Optional SUBMIT_SECRET_TOKEN header check
//   - CORS controlled via ALLOWED_ORIGINS env var
// ─────────────────────────────────────────────────────────────

import { NextRequest, NextResponse } from "next/server";
import { feedbackSchema } from "@/lib/validation";
import {
  appendRecordToCRM,
  buildRecord,
  generateUid,
} from "@/lib/crm";

// ── CORS helper ───────────────────────────────────────────

function corsHeaders(origin: string | null): HeadersInit {
  const allowed = process.env.ALLOWED_ORIGINS
    ? process.env.ALLOWED_ORIGINS.split(",").map((o) => o.trim())
    : [];

  const allowOrigin =
    allowed.length === 0 || (origin && allowed.includes(origin))
      ? (origin ?? "*")
      : allowed[0];

  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, x-submit-token",
  };
}

// Handle CORS preflight
export async function OPTIONS(req: NextRequest) {
  return new NextResponse(null, {
    status: 204,
    headers: corsHeaders(req.headers.get("origin")),
  });
}

// ── Main handler ──────────────────────────────────────────

export async function POST(req: NextRequest) {
  const origin = req.headers.get("origin");
  const headers = corsHeaders(origin);

  // Optional token protection
  // const secret = process.env.SUBMIT_SECRET_TOKEN;
// if (secret) {
//   const provided = req.headers.get("x-submit-token");
//   if (provided !== secret) {
//     return NextResponse.json(
//       { ok: false, error: "Unauthorized" },
//       { status: 401, headers }
//     );
//   }
// }

  // Parse body
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON body" },
      { status: 400, headers }
    );
  }

  // Validate
  const parsed = feedbackSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Validation failed", details: parsed.error.flatten() },
      { status: 422, headers }
    );
  }

  const form = parsed.data;

  // Build CRM record
  // residentId: prefer URL-token-resolved id (passed as residentId in body),
  // otherwise generate a web- prefixed id
  const rawBody = body as Record<string, unknown>;
  const residentId =
    typeof rawBody.residentId === "string" && rawBody.residentId
      ? rawBody.residentId
      : `web-${generateUid()}`;

  const record = buildRecord({
    residentId,
    residentName: form.residentName,
    score: form.score as number,
    scare: form.scare ?? null,
    sfood: form.sfood ?? null,
    sclean: form.sclean ?? null,
    sact: form.sact ?? null,
    scomm: form.scomm ?? null,
    steam: form.steam ?? null,
    positive: form.positive ?? "",
    improve: form.improve ?? "",
    dreason: form.dreason ?? "",
    dcat: form.dcat ?? "",
    isDischarge: form.isDischarge ?? false,
  });

  // Push to CRM
  try {
    const saved = await appendRecordToCRM(record);
    return NextResponse.json(
      { ok: true, recordId: saved.id },
      { status: 201, headers }
    );
  } catch (err) {
    console.error("[/api/submit] CRM push failed:", err);
    return NextResponse.json(
      {
        ok: false,
        error: "Failed to save to CRM. Please try again.",
        // Only expose detail in non-production for debugging
        ...(process.env.NODE_ENV !== "production" && {
          detail: String(err),
        }),
      },
      { status: 502, headers }
    );
  }
}
