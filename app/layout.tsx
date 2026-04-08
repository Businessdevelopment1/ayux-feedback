import type { Metadata, Viewport } from "next";
import "./globals.css";

const clinicName = process.env.NEXT_PUBLIC_CLINIC_NAME ?? "AYU-x Nursing Home";

export const metadata: Metadata = {
  title: `แบบประเมินความพึงพอใจ — ${clinicName}`,
  description:
    "แบบสอบถามความพึงพอใจและข้อเสนอแนะสำหรับผู้รับบริการและครอบครัว",
  robots: "noindex, nofollow", // Keep the form private — not indexed by search engines
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#2E8B84",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="th">
      <body>
        {/* Minimal chrome — header is rendered per-page */}
        {children}
        {/* Footer */}
        <footer className="text-center py-8 text-xs text-gray-400 border-t border-gray-200 mt-12">
          © {new Date().getFullYear()} {clinicName} · ข้อมูลของท่านถูกเก็บรักษาอย่างเป็นความลับ
        </footer>
      </body>
    </html>
  );
}
