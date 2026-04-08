# Field Mapping — AYU-x CRM ↔ Customer Feedback Website

## Source: `บันทึก NPS/Feedback` form in `ayux_crm.html`

---

## Section 1 — Basic Info

| CRM Field ID  | CRM Label (TH)              | Type     | Required | Customer-Facing? | Website Field     | Notes                                        |
|---------------|-----------------------------|----------|----------|------------------|-------------------|----------------------------------------------|
| `nf-resident` | ผู้รับบริการ               | select   | ✅       | Partial          | `residentName` + `residentRoom` | CRM uses internal ID; website uses name/room or URL token |
| `nf-channel`  | ช่องทางการเก็บข้อมูล      | select   | —        | ❌               | Hidden            | Always set to `"passive"` for web submissions |
| `nf-date`     | วันที่เก็บข้อมูล          | date     | —        | ❌               | Auto              | Set to today server-side                     |
| `nf-recorder` | ผู้บันทึก                  | text     | —        | ❌               | Auto              | Always `"QR-Web"` for web submissions        |

---

## Section 2 — NPS Score

| CRM Field     | CRM Label (TH)              | Type           | Required | Customer-Facing? | Website Field | Notes                                |
|---------------|-----------------------------|----------------|----------|------------------|---------------|--------------------------------------|
| `score`       | คะแนน NPS                  | int (0-10)     | ✅       | ✅               | `score`       | Large button group, colour-coded     |
| `group`       | กลุ่ม NPS                  | computed       | —        | ❌               | Auto          | promoter ≥9, passive 7-8, detractor ≤6 |
| `esc`         | Escalation Level            | computed       | —        | ❌               | Auto          | L1 if detractor ≥5, L2 if detractor <5 |

---

## Section 3 — Care Ratings (1-5)

| CRM Field  | CRM Label (TH)                    | Type     | Required | Customer-Facing? | Website Field |
|------------|-----------------------------------|----------|----------|------------------|---------------|
| `scare`    | การดูแลสุขภาพโดยรวม              | int 1-5  | —        | ✅               | `scare`       |
| `sfood`    | อาหารและโภชนาการ                 | int 1-5  | —        | ✅               | `sfood`       |
| `sclean`   | ความสะอาด                        | int 1-5  | —        | ✅               | `sclean`      |
| `sact`     | กิจกรรม / นันทนาการ              | int 1-5  | —        | ✅               | `sact`        |

---

## Section 4 — Communication Ratings (1-5)

| CRM Field  | CRM Label (TH)                              | Type     | Required | Customer-Facing? | Website Field |
|------------|---------------------------------------------|----------|----------|------------------|---------------|
| `scomm`    | การแจ้งข้อมูลแก่ครอบครัว                  | int 1-5  | —        | ✅               | `scomm`       |
| `steam`    | ความพร้อมและใส่ใจของทีมงาน               | int 1-5  | —        | ✅               | `steam`       |

---

## Section 5 — Free-text Comments

| CRM Field   | CRM Label (TH)                  | Type     | Required | Customer-Facing? | Website Field  |
|-------------|---------------------------------|----------|----------|------------------|----------------|
| `positive`  | สิ่งที่ดีที่สุดของ AYU.X       | textarea | —        | ✅               | `positive`     |
| `improve`   | สิ่งที่อยากให้ปรับปรุง          | textarea | —        | ✅               | `improve`      |

---

## Section 6 — Discharge Info (Conditional)

Shown only when `?discharge=1` in URL, or when customer checks the discharge checkbox.
Mirrors the CRM `discharge-section` which toggles when `channel = "passive"`.

| CRM Field   | CRM Label (TH)                  | Type     | Required | Customer-Facing? | Website Field |
|-------------|---------------------------------|----------|----------|------------------|---------------|
| `dreason`   | สาเหตุการออกจากบ้านพักฯ        | textarea | —        | ✅ (conditional) | `dreason`     |
| `dcat`      | หมวดหมู่สาเหตุ                  | select   | —        | ✅ (conditional) | `dcat`        |

**dcat options** (same as CRM):
- `price` — ราคา / ค่าใช้จ่าย
- `health` — สุขภาพผู้รับบริการ
- `family` — ความต้องการครอบครัว
- `satisfaction` — ความพึงพอใจบริการ
- `other` — อื่นๆ

---

## Section 7 — CRM-Internal Fields (Auto-set, not shown to customer)

| CRM Field   | Auto Value              | Logic                                           |
|-------------|-------------------------|-------------------------------------------------|
| `id`        | `"web" + uid()`         | Generated server-side                           |
| `channel`   | `"passive"`             | All web submissions are passive channel         |
| `date`      | today (YYYY-MM-DD)      | Set server-side                                 |
| `recorder`  | `"QR-Web"`              | Identifies web-submitted records in CRM         |
| `group`     | computed from `score`   | promoter (9-10), passive (7-8), detractor (0-6) |
| `esc`       | computed from score     | "" / "L1" / "L2"                                |
| `status`    | computed from score     | resolved (≥9), pending (7-8 or 5-6), escalated (≤4) |
| `action`    | `""`                    | No CRM action set from web submissions          |
| `created`   | today (YYYY-MM-DD)      | Set server-side                                 |

---

## URL Parameters

| Parameter    | Purpose                                               | Example                          |
|--------------|-------------------------------------------------------|----------------------------------|
| `?token=XXX` | base64(residentId) — pre-links form to specific resident | `?token=cjE=` (for id "r1")   |
| `?discharge=1` | Pre-show discharge section & marks channel=passive  | `?discharge=1`                   |

**Generating QR tokens:**
```bash
# In Node.js / terminal
echo -n "r1" | base64   # → "cjE="
# QR URL: https://yoursite.com/?token=cjE=&discharge=1
```
