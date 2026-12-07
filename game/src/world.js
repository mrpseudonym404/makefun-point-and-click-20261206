// world.js — pure state machine for KOPI TERAKHIR. No drawing, no browser.
// No combining: Foto Lama has exactly one use (show to Darno), Sendok Kayu
// exactly one use (brew with Darno). Every puzzle is solved by listening.
import {
  BREW_STEPS, DARNO_STAND_X, DRAWER_STAND_X, ITEMS, LINES,
  RADIO_STAND_X, SARI_HOME_X, WALK_SPEED,
} from "./config.js";
import { DialogueQueue } from "./dialogue.js";

export const STATIONS = ["off", "news", "dangdut", "keroncong"];

export function newWorld() {
  return {
    time: 0,
    seed: 1,
    station: "off",
    stationIndex: 0,
    dangdutPlayed: false,
    keroncongOn: false,
    talked: false,
    idleCount: 0,
    photoShown: false,
    drawerKnocks: 0,
    drawerOpen: false,
    cardRead: false,
    brewStep: -1, // -1 idle, 0 sugar, 1 ginger, 2 stir
    brewDone: false,
    won: false,
    wonAt: 0,
    sariX: SARI_HOME_X,
    sariTargetX: SARI_HOME_X,
    sariWalking: false,
    pendingAction: null, // {kind, ...} run when Sari arrives
    selectedItem: null,  // 'photo' | 'spoon' | null
    hoverId: null,       // hotspot id under the cursor
    cursor: { x: 640, y: 360 },
    dialogue: new DialogueQueue(),
    items: ITEMS.map((it) => ({ ...it })),
  };
}

// --- walking: one click walks AND acts ------------------------------------
export function walkTo(world, x, action) {
  world.sariTargetX = x;
  world.sariWalking = true;
  world.pendingAction = action || null;
}

export function updateWorld(world, dt) {
  world.time += dt;
  if (world.sariWalking) {
    const dx = world.sariTargetX - world.sariX;
    const step = WALK_SPEED * dt;
    if (Math.abs(dx) <= step) {
      world.sariX = world.sariTargetX;
      world.sariWalking = false;
      const action = world.pendingAction;
      world.pendingAction = null;
      if (action) runAction(world, action);
    } else {
      world.sariX += Math.sign(dx) * step;
    }
  }
  world.dialogue.tick();
}

// --- hotspot clicks (walk first, act on arrival) ---------------------------
export function clickHotspot(world, id) {
  if (world.won) return;
  if (id === "radio") walkTo(world, RADIO_STAND_X, { kind: "radio" });
  if (id === "drawer") walkTo(world, DRAWER_STAND_X, { kind: "drawer" });
  if (id === "darno") walkTo(world, DARNO_STAND_X, { kind: "darno", item: world.selectedItem });
}

export function runAction(world, action) {
  if (action.kind === "radio") tuneRadio(world);
  if (action.kind === "drawer") knockDrawer(world);
  if (action.kind === "darno") talkToDarno(world, action.item);
}

// --- P1: the song -----------------------------------------------------------
export function tuneRadio(world) {
  world.stationIndex = (world.stationIndex + 1) % STATIONS.length;
  world.station = STATIONS[world.stationIndex];
  const d = world.dialogue;
  if (world.station === "news") d.say("news");
  if (world.station === "dangdut") {
    if (!world.dangdutPlayed) {
      world.dangdutPlayed = true;
      d.say("dangdutFirst");
    } else {
      d.sayRaw("DARNO", "Not that one. That's a song for going home.");
    }
  }
  if (world.station === "keroncong") {
    if (!world.keroncongOn) {
      world.keroncongOn = true;
      d.say("keroncong");
    } else {
      d.say("keroncongRepeat");
    }
  }
  if (world.station === "off") d.sayRaw("SARI", "Quiet again. Just the rain on the tarp.");
}

// --- P2: the drawer ---------------------------------------------------------
export function knockDrawer(world) {
  const d = world.dialogue;
  if (world.drawerOpen) {
    d.sayRaw("SARI", "The card is still there. Two sugars, ginger, stir once.");
    return;
  }
  if (!world.photoShown) {
    d.say("drawerScold");
    return;
  }
  if (world.drawerKnocks === 0) {
    world.drawerKnocks = 1;
    d.say("knockOnce");
    return;
  }
  world.drawerKnocks = 2;
  world.drawerOpen = true;
  world.cardRead = true;
  d.say("drawerOpen");
}

// --- talking to Darno: photo use, spoon use, plain talk ---------------------
export function talkToDarno(world, item) {
  const d = world.dialogue;
  if (item === "photo") {
    showPhotoToDarno(world);
    return;
  }
  if (item === "spoon") {
    brewWithSpoon(world);
    return;
  }
  if (!world.talked) {
    world.talked = true;
    d.say("hum");
    return;
  }
  // Default talk cycles: hum / still her song / idle — never a dead click.
  const n = world.idleCount++ % 3;
  if (n === 0) d.say("hum");
  else if (n === 1) d.say(world.keroncongOn ? "keroncongRepeat" : "idle");
  else d.say("idle");
}

export function showPhotoToDarno(world) {
  const d = world.dialogue;
  if (!world.keroncongOn) {
    d.say("photoDeflect");
    return;
  }
  if (!world.photoShown) {
    world.photoShown = true;
    d.say("photoClue");
    return;
  }
  d.say("photoAfter");
}

export function brewWithSpoon(world) {
  const d = world.dialogue;
  if (!world.cardRead) {
    d.say("spoonTooSoon");
    return;
  }
  if (world.brewDone) {
    d.sayRaw("DARNO", "That's her cup. I can still taste it.");
    return;
  }
  if (world.brewStep < 0) world.brewStep = 0;
  const step = BREW_STEPS[world.brewStep];
  d.openChoices(step.prompt, step.options);
}

// --- P3: the brew, three dialogue choices -----------------------------------
export function chooseBrewOption(world, index) {
  const d = world.dialogue;
  const step = BREW_STEPS[world.brewStep];
  if (!step) return;
  if (index === step.correct) {
    if (world.brewStep === 2) {
      world.brewStep = -1;
      world.brewDone = true;
      finishBrew(world);
      return;
    }
    world.brewStep += 1;
    const next = BREW_STEPS[world.brewStep];
    d.openChoices(next.prompt, next.options);
  } else {
    d.say(step.wrong);
    // The wrong line queues behind the choices; re-open the same step after it.
    d.closeChoices();
    const again = BREW_STEPS[world.brewStep];
    // Queue the retry choice once the correction line is dismissed.
    world._retryStep = world.brewStep;
    world._retryPrompt = again.prompt;
    world._retryOptions = again.options;
  }
}

// Called by input when the correction line has been dismissed.
export function maybeReopenBrew(world) {
  if (world._retryStep !== undefined && !world.dialogue.active && !world.dialogue.choices) {
    const step = world._retryStep;
    world.dialogue.openChoices(world._retryPrompt, world._retryOptions);
    world._retryStep = undefined;
  }
}

function finishBrew(world) {
  const d = world.dialogue;
  world.won = true;
  world.wonAt = world.time;
  d.say("endingDarno");
  d.sayRaw("SARI", "Then the warung can go. The recipe stays.");
  if (world.dangdutPlayed) d.say("dangdutCallback");
}

// --- inventory ---------------------------------------------------------------
export function selectItem(world, id) {
  world.selectedItem = world.selectedItem === id ? null : id;
}

export function itemById(world, id) {
  return world.items.find((it) => it.id === id);
}

export { LINES };
