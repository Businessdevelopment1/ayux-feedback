import { z } from "zod";

// ─────────────────────────────────────────────────────────────
// Zod validation schema for the customer feedback form
// ─────────────────────────────────────────────────────────────

const ratingSchema = z
  .number({ invalid_type_error: "กรุณาให้คะแนน" })
  .int()
  .min(1, "กรุณาให้คะแนน 1-5")
  .max(5, "คะแนนสูงสุด 5")
  .nullable()
  .optional();

export const feedbackSchema = z.object({
  // Section 1 — Identity (only when no token in URL)
  residentName: z
    .string()
    .min(2, "กรุณาระบุชื่อผู้รับบริการ (อย่างน้อย 2 ตัวอักษร)")
    .max(120),
  residentRoom: z.string().max(20).optional().default(""),

  // Section 2 — NPS Score (required)
  score: z
    .number({ invalid_type_error: "กรุณาเลือกคะแนน NPS" })
    .int()
    .min(0, "คะแนนต่ำสุด 0")
    .max(10, "คะแนนสูงสุด 10")
    .nullable()
    .refine((v) => v !== null, { message: "กรุณาเลือกคะแนนความพึงพอใจ (0-10)" }),

  // Section 3 — Care ratings (optional but shown)
  scare: ratingSchema,
  sfood: ratingSchema,
  sclean: ratingSchema,
  sact: ratingSchema,

  // Section 4 — Communication ratings (optional but shown)
  scomm: ratingSchema,
  steam: ratingSchema,

  // Section 5 — Free text (optional)
  positive: z.string().max(1000).optional().default(""),
  improve: z.string().max(1000).optional().default(""),

  // Section 6 — Discharge info (conditional)
  isDischarge: z.boolean().default(false),
  dreason: z.string().max(500).optional().default(""),
  dcat: z
    .enum(["", "price", "health", "family", "satisfaction", "other"])
    .optional()
    .default(""),
});

export type FeedbackSchema = z.infer<typeof feedbackSchema>;
