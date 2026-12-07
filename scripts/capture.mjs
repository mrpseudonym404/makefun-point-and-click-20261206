// scripts/capture.mjs — capture driver: serves game/, screenshots each
// ?shot= staging in the headless shell, converts PNG to JPEG with ffmpeg,
// verifies dimensions and sizes. Run from the repo root.
import { spawn, execSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, rmSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = fileURLToPath(new URL(".", import.meta.url));
const repo = join(here, "..");
const shots = JSON.parse(
  (await import("node:fs")).readFileSync(join(repo, "shots.json"), "utf8"),
).shots;

const CH =
  process.env.HOME +
  "/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell";
const PORT = process.env.CAPTURE_PORT || "8901";

const shotDir = join(repo, "screenshots");
mkdirSync(shotDir, { recursive: true });
for (const f of readdirSync(shotDir)) rmSync(join(shotDir, f));

const server = spawn("node", [join(repo, "serve.ts"), "--port", PORT], {
  cwd: repo,
  stdio: "ignore",
});
await new Promise((r) => setTimeout(r, 1200));

try {
  for (const shot of shots) {
    const png = `/tmp/shot-${shot.name}.png`;
    execSync(
      `"${CH}" --headless --disable-gpu --no-sandbox --hide-scrollbars ` +
        `--window-size=1280,720 --virtual-time-budget=5000 ` +
        `--screenshot=${png} "http://127.0.0.1:${PORT}/${shot.query}"`,
      { stdio: "inherit" },
    );
    execSync(`ffmpeg -y -v error -i ${png} -q:v 4 ${join(shotDir, shot.file)}`);
    const st = statSync(join(shotDir, shot.file));
    console.log(`${shot.file}: ${st.size} bytes`);
    if (st.size > 262144) throw new Error(shot.file + " exceeds 256 KiB");
  }
} finally {
  server.kill();
}

for (const f of readdirSync(shotDir).sort()) {
  const out = execSync(`file ${join(shotDir, f)}`).toString().trim();
  console.log(out);
  if (!out.includes("1280x720")) throw new Error(f + " is not 1280x720");
}
console.log("capture OK: " + readdirSync(shotDir).length + " shots");
