// input.js — pointer hit-testing, hover, click-item-then-click-hotspot,
// dialogue-choice hit-testing, keyboard (Tab / 1 / 2 / Esc / Space).
import { FIELD, DIALOGUE_Y, STRIP_Y } from "./config.js";
import { hotspotAt } from "./scene.js";
import {
  clickHotspot, chooseBrewOption, maybeReopenBrew, selectItem,
} from "./world.js";

const SLOT_W = 250, SLOT_H = 72, SLOT_Y = STRIP_Y + 34;

export function slotAt(x, y, world) {
  if (y < SLOT_Y || y > SLOT_Y + SLOT_H) return null;
  for (let i = 0; i < world.items.length; i++) {
    const sx = 32 + i * (SLOT_W + 16);
    if (x >= sx && x <= sx + SLOT_W) return world.items[i];
  }
  return null;
}

export function choiceAt(x, y, world) {
  const rects = world.dialogue.choiceRects || [];
  for (const r of rects) {
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return r.index;
  }
  return null;
}

export function handlePointerMove(world, x, y) {
  world.cursor = { x, y };
  world.hoverItem = null;
  world.hoverChoice = null;
  if (world.dialogue.choices) {
    const c = choiceAt(x, y, world);
    if (c !== null) world.hoverChoice = c;
    world.hoverId = null;
    return;
  }
  if (y < 500) {
    const h = hotspotAt(x, y);
    world.hoverId = h ? h.id : null;
  } else {
    world.hoverId = null;
    const item = slotAt(x, y, world);
    if (item) world.hoverItem = item;
  }
}

export function handlePointerClick(world, x, y) {
  // Brew choices eat the click first.
  if (world.dialogue.choices) {
    const c = choiceAt(x, y, world);
    if (c !== null) chooseBrewOption(world, c);
    return;
  }
  // Dialogue bar: click advances / dismisses the line.
  if (y >= DIALOGUE_Y && y < STRIP_Y) {
    if (world.dialogue.active) {
      world.dialogue.advance();
      maybeReopenBrew(world);
    }
    return;
  }
  // Inventory strip: select / deselect an item.
  if (y >= STRIP_Y) {
    const item = slotAt(x, y, world);
    if (item) selectItem(world, item.id);
    return;
  }
  // Scene: hotspot click walks Sari there and acts.
  const h = hotspotAt(x, y);
  if (h) clickHotspot(world, h.id);
}

export function handleKey(world, key) {
  const d = world.dialogue;
  if (key === " ") {
    if (d.active) {
      d.advance();
      maybeReopenBrew(world);
    }
    return;
  }
  if (key === "Escape") {
    if (d.choices) d.closeChoices();
    else if (d.active) { d.advance(); maybeReopenBrew(world); }
    world.selectedItem = null;
    return;
  }
  if (key === "Tab") {
    const ids = ["radio", "drawer", "darno"];
    const i = ids.indexOf(world.hoverId);
    world.hoverId = ids[(i + 1) % ids.length];
    return;
  }
  if (key === "1") selectItem(world, "photo");
  if (key === "2") selectItem(world, "spoon");
}

// Canvas CSS pixels -> game pixels (canvas is fixed 1280x720 internally).
export function toGameCoords(canvas, clientX, clientY) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((clientX - r.left) / r.width) * FIELD.w,
    y: ((clientY - r.top) / r.height) * FIELD.h,
  };
}
