// Run from your project folder (the one that contains backend/ and frontend/):
//   node ourworld-update-3/apply.cjs
const fs = require("fs");
const path = require("path");

const root = process.cwd();
const filesDir = path.join(__dirname, "files");
const backupDir = path.join(root, ".backup-before-update");

for (const need of [
  "backend/src/index.js",
  "backend/src/routes/content.js",
  "backend/prisma/schema.prisma",
  "frontend/src/App.jsx",
  "frontend/src/pages/CustomPage.jsx",
  "frontend/src/components/Navbar.jsx",
]) {
  if (!fs.existsSync(path.join(root, need))) {
    console.error(`Can't find ${need}. Run this from your ourworld folder, after applying updates 1 and 2.`);
    process.exit(1);
  }
}

function backup(rel) {
  const from = path.join(root, rel);
  const to = path.join(backupDir, rel);
  if (fs.existsSync(from) && !fs.existsSync(to)) {
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.copyFileSync(from, to);
  }
}
const walk = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]);

for (const file of walk(filesDir)) {
  const rel = path.relative(filesDir, file);
  backup(rel);
  fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
  fs.copyFileSync(file, path.join(root, rel));
  console.log("wrote   ", rel);
}

let problems = 0;
function patch(rel, label, check, fn) {
  const p = path.join(root, rel);
  const text = fs.readFileSync(p, "utf8");
  if (check(text)) return console.log("skipped ", label, "(already done)");
  const out = fn(text);
  if (out === text) {
    problems++;
    return console.log("MISSING ", label, "(could not find the spot)");
  }
  backup(rel);
  fs.writeFileSync(p, out);
  console.log("patched ", label);
}
const after = (anchor, add) => (s) => s.replace(anchor, anchor + add);

const I = "backend/src/index.js";
patch(I, "index.js import", (s) => s.includes("routes/daily.js"),
  after('import contentRoutes from "./routes/content.js";', '\nimport dailyRoutes from "./routes/daily.js";'));
patch(I, "index.js route", (s) => s.includes('"/api/daily"'), (s) =>
  s.includes('app.use("/api/content", contentRoutes);')
    ? s.replace('app.use("/api/content", contentRoutes);', 'app.use("/api/content", contentRoutes);\napp.use("/api/daily", dailyRoutes);')
    : s.replace('app.use("/api", routes);', 'app.use("/api/daily", dailyRoutes);\napp.use("/api", routes);'));

patch("backend/prisma/schema.prisma", "schema.prisma", (s) => /model\s+DailyPhoto\b/.test(s), (s) =>
  s.replace(/\s*$/, "\n") + `
model DailyPhoto {
  id        String   @id @default(cuid())
  day       String
  role      String
  caption   String?
  image     Bytes
  thumb     Bytes
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@unique([day, role])
}

model DailyTick {
  id        String   @id @default(cuid())
  day       String
  taskId    String
  role      String
  createdAt DateTime @default(now())

  @@unique([day, taskId, role])
}
`);

patch("frontend/src/App.jsx", "App: import", (s) => s.includes("DailyPage"),
  after('import NotFoundPage from "./pages/NotFoundPage";', '\nimport DailyPage from "./pages/DailyPage";'));
patch("frontend/src/App.jsx", "App: route", (s) => s.includes('path="/daily"'),
  after('<Route path="/streak" element={<ProtectedRoute><StreakPage /></ProtectedRoute>} />',
    '\n        <Route path="/daily" element={<ProtectedRoute><DailyPage /></ProtectedRoute>} />'));

patch("frontend/src/components/Navbar.jsx", "Navbar: fallback button", (s) => s.includes('label: "Daily"'),
  after('{ to: "/music", icon: "Music2", label: "Music", area: "main" },',
    '\n  { to: "/daily", icon: "Flame", label: "Daily", area: "main" },'));

console.log("\nDone. Originals are saved in .backup-before-update/");
if (problems) console.log(`${problems} edit(s) could not be applied automatically: send me the lines above marked MISSING.`);
console.log("Next: cd backend && npx prisma db push && npx prisma generate");
