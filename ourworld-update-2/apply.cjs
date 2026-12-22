// Run from your project folder (the one that contains backend/ and frontend/):
//   node ourworld-update-2/apply.cjs
const fs = require("fs");
const path = require("path");

const root = process.cwd();
const filesDir = path.join(__dirname, "files");
const backupDir = path.join(root, ".backup-before-update");

for (const need of [
  "backend/src/index.js",
  "frontend/src/App.jsx",
  "frontend/src/pages/GirlfriendHome.jsx",
  "frontend/src/pages/AdminDashboard.jsx",
  "frontend/src/hooks/useContent.js",
]) {
  if (!fs.existsSync(path.join(root, need))) {
    console.error(`Can't find ${need}. Run this from your ourworld folder, after applying the first update.`);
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
  const before = fs.readFileSync(p, "utf8");
  if (before.includes(check)) return console.log("skipped ", label, "(already done)");
  const after = fn(before);
  if (after === before) {
    problems++;
    return console.log("MISSING ", label, "(could not find the spot, see the notes below)");
  }
  backup(rel);
  fs.writeFileSync(p, after);
  console.log("patched ", label);
}
const after = (anchor, add) => (s) => s.replace(anchor, anchor + add);
const before = (anchor, add) => (s) => s.replace(anchor, add + anchor);

// Home page: wallpaper, editable headline lines
const H = "frontend/src/pages/GirlfriendHome.jsx";
patch(H, "home: imports", 'import Wallpaper from "../components/Wallpaper"',
  after('import FunCorner from "../components/FunCorner";',
    '\nimport Wallpaper from "../components/Wallpaper";\nimport { useContent } from "../hooks/useContent";\nimport "./HomeTheme.css";'));
patch(H, "home: headline lines", "const HERO = ",
  after("const [lineIndex, setLineIndex] = useState(0);",
    '\n  const savedLines = useContent("heroLines", null);\n  const editedLines = Array.isArray(savedLines) ? savedLines.map((l) => l && l.text).filter(Boolean) : [];\n  const HERO = editedLines.length ? editedLines : HERO_LINES;'));
patch(H, "home: line timer", "setLineIndex((i) => i + 1)",
  (s) => s.replace("setLineIndex((i) => (i + 1) % HERO_LINES.length)", "setLineIndex((i) => i + 1)"));
patch(H, "home: line text", "HERO[lineIndex % HERO.length]",
  (s) => s.replace("{HERO_LINES[lineIndex]}", "{HERO[lineIndex % HERO.length]}"));
patch(H, "home: wallpaper", "<Wallpaper petals={false}",
  after('<div className="home-page">', "\n      <Wallpaper petals={false} layer={-1} />"));

// Routes: /p/:slug for pages made in the admin panel
const A = "frontend/src/App.jsx";
patch(A, "App: import", "CustomPage",
  after('import NotFoundPage from "./pages/NotFoundPage";', '\nimport CustomPage from "./pages/CustomPage";'));
patch(A, "App: route", 'path="/p/:slug"',
  after('<Route path="/streak" element={<ProtectedRoute><StreakPage /></ProtectedRoute>} />',
    '\n        <Route path="/p/:slug" element={<ProtectedRoute><CustomPage /></ProtectedRoute>} />'));

// Admin dashboard: a new "Edit site" tab
const D = "frontend/src/pages/AdminDashboard.jsx";
patch(D, "admin: import", 'import AdminContent from "./AdminContent"',
  after('import HisLettersPage from "./HisLettersPage.jsx";', '\nimport AdminContent from "./AdminContent";'));
patch(D, "admin: tab button", 'key: "content"',
  before('{ key: "settings", label: "Settings", icon: <Settings size={16} /> },',
    '{ key: "content", label: "Edit site", icon: <Palette size={16} /> },\n  '));
patch(D, "admin: tab page", 'tab === "content"',
  after('{tab === "settings" && <SettingsPanel />}', '\n        {tab === "content" && <AdminContent embedded />}'));

console.log("\nDone. Originals are saved in .backup-before-update/");
if (problems) console.log(`${problems} edit(s) could not be applied automatically: send me the lines above marked MISSING.`);
console.log("No database change this time. Commit and push to deploy.");
