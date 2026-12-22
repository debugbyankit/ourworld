// Run from your project folder (the one that contains backend/ and frontend/):
//   node /path/to/ourworld-update/apply.cjs
const fs = require("fs");
const path = require("path");

const root = process.cwd();
const filesDir = path.join(__dirname, "files");
const backupDir = path.join(root, ".backup-before-update");

for (const need of ["backend/src/index.js", "frontend/src/App.jsx", "backend/prisma/schema.prisma"]) {
  if (!fs.existsSync(path.join(root, need))) {
    console.error(`Can't find ${need}. Run this from your ourworld folder.`);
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

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]
  );
}

// 1. Copy the new and replaced files
for (const file of walk(filesDir)) {
  const rel = path.relative(filesDir, file);
  backup(rel);
  fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
  fs.copyFileSync(file, path.join(root, rel));
  console.log("wrote   ", rel);
}

// 2. Small edits to files we don't replace
function patch(rel, label, fn) {
  const p = path.join(root, rel);
  const before = fs.readFileSync(p, "utf8");
  const after = fn(before);
  if (after === before) return console.log("skipped ", label, "(already done or spot not found)");
  backup(rel);
  fs.writeFileSync(p, after);
  console.log("patched ", label);
}

patch("backend/src/index.js", "index.js import", (s) =>
  s.includes("routes/content.js") ? s
    : s.replace('import adminDiaryRoutes from "./routes/adminDiary.js";',
        'import adminDiaryRoutes from "./routes/adminDiary.js";\nimport contentRoutes from "./routes/content.js";'));

patch("backend/src/index.js", "index.js route", (s) =>
  s.includes('"/api/content"') ? s
    : s.replace('app.use("/api", routes);', 'app.use("/api/content", contentRoutes);\napp.use("/api", routes);'));

patch("frontend/src/App.jsx", "App.jsx import", (s) =>
  s.includes("AdminContent") ? s
    : s.replace('import AdminDashboard from "./pages/AdminDashboard";',
        'import AdminDashboard from "./pages/AdminDashboard";\nimport AdminContent from "./pages/AdminContent";'));

patch("frontend/src/App.jsx", "App.jsx route", (s) =>
  s.includes('path="/admin/content"') ? s
    : s.replace('<Route path="/admin" element={<ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>} />',
        '<Route path="/admin" element={<ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>} />\n        <Route path="/admin/content" element={<ProtectedRoute role="admin"><AdminContent /></ProtectedRoute>} />'));

patch("backend/prisma/schema.prisma", "schema.prisma", (s) =>
  /model\s+SiteContent\b/.test(s) ? s
    : s.replace(/\s*$/, "\n") + "\nmodel SiteContent {\n  key       String   @id\n  value     Json\n  updatedAt DateTime @updatedAt\n}\n");

console.log("\nDone. Originals are saved in .backup-before-update/");
console.log("Next: cd backend && npx prisma db push && npx prisma generate");
