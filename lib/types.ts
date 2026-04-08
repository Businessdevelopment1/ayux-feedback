// ─────────────────────────────────────────────────────────────
// Shared TypeScript types — mirrors the CRM data model exactly
// so records submitted here are directly compatible with the CRM.
// ─────────────────────────────────────────────────────────────

/** NPS classification group */
export type NPSGroup = "promoter" | "passive" | "detractor";

/** Escalation level derived from NPS score */
export type EscLevel = "" | "L1" | "L2";

/** Follow-up status */
export type FollowStatus = "pending" | "resolved" | "escalated";

/** Discharge category options matching CRM dropdown */
export type DischargeCategory =
  | ""
  | "price"
  | "health"
  | "family"
  | "satisfaction"
  | "other";

/** Collection channel */
export type Channel = "active" | "passive";

/**
 * A feedback/NPS record — exactly matches the CRM `records` array items.
 * Fields the customer fills in are marked with [CUSTOMER].
 * Fields computed automatically are marked [AUTO].
 * Fields that are CRM-internal are marked [INTERNAL].
 */
export interface FeedbackRecord {
  id: string;              // [AUTO] generated uid
  residentId: string;      // [AUTO] from URL token or "web-{timestamp}"
  residentName: string;    // [CUSTOMER] customer-entered name OR resolved from token
  date: string;            // [AUTO] today YYYY-MM-DD
  channel: Channel;        // [INTERNAL] always "passive" for QR submissions
  score: number;           // [CUSTOMER] 0-10
  group: NPSGroup;         // [AUTO] derived from score
  esc: EscLevel;           // [AUTO] derived from score/group
  scare: number | null;    // [CUSTOMER] 1-5 overall care
  sfood: number | null;    // [CUSTOMER] 1-5 food & nutrition
  sclean: number | null;   // [CUSTOMER] 1-5 cleanliness
  sact: number | null;     // [CUSTOMER] 1-5 activities
  scomm: number | null;    // [CUSTOMER] 1-5 family communication
  steam: number | null;    // [CUSTOMER] 1-5 staff responsiveness
  positive: string;        // [CUSTOMER] free-text positives
  improve: string;         // [CUSTOMER] free-text improvements
  action: string;          // [INTERNAL] always "" for web submissions
  status: FollowStatus;    // [AUTO] derived from score
  esc_level?: EscLevel;
  recorder: string;        // [INTERNAL] always "QR-Web"
  dreason: string;         // [CUSTOMER] discharge reason (passive channel)
  dcat: DischargeCategory; // [CUSTOMER] discharge category (passive channel)
  created: string;         // [AUTO] today YYYY-MM-DD
}

/** Resident record (read-only — used to resolve name from token) */
export interface Resident {
  id: string;
  name: string;
  room: string;
  type: string;
  status: "current" | "discharged";
  admissionDate: string;
  dischargeDate: string;
  primaryContact: string;
  phone: string;
  lineId: string;
  email: string;
  notes: string;
}

/** Shape of the Google Sheets database */
export interface CRMDatabase {
  ok: boolean;
  residents: Resident[];
  records: FeedbackRecord[];
}

/** The form values the customer submits */
export interface FeedbackFormValues {
  residentName: string;
  residentRoom: string;
  score: number | null;
  scare: number | null;
  sfood: number | null;
  sclean: number | null;
  sact: number | null;
  scomm: number | null;
  steam: number | null;
  positive: string;
  improve: string;
  dreason: string;
  dcat: DischargeCategory;
  isDischarge: boolean;
}
