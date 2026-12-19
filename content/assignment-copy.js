// ข้อความของหน้า assignment.html (วิธีทำงาน 13 ขั้นตอน) — แก้ที่นี่ที่เดียว
// หน้าเว็บโหลดไฟล์นี้เป็น global ส่วน tools/canvas-snippet.js require เข้าไปใช้
// จึงไม่ต้องแกะ dictionary ออกจาก HTML ด้วย eval
//
// ชื่อปุ่มที่นักศึกษาต้องหาบนจอ ครอบด้วย {ui:…} — มีเทสต์ตรวจว่าทุกชื่อยังมี
// อยู่จริงใน content/app-content.js → lang.th / lang.en
(function(root, factory) {
  const copy = factory();
  if (typeof module === 'object' && module.exports) module.exports = copy;
  root.AISTYLE_ASSIGNMENT_COPY = copy;
})(typeof globalThis !== 'undefined' ? globalThis : this, function() {
  return {
th: {
  back: "← กลับไปหน้าแบบประเมิน",
  /* ฉบับย่อสำหรับวางเป็นคำอธิบายงานใน Canvas — เอาเฉพาะจุดที่ต้องกด
     รายละเอียดทีละขั้น ภาพประกอบ และตารางแก้ปัญหา อยู่ในหน้าเต็มที่ลิงก์ไว้ */
  brief: {
    head: "ต้องทำอะไรบ้าง",
    lead: "สองช่วงต่อกัน รวมประมาณ 25–35 นาที ทำจบในครั้งเดียวได้",
    part1: "ช่วงที่ 1 · ในแอป — 10–12 นาที",
    part2: "ช่วงที่ 2 · ในฟอร์มสะท้อนคิด — 15–20 นาที",
    steps1: [
      "เปิดแอปจากลิงก์ในหน้านี้ — ต้องกดจากใน Canvas เท่านั้น",
      "ใส่ชื่อ แล้วเลือกกลุ่มสาขาให้ตรงกับคณะที่เรียนจริง (นักเรียน ม.ปลาย: เลือกสายที่สนใจเรียนต่อ)",
      "ตอบ 42 ข้อ ตามที่ทำจริง ไม่ใช่ตามที่ควรจะเป็น",
      "อ่านหน้าผล แล้วในการ์ดคำถามสะท้อนคิด กด {ui:คัดลอกไปตอบในฟอร์ม}",
      "ให้ดาวครบ 3 ข้อในกล่องให้คะแนน — ไม่ครบ ปุ่มส่งจะกดไม่ได้",
      "กด {ui:📤 ส่งผลให้ผู้สอน} แล้วแคปรหัสยืนยัน 8 ตัวเก็บไว้ หรือกด {ui:💾 ดาวน์โหลดภาพยืนยัน}"
    ],
    steps2: [
      "กด {ui:เปิดแบบสะท้อนคิด →} ในกล่องเดียวกัน — ช่องแรก ๆ เติมมาให้แล้ว อย่าแก้",
      "วางคำถามที่คัดลอกไว้ แล้วเขียนคำตอบต่อท้ายแต่ละข้อ",
      "ตอบคำถามข้อสุดท้าย — ให้เวลากับข้อนี้มากที่สุด",
      "กดส่งฟอร์ม แล้วเก็บหน้ายืนยันไว้"
    ],
    gradeHead: "คะแนนมาจากอะไร",
    grade: "ไม่มีคำตอบถูกผิด และไม่ได้ให้คะแนนตามระดับที่ได้ · ช่วงที่ 1 ให้จากการทำครบและกดส่ง · ช่วงที่ 2 ให้จากความตรงไปตรงมาและความเฉพาะเจาะจง คำตอบกว้าง ๆ ที่ใครก็เขียนได้จะได้น้อยกว่าคำตอบสั้น ๆ ที่เป็นเรื่องของคุณจริง",
    moreHead: "ติดตรงไหน หรืออยากดูละเอียด",
    moreText: "เปิดหน้าวิธีทำงานฉบับเต็ม — มีทีละขั้นพร้อมภาพ และตารางอาการที่เจอบ่อยกับวิธีแก้",
    moreLabel: "วิธีทำงาน AiStyle ฉบับเต็ม",
    moreUrl: "https://ai-literacy-th.vercel.app/assignment.html"
  },

  // ขึ้นเฉพาะในฉบับ Canvas (docs/canvas-paste.html) — assignment.html ไม่แสดง
  shotLabel: "ใส่รูปหน้าจอตรงนี้",
  title: "วิธีทำงาน AiStyle",
  lead: "งานนี้มี 2 ช่วงต่อกัน รวมประมาณ 25–35 นาที ทำจบในครั้งเดียวได้ อ่านหน้านี้ให้จบก่อนเริ่ม จะได้ไม่ต้องย้อนกลับมาทำใหม่",
  half1Tag: "ช่วงที่ 1", half1Head: "ทำแบบประเมินในแอป", half1Time: "10–12 นาที · 42 ข้อ",
  half2Tag: "ช่วงที่ 2", half2Head: "เขียนสะท้อนคิดใน MS Form", half2Time: "15–20 นาที",

  gradeHead: "⚠️ คะแนนมาจากอะไร — อ่านก่อน",
  grade1: "ไม่มีคำตอบถูกหรือผิด และคะแนนไม่ได้ให้ตามระดับที่คุณได้",
  grade2: "ช่วงที่ 1 ให้คะแนนจากการทำครบและกดส่ง · ช่วงที่ 2 ให้คะแนนจากความตรงไปตรงมาและความเฉพาะเจาะจง ไม่ใช่ความสวยงามของภาษา",
  grade3: "คำตอบกว้าง ๆ แบบที่ใครก็เขียนได้ (หรือให้ AI เขียนให้) จะได้คะแนนน้อยกว่าคำตอบสั้น ๆ ที่เป็นเรื่องของคุณจริง",

  phase1Head: "ช่วงที่ 1 · ทำแบบประเมินและส่งผล",
  phase1Sub: "ตั้งแต่เปิดแอป จนได้รหัสยืนยันมาเก็บไว้",
  phase2Head: "ช่วงที่ 2 · ส่งงานสะท้อนคิด",
  phase2Sub: "ใช้รหัสยืนยันจากช่วงที่ 1 — ทำต่อได้เลยจากหน้าผล",

  steps1: [
    {h: "เปิดแอปจากลิงก์ในหน้า assignment",
     p: "จะเปิดในแท็บใหม่",
     warn: "ต้องเข้าจาก Canvas เท่านั้น ถ้าเปิดลิงก์จากที่อื่นจะเจอหน้า “กรุณาเข้าผ่าน Canvas” เพราะระบบใช้ Canvas ยืนยันว่าคุณเป็นนักศึกษาในวิชานี้"},
    {h: "กด {ui:เริ่มทำแบบประเมิน →} แล้วใส่ชื่อ",
     p: "ชื่อไม่บังคับ ใส่ไว้เพื่อให้ผลและภาพที่ดาวน์โหลดเป็นของคุณ · ถ้ามีช่อง {ui:รหัสนักศึกษา} ให้กรอกให้ถูกต้อง"},
    {h: "เลือกกลุ่มสาขาที่คุณเรียน",
     shot: "หน้าเลือกกลุ่มสาขา เห็นปุ่มครบทั้ง 6 กลุ่ม",
     p: "หน้า {ui:คุณเรียนอยู่กลุ่มสาขาใด?} เลือกให้ตรงกับคณะที่เรียนจริง",
     p2: "นักเรียน ม.ปลาย (Entaneer Academy) หน้านี้จะถามว่า “คุณสนใจเรียนต่อสายไหน?” ให้เลือกสายที่อยากเรียนต่อในมหาวิทยาลัย ยังไม่แน่ใจก็เลือกสายที่สนใจตอนนี้ได้",
     chips: ["สุขภาพและการแพทย์","วิศวกรรมและเทคโนโลยีดิจิทัล","วิทยาศาสตร์และเกษตร","ธุรกิจ เศรษฐศาสตร์ และนโยบาย","มนุษยศาสตร์ สังคมศาสตร์ และการศึกษา","ศิลปะและการออกแบบ"],
     note: "ข้อนี้สำคัญกว่าที่คิด เพราะเปลี่ยนตัวอย่างใต้คำถามทุกข้อ เพิ่มชุดสถานการณ์ในสาขาของคุณอีก 6 ข้อ และเปลี่ยนคำแนะนำท้ายผล เลือกผิดกลุ่มผลจะอ่านไม่ตรงตัว"},
    {h: "ตอบ 42 ข้อ",
     shot: "การ์ดคำถามหนึ่งข้อ เห็นสเกล 1–5 กับ label ใต้เลข 1 · 3 · 5",
     p: "แตะสเกล 1–5 แนวนอน (บนคอมพิวเตอร์กดคีย์ 1–5 ได้) ระบบเลื่อนข้อให้เอง",
     note: "ตอบตามที่คุณทำจริง ไม่ใช่ตามที่ควรจะเป็น — ตอบให้ดูดีแล้วผลจะสวย แต่ไม่มีประโยชน์กับตัวเอง"},
    {h: "อ่านหน้าผลให้ครบก่อนกดอะไร",
     shot: "หัวหน้าผล เห็นการ์ดรูปแบบการใช้ AI และคำอธิบายว่าตัวเลขไม่ใช่คะแนนสอบ",
     p: "โดยเฉพาะสามการ์ดนี้:",
     list: ["🎓 ถ้าวันนี้ไม่มี AI — อะไรจะเหลืออยู่กับคุณเมื่อไม่มีเครื่องมือ",
            "📌 สถานการณ์ในสาขาที่คุณเรียน",
            "🪞 คนอื่นมองคุณอย่างไร — ผลแบบนี้ อาจารย์และคนที่รับเข้าทำงานอ่านออกมาเป็นอะไร"]},
    {h: "กด {ui:คัดลอกไปตอบในฟอร์ม} ในการ์ด ✍️ คำถามสะท้อนคิดของคุณ",
     p: "สิ่งที่คัดลอกมาจะเป็นโครงพร้อมใช้ — คำถามแต่ละข้อมีบรรทัด คำตอบ: รอให้เขียนต่ออยู่แล้ว",
     note: "คำถามของแต่ละคนไม่เหมือนกัน ระบบเลือกจากด้านที่คะแนนของคุณยังต่ำ ลอกของเพื่อนไม่ได้ และถ้าลอกมาก็จะตอบไม่ได้ เพราะไม่ใช่เรื่องของตัวเอง"},
    {h: "ให้ดาวครบ 3 ข้อในกล่องให้คะแนน",
     shot: "กล่องให้คะแนน ตอนที่ดาวยังไม่ครบและปุ่มส่งยังกดไม่ได้",
     p: "{ui:ให้คะแนนแบบประเมินนี้} · {ui:ผลที่ได้ตรงกับตัวคุณแค่ไหน} · {ui:คำแนะนำที่ได้มีประโยชน์กับคุณแค่ไหน}",
     note: "ส่วน “อยากบอกอะไรเพิ่มเติมไหม” ไม่บังคับ · ถ้ายังให้ดาวไม่ครบ ปุ่มส่งจะกดไม่ได้"},
    {h: "กด {ui:📤 ส่งผลให้ผู้สอน} แล้วเก็บรหัสยืนยัน",
     shot: "กล่องรหัสยืนยันสีเขียว เห็นรหัส 8 ตัวอักษรชัด ๆ — รูปที่สำคัญที่สุด",
     p: "จะขึ้นกล่อง “✅ ส่งผลให้ผู้สอนเรียบร้อยแล้ว” พร้อม <b>รหัสยืนยัน 8 ตัวอักษร</b>",
     p2: "📸 แคปหน้าจอกล่องนี้ หรือกด {ui:💾 ดาวน์โหลดภาพยืนยัน} เก็บไว้เป็นหลักฐาน",
     warn: "รหัสยืนยันมีหลังกดส่งเท่านั้น ก่อนกดส่งยังไม่มี — หาไม่เจอไม่ใช่ความผิดพลาด"}
  ],

  steps2: [
    {h: "กด {ui:เปิดแบบสะท้อนคิด →} ในกล่องยืนยันเดียวกัน",
     shot: "MS Form ที่เพิ่งเปิด เห็นว่าช่องแรก ๆ มีค่าเติมมาให้แล้ว",
     p: "ฟอร์มจะเปิดขึ้นโดยกรอก <b>ช่องแรก ๆ</b> มาให้อัตโนมัติ — รหัสยืนยัน · รูปแบบการใช้ AI · ระดับทักษะ · กลุ่มสาขา · รหัสชุดคำถาม (ฟอร์มของ Entaneer Academy มีช่องอีเมลเพิ่มเป็นข้อแรก รวม 6 ช่อง) อย่าแก้อย่าลบช่องเหล่านี้",
     p2: "ช่องรหัสชุดคำถามจะหน้าตาเป็นรหัสแปลก ๆ เช่น effort+selfTrust+always — ถูกแล้ว มันไม่ใช่ตัวคำถาม ปล่อยไว้อย่างนั้น",
     note: "ถ้าปิดหน้าผลไปแล้ว: เปิดลิงก์ฟอร์มในหน้า assignment แล้วพิมพ์รหัสยืนยันจากที่แคปไว้เอง ช่องอื่นเว้นว่างได้"},
    {h: "ตอบคำถามสามข้อที่คัดลอกไว้",
     p: "หาข้อที่ให้เขียนคำตอบ วางสิ่งที่คัดลอกมา แล้วพิมพ์ต่อท้ายคำว่า คำตอบ: ของแต่ละข้อ",
     note: "เขียนเท่าที่คุณคิดจริง ๆ สั้นแต่เฉพาะเจาะจง ดีกว่ายาวแต่กว้าง"},
    {h: "ตอบข้อสุดท้าย — หัวใจของงาน",
     p2: "ไม่ต้องคิดขึ้นใหม่จากหน้าว่าง — ย้อนไปดูหน้าผลของคุณก่อน การ์ด {ui:🎓 ถ้าวันนี้ไม่มี AI} ด้านที่คะแนนต่ำสุดคือสิ่งที่ AI ทำแทนคุณไปแล้ว และการ์ด {ui:🎓 คำแนะนำสำหรับสายของคุณ} — <b>เลือกจากตรงนั้น ไม่ใช่จากสิ่งที่ฟังดูดี</b>",
     bigq: true,
     note: "ให้เวลากับข้อนี้มากที่สุด · ❌ ยังไม่ผ่าน: “จะฝึกคิดวิเคราะห์ให้มากขึ้น ไม่พึ่ง AI มากเกินไป” · ✅ ผ่าน: “เขียนเหตุผลว่าทำไมข้อมูลชุดนี้เหมาะกับวิธีวิเคราะห์ที่เลือก ลงสมุดก่อนเปิด AI ทุกครั้ง · ทุกครั้งที่ได้ข้อมูลชุดใหม่ อย่างน้อยสัปดาห์ละ 1 ครั้ง · รู้ว่าทำได้เมื่ออาจารย์ถามว่าทำไมไม่ใช้วิธีอื่น แล้วตอบได้โดยไม่เปิดโน้ต”"},
    {h: "กดส่งฟอร์ม",
     p: "เก็บหน้ายืนยันของฟอร์มไว้ด้วย"}
  ],

  bigqLabel: "คำถามข้อสุดท้าย",
  bigqQ: "อีกไม่กี่ปีตอนคุณเรียนจบ อะไรคือสิ่งที่คุณทำได้ซึ่ง AI ทำแทนไม่ได้",
  bigqHow: "เขียนมาหนึ่งอย่างที่จะเริ่มสร้างในเทอมนี้ บอกให้ชัดว่า จะทำอะไร · สัปดาห์ละกี่ครั้ง · จะรู้ได้อย่างไรว่าทำได้จริงแล้ว (ไม่ใช่แค่รู้สึกว่าทำได้)",

  troubleHead: "ติดปัญหา",
  troubleCol1: "อาการ", troubleCol2: "ทำยังไง",
  trouble: [
    ["เจอหน้า “กรุณาเข้าผ่าน Canvas”", "เปิดลิงก์ตรงจากที่อื่น ให้กลับไปเปิดจากหน้า assignment ใน Canvas"],
    ["หารหัสยืนยันไม่เจอ", "ยังไม่ได้กด “📤 ส่งผลให้ผู้สอน” — รหัสมีหลังกดส่งเท่านั้น"],
    ["กดปุ่มส่งไม่ได้", "ยังให้ดาวไม่ครบ 3 ข้อในกล่องให้คะแนน"],
    ["ไม่เห็นปุ่ม “เปิดแบบสะท้อนคิด”", "เปิดลิงก์ฟอร์มจากหน้า assignment แล้วพิมพ์รหัสเอง"],
    ["ปิดหน้าผลไปแล้ว ยังไม่ได้จดรหัส", "ทำใหม่แล้วกดส่งอีกครั้ง จะได้รหัสใหม่ ใช้รหัสล่าสุด"],
    ["เลือกกลุ่มสาขาผิด", "ทำใหม่ได้ และใช้รหัสล่าสุดในฟอร์ม"]
  ],

  footNote: "เขียนเป็นภาษาไทยหรืออังกฤษก็ได้ ไม่มีกำหนดความยาวขั้นต่ำ — ขอแค่ชัดพอที่คนอ่านจะรู้ว่าคุณจะทำอะไรจริง ๆ · คำตอบของคุณผู้สอนอ่าน ไม่เผยแพร่ และไม่นำไปเทียบกับเพื่อนในชั้น · ผลถูกส่งพร้อมอีเมลที่ Canvas ยืนยันแล้ว ส่วนคะแนนดาวส่งแบบไม่ระบุตัวตน แยกจากผลประเมิน"
},
en: {
  back: "← Back to the assessment",
  /* Short version for the Canvas assignment description — only the points
     where the student has to press something. The step-by-step walkthrough,
     the screenshots and the troubleshooting table live on the linked page. */
  brief: {
    head: "What you have to do",
    lead: "Two parts, about 25–35 minutes in all. You can finish both in one sitting.",
    part1: "Part 1 · In the app — 10–12 min",
    part2: "Part 2 · In the reflection form — 15–20 min",
    steps1: [
      "Open the app from the link on this page — it has to be opened from inside Canvas",
      "Enter your name, then pick the field group your faculty belongs to (high-school students: pick the field you want to study)",
      "Answer 42 items, the way you actually work rather than the way you think you should",
      "Read the result, then press {ui:Copy these to answer in the form} in the reflection-questions card",
      "Rate all three feedback questions — the submit button stays disabled until you do",
      "Press {ui:📤 Send results to instructor} and screenshot the 8-character code, or press {ui:💾 Download receipt image}"
    ],
    steps2: [
      "Press {ui:Open the reflection form →} in that same box — the first few fields are filled in for you, leave them alone",
      "Paste the questions you copied, then write your answer under each one",
      "Answer the last question — give this one the most time",
      "Submit the form and keep its confirmation page"
    ],
    gradeHead: "What you are marked on",
    grade: "There are no right answers, and your mark does not depend on the level you land on. Part 1 is marked on completing and submitting. Part 2 is marked on honesty and specificity — a general answer anyone could have written scores lower than a short one that is clearly about you.",
    moreHead: "Stuck, or want the detail",
    moreText: "Open the full walkthrough — every step with screenshots, and a table of the common problems and what to do about them.",
    moreLabel: "The full AiStyle walkthrough",
    moreUrl: "https://ai-literacy-th.vercel.app/assignment.html"
  },

  shotLabel: "Screenshot goes here",
  title: "How to do the AiStyle assignment",
  lead: "Two parts, about 25–30 minutes in total. You can finish both in one sitting. Read this page before you start so you don't have to redo anything.",
  half1Tag: "Part 1", half1Head: "The assessment in the app", half1Time: "8–10 min · 36 items",
  half2Tag: "Part 2", half2Head: "A written reflection in MS Forms", half2Time: "15–20 min",

  gradeHead: "⚠️ What you are marked on — read first",
  grade1: "There are no right answers, and your mark does not depend on the level you land on.",
  grade2: "Part 1 is marked on completing and submitting. Part 2 is marked on honesty and specificity, not on polished writing.",
  grade3: "A general answer anyone could have written (or had AI write) scores lower than a short one that is clearly about you.",

  phase1Head: "Part 1 · Take the assessment and submit",
  phase1Sub: "From opening the app to holding your confirmation code",
  phase2Head: "Part 2 · Submit the reflection",
  phase2Sub: "Uses the code from Part 1 — carry straight on from the result page",

  steps1: [
    {h: "Open the app from the link on the assignment page",
     p: "It opens in a new tab.",
     warn: "You must enter from Canvas. Opening the link anywhere else shows “Please open this from Canvas”, because Canvas is what verifies you are in this course."},
    {h: "Press {ui:Start the assessment →} and add your name",
     p: "Your name is optional — it makes the result and the downloadable image yours. If a {ui:Student ID} field appears, fill it in correctly."},
    {h: "Pick the field group you study in",
     shot: "The field-group screen with all six buttons visible",
     p: "On {ui:Which field are you studying?}, choose the group your faculty belongs to.",
     p2: "High-school students (Entaneer Academy) see “Which field would you like to study at university?” instead — pick the field you want to study next. Not sure yet? Pick what interests you now.",
     chips: ["Health & Medicine","Engineering & Digital Technology","Science & Agriculture","Business, Economics & Policy","Humanities, Social Sciences & Education","Art & Design"],
     note: "This matters more than it looks: it changes the example under every question, adds six scenarios from your own field, and changes the advice at the end. Pick the wrong group and the result reads off-target."},
    {h: "Answer 36 items",
     shot: "One question card, showing the 1-5 scale and the labels under 1, 3 and 5",
     p: "Tap the 1–5 scale (keys 1–5 work on a computer); it advances itself.",
     note: "Answer how you actually work, not how you think you should — answering to look good gives you a flattering result and nothing useful."},
    {h: "Read the whole result before pressing anything",
     shot: "The top of the result page: the pattern card and the note that the numbers are not a test score",
     p: "Especially these three cards:",
     list: ["🎓 If AI were switched off today — what would still be yours",
            "📌 Situations in your field of study",
            "🪞 How other people see you — how a result like this reads to a teacher and to someone hiring"]},
    {h: "Press {ui:Copy these to answer in the form} in the ✍️ Your reflection questions card",
     p: "What you copy is a ready-made skeleton — each question with an “Answer:” line under it, waiting to be filled in.",
     note: "Everyone's questions differ — they come from your own lowest dimensions. You can't use a classmate's, and if you did you couldn't answer them, because they aren't about you."},
    {h: "Rate all three feedback questions",
     shot: "The rating box while the stars are incomplete and the send button is still disabled",
     p: "{ui:Rate this assessment} · {ui:How well did the result fit you?} · {ui:How useful were the recommendations?}",
     note: "The open comment is optional. The submit button stays disabled until all three are rated."},
    {h: "Press {ui:📤 Send results to instructor} and keep your code",
     shot: "The green confirmation box with the 8-character code clearly readable — the most important one",
     p: "A box appears saying “Sent to your instructor”, with an <b>8-character confirmation code</b>.",
     p2: "📸 Screenshot it, or press {ui:💾 Download receipt image}.",
     warn: "The code only exists after you submit. Not finding it beforehand is not a mistake."}
  ],

  steps2: [
    {h: "Press {ui:Open the reflection form →} in that same box",
     shot: "The MS Form just after it opens, with the first few fields already filled in",
     p: "The form opens with <b>the first few fields</b> already filled in — your code, usage pattern, skill level, field group and question-set code (the Entaneer Academy form also has your email as the first field, six in all). Do not edit or clear any of them.",
     p2: "The question-set field looks like an odd code, e.g. effort+selfTrust+always. That is correct — it is not the questions themselves. Leave it as it is.",
     note: "If you closed the page: open the form link on the assignment page and type your code in. The other fields can stay empty."},
    {h: "Answer the three questions you copied",
     p: "Find the question that asks for your answers, paste what you copied, then type after each “Answer:” line.",
     note: "Write what you actually think. Short and specific beats long and vague."},
    {h: "Answer the last question — the heart of the assignment",
     p2: "You do not have to invent this from nothing — go back to your own result. The {ui:🎓 If AI were switched off today} card: the lowest bar is what AI has taken over for you. And the {ui:🎓 Guidance for your field} card. <b>Pick from there, not from what sounds impressive.</b>",
     bigq: true,
     note: "Give this one the most time. · ❌ Not enough: “I will practise critical thinking more and rely on AI less.” · ✅ Enough: “Write down why this data set suits the analysis method I picked, in my notebook, before opening AI · every time new data comes in, at least once a week · I will know when my supervisor asks why not another method and I can answer without opening my notes.”"},
    {h: "Submit the form",
     p: "Keep its confirmation page too."}
  ],

  bigqLabel: "The last question",
  bigqQ: "In a few years, when you graduate, what will you be able to do that AI cannot do for you?",
  bigqHow: "Name one thing you will start building this term: what exactly you will do, how often, and how you will know you can actually do it — not just feel that you can.",

  troubleHead: "If something goes wrong",
  troubleCol1: "What you see", troubleCol2: "What to do",
  trouble: [
    ["“Please open this from Canvas”", "You opened the link directly — go back and open it from the assignment page in Canvas"],
    ["Can't find the confirmation code", "You haven't pressed “Send results to instructor” yet — the code only exists after that"],
    ["The submit button won't press", "You haven't rated all three feedback questions"],
    ["No “Open the reflection form” button", "Open the form link from the assignment page and type your code in"],
    ["Closed the page without the code", "Take it again and submit — you'll get a new code; use the latest one"],
    ["Picked the wrong field group", "Take it again, and use the latest code in the form"]
  ],

  footNote: "Write in Thai or English. There is no minimum length — just be specific enough that a reader knows what you will actually do. Your answers are read by your instructor, not published, and not compared with your classmates. Your result is sent with the email Canvas verified; the star ratings are sent anonymously, separately from your result."
}
};
});
