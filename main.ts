// main.ts — hand-in program for KOPI TERAKHIR.
// Copies game/ + screenshots/ into the output dir and writes dossier.json
// with buildDossier from the kit's vendored library. Node stdlib only.
// Deterministic: no timestamps, no randomness, no network.
import {
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError } from "./vendor/makefun-game.ts";

// Paths resolve from this file's own location, never from the cwd.
const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The gate's own caps, stated literally.
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function countEntries(dir) {
  let n = 0;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    n += 1;
    if (lstatSync(p).isDirectory()) n += countEntries(p);
  }
  return n;
}

function sumBytes(dir) {
  let total = 0;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (lstatSync(p).isDirectory()) total += sumBytes(p);
    else total += lstatSync(p).size;
  }
  return total;
}

function diagnose() {
  const lines = [];
  const gameDir = join(here, "game");
  const shotDir = join(here, "screenshots");
  lines.push("game entries: " + countEntries(gameDir) + ", game bytes: " + sumBytes(gameDir));
  const indexHtml = join(gameDir, "index.html");
  lines.push("index.html bytes: " + (existsSync(indexHtml) ? lstatSync(indexHtml).size : "missing"));
  for (const name of readdirSync(shotDir).sort()) {
    const p = join(shotDir, name);
    const magic = readFileSync(p).subarray(0, 4).toString("hex");
    lines.push("shot " + name + ": " + lstatSync(p).size + " bytes, magic " + magic);
  }
  return lines.join("\n");
}

mkdirSync(out, { recursive: true });
// Clean only the three outputs we own; never the output dir itself, so a
// stale fifth screenshot from an earlier run cannot survive into the gate.
rmSync(join(out, "game"), { recursive: true, force: true });
rmSync(join(out, "screenshots"), { recursive: true, force: true });
rmSync(join(out, "dossier.json"), { force: true });

cpSync(join(here, "game"), join(out, "game"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });
}

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, "dossier.json"), dossier);
  console.log("dossier written: " + Buffer.byteLength(dossier) + " bytes");
} catch (err) {
  if (err instanceof DossierError) {
    console.error("dossier failed: " + err.message);
    console.error(diagnose());
    process.exit(1);
  }
  throw err;
}
