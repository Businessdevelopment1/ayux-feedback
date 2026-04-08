"use client";

import clsx from "clsx";

interface FormSectionProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
}

/**
 * Visually groups related form fields under a labelled heading.
 * Matches the "section-header" pattern from the CRM.
 */
export default function FormSection({
  title,
  subtitle,
  children,
  className,
}: FormSectionProps) {
  return (
    <section className={clsx("mb-8", className)}>
      <div className="mb-4">
        <h2 className="text-base font-bold text-brand-primary border-b-2 border-gray-200 pb-2">
          {title}
        </h2>
        {subtitle && (
          <p className="text-sm text-gray-500 mt-1">{subtitle}</p>
        )}
      </div>
      {children}
    </section>
  );
}
