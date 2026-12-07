// config.js — every tuning number, palette, field and hotspot for KOPI TERAKHIR.
// One warung, three hotspots, dialogue, two-item inventory.
export const GAME_PITCH = "Point-and-click: one warung, three hotspots, dialogue, two-item inventory; Pak Darno remembers what you did.";

export const FIELD = { w: 1280, h: 720 };
export const SCENE_H = 500;      // scene occupies y 0..500
export const DIALOGUE_Y = 500;   // dialogue bar y 500..600
export const STRIP_Y = 600;      // inventory strip y 600..720

export const PALETTE = {
  night: "#1b2436",
  wall: "#3a2f28",
  wallDark: "#2b211b",
  floor: "#241a14",
  counterWood: "#6b4a2f",
  counterTop: "#8a6238",
  counterEdge: "#4a3018",
  amber: "#ffb347",
  amberSoft: "#ffcf7d",
  lampGlow: "rgba(255, 179, 71, 0.28)",
  rainBlue: "#7fa3c8",
  rainDark: "#26354a",
  rainStreak: "rgba(190, 215, 240, 0.55)",
  bar: "rgba(12, 10, 8, 0.92)",
  barEdge: "#5a4632",
  strip: "#171310",
  cream: "#f2e6c9",
  ink: "#f5ecd7",
  dim: "#b9a98c",
  sariShirt: "#c96f4a",
  sariApron: "#e8ddc4",
  sariSkin: "#d9a06f",
  sariHair: "#241a12",
  darnoCoat: "#4a4438",
  darnoCap: "#5c5344",
  darnoSkin: "#c98f5f",
  darnoShirt: "#8a7a5c",
  radioCream: "#e8d9b0",
  radioDial: "#ff9d2e",
  drawerWood: "#5d3d22",
  cardPaper: "#f4ead2",
  dawn: "#e8c9a0",
  dawnSky: "#e9b98a",
  gold: "#e8b64c",
};

// Frozen geometry (audit fix 1): no hotspot sits under y 500.
export const GEOMETRY = {
  bulb: { x: 640, y: 180 },
  counterTopY: 380,
  drawer: { x: 560, y: 430, w: 120, h: 50 },
  sariHome: { x: 540, y: 360 },
  darnoHome: { x: 1010, y: 430 },
  radio: { x: 170, y: 260 },
  shelfY: 300,
  clock: { x: 1180, y: 90 },
  poster: { x: 330, y: 120, w: 190, h: 110 },
};

export const HOTSPOTS = [
  { id: "radio",  label: "RADIO",  verb: "TUNE RADIO",  x: 110, y: 210, w: 130, h: 110, cx: 170, cy: 260 },
  { id: "drawer", label: "DRAWER", verb: "OPEN DRAWER", x: 560, y: 425, w: 130, h: 60,  cx: 625, cy: 455 },
  { id: "darno",  label: "DARNO",  verb: "TALK TO DARNO", x: 930, y: 300, w: 170, h: 200, cx: 1010, cy: 430 },
];

export const ITEMS = [
  { id: "photo", name: "Foto Lama",  key: "1", hint: "A faded 1978 photo of Darno and his late wife, at this warung." },
  { id: "spoon", name: "Sendok Kayu", key: "2", hint: "Mother's wooden spoon. The only spoon that never clinks on glass." },
];

export const OBJECTIVE = "Brew her coffee before dawn";
export const RECIPE_CARD = "KOPI DARNO: 2 sugars, 1 slice ginger, stir ONCE with wood, clockwise. Never more.";
export const END_CAPTION = "The recipe stays.";

// Dialogue table. Every rendered line wraps at 70 chars, at most 2 lines.
export const LINES = {
  openingSari: { speaker: "SARI", text: "Last night, Pak Darno. Friday — one cup, the way she made it." },
  hum: { speaker: "DARNO", text: "*He hums three low notes, off-key, like he's done for forty years.*" },
  keroncong: { speaker: "DARNO", text: "That song… 1978. She sat on that stool. Same rain." },
  keroncongRepeat: { speaker: "DARNO", text: "Still her song." },
  news: { speaker: "DARNO", text: "News? On her last night? Turn it off." },
  dangdutFirst: { speaker: "DARNO", text: "Not that one. That's a song for going home — not for falling in love." },
  photoDeflect: { speaker: "DARNO", text: "Not yet. Put her song on first — the radio. Then I'll remember." },
  photoClue: { speaker: "DARNO", text: "Two sugars. She kept the card in the drawer — knock twice, gently, like she did. Never force it." },
  drawerScold: { speaker: "DARNO", text: "Don't force it. She hated anything forced. Show me her first." },
  knockOnce: { speaker: "DARNO", text: "Once more. Softly." },
  drawerOpen: { speaker: "DARNO", text: "There. You listened. She always said you listen like your mother." },
  spoonTooSoon: { speaker: "DARNO", text: "Don't guess. She hated guessing — read her writing first." },
  photoAfter: { speaker: "DARNO", text: "Keep it. Somebody should remember what this place looked like." },
  sugarWrong: { speaker: "DARNO", text: "Two. She always said two is enough." },
  gingerWrong: { speaker: "DARNO", text: "One slice. She could taste a second." },
  stirWrong: { speaker: "DARNO", text: "Once. She never stirred twice." },
  idle: { speaker: "DARNO", text: "Forty years on this stool. Same rain." },
  endingDarno: { speaker: "DARNO", text: "That's her cup. Forty years… and the rain finally tastes right." },
  endingSari: { speaker: "SARI", text: "Then the warung can go. The recipe stays." },
  dangdutCallback: { speaker: "DARNO", text: "And don't play that dangdut again. She'd have laughed at you." },
};

// Brew steps: [prompt, [optionA, optionB], correctIndex]
export const BREW_STEPS = [
  { prompt: "How much sugar?", options: ["Two", "Three"], correct: 0, wrong: "sugarWrong" },
  { prompt: "How much ginger?", options: ["A slice", "None"], correct: 0, wrong: "gingerWrong" },
  { prompt: "How do you stir?", options: ["Once, clockwise", "Twice"], correct: 0, wrong: "stirWrong" },
];

export const WALK_SPEED = 650; // px per second; cross-screen in under 2 s
export const SARI_HOME_X = 540;
export const DARNO_STAND_X = 880; // where Sari stops to talk to Darno
export const RADIO_STAND_X = 300;
export const DRAWER_STAND_X = 620;
