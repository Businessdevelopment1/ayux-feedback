"use client";

import clsx from "clsx";

interface NPSScoreProps {
  value: number | null;
  onChange: (score: number) => void;
  error?: string;
}

const NPS_LABELS: Record<string, string> = {
  "0":  "0 — ไม่แนะนำเลย",
  "10": "10 — แนะนำแน่นอน",
};

/** Returns color class based on NPS group */
function scoreColor(score: number, selected: boolean): string {
  if (!selected) return "bg-white border-gray-300 text-gray-700 hover:border-brand-primary hover:text-brand-primary";
  if (score >= 9) return "bg-green-500 border-green-500 text-white shadow-md";
  if (score >= 7) return "bg-amber-400 border-amber-400 text-white shadow-md";
  return "bg-red-500 border-red-500 text-white shadow-md";
}

/** Banner shown after a score is selected */
function NPSFeedback({ score }: { score: number }) {
  if (score >= 9) {
    return (
      <div className="mt-4 rounded-xl p-4 bg-green-50 border border-green-200 text-green-800 text-sm">
        🟢 <strong>ขอบคุณมากครับ/ค่ะ!</strong> ความพึงพอใจของท่านคือแรงบันดาลใจของพวกเรา
      </div>
    );
  }
  if (score >= 7) {
    return (
      <div className="mt-4 rounded-xl p-4 bg-amber-50 border border-amber-200 text-amber-800 text-sm">
        🟡 <strong>ขอบคุณสำหรับคะแนนของท่าน</strong> เราจะพยายามปรับปรุงให้ดียิ่งขึ้น
      </div>
    );
  }
  return (
    <div className="mt-4 rounded-xl p-4 bg-red-50 border border-red-200 text-red-800 text-sm">
      🔴 <strong>ขอโทษที่ท่านไม่ประทับใจ</strong> ทีมงานของเราจะติดต่อกลับโดยเร็วที่สุด
    </div>
  );
}

/**
 * Large 0-10 NPS selector with colour-coded feedback.
 * Mirrors the CRM's nps-btn logic.
 */
export default function NPSScore({ value, onChange, error }: NPSScoreProps) {
  return (
    <div>
      {/* Scale labels */}
      <div className="flex justify-between text-xs text-gray-500 mb-2 px-1">
        <span>0 — ไม่แนะนำเลย</span>
        <span>10 — แนะนำแน่นอน</span>
      </div>

      {/* Score buttons */}
      <div className="grid grid-cols-11 gap-1.5 sm:gap-2">
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
          <button
            key={n}
            type="button"
            aria-label={NPS_LABELS[String(n)] ?? `คะแนน ${n}`}
            aria-pressed={value === n}
            onClick={() => onChange(n)}
            className={clsx(
              "h-12 sm:h-14 rounded-xl border-2 font-bold text-lg transition-all duration-150",
              "focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary",
              scoreColor(n, value === n)
            )}
          >
            {n}
          </button>
        ))}
      </div>

      {/* Dynamic feedback banner */}
      {value !== null && <NPSFeedback score={value} />}

      {/* Validation error */}
      {error && (
        <p className="mt-2 text-sm text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
