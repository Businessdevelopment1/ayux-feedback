"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

function ThankYouContent() {
  const searchParams = useSearchParams();
  const score = Number(searchParams.get("score") ?? "0");

  const isPromoter = score >= 9;
  const isPassive  = score >= 7 && score < 9;

  return (
    <main className="min-h-screen bg-gradient-to-b from-teal-50 to-gray-50 flex flex-col items-center justify-center px-4 py-16">
      <div className="max-w-lg w-full bg-white rounded-2xl shadow-lg p-8 sm:p-12 text-center">

        {/* Icon */}
        <div className="text-6xl mb-6">
          {isPromoter ? "🌟" : isPassive ? "😊" : "🙏"}
        </div>

        {/* Headline */}
        <h1 className="text-2xl sm:text-3xl font-extrabold text-brand-primary mb-3">
          ขอบคุณสำหรับความคิดเห็น!
        </h1>

        {/* Message */}
        <p className="text-gray-600 text-base leading-relaxed mb-8">
          {isPromoter
            ? "เราดีใจมากที่ท่านประทับใจในบริการของเรา ความเชื่อมั่นของท่านคือแรงบันดาลใจที่ดีที่สุดของทีมงาน AYU-x"
            : isPassive
            ? "ขอบคุณที่ให้คะแนนและข้อเสนอแนะ เราจะนำความคิดเห็นของท่านไปพัฒนาการบริการให้ดียิ่งขึ้น"
            : "ขอโทษที่ท่านไม่ประทับใจในบริการของเรา ทีมงานจะติดต่อกลับหาท่านโดยเร็วที่สุดเพื่อแก้ไขปัญหา"
          }
        </p>

        {/* Score display */}
        <div className="inline-flex items-center gap-3 px-6 py-3 bg-gray-50 rounded-full border border-gray-200 mb-8">
          <span className="text-gray-500 text-sm">คะแนนของท่าน</span>
          <span
            className={`text-2xl font-extrabold ${
              isPromoter
                ? "text-green-600"
                : isPassive
                ? "text-amber-500"
                : "text-red-500"
            }`}
          >
            {score}/10
          </span>
        </div>

        {/* CTA */}
        {isPromoter && (
          <div className="mb-6 p-4 bg-green-50 rounded-xl border border-green-100 text-sm text-green-700">
            ✨ หากท่านมีเวลา เราจะดีใจมากหากท่านจะเขียนรีวิวสั้นๆ บน Google Maps
            เพื่อช่วยให้ครอบครัวอื่นๆ ตัดสินใจเลือกการดูแลที่ดีที่สุดสำหรับผู้เป็นที่รัก
          </div>
        )}

        <Link
          href="/"
          className="inline-block text-brand-primary font-semibold text-sm hover:underline"
        >
          ← กลับหน้าหลัก
        </Link>
      </div>

      {/* Footer note */}
      <p className="mt-8 text-xs text-gray-400 text-center max-w-sm">
        ข้อมูลของท่านถูกบันทึกเข้าระบบ AYU-x เรียบร้อยแล้ว
        และจะถูกเก็บรักษาเป็นความลับตามนโยบายความเป็นส่วนตัวของเรา
      </p>
    </main>
  );
}

export default function ThankYouPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">กำลังโหลด...</div>}>
      <ThankYouContent />
    </Suspense>
  );
}
