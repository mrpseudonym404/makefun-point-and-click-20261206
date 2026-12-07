// hud.js — dialogue bar, inventory strip, hover tooltip, cursor verb.
// Same HUD geometry in every shot: bar y 500..600, strip y 600..720.
import { PALETTE as P, DIALOGUE_Y, STRIP_Y, FIELD, RECIPE_CARD } from "./config.js";
import { wrapLine } from "./dialogue.js";
import { HOTSPOT_DEFS } from "./scene.js";

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, font, color, align = "left") {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(s, x, y);
}

// --- dialogue bar ------------------------------------------------------------
export function drawDialogueBar(ctx, world) {
  const d = world.dialogue;
  ctx.fillStyle = P.bar;
  ctx.fillRect(0, DIALOGUE_Y, FIELD.w, 100);
  ctx.fillStyle = P.barEdge;
  ctx.fillRect(0, DIALOGUE_Y, FIELD.w, 3);

  if (d.choices) {
    drawChoices(ctx, world);
    return;
  }
  if (!d.current) {
    // Empty bar still shows a hint so the frame never looks dead.
    text(ctx, "Click a hotspot, or press Tab to cycle them.", 32, DIALOGUE_Y + 50,
      "24px system-ui, sans-serif", P.dim);
    return;
  }
  const lines = wrapLine(d.visibleText);
  text(ctx, d.current.speaker + ":", 32, DIALOGUE_Y + 26,
    "bold 20px system-ui, sans-serif", P.gold);
  lines.forEach((ln, i) => {
    text(ctx, ln, 32, DIALOGUE_Y + 56 + i * 32, "30px system-ui, sans-serif", P.ink);
  });
  // Continue chevron when the line is fully typed.
  if (d.doneTyping && d.queue.length > 0) {
    text(ctx, "▾", FIELD.w - 40, DIALOGUE_Y + 50, "bold 28px system-ui, sans-serif", P.gold, "center");
  }
}

function drawChoices(ctx, world) {
  const d = world.dialogue;
  text(ctx, d.choices.prompt, 32, DIALOGUE_Y + 26,
    "bold 22px system-ui, sans-serif", P.gold);
  d.choiceRects = [];
  let x = 32;
  d.choices.options.forEach((opt, i) => {
    ctx.font = "28px system-ui, sans-serif";
    const w = ctx.measureText(opt).width + 40;
    const y = DIALOGUE_Y + 44;
    const h = 44;
    const hovered = world.hoverChoice === i;
    ctx.fillStyle = hovered ? "#5c4a22" : "#2e2418";
    rr(ctx, x, y, w, h, 10);
    ctx.fill();
    ctx.strokeStyle = hovered ? P.gold : "#8a6f45";
    ctx.lineWidth = 2;
    rr(ctx, x, y, w, h, 10);
    ctx.stroke();
    text(ctx, opt, x + 20, y + h / 2 + 1, "28px system-ui, sans-serif", P.ink);
    d.choiceRects.push({ x, y, w, h, index: i });
    x += w + 16;
  });
}

// --- inventory strip ---------------------------------------------------------
export function drawInventoryStrip(ctx, world) {
  ctx.fillStyle = P.strip;
  ctx.fillRect(0, STRIP_Y, FIELD.w, 120);
  ctx.fillStyle = "#3a2f28";
  ctx.fillRect(0, STRIP_Y, FIELD.w, 3);
  text(ctx, "INVENTORY", 32, STRIP_Y + 22, "bold 18px system-ui, sans-serif", P.dim);

  const slotY = STRIP_Y + 34;
  const slotW = 250, slotH = 72;
  world.items.forEach((item, i) => {
    const x = 32 + i * (slotW + 16);
    const selected = world.selectedItem === item.id;
    ctx.fillStyle = selected ? "#4a3a1a" : "#241d16";
    rr(ctx, x, slotY, slotW, slotH, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? P.gold : "#5a4632";
    ctx.lineWidth = selected ? 3 : 2;
    rr(ctx, x, slotY, slotW, slotH, 10);
    ctx.stroke();
    drawItemIcon(ctx, item.id, x + 36, slotY + slotH / 2);
    text(ctx, item.name, x + 72, slotY + slotH / 2 + 1, "24px system-ui, sans-serif", P.cream);
    if (selected) {
      text(ctx, "●", x + slotW - 24, slotY + 20, "bold 18px system-ui, sans-serif", P.gold, "center");
    }
  });
  // Two greyed empty slots, so the strip reads as a real inventory.
  for (let i = 0; i < 2; i++) {
    const x = 32 + (2 + i) * (slotW + 16);
    ctx.fillStyle = "#171310";
    rr(ctx, x, slotY, slotW, slotH, 10);
    ctx.fill();
    ctx.strokeStyle = "#2e2620";
    ctx.lineWidth = 2;
    rr(ctx, x, slotY, slotW, slotH, 10);
    ctx.stroke();
    text(ctx, "—", x + slotW / 2, slotY + slotH / 2, "24px system-ui, sans-serif", "#4a3a2e", "center");
  }
  // Hover tooltip for the item under the cursor.
  if (world.hoverItem) {
    text(ctx, world.hoverItem.hint, 32, STRIP_Y + 112,
      "18px system-ui, sans-serif", P.dim);
  }
}

// Small drawn icons: the photo (two figures, 1978) and the wooden spoon.
export function drawItemIcon(ctx, id, cx, cy) {
  if (id === "photo") {
    ctx.fillStyle = "#f4ead2";
    ctx.fillRect(cx - 20, cy - 24, 40, 48);
    ctx.fillStyle = "#7a5a34";
    ctx.fillRect(cx - 16, cy - 20, 32, 40);
    ctx.fillStyle = "#c9a227";
    ctx.beginPath(); ctx.arc(cx - 7, cy + 2, 6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 7, cy + 2, 6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#f4ead2";
    ctx.lineWidth = 2;
    ctx.strokeRect(cx - 20, cy - 24, 40, 48);
  } else {
    // Wooden spoon.
    ctx.fillStyle = "#a87c4a";
    ctx.beginPath(); ctx.ellipse(cx, cy - 12, 8, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(cx - 3, cy, 6, 26);
  }
}

// --- cursor verb pill --------------------------------------------------------
// Hover label next to the cursor; with an item selected the cursor carries a
// small icon of that item.
export function drawCursorVerb(ctx, world) {
  const { x, y } = world.cursor;
  let label = null;
  if (world.hoverId) {
    const h = HOTSPOT_DEFS.find((d) => d.id === world.hoverId);
    if (h) label = world.selectedItem ? useVerb(world.selectedItem, h.id) : h.verb;
  }
  if (world.hoverChoice !== undefined && world.hoverChoice !== null) {
    label = "CHOOSE";
  }
  if (!label && !world.selectedItem) return;
  ctx.font = "bold 24px system-ui, sans-serif";
  const w = label ? ctx.measureText(label).width + 28 : 0;
  const px = Math.min(x + 18, FIELD.w - w - 8);
  const py = Math.max(y - 40, 8);
  if (label) {
    ctx.fillStyle = "rgba(12,10,8,0.9)";
    rr(ctx, px, py, w, 34, 17);
    ctx.fill();
    ctx.strokeStyle = P.gold;
    ctx.lineWidth = 2;
    rr(ctx, px, py, w, 34, 17);
    ctx.stroke();
    text(ctx, label, px + 14, py + 18, "bold 24px system-ui, sans-serif", "#ffe9b0");
  }
  if (world.selectedItem) {
    drawItemIcon(ctx, world.selectedItem, px - 8, py + 17);
  }
}

function useVerb(itemId, hotspotId) {
  if (itemId === "photo" && hotspotId === "darno") return "SHOW PHOTO TO DARNO";
  if (itemId === "spoon" && hotspotId === "darno") return "SERVE WITH THE WOODEN SPOON";
  if (hotspotId === "darno") return "TALK TO DARNO";
  const h = HOTSPOT_DEFS.find((d) => d.id === hotspotId);
  return h ? h.verb : "LOOK";
}

export { RECIPE_CARD };
