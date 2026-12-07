// paint.js — the canvas painter: layered backdrop, silhouette-readable
// characters, hotspot glow + labels. The visual core, biggest file.
import { PALETTE as P, FIELD, GEOMETRY, OBJECTIVE, RECIPE_CARD, END_CAPTION } from "./config.js";
import { ROOM, HOTSPOT_DEFS } from "./scene.js";
import { rainStreaks } from "./random.js";

const RAIN = rainStreaks(7, 90, 1280, 500);

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function pill(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  rr(ctx, x, y, w, h, h / 2);
  ctx.fill();
}

function text(ctx, s, x, y, font, color, align = "center") {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(s, x, y);
}

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

// --- the room ----------------------------------------------------------------
export function paintWarung(ctx, world) {
  const t = world.time;
  const won = world.won;
  drawSky(ctx, won);
  drawBackWall(ctx);
  drawPosterAndClock(ctx);
  drawFloor(ctx, won);
  drawOpenFront(ctx, world, won);
  drawShelf(ctx, world);
  drawBulb(ctx, t, won);
  // Characters first, then the counter front: Sari stands BEHIND the counter,
  // so the counter top and front occlude her below the waist.
  drawSari(ctx, world);
  drawDarno(ctx, world);
  drawCounter(ctx, world);
  if (world.drawerOpen) drawRecipeCard(ctx);
  if (won) drawEndingProps(ctx);
  drawHotspotGlows(ctx, world, t);
  drawObjective(ctx);
  if (won) drawEndCaption(ctx);
}

// Night sky / dawn through the open front, right side of the room.
function drawSky(ctx, won) {
  const g = ctx.createLinearGradient(0, 0, 0, 500);
  if (won) {
    g.addColorStop(0, "#e9b98a");
    g.addColorStop(0.6, "#8a6a72");
    g.addColorStop(1, "#3a2f28");
  } else {
    g.addColorStop(0, "#0d1524");
    g.addColorStop(0.7, "#1b2436");
    g.addColorStop(1, "#2b211b");
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 500);
  // Distant rooftops in the rain.
  ctx.fillStyle = won ? "#6b4a52" : "#141c2c";
  ctx.beginPath();
  ctx.moveTo(900, 500); ctx.lineTo(900, 330); ctx.lineTo(980, 300);
  ctx.lineTo(1060, 335); ctx.lineTo(1140, 305); ctx.lineTo(1220, 340);
  ctx.lineTo(1280, 320); ctx.lineTo(1280, 500); ctx.closePath();
  ctx.fill();
}

function drawBackWall(ctx) {
  // Warm plaster wall, left and centre; the right is the open front.
  const g = ctx.createLinearGradient(0, 0, 0, 500);
  g.addColorStop(0, "#4a3a2e");
  g.addColorStop(1, P.wallDark);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 900, 500);
  // Wood beam across the top.
  ctx.fillStyle = "#2e2013";
  ctx.fillRect(0, 88, 900, 16);
  ctx.fillStyle = "rgba(255,200,120,0.06)";
  ctx.fillRect(0, 104, 900, 4);
  // Wall stains / texture: a few soft dark patches.
  ctx.fillStyle = "rgba(0,0,0,0.12)";
  ellipse(ctx, 220, 180, 90, 60, "rgba(0,0,0,0.12)");
  ellipse(ctx, 480, 140, 70, 44, "rgba(0,0,0,0.10)");
  ellipse(ctx, 760, 220, 80, 50, "rgba(0,0,0,0.08)");
}

function drawPosterAndClock(ctx) {
  const p = ROOM.backWall.poster;
  // Poster: keroncong night, 92.1 FM big and bold.
  ctx.fillStyle = "#e8d9b0";
  ctx.fillRect(p.x, p.y, p.w, p.h);
  ctx.strokeStyle = "#7a2e2e";
  ctx.lineWidth = 4;
  ctx.strokeRect(p.x + 4, p.y + 4, p.w - 8, p.h - 8);
  text(ctx, "KERONCONG MALAM", p.x + p.w / 2, p.y + 22, "bold 18px system-ui, sans-serif", "#7a2e2e");
  text(ctx, "92.1 FM", p.x + p.w / 2, p.y + 58, "bold 34px system-ui, sans-serif", "#1c1a16");
  text(ctx, "Setiap Jumat", p.x + p.w / 2, p.y + 90, "18px system-ui, sans-serif", "#5c4a34");
  // Wall clock, stopped at 2:47.
  const c = ROOM.backWall.clock;
  ellipse(ctx, c.x, c.y, 34, 34, "#f2e6c9");
  ctx.strokeStyle = "#3a2f28";
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(c.x, c.y, 34, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = "#1c1a16";
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(c.x + 16, c.y - 12); ctx.stroke(); // to ~2
  ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(c.x - 4, c.y + 20); ctx.stroke();  // to ~47
  ellipse(ctx, c.x, c.y, 4, 4, "#1c1a16");
  text(ctx, "2:47", c.x, c.y + 52, "bold 18px system-ui, sans-serif", P.cream, "center");
}

function drawFloor(ctx, won) {
  ctx.fillStyle = won ? "#3a2c22" : P.floor;
  ctx.fillRect(0, 470, 1280, 30);
  // Wet sheen near the open front.
  const g = ctx.createLinearGradient(900, 470, 1280, 500);
  g.addColorStop(0, "rgba(127,163,200,0)");
  g.addColorStop(1, won ? "rgba(232,201,160,0.25)" : "rgba(127,163,200,0.22)");
  ctx.fillStyle = g;
  ctx.fillRect(900, 470, 380, 30);
}

// Rain, bicycle, demolition stakes, wet street.
function drawOpenFront(ctx, world, won) {
  const front = ROOM.openFront;
  // Rain streaks across the open front (stops when the game is won).
  if (!won) {
    ctx.save();
    ctx.beginPath(); ctx.rect(900, 0, 380, 500); ctx.clip();
    for (const s of RAIN) {
      const y = ((s.y + world.time * s.speed) % 520) - 10;
      ctx.strokeStyle = `rgba(190,215,240,${s.alpha})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(900 + (s.x % 380), y);
      ctx.lineTo(900 + (s.x % 380) - 6, y + s.len);
      ctx.stroke();
    }
    ctx.restore();
  }
  // Wet street + reflections.
  ctx.fillStyle = won ? "#5c4436" : "#1c2739";
  ctx.fillRect(900, 440, 380, 60);
  ctx.fillStyle = won ? "rgba(232,201,160,0.35)" : "rgba(127,163,200,0.30)";
  ellipse(ctx, 1010, 482, 90, 8, won ? "rgba(232,201,160,0.35)" : "rgba(127,163,200,0.30)");
  ellipse(ctx, 1180, 486, 70, 6, won ? "rgba(232,201,160,0.28)" : "rgba(127,163,200,0.25)");
  drawBicycle(ctx, front.bicycle.x, front.bicycle.y);
  // Demolition stakes: the warung comes down at dawn.
  for (const st of front.stakes) {
    ctx.fillStyle = "#c96f4a";
    ctx.fillRect(st.x - 3, st.y - 34, 6, 34);
    ctx.fillStyle = "#f2e6c9";
    ctx.fillRect(st.x - 14, st.y - 52, 28, 18);
    text(ctx, "X", st.x, st.y - 43, "bold 14px system-ui, sans-serif", "#7a2e2e");
  }
}

function drawBicycle(ctx, x, y) {
  ctx.strokeStyle = "#2c2c34";
  ctx.lineWidth = 4;
  // Two wheels.
  ctx.beginPath(); ctx.arc(x, y, 26, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(x + 78, y, 26, 0, Math.PI * 2); ctx.stroke();
  // Frame.
  ctx.beginPath();
  ctx.moveTo(x, y); ctx.lineTo(x + 30, y - 34); ctx.lineTo(x + 62, y - 34);
  ctx.lineTo(x + 78, y); ctx.lineTo(x + 30, y - 34); ctx.lineTo(x + 48, y);
  ctx.moveTo(x + 30, y - 34); ctx.lineTo(x + 22, y - 48);
  ctx.moveTo(x + 62, y - 34); ctx.lineTo(x + 72, y - 50);
  ctx.stroke();
  // Handlebar + saddle.
  ctx.beginPath(); ctx.moveTo(x + 18, y - 50); ctx.lineTo(x + 28, y - 46); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 68, y - 52); ctx.lineTo(x + 78, y - 50); ctx.stroke();
}

// Left shelf: jars + the old cream radio.
function drawShelf(ctx, world) {
  const s = ROOM.shelf;
  ctx.fillStyle = "#4a3018";
  ctx.fillRect(s.x0, s.y, s.x1 - s.x0, 12);
  for (const jar of s.jars) {
    ctx.fillStyle = jar.color;
    rr(ctx, jar.x, s.y - jar.h, jar.w, jar.h, 6);
    ctx.fill();
    ctx.fillStyle = "#f2e6c9";
    ctx.fillRect(jar.x + 4, s.y - jar.h + 8, jar.w - 8, 14);
    text(ctx, jar.label, jar.x + jar.w / 2, s.y - jar.h + 15, "bold 10px system-ui, sans-serif", "#3a2f28");
  }
  drawRadio(ctx, s.radio, world);
}

function drawRadio(ctx, r, world) {
  const x = r.x, y = r.y;
  ctx.fillStyle = P.radioCream;
  rr(ctx, x, y, r.w, r.h, 10);
  ctx.fill();
  ctx.strokeStyle = "#8a6f45";
  ctx.lineWidth = 3;
  rr(ctx, x, y, r.w, r.h, 10);
  ctx.stroke();
  // Speaker grille.
  ctx.fillStyle = "#c9b183";
  rr(ctx, x + 10, y + 14, 44, 58, 6);
  ctx.fill();
  ctx.strokeStyle = "#8a6f45";
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(x + 14, y + 24 + i * 12); ctx.lineTo(x + 50, y + 24 + i * 12); ctx.stroke();
  }
  // Tuner window: amber needle, glowing when keroncong plays.
  const on = world.station === "keroncong";
  ctx.fillStyle = on ? "#ffd98a" : "#2b211b";
  rr(ctx, x + 62, y + 14, 48, 26, 4);
  ctx.fill();
  if (on) {
    ctx.save();
    ctx.shadowColor = P.amber;
    ctx.shadowBlur = 18;
    ctx.fillStyle = "#ffe9b0";
    rr(ctx, x + 62, y + 14, 48, 26, 4);
    ctx.fill();
    ctx.restore();
  }
  ctx.strokeStyle = P.radioDial;
  ctx.lineWidth = 3;
  const needleX = x + 66 + (world.stationIndex / 3) * 40;
  ctx.beginPath(); ctx.moveTo(needleX, y + 17); ctx.lineTo(needleX, y + 37); ctx.stroke();
  // Two knobs.
  ellipse(ctx, x + 72, y + 58, 8, 8, "#8a6f45");
  ellipse(ctx, x + 98, y + 58, 8, 8, "#8a6f45");
  // Music notes when keroncong plays.
  if (world.keroncongOn) {
    text(ctx, "♪", x + 30, y - 26, "bold 30px system-ui, sans-serif", P.amberSoft);
    text(ctx, "♫", x + 96, y - 44, "bold 26px system-ui, sans-serif", P.amberSoft);
  }
}

// Long wooden counter, kettle, cups, drawer.
function drawCounter(ctx, world) {
  const c = ROOM.counter;
  // Counter body.
  ctx.fillStyle = P.counterWood;
  ctx.fillRect(c.x0, c.topY, c.x1 - c.x0, c.bottomY - c.topY);
  // Counter top slab.
  ctx.fillStyle = P.counterTop;
  ctx.fillRect(c.x0 - 8, c.topY - 10, c.x1 - c.x0 + 16, 16);
  ctx.fillStyle = P.counterEdge;
  ctx.fillRect(c.x0 - 8, c.topY + 6, c.x1 - c.x0 + 16, 4);
  // Wood grain lines.
  ctx.strokeStyle = "rgba(0,0,0,0.18)";
  ctx.lineWidth = 2;
  for (const gy of [410, 440, 470]) {
    ctx.beginPath(); ctx.moveTo(c.x0 + 10, gy); ctx.lineTo(c.x1 - 10, gy); ctx.stroke();
  }
  // Kettle with steam.
  const k = c.kettle;
  ctx.fillStyle = "#3a3a42";
  ctx.beginPath(); ctx.arc(k.x, k.y, 26, Math.PI, 0); ctx.fill();
  ctx.fillRect(k.x - 26, k.y - 4, 52, 10);
  ctx.beginPath(); ctx.moveTo(k.x + 24, k.y - 6); ctx.lineTo(k.x + 40, k.y - 18); ctx.lineTo(k.x + 40, k.y - 2); ctx.closePath(); ctx.fill();
  ellipse(ctx, k.x, k.y - 26, 8, 5, "#3a3a42");
  // Steam curls, deterministic from world time.
  ctx.strokeStyle = "rgba(240,230,210,0.5)";
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    const ph = world.time * 1.4 + i * 2.1;
    const sx = k.x - 8 + i * 8 + Math.sin(ph) * 5;
    const sy = k.y - 34 - ((ph * 14) % 26);
    ctx.beginPath(); ctx.arc(sx, sy, 7, 0, Math.PI * 1.6); ctx.stroke();
  }
  // Two cups on the counter.
  for (const cup of c.cups) {
    ctx.fillStyle = "#e8ddc4";
    rr(ctx, cup.x, c.topY - 26, 22, 22, 4);
    ctx.fill();
    ctx.strokeStyle = "#8a6f45";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cup.x + 24, c.topY - 15, 6, -Math.PI / 2, Math.PI / 2); ctx.stroke();
  }
  drawDrawer(ctx, world);
}

function drawDrawer(ctx, world) {
  const d = ROOM.counter.drawer;
  if (world.drawerOpen) {
    // Open drawer: dark cavity + pulled-out front below.
    ctx.fillStyle = "#1c120a";
    ctx.fillRect(d.x, d.y, d.w, d.h);
    ctx.fillStyle = P.drawerWood;
    ctx.fillRect(d.x - 6, d.y + d.h + 4, d.w + 12, 26);
    ctx.strokeStyle = "#3a2410";
    ctx.lineWidth = 2;
    ctx.strokeRect(d.x - 6, d.y + d.h + 4, d.w + 12, 26);
  } else {
    // Swollen shut: closed front, brass handle, scratch ring.
    ctx.fillStyle = P.drawerWood;
    ctx.fillRect(d.x, d.y, d.w, d.h);
    ctx.strokeStyle = "#3a2410";
    ctx.lineWidth = 3;
    ctx.strokeRect(d.x, d.y, d.w, d.h);
    ctx.strokeStyle = "rgba(0,0,0,0.25)";
    ctx.beginPath(); ctx.arc(d.x + d.w / 2, d.y + d.h / 2, 16, 0.4, Math.PI * 1.6); ctx.stroke();
    // Brass handle.
    ctx.fillStyle = "#c9a227";
    rr(ctx, d.x + d.w / 2 - 18, d.y + d.h / 2 - 6, 36, 10, 5);
    ctx.fill();
  }
}

// The recipe card, revealed when the drawer opens (English, judge reads it).
function drawRecipeCard(ctx) {
  const d = ROOM.counter.drawer;
  const cx = d.x - 8, cy = d.y - 96, cw = 150, ch = 92;
  ctx.save();
  ctx.translate(cx + cw / 2, cy + ch / 2);
  ctx.rotate(-0.06);
  ctx.fillStyle = P.cardPaper;
  ctx.fillRect(-cw / 2, -ch / 2, cw, ch);
  ctx.strokeStyle = "#8a6f45";
  ctx.lineWidth = 2;
  ctx.strokeRect(-cw / 2, -ch / 2, cw, ch);
  text(ctx, "KOPI DARNO", 0, -ch / 2 + 14, "bold 15px system-ui, sans-serif", "#7a2e2e");
  text(ctx, "2 sugars", 0, -ch / 2 + 34, "14px system-ui, sans-serif", "#1c1a16");
  text(ctx, "1 slice ginger", 0, -ch / 2 + 52, "14px system-ui, sans-serif", "#1c1a16");
  text(ctx, "stir ONCE, wood,", 0, -ch / 2 + 70, "14px system-ui, sans-serif", "#1c1a16");
  text(ctx, "clockwise. Never more.", 0, -ch / 2 + 86, "13px system-ui, sans-serif", "#1c1a16");
  ctx.restore();
}

// The single hanging bulb: the lamp-glow focal point.
function drawBulb(ctx, t, won) {
  const b = ROOM.bulb;
  ctx.strokeStyle = "#1c1a16";
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(b.x, b.cordFromY); ctx.lineTo(b.x, b.cordToY); ctx.stroke();
  const flicker = 0.92 + 0.08 * Math.sin(t * 2.3);
  const glowR = won ? 260 : 210;
  const g = ctx.createRadialGradient(b.x, b.y, 8, b.x, b.y, glowR);
  g.addColorStop(0, `rgba(255, 190, 90, ${0.5 * flicker})`);
  g.addColorStop(1, "rgba(255, 190, 90, 0)");
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(b.x, b.y, glowR, 0, Math.PI * 2); ctx.fill();
  // Warm pool on the counter.
  const pg = ctx.createRadialGradient(b.x, 392, 10, b.x, 392, 190);
  pg.addColorStop(0, `rgba(255, 190, 90, ${won ? 0.5 : 0.34})`);
  pg.addColorStop(1, "rgba(255, 190, 90, 0)");
  ctx.fillStyle = pg;
  ctx.beginPath(); ctx.ellipse(b.x, 392, 190, 34, 0, 0, Math.PI * 2); ctx.fill();
  // Bulb glass.
  ellipse(ctx, b.x, b.y, 13, 17, "#ffe9b0");
  ctx.fillStyle = "#8a6f45";
  ctx.fillRect(b.x - 7, b.y - 24, 14, 8);
}

// --- characters --------------------------------------------------------------
// Sari, 24: tall/thin, oversized canvas apron, messy bun, one slipper half-off.
// Silhouette: bun + apron triangle.
function drawSari(ctx, world) {
  const x = world.sariX;
  const feetY = 500;
  const walking = world.sariWalking;
  const bob = walking ? Math.sin(world.time * 14) * 3 : 0;
  const topY = feetY - 300 + bob;
  ctx.save();
  // Legs (dark trousers, one slipper half-off).
  ctx.fillStyle = "#2e2a26";
  const legSwing = walking ? Math.sin(world.time * 14) * 8 : 0;
  ctx.fillRect(x - 14 + legSwing, feetY - 92, 12, 92);
  ctx.fillRect(x + 2 - legSwing, feetY - 92, 12, 92);
  ctx.fillStyle = "#c96f4a";
  ctx.fillRect(x - 18 + legSwing, feetY - 8, 22, 8); // slipper on
  ctx.fillRect(x + 6 - legSwing, feetY - 4, 18, 6);  // slipper half-off, askew
  // Apron triangle over shirt.
  ctx.fillStyle = P.sariShirt;
  ctx.beginPath();
  ctx.moveTo(x - 26, feetY - 92); ctx.lineTo(x + 26, feetY - 92);
  ctx.lineTo(x + 18, feetY - 210); ctx.lineTo(x - 18, feetY - 210);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = P.sariApron;
  ctx.beginPath();
  ctx.moveTo(x - 30, feetY - 96); ctx.lineTo(x + 30, feetY - 96);
  ctx.lineTo(x + 20, feetY - 212); ctx.lineTo(x - 20, feetY - 212);
  ctx.closePath(); ctx.fill();
  // Apron straps + pocket.
  ctx.strokeStyle = "#b9a98c";
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x - 18, feetY - 212); ctx.lineTo(x - 8, feetY - 232); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 18, feetY - 212); ctx.lineTo(x + 8, feetY - 232); ctx.stroke();
  ctx.fillStyle = "#c9b183";
  ctx.fillRect(x - 12, feetY - 140, 24, 18);
  // Arms: one resting on the counter edge, one holding a small tray.
  ctx.strokeStyle = P.sariSkin;
  ctx.lineWidth = 11;
  ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x - 16, feetY - 200); ctx.lineTo(x - 34, feetY - 150); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 16, feetY - 200); ctx.lineTo(x + 38, feetY - 168); ctx.stroke();
  // Tray in the right hand.
  ctx.fillStyle = "#8a6f45";
  ctx.fillRect(x + 30, feetY - 176, 34, 5);
  // Head + messy bun with a pencil.
  ellipse(ctx, x, topY + 22, 17, 20, P.sariSkin);
  ctx.fillStyle = P.sariHair;
  ctx.beginPath(); ctx.arc(x, topY + 14, 18, Math.PI, 0); ctx.fill();
  ellipse(ctx, x + 4, topY - 6, 10, 9, P.sariHair); // bun
  ctx.strokeStyle = "#e8b64c";
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x - 2, topY - 12); ctx.lineTo(x + 12, topY - 2); ctx.stroke(); // pencil
  // Face: tired eyes, small frown.
  ctx.fillStyle = "#1c1a16";
  ellipse(ctx, x - 6, topY + 20, 2, 3, "#1c1a16");
  ellipse(ctx, x + 6, topY + 20, 2, 3, "#1c1a16");
  ctx.strokeStyle = "#8a5a34";
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x - 8, topY + 30); ctx.lineTo(x + 8, topY + 30); ctx.stroke();
  ctx.restore();
}

// Pak Darno, 71: hunched, flat cap, round shoulders, long coat, umbrella on
// the stool, both hands around an empty cup. Silhouette: cap + hunch + umbrella.
function drawDarno(ctx, world) {
  const d = ROOM.characters.darno;
  const x = d.homeX;
  const feetY = 500;
  const upright = world.keroncongOn || world.won;
  const hunch = upright ? 8 : 34;
  const headY = feetY - d.height + hunch;
  ctx.save();
  // Stool.
  ctx.fillStyle = "#3a2410";
  ctx.fillRect(x - 34, feetY - 60, 68, 10);
  ctx.fillRect(x - 28, feetY - 50, 8, 50);
  ctx.fillRect(x + 20, feetY - 50, 8, 50);
  // Umbrella leaning on the stool, diagonal.
  ctx.save();
  ctx.translate(x - 52, feetY - 30);
  ctx.rotate(0.35);
  ctx.strokeStyle = "#2c2c34";
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(0, -110); ctx.lineTo(0, 30); ctx.stroke();
  ctx.fillStyle = "#5c2e2e";
  ctx.beginPath(); ctx.moveTo(0, -110); ctx.lineTo(-16, -72); ctx.lineTo(16, -72); ctx.closePath(); ctx.fill();
  ctx.restore();
  // Long coat: rounded shoulders, down to the stool.
  ctx.fillStyle = P.darnoCoat;
  ctx.beginPath();
  ctx.moveTo(x - 44, feetY - 60);
  ctx.quadraticCurveTo(x - 52, headY + 46, x - 30, headY + 30);
  ctx.lineTo(x + 30, headY + 30);
  ctx.quadraticCurveTo(x + 52, headY + 46, x + 44, feetY - 60);
  ctx.closePath(); ctx.fill();
  // Shirt + scarf hint.
  ctx.fillStyle = P.darnoShirt;
  ctx.fillRect(x - 14, headY + 30, 28, 60);
  // Arms forward, both hands around the cup.
  ctx.strokeStyle = P.darnoCoat;
  ctx.lineWidth = 15;
  ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x - 28, headY + 52); ctx.lineTo(x - 8, headY + 118); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 28, headY + 52); ctx.lineTo(x + 8, headY + 118); ctx.stroke();
  // Hands + cup (full cup at the ending, empty before).
  ellipse(ctx, x - 6, headY + 120, 8, 7, P.darnoSkin);
  ellipse(ctx, x + 6, headY + 120, 8, 7, P.darnoSkin);
  if (world.won) {
    // Both hands lift the finished cup; eyes closed, small smile.
    ctx.fillStyle = "#e8ddc4";
    rr(ctx, x - 14, headY + 88, 28, 24, 4);
    ctx.fill();
    ctx.fillStyle = "#6b4a2f";
    ctx.fillRect(x - 14, headY + 88, 28, 5);
  } else {
    ctx.fillStyle = "#d9c9a8";
    rr(ctx, x - 12, headY + 106, 24, 20, 4);
    ctx.fill();
  }
  // Head: weathered face, white stubble, flat cap.
  ellipse(ctx, x, headY + 8, 19, 21, P.darnoSkin);
  ctx.fillStyle = "#e8ddc4";
  ctx.beginPath(); ctx.ellipse(x, headY + 22, 14, 8, 0, 0, Math.PI); ctx.fill(); // stubble
  // Eyes: closed at the ending, half-open otherwise.
  ctx.strokeStyle = "#1c1a16";
  ctx.lineWidth = 2;
  if (world.won) {
    ctx.beginPath(); ctx.moveTo(x - 10, headY + 4); ctx.lineTo(x - 2, headY + 4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 2, headY + 4); ctx.lineTo(x + 10, headY + 4); ctx.stroke();
    // Small smile.
    ctx.beginPath(); ctx.arc(x, headY + 16, 7, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  } else {
    ellipse(ctx, x - 6, headY + 4, 2, 2.5, "#1c1a16");
    ellipse(ctx, x + 6, headY + 4, 2, 2.5, "#1c1a16");
    ctx.beginPath(); ctx.moveTo(x - 6, headY + 18); ctx.lineTo(x + 6, headY + 18); ctx.stroke();
  }
  // Flat cap.
  ctx.fillStyle = P.darnoCap;
  ctx.beginPath(); ctx.ellipse(x, headY - 10, 22, 9, 0, Math.PI, 0); ctx.fill();
  ctx.fillRect(x - 24, headY - 12, 48, 5);
  // Music notes above Darno when his song plays.
  if (world.keroncongOn && !world.won) {
    text(ctx, "♪", x + 34, headY - 34, "bold 28px system-ui, sans-serif", P.amberSoft);
    text(ctx, "♫", x - 40, headY - 52, "bold 24px system-ui, sans-serif", P.amberSoft);
  }
  ctx.restore();
}

// Ending payoff in the scene: photo + spoon side by side on the lit counter.
function drawEndingProps(ctx) {
  const y = 356;
  // The photo, face up.
  ctx.save();
  ctx.translate(600, y);
  ctx.rotate(-0.05);
  ctx.fillStyle = "#f4ead2";
  ctx.fillRect(-26, -18, 52, 36);
  ctx.fillStyle = "#7a5a34";
  ctx.fillRect(-22, -14, 44, 28);
  ctx.fillStyle = "#c9a227";
  ellipse(ctx, -10, 2, 7, 9, "#c9a227");
  ellipse(ctx, 10, 2, 7, 9, "#c9a227");
  ctx.restore();
  // The wooden spoon beside it.
  ctx.save();
  ctx.translate(668, y - 2);
  ctx.rotate(0.5);
  ctx.fillStyle = "#a87c4a";
  ellipse(ctx, 0, -12, 7, 11, "#a87c4a");
  ctx.fillRect(-2.5, -2, 5, 26);
  ctx.restore();
}

// Hotspot glow rings + ALL-CAPS label tags on dark pills.
function drawHotspotGlows(ctx, world, t) {
  for (const h of HOTSPOT_DEFS) {
    const pulse = 0.55 + 0.45 * Math.sin(t * 3 + h.cx);
    const hovered = world.hoverId === h.id;
    const rx = h.rect.w / 2 + 14;
    const ry = h.rect.h / 2 + 14;
    ctx.save();
    ctx.strokeStyle = hovered ? "#ffd98a" : `rgba(255, 211, 120, ${0.35 + pulse * 0.45})`;
    ctx.lineWidth = hovered ? 4 : 3;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.ellipse(h.cx, h.cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    // Label tag above the hotspot. Darno's tag rides higher so it never
    // covers his face; the drawer's tag rides above the open recipe card.
    const label = h.label;
    ctx.font = "bold 30px system-ui, sans-serif";
    const w = ctx.measureText(label).width + 28;
    const tagX = h.cx - w / 2;
    let tagY = h.rect.y - 42;
    if (h.id === "darno") tagY = h.rect.y - 108;
    if (h.id === "drawer" && world.drawerOpen) tagY = 292;
    pill(ctx, tagX, tagY, w, 36, "rgba(12,10,8,0.88)");
    ctx.strokeStyle = P.gold;
    ctx.lineWidth = 2;
    rr(ctx, tagX, tagY, w, 36, 18);
    ctx.stroke();
    text(ctx, label, h.cx, tagY + 19, "bold 30px system-ui, sans-serif", "#ffe9b0");
  }
}

function drawObjective(ctx) {
  ctx.font = "24px system-ui, sans-serif";
  const w = ctx.measureText(OBJECTIVE).width + 28;
  pill(ctx, 16, 16, w, 34, "rgba(12,10,8,0.78)");
  text(ctx, OBJECTIVE, 30, 34, "24px system-ui, sans-serif", P.cream, "left");
}

function drawEndCaption(ctx) {
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.8)";
  ctx.shadowBlur = 12;
  text(ctx, END_CAPTION, 640, 445, "bold 44px Georgia, serif", "#ffe9b0");
  ctx.restore();
}

export { FIELD, GEOMETRY };
