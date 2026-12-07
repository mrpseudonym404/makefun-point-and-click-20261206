// scene.js — the painted room as data: layers, decor, hotspot definitions.
// paint.js renders this; nothing here draws.
import { GEOMETRY, HOTSPOTS } from "./config.js";

export const ROOM = {
  // Back wall: warm plaster, dark wood beam, poster, stopped clock.
  backWall: {
    poster: { ...GEOMETRY.poster, lines: ["KERONCONG MALAM", "92.1 FM", "Setiap Jumat"] },
    clock: { ...GEOMETRY.clock, time: "2:47", stopped: true },
    beamY: 96,
  },
  // Left shelf: jars and the old radio.
  shelf: {
    y: GEOMETRY.shelfY,
    x0: 60, x1: 330,
    jars: [
      { x: 84, w: 34, h: 52, color: "#7a5a34", label: "GULA" },
      { x: 128, w: 30, h: 44, color: "#5c6b4a", label: "TEH" },
      { x: 166, w: 26, h: 40, color: "#8a4a3a", label: "JAHE" },
    ],
    radio: { ...GEOMETRY.radio, w: 120, h: 86 },
  },
  // Centre: long wooden counter under the single hanging bulb.
  counter: {
    x0: 330, x1: 900, topY: 380, bottomY: 500,
    kettle: { x: 700, y: 340 },
    cups: [{ x: 760 }, { x: 800 }],
    drawer: { ...GEOMETRY.drawer },
  },
  // Right: the open front — rain, wet street, bicycle, demolition stakes.
  openFront: {
    x0: 900, x1: 1280,
    bicycle: { x: 960, y: 430 },
    stakes: [{ x: 1150, y: 470 }, { x: 1210, y: 478 }],
    puddleY: 478,
  },
  bulb: { ...GEOMETRY.bulb, cordFromY: 0, cordToY: 150 },
  characters: {
    sari: { homeX: GEOMETRY.sariHome.x, baseY: GEOMETRY.sariHome.y, height: 300 },
    darno: { homeX: GEOMETRY.darnoHome.x, baseY: GEOMETRY.darnoHome.y, height: 260 },
  },
};

// The three hotspots, with their rects from config. Hovering one shows its
// verb next to the cursor; clicking walks Sari there and acts.
export const HOTSPOT_DEFS = HOTSPOTS.map((h) => ({
  id: h.id,
  label: h.label,
  verb: h.verb,
  rect: { x: h.x, y: h.y, w: h.w, h: h.h },
  cx: h.cx,
  cy: h.cy,
}));

export function hotspotAt(x, y) {
  for (const h of HOTSPOT_DEFS) {
    const r = h.rect;
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return h;
  }
  return null;
}
