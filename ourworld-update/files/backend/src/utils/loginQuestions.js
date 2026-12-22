import prisma from "./prisma.js";

// Text answers ignore capitals and extra spaces.
// Date answers ignore everything except digits, so 13/11/2023 = 13-11-2023 = 13112023.
export const norm = (value, type) => {
  const s = String(value ?? "").trim().toLowerCase().replace(/\s+/g, " ");
  return type === "date" ? s.replace(/\D/g, "") : s;
};

// Questions saved from the admin panel win. If none are saved yet, the old
// GIRLFRIEND_SECRET_NAME / GIRLFRIEND_START_DATE settings keep working.
export async function loadLoginQuestions() {
  let saved = null;
  try {
    saved = (await prisma.siteContent.findUnique({ where: { key: "loginQuestions" } }))?.value;
  } catch {
    // the SiteContent table does not exist yet (run: npx prisma db push)
  }

  if (Array.isArray(saved)) {
    const rows = saved
      .map((q, i) => ({
        id: String(q?.id || `q${i}`),
        question: String(q?.question ?? "").trim(),
        answer: String(q?.answer ?? "").trim(),
        type: q?.type === "date" ? "date" : "text",
      }))
      .filter((q) => q.question && norm(q.answer, q.type));
    if (rows.length) return rows;
  }

  const name = (process.env.GIRLFRIEND_SECRET_NAME || "").trim();
  const date = (process.env.GIRLFRIEND_START_DATE || "").trim();
  const rows = [];
  if (name) rows.push({ id: "name", question: "Your special name", answer: name, type: "text" });
  if (norm(date, "date")) rows.push({ id: "date", question: "Our date, DDMMYYYY", answer: date, type: "date" });
  return rows;
}
