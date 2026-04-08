"use client";

interface ProgressBarProps {
  current: number; // 1-based
  total: number;
  label?: string;
}

/**
 * Simple step progress indicator shown at the top of the form.
 */
export default function ProgressBar({ current, total, label }: ProgressBarProps) {
  const pct = Math.round((current / total) * 100);

  return (
    <div className="mb-6">
      <div className="flex justify-between items-center mb-1.5">
        <span className="text-xs font-semibold text-brand-primary uppercase tracking-wide">
          {label ?? `ขั้นตอน ${current} จาก ${total}`}
        </span>
        <span className="text-xs text-gray-400">{pct}%</span>
      </div>
      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
        <div
          className="h-full bg-brand-primary rounded-full transition-all duration-500"
          style={{ width: `${pct}%` }}
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
        />
      </div>
    </div>
  );
}
