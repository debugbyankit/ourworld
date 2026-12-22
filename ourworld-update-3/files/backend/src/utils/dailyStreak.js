// Which days count toward the streak, and how long the current run is.
//   rule "either": a photo from either of you counts
//   rule "both":   both of you must upload that day
//   rule "her":    only her photo counts
// rows: [{ day: "2026-12-22", role: "admin" | "girlfriend" }]

export const prevDay = (day) => {
  const t = new Date(`${day}T00:00:00Z`);
  t.setUTCDate(t.getUTCDate() - 1);
  return t.toISOString().slice(0, 10);
};

export function streaks(rows, rule, today) {
  const byDay = new Map();
  for (const r of rows) {
    if (!byDay.has(r.day)) byDay.set(r.day, new Set());
    byDay.get(r.day).add(r.role);
  }

  const counts = (d) => {
    const s = byDay.get(d);
    if (!s) return false;
    if (rule === "both") return s.has("admin") && s.has("girlfriend");
    if (rule === "her") return s.has("girlfriend");
    return s.size > 0;
  };

  // The run stays alive all day: if today isn't done yet, count back from yesterday.
  let d = counts(today) ? today : prevDay(today);
  let current = 0;
  while (counts(d)) { current++; d = prevDay(d); }

  let best = 0, run = 0, last = null;
  for (const day of [...byDay.keys()].filter(counts).sort()) {
    run = last && prevDay(day) === last ? run + 1 : 1;
    if (run > best) best = run;
    last = day;
  }

  const week = [];
  for (let i = 0, day = today; i < 7; i++, day = prevDay(day)) week.unshift({ day, counted: counts(day) });

  return { current, best, todayCounted: counts(today), week };
}
