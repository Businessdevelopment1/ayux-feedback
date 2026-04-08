// ─────────────────────────────────────────────────────────────
// CRM Integration Layer — Google Sheets via Apps Script
//
// Integration Option B: The CRM already uses a Google Apps Script
// Web App endpoint. We reuse that same endpoint from the server side:
//   GET  → returns { ok, residents[], records[] }
//   POST → body { residents[], records[] } — full replace
//
// This module handles the fetch-merge-push cycle safely.
// ─────────────────────────────────────────────────────────────

import type {
  CRMDatabase,
  FeedbackRecord,
  Resident,
  NPSGroup,
  EscLevel,
  FollowStatus,
} from "./types";

const GS_URL = process.env.GS_WEBHOOK_URL ?? "";
const FETCH_TIMEOUT_MS = 15_000;

// ── Helpers ────────────────────────────────────────────────

/** Generate a uid compatible with the CRM's uid() function */
export function generateUid(): string {
  return (
    "web" +
    Date.now().toString(36) +
    Math.random().toString(36).substring(2, 7)
  );
}

/** Today as YYYY-MM-DD in local time */
export function today(): string {
  const d = new Date();
  return (
    d.getFullYear() +
    "-" +
    String(d.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(d.getDate()).padStart(2, "0")
  );
}

/** Derive NPS group from a 0-10 score */
export function getNPSGroup(score: number): NPSGroup {
  if (score >= 9) return "promoter";
  if (score >= 7) return "passive";
  return "detractor";
}

/** Derive escalation level from score */
export function getEscLevel(score: number, group: NPSGroup): EscLevel {
  if (group !== "detractor") return "";
  if (score >= 5) return "L1";
  return "L2";
}

/** Derive follow-up status from score */
export function getFollowStatus(score: number): FollowStatus {
  if (score <= 4) return "escalated";
  if (score <= 6) return "pending";
  if (score >= 9) return "resolved";
  return "pending";
}

// ── Fetch current CRM data ─────────────────────────────────

export async function fetchCRMData(): Promise<CRMDatabase> {
  if (!GS_URL) throw new Error("GS_WEBHOOK_URL is not configured");

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const res = await fetch(GS_URL, {
      method: "GET",
      redirect: "follow",
      signal: controller.signal,
    });

    if (!res.ok) {
      throw new Error(`GS fetch failed: HTTP ${res.status}`);
    }

    const data = (await res.json()) as CRMDatabase;

    if (!data.ok) {
      throw new Error("GS returned ok:false");
    }

    return {
      ok: true,
      residents: Array.isArray(data.residents) ? data.residents : [],
      records: Array.isArray(data.records) ? data.records : [],
    };
  } finally {
    clearTimeout(timer);
  }
}

// ── Push updated data back to CRM ─────────────────────────

async function pushCRMData(
  residents: Resident[],
  records: FeedbackRecord[]
): Promise<void> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const res = await fetch(GS_URL, {
      method: "POST",
      redirect: "follow",
      signal: controller.signal,
      body: JSON.stringify({ residents, records }),
    });

    if (!res.ok) throw new Error(`GS push failed: HTTP ${res.status}`);

    const data = (await res.json()) as { ok: boolean };
    if (!data.ok) throw new Error("GS push returned ok:false");
  } finally {
    clearTimeout(timer);
  }
}

// ── Build a CRM-compatible record from form data ───────────

export interface BuildRecordOptions {
  residentId: string;
  residentName: string;
  score: number;
  scare: number | null;
  sfood: number | null;
  sclean: number | null;
  sact: number | null;
  scomm: number | null;
  steam: number | null;
  positive: string;
  improve: string;
  dreason: string;
  dcat: string;
  isDischarge: boolean;
}

export function buildRecord(opts: BuildRecordOptions): FeedbackRecord {
  const group = getNPSGroup(opts.score);
  const esc = getEscLevel(opts.score, group);
  const status = getFollowStatus(opts.score);
  const t = today();

  return {
    id: generateUid(),
    residentId: opts.residentId,
    residentName: opts.residentName,
    date: t,
    channel: "passive", // QR / web submissions are always "passive"
    score: opts.score,
    group,
    esc,
    scare: opts.scare,
    sfood: opts.sfood,
    sclean: opts.sclean,
    sact: opts.sact,
    scomm: opts.scomm,
    steam: opts.steam,
    positive: opts.positive,
    improve: opts.improve,
    action: "", // Web submissions have no internal action note
    status,
    recorder: "QR-Web",
    dreason: opts.isDischarge ? opts.dreason : "",
    dcat: (opts.isDischarge ? opts.dcat : "") as FeedbackRecord["dcat"],
    created: t,
  };
}

// ── Main export: append a new record to the CRM ───────────

/**
 * Fetch current CRM data, append the new record, push back.
 * Returns the saved record so the caller can confirm success.
 *
 * NOTE: This is a read-modify-write cycle. Under high concurrency
 * a last-write-wins race is possible, but for a low-volume nursing
 * home use case this is acceptable. Add a distributed lock (e.g.
 * Redis) if concurrent submissions become a concern.
 */
export async function appendRecordToCRM(
  record: FeedbackRecord
): Promise<FeedbackRecord> {
  const current = await fetchCRMData();

  // Ensure we don't duplicate: check if id already exists
  const alreadyExists = current.records.some((r) => r.id === record.id);
  if (alreadyExists) return record;

  // If the residentId is a web-generated one, also ensure the residents
  // list has a matching entry so CRM references don't break
  const residentExists = current.residents.some(
    (r) => r.id === record.residentId
  );

  let updatedResidents = current.residents;
  if (!residentExists && record.residentId.startsWith("web-")) {
    // Create a minimal "guest" resident entry
    const guestResident: Resident = {
      id: record.residentId,
      name: record.residentName,
      room: "",
      type: "short-stay",
      status: "discharged",
      admissionDate: "",
      dischargeDate: record.date,
      primaryContact: record.residentName,
      phone: "",
      lineId: "",
      email: "",
      notes: "สร้างอัตโนมัติจาก QR Feedback",
    };
    updatedResidents = [...current.residents, guestResident];
  }

  const updatedRecords = [...current.records, record];
  await pushCRMData(updatedResidents, updatedRecords);
  return record;
}

// ── Resolve resident name from URL token ──────────────────

/**
 * URL tokens are base64(residentId) — simple obfuscation.
 * Returns resident if found, null otherwise.
 */
export async function resolveResidentFromToken(
  token: string
): Promise<Resident | null> {
  try {
    const residentId = Buffer.from(token, "base64").toString("utf-8");
    const db = await fetchCRMData();
    return db.residents.find((r) => r.id === residentId) ?? null;
  } catch {
    return null;
  }
}
