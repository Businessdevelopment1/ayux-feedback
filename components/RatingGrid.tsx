"use client";

import clsx from "clsx";

export interface RatingItem {
  field: string;
  label: string;
  value: number | null;
}

interface RatingGridProps {
  items: RatingItem[];
  onChange: (field: string, value: number) => void;
}

const LABELS = ["แย่มาก", "แย่", "ปานกลาง", "ดี", "ดีมาก"];

function RatingButton({
  n,
  selected,
  onClick,
  label,
  fieldLabel,
}: {
  n: number;
  selected: boolean;
  onClick: () => void;
  label: string;
  fieldLabel: string;
}) {
  return (
    <button
      type="button"
      aria-label={`${fieldLabel}: ${n} — ${LABELS[n - 1]}`}
      aria-pressed={selected}
      onClick={onClick}
      className={clsx(
        "w-10 h-10 sm:w-12 sm:h-12 rounded-lg border-2 font-bold text-base transition-all duration-150",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary",
        selected
          ? "bg-brand-primary border-brand-primary text-white shadow"
          : "bg-white border-gray-300 text-gray-600 hover:border-brand-primary hover:text-brand-primary"
      )}
    >
      {n}
    </button>
  );
}

/**
 * Grid of 1-5 rating rows — mirrors the CRM ratingRow() function.
 * Each row shows the dimension label and five buttons (1-5).
 */
export default function RatingGrid({ items, onChange }: RatingGridProps) {
  return (
    <div className="divide-y divide-gray-100 border border-gray-200 rounded-xl overflow-hidden">
      {items.map((item) => (
        <div
          key={item.field}
          className="flex items-center justify-between gap-4 px-4 py-3 bg-white"
        >
          <span className="text-sm sm:text-base text-gray-800 flex-1 leading-snug">
            {item.label}
          </span>

          <div className="flex gap-1.5 shrink-0">
            {[1, 2, 3, 4, 5].map((n) => (
              <RatingButton
                key={n}
                n={n}
                selected={item.value === n}
                onClick={() => onChange(item.field, n)}
                label={LABELS[n - 1]}
                fieldLabel={item.label}
              />
            ))}
          </div>
        </div>
      ))}

      {/* Legend */}
      <div className="flex justify-between px-4 py-2 bg-gray-50 text-xs text-gray-400">
        <span>1 = แย่มาก</span>
        <span>5 = ดีมาก</span>
      </div>
    </div>
  );
}
