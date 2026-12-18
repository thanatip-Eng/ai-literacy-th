// การตั้งค่าโหมดเชื่อมต่อ (Canvas LMS / Google Form)
// ---------------------------------------------------
// ค่า default คือปิด (enabled: false) — โหมดสาธารณะทำงานเหมือนเดิม 100%
// และไม่ส่งข้อมูลใด ๆ ออกจากเบราว์เซอร์
//
// วิธีตั้งค่า: ดู docs/connect-setup.md
// - mode "lti"  = นักศึกษาเข้าผ่าน Canvas (LTI 1.1) → ผลถูกส่งผ่าน /api/submit
//                 พร้อมอีเมลที่ยืนยันแล้ว (ต้องตั้ง env vars ฝั่ง server ด้วย)
// - mode "form" = ไม่ใช้ Canvas — เบราว์เซอร์ส่งผลตรงเข้า Google Form
//                 และแสดงช่องกรอกรหัสนักศึกษาในหน้ากรอกชื่อ
//
// fields: จับคู่ข้อมูลแต่ละด้านกับ entry ID ของ Google Form (เช่น "entry.123456")
// เว้นว่าง = ไม่ส่ง field นั้น
(function(root, factory) {
  const config = factory();
  if (typeof module === 'object' && module.exports) module.exports = config;
  root.AI_LITERACY_CONNECT = config;
})(typeof globalThis !== 'undefined' ? globalThis : this, function() {
  return {
    enabled: true,
// โหมดเชื่อมต่อทำงานเฉพาะโดเมนในรายการนี้ — โดเมนอื่นของโปรเจกต์เดียวกัน
// (เช่นโดเมน public ที่เพิ่มใน Vercel → Settings → Domains) จะเป็นโหมด
// สาธารณะ zero-data โดยอัตโนมัติ ("localhost" ไว้สำหรับพัฒนา/ทดสอบ)
connectHosts: ["ai-literacy-th.vercel.app", "localhost"],
mode: "lti",           // หรือ "form" ถ้าไม่ใช้ Canvas
formUrl: "https://docs.google.com/forms/d/e/1FAIpQLSdesg67G-mbJng9f9PwkUbbiDiuuPIyA7CnhSfiGPe3uj0h6A/formResponse",
                       // นำมาจากลิงก์ฟอร์ม เปลี่ยน /viewform เป็น /formResponse
fields: {
  name: "entry.638643263",
  studentid: "entry.537559243",
  email: "entry.370642560",
  level_cumulative: "entry.1254065153",
  score_skill: "entry.2031091558",
  score_partnership: "entry.721553404",
  score_subtrait: "entry.1286433031",
  quadrant: "entry.1221995085",
  weakTags: "entry.36105660",
  rawAnswers: "entry.425412520",
  // กลุ่มสาขาของนักศึกษา (health / engtech / scienat / bizpol / humsoc / artdes)
  // — ใส่ entry ID เมื่อเพิ่มคำถามในฟอร์ม
  discipline: "entry.1612093929",
  // คะแนนชุดสถานการณ์ตามสาย 0–100 (เฉพาะนักศึกษาที่เลือกกลุ่มสาขา)
  fieldScore: "entry.58221611",
  // แกนสไตล์ "ใช้ AI ไปทำอะไร": คะแนนดิบ 0–100 (50 = สมดุล) และย่านที่ได้
  // (task / mixed / idea) — เก็บคะแนนดิบไว้ด้วยเสมอ เพราะเส้นแบ่งยังเป็นค่าชั่วคราว
  // ถ้าตั้งใหม่ภายหลัง ย่านของแถวเก่าคำนวณกลับได้ ต่อเมื่อมีตัวเลขดิบ
  // รอ entry ID จากเจ้าของฟอร์ม — ช่องที่ยังว่างระบบจะข้ามไปเงียบ ๆ
  styleScore: "entry.2117399162",
  styleBand: "entry.1425461170",
  // เวอร์ชันชุดคำถาม ต้อง map ตั้งแต่ v6 ขึ้นไป: การเพิ่มแกนสไตล์ทำให้ชุดสาธารณะ
  // ยาว 36 ข้อเท่ากับแถวนักศึกษา v5 เดิม ความยาว rawAnswers จึงแยกวินเทจไม่ได้อีก
  version: "entry.265383287",
  date: "entry.370420129",
  receipt: "entry.1083670918"
},
// ปุ่ม "ทำแบบประเมินความพึงพอใจ" บนหน้าผล — เปิดฟอร์มใน tab ใหม่
// params: prefill จากข้อมูลผู้ทำ (key = ชื่อ field ใน payload, ค่า = entry ID)
// *เลิกใช้แล้ว* — เปลี่ยนไปใช้ microFeedback (บังคับตอบก่อนส่งผล) แทน
// url ว่าง = ปุ่ม/ป็อปอัปไม่แสดง; ใส่ url กลับเมื่อไรก็เปิดใช้ใหม่ได้ทันที
feedback: {
  url: "",
  params: {
    studentid: "entry.1095727791",
    email: "entry.1860979212"
  }
},
// งานสะท้อนคิด (assignment ตัวที่สองใน Canvas) — ปุ่มบนหน้าผลพาไปยังฟอร์มภายนอก
// เช่น Microsoft Forms ของ มช. (ส่งออกเป็น Excel ได้ทันที เหมาะกับการวิเคราะห์)
// params: จับคู่ข้อมูลผลกับรหัส prefill ของฟอร์ม (MS Forms ใช้รูปแบบ rXXXXXXXX)
// url ว่าง = ไม่แสดงปุ่ม — คำถามสะท้อนคิดยังขึ้นบนหน้าผลและกดคัดลอกได้เหมือนเดิม
reflect: {
  url: "https://forms.cloud.microsoft/Pages/ResponsePage.aspx?id=3_GBz1neKUyR2qLf0EqnUbFHRhMYatJPpRAlFIPHozxUM09YMVZNQVlPWUdTOEhPWktVM0dZVkRORiQlQCNjPTEu",
  params: {
    receipt: "r24e9a13a212c49258f18cc8e5de5efee",
    quadrant: "rbebade7353b24aa2ac4fefa93349dbc9",
    placement: "rb02e89fbcb9b427b8e30275a0c96c148",
    discipline: "r6c9fd1aa2bd04c4daee72c881cf9b548",
    // ข้อ 5 — รหัสชุดคำถามสะท้อนคิดที่ระบบเลือกให้คนนี้ (เช่น effort+selfTrust+always)
    // ใส่ตัวเต็มของคำถามไม่ได้ — สามข้อภาษาไทยยาว 2,400-3,000 ตัวอักษรหลัง encode
    // แต่ MS Forms รับ prefill URL ได้ราว 2,000 เท่านั้น ลิงก์จะพังทั้งเส้น
    promptKeys: "r2319ff5bc5004225a71b27e45dc61161",
    lang: ""
  },
  // รายวิชาที่ใช้ฟอร์มของตัวเอง — key คือรหัสรายวิชาใน Canvas (course code)
  // Entaneer Academy (LE-001322): นักศึกษาใช้บัญชี lifelong.cmu.ac.th ฟอร์มหลัก
  // รับเฉพาะบัญชี มช. จึงใช้ฟอร์มสำเนาที่ "ใครก็ตอบได้" และเติมอีเมลให้แทน
  byCourse: {
    "LE-001322": {
      url: "https://forms.cloud.microsoft/Pages/ResponsePage.aspx?id=3_GBz1neKUyR2qLf0EqnUbFHRhMYatJPpRAlFIPHozxUNDhVTURYRTY0UUFZUU9SVFA4MjFUT1dDMyQlQCNjPTEu",
      params: {
        email: "r25e3ad1cc46445d2a832fea1e68a5c07",
        receipt: "r24e9a13a212c49258f18cc8e5de5efee",
        quadrant: "rbebade7353b24aa2ac4fefa93349dbc9",
        placement: "rb02e89fbcb9b427b8e30275a0c96c148",
        discipline: "r6c9fd1aa2bd04c4daee72c881cf9b548",
        promptKeys: "r2319ff5bc5004225a71b27e45dc61161",
        lang: ""
      }
    }
  }
},
// micro-feedback widget บนหน้าผล (ไม่ระบุตัวตนทั้งสองโหมด)
// - โดเมนสาธารณะ: ไม่บังคับตอบ อยู่ท้ายหน้า
// - Canvas: บังคับให้ดาวครบ 3 ข้อก่อนจึงจะกดส่งผลให้ผู้สอนได้ (ช่องแนะนำไม่บังคับ)
// สร้างจาก Google Form ที่มีคำถาม Short answer: rating, fit, useful, note,
// quadrant, lang, version, aud แล้วเติม formUrl + entry ID ด้านล่าง
// formUrl ว่าง = ปิด widget · ช่องที่ยังไม่มี entry ID จะไม่ถูกส่ง
// aud = แหล่งคำตอบ ("canvas" หรือ "public") ไว้แยกกลุ่มตอนวิเคราะห์
microFeedback: {
  formUrl: "https://docs.google.com/forms/d/e/1FAIpQLSf7dnrpxzgSz-_-ruGA2Mt06NGZlEP-1GntWqQWVcVtpJCvpA/formResponse",
  fields: {
    rating: "entry.1545245341",
    fit: "entry.179077316",
    useful: "entry.825188523",
    note: "entry.1063626964",
    quadrant: "entry.158752728",
    lang: "entry.448667513",
    version: "entry.964770858",
    aud: "entry.1655906560"
  }
},
// ข้อความฉบับกระชับสำหรับผู้เรียนใน Canvas — override เฉพาะ key ที่ระบุ
// (key ต้องมีอยู่ใน content/app-content.js → lang) โดเมน public ใช้ฉบับเต็มเสมอ
copyOverrides: {
  th: {
    nameSub: "ใส่ชื่อเล่นก็ได้ เพื่อให้ผลและภาพสรุปเป็นของคุณ",
    dimRoleName: "กลุ่มสาขา",
    dimRoleDesc: "เลือกกลุ่มสาขาที่คุณเรียน เพื่อคำแนะนำตรงสาย",
    dimSkillDesc: "เข้าใจ → ใช้ → สร้าง",
    dimPartnershipDesc: "คุณนำ AI หรือ AI นำคุณ?",
    dimensionsNote: "ผลรวมออกมาเป็น 1 ใน 12 แบบ — 4 รูปแบบด้านล่าง คูณสไตล์อีก 3 ทาง"
  },
  en: {
    nameSub: "A nickname works too — it makes the result and image yours",
    dimRoleName: "Your field",
    dimRoleDesc: "Pick your field of study for guidance that fits it",
    dimSkillDesc: "Understand → Apply → Build",
    dimPartnershipDesc: "Do you lead AI, or does AI lead you?",
    dimensionsNote: "It all adds up to 1 of 12 — the 4 patterns below, each split three ways"
  }
},
// ข้อความเฉพาะรายวิชา — key คือรหัสรายวิชาใน Canvas (course code) ใช้ทับ copyOverrides
// อีกชั้นหลังระบบรู้ว่าเปิดมาจากวิชาไหน (key ต้องมีอยู่ใน lang เหมือน copyOverrides)
// Entaneer Academy (LE-001322) เป็นนักเรียน ม.ปลาย ยังไม่ได้เรียนคณะใด จึงถามสายที่สนใจเรียนต่อ
// disciplineHintPrefix: ข้อความนำหน้ารายชื่อคณะใต้แต่ละกลุ่ม
courseCopy: {
  "LE-001322": {
    disciplineHintPrefix: {th: "คณะที่เกี่ยวข้อง: ", en: "Related faculties: "},
    th: {
      dimRoleName: "สายที่สนใจ",
      dimRoleDesc: "เลือกสายที่อยากเรียนต่อ เพื่อคำแนะนำตรงสาย",
      disciplineStepPill: "เลือกสายที่สนใจ",
      disciplineHead: "คุณสนใจเรียนต่อสายไหน?",
      disciplineSub: "เลือก 1 ข้อที่ใกล้กับสิ่งที่อยากเรียนต่อในมหาวิทยาลัยที่สุด ยังไม่แน่ใจก็เลือกสายที่สนใจตอนนี้ได้ ตัวอย่างระหว่างทำและคำแนะนำท้ายผลจะปรับตามสายนี้",
      disciplineInsightLabel: "🎓 สายที่คุณสนใจ",
      fieldPill: "ลองนึกว่าได้เรียนสายนี้",
      fieldCheckHead: "📌 สถานการณ์ในสายที่คุณสนใจ",
      fieldCheckScoreLabel: "คะแนนสถานการณ์ตามสายที่สนใจ",
      disciplineAdviceHead: "🎓 คำแนะนำสำหรับสายที่คุณสนใจ",
      disciplineAdviceIntro: "อิงจากสายที่คุณสนใจ และรูปแบบการใช้ AI ที่ออกมา"
    },
    en: {
      dimRoleName: "Field you're interested in",
      dimRoleDesc: "Pick the field you'd like to study, for guidance that fits it",
      disciplineStepPill: "Pick a field",
      disciplineHead: "Which field would you like to study at university?",
      disciplineSub: "Pick the one closest to what you'd like to study next. Not sure yet? Pick what interests you now — the examples and the guidance at the end follow it.",
      disciplineInsightLabel: "🎓 Field you're interested in",
      fieldPill: "Imagine you're studying this",
      fieldCheckHead: "📌 Situations in the field you're interested in",
      fieldCheckScoreLabel: "Field scenario score",
      disciplineAdviceHead: "🎓 Guidance for the field you're interested in",
      disciplineAdviceIntro: "Based on the field you're interested in and the AI-use pattern in your result"
    }
  }
}
  };
});
