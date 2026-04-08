"use client";

import { useState, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";

import FormSection from "@/components/FormSection";
import NPSScore from "@/components/NPSScore";
import RatingGrid, { RatingItem } from "@/components/RatingGrid";
import ProgressBar from "@/components/ProgressBar";
import type { DischargeCategory } from "@/lib/types";

// ─────────────────────────────────────────────────────────────
// Form state type
// ─────────────────────────────────────────────────────────────

interface FormState {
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
  isDischarge: boolean;
  dreason: string;
  dcat: DischargeCategory;
}

const INITIAL_STATE: FormState = {
  residentName: "",
  residentRoom: "",
  score: null,
  scare: null,
  sfood: null,
  sclean: null,
  sact: null,
  scomm: null,
  steam: null,
  positive: "",
  improve: "",
  isDischarge: false,
  dreason: "",
  dcat: "",
};

// ─────────────────────────────────────────────────────────────
// Logo (inline SVG — no external file dependency)
// ─────────────────────────────────────────────────────────────

function AyuLogo({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 200 60"
      className={className}
      aria-label="AYU-x Logo"
    >
      <polyline
        points="8,32 20,14 32,32"
        stroke="#7BAA98"
        strokeWidth="4.5"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10,35 L10,46 Q10,55 20,55 Q30,55 30,46 L30,35"
        stroke="#E8913A"
        strokeWidth="4.5"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <text
        x="40"
        y="46"
        fontFamily="'Segoe UI','Helvetica Neue',Arial,sans-serif"
        fontWeight="800"
        fontSize="36"
        fill="#7BAA98"
      >
        AYU
      </text>
      <text
        x="104"
        y="46"
        fontFamily="'Segoe UI','Helvetica Neue',Arial,sans-serif"
        fontWeight="800"
        fontSize="36"
        fill="#E8913A"
      >
        -
      </text>
      <text
        x="117"
        y="46"
        fontFamily="'Segoe UI','Helvetica Neue',Arial,sans-serif"
        fontWeight="700"
        fontSize="36"
        fill="#7BAA98"
      >
        x
      </text>
    </svg>
  );
}

// ─────────────────────────────────────────────────────────────
// DISCHARGE CATEGORY OPTIONS — mirrors CRM nf-dcat select
// ─────────────────────────────────────────────────────────────

const DISCHARGE_CATS: { value: DischargeCategory; label: string }[] = [
  { value: "", label: "– เลือกหมวดหมู่ –" },
  { value: "price", label: "💰 ราคา / ค่าใช้จ่าย" },
  { value: "health", label: "🏥 สุขภาพผู้รับบริการ" },
  { value: "family", label: "👨‍👩‍👧 ความต้องการครอบครัว" },
  { value: "satisfaction", label: "😔 ความพึงพอใจบริการ" },
  { value: "other", label: "📝 อื่นๆ" },
];

// ─────────────────────────────────────────────────────────────
// Total progress sections
// ─────────────────────────────────────────────────────────────

const TOTAL_SECTIONS = 5;

// ─────────────────────────────────────────────────────────────
// Main form component (inner — has access to searchParams)
// ─────────────────────────────────────────────────────────────

function FeedbackForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // URL token: base64-encoded residentId (set when QR is per-resident)
  const token = searchParams.get("token") ?? "";
  // If a discharge QR, show the discharge section automatically
  const isDischargeQR = searchParams.get("discharge") === "1";

  const [form, setForm] = useState<FormState>({
    ...INITIAL_STATE,
    isDischarge: isDischargeQR,
  });

  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Sections completed tracker for progress bar
  const completedSections = [
    form.residentName.trim().length >= 2,     // Section 1
    form.score !== null,                       // Section 2
    form.scare && form.sfood && form.sclean && form.sact, // Section 3
    form.scomm && form.steam,                  // Section 4
    true,                                      // Section 5 always "accessible"
  ].filter(Boolean).length;

  // ── Field updaters ──────────────────────────────────────

  const set = useCallback(
    <K extends keyof FormState>(key: K, value: FormState[K]) => {
      setForm((prev) => ({ ...prev, [key]: value }));
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    },
    []
  );

  const setRating = useCallback((field: string, value: number) => {
    set(field as keyof FormState, value as never);
  }, [set]);

  // ── Validate before submit ──────────────────────────────

  function validate(): boolean {
    const errs: Partial<Record<keyof FormState, string>> = {};
    if (!token && form.residentName.trim().length < 2) {
      errs.residentName = "กรุณาระบุชื่อผู้รับบริการ";
    }
    if (form.score === null) {
      errs.score = "กรุณาเลือกคะแนน NPS (0-10)";
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  // ── Submit ───────────────────────────────────────────────

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitError(null);
    if (!validate()) return;

    setSubmitting(true);
    try {
      const payload = {
        ...form,
        // Pass the resolved residentId only when a token is present
        residentId: token ? decodeToken(token) : undefined,
        // If token present, use a placeholder name (will be resolved server-side)
        residentName: form.residentName.trim() || "ผู้รับบริการ (QR)",
      };

      const res = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as { ok: boolean; error?: string };

      if (!res.ok || !data.ok) {
        throw new Error(data.error ?? "เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง");
      }

      // Redirect to thank-you page
      router.push("/thank-you?score=" + form.score);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "เกิดข้อผิดพลาด กรุณาลองใหม่";
      setSubmitError(msg);
    } finally {
      setSubmitting(false);
    }
  }

  // Care rating rows — mirrors CRM Section 3
  const careRatings: RatingItem[] = [
    { field: "scare",  label: "การดูแลสุขภาพโดยรวม",       value: form.scare },
    { field: "sfood",  label: "อาหารและโภชนาการ",           value: form.sfood },
    { field: "sclean", label: "ความสะอาด",                  value: form.sclean },
    { field: "sact",   label: "กิจกรรม / นันทนาการ",        value: form.sact },
  ];

  // Communication rating rows — mirrors CRM Section 4
  const commRatings: RatingItem[] = [
    { field: "scomm",  label: "การแจ้งข้อมูลแก่ครอบครัว",         value: form.scomm },
    { field: "steam",  label: "ความพร้อมและใส่ใจของทีมงาน",       value: form.steam },
  ];

  return (
    <main className="min-h-screen bg-gradient-to-b from-teal-50 to-gray-50">
      {/* ── Header ── */}
      <header className="bg-brand-primary-dk shadow-md">
        <div className="max-w-2xl mx-auto px-4 py-5 flex items-center gap-4">
          <AyuLogo className="h-10 w-auto brightness-200 saturate-0 invert" />
          <div>
            <p className="text-white/70 text-sm">Nursing Home</p>
            <p className="text-white font-bold text-lg leading-none">
              แบบประเมินความพึงพอใจ
            </p>
          </div>
        </div>
      </header>

      {/* ── Form card ── */}
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="bg-white rounded-2xl shadow-lg p-6 sm:p-8">

          {/* Progress */}
          <ProgressBar
            current={Math.min(completedSections + 1, TOTAL_SECTIONS)}
            total={TOTAL_SECTIONS}
            label="ความคืบหน้าของแบบประเมิน"
          />

          {/* Intro */}
          <div className="mb-8 p-4 bg-teal-50 rounded-xl border border-teal-100">
            <p className="text-sm text-teal-800 leading-relaxed">
              🙏 ขอบคุณที่ไว้วางใจให้เราดูแลคนที่ท่านรัก
              ความคิดเห็นของท่านมีคุณค่ามากสำหรับเราในการปรับปรุงบริการให้ดียิ่งขึ้น
              ใช้เวลาเพียง 2-3 นาที
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate>

            {/* ── Section 1: Identity (hidden when URL has token) ── */}
            {!token && (
              <FormSection
                title="ข้อมูลผู้รับบริการ"
                subtitle="เพื่อให้เราสามารถติดตามและปรับปรุงการดูแลได้อย่างถูกต้อง"
              >
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="residentName" className="field-label">
                      ชื่อผู้รับบริการ <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="residentName"
                      type="text"
                      autoComplete="off"
                      className="field-input"
                      placeholder="เช่น นาย สมชาย ใจดี"
                      value={form.residentName}
                      onChange={(e) => set("residentName", e.target.value)}
                    />
                    {errors.residentName && (
                      <p className="field-error">{errors.residentName}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="residentRoom" className="field-label">
                      เลขห้อง (ถ้ามี)
                    </label>
                    <input
                      id="residentRoom"
                      type="text"
                      autoComplete="off"
                      className="field-input"
                      placeholder="เช่น 101"
                      value={form.residentRoom}
                      onChange={(e) => set("residentRoom", e.target.value)}
                    />
                  </div>
                </div>
              </FormSection>
            )}

            {/* ── Section 2: NPS Score ── */}
            <FormSection
              title="คะแนนความพึงพอใจโดยรวม"
              subtitle="ท่านจะแนะนำบ้านพักผู้สูงอายุของเราให้กับครอบครัวหรือเพื่อนหรือไม่?"
            >
              <NPSScore
                value={form.score}
                onChange={(s) => set("score", s)}
                error={errors.score}
              />
            </FormSection>

            {/* ── Section 3: Care Ratings ── */}
            <FormSection
              title="ความพึงพอใจด้านการดูแล (1-5)"
              subtitle="1 = แย่มาก  ·  5 = ดีมาก"
            >
              <RatingGrid items={careRatings} onChange={setRating} />
            </FormSection>

            {/* ── Section 4: Communication Ratings ── */}
            <FormSection
              title="ความพึงพอใจด้านการสื่อสาร (1-5)"
              subtitle="1 = แย่มาก  ·  5 = ดีมาก"
            >
              <RatingGrid items={commRatings} onChange={setRating} />
            </FormSection>

            {/* ── Section 5: Free-text comments ── */}
            <FormSection
              title="ความคิดเห็นอิสระ"
              subtitle="ไม่บังคับ — แต่ช่วยให้เราพัฒนาได้ดียิ่งขึ้น"
            >
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="positive" className="field-label">
                    💚 สิ่งที่ท่านประทับใจ
                  </label>
                  <textarea
                    id="positive"
                    className="field-input resize-none"
                    rows={4}
                    placeholder="สิ่งที่ดีที่สุดของบ้านพักของเรา..."
                    value={form.positive}
                    onChange={(e) => set("positive", e.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor="improve" className="field-label">
                    🔧 สิ่งที่อยากให้ปรับปรุง
                  </label>
                  <textarea
                    id="improve"
                    className="field-input resize-none"
                    rows={4}
                    placeholder="ข้อเสนอแนะสำหรับเรา..."
                    value={form.improve}
                    onChange={(e) => set("improve", e.target.value)}
                  />
                </div>
              </div>
            </FormSection>

            {/* ── Section 6: Discharge (conditional) ── */}
            {form.isDischarge && (
              <FormSection
                title="ข้อมูลการออก (Discharge)"
                subtitle="กรุณาระบุสาเหตุที่ตัดสินใจออกจากบ้านพักฯ เพื่อให้เราปรับปรุงบริการ"
              >
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="dreason" className="field-label">
                      สาเหตุการออกจากบ้านพักฯ
                    </label>
                    <textarea
                      id="dreason"
                      className="field-input resize-none"
                      rows={3}
                      placeholder="สาเหตุที่ครอบครัวแจ้ง..."
                      value={form.dreason}
                      onChange={(e) => set("dreason", e.target.value)}
                    />
                  </div>
                  <div>
                    <label htmlFor="dcat" className="field-label">
                      หมวดหมู่สาเหตุ
                    </label>
                    <select
                      id="dcat"
                      className="field-input"
                      value={form.dcat}
                      onChange={(e) =>
                        set("dcat", e.target.value as DischargeCategory)
                      }
                    >
                      {DISCHARGE_CATS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </FormSection>
            )}

            {/* ── Toggle discharge section (only for non-QR or passive QR) ── */}
            {!isDischargeQR && (
              <div className="mb-6">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    className="w-5 h-5 rounded accent-brand-primary"
                    checked={form.isDischarge}
                    onChange={(e) => set("isDischarge", e.target.checked)}
                  />
                  <span className="text-sm text-gray-600">
                    ท่านกำลังส่งคำติชมหลังออกจากบ้านพัก (Discharge Feedback)
                  </span>
                </label>
              </div>
            )}

            {/* ── Submit error ── */}
            {submitError && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
                ⚠️ {submitError}
              </div>
            )}

            {/* ── Actions ── */}
            <div className="flex gap-3 justify-end pt-4 border-t border-gray-200">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setForm({ ...INITIAL_STATE, isDischarge: isDischargeQR });
                  setErrors({});
                  setSubmitError(null);
                }}
              >
                🔄 ล้างฟอร์ม
              </button>

              <button
                type="submit"
                className="btn-primary"
                disabled={submitting}
              >
                {submitting ? (
                  <span className="flex items-center gap-2">
                    <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    กำลังส่ง...
                  </span>
                ) : (
                  "💾 ส่งแบบประเมิน"
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}

// ─────────────────────────────────────────────────────────────
// Token decode helper (client-side — just base64)
// The actual security validation happens server-side in /api/submit
// ─────────────────────────────────────────────────────────────
function decodeToken(token: string): string {
  try {
    return atob(token);
  } catch {
    return "";
  }
}

// ─────────────────────────────────────────────────────────────
// Page export — wrapped in Suspense for useSearchParams
// ─────────────────────────────────────────────────────────────
export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-gray-400">กำลังโหลด...</div>}>
      <FeedbackForm />
    </Suspense>
  );
}
