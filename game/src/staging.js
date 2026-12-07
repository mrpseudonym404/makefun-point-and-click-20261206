// staging.js — stageShot(name, world): fresh world + scripted actions advanced
// in fixed steps from seed 1. Every shot is a real render of the game's own
// code, reachable in the actual game. Dialogue renders fully at once here.
import { newWorld, clickHotspot, selectItem, updateWorld, walkTo } from "./world.js";
import { SARI_HOME_X } from "./config.js";

const STEP = 1 / 60;

function stepWorld(world, seconds) {
  const n = Math.round(seconds / STEP);
  for (let i = 0; i < n; i++) updateWorld(world, STEP);
}

function settle(world) {
  // Walk + act + let the typewriter finish (instant in shot mode).
  stepWorld(world, 3);
  world.dialogue.instant = true;
  world.dialogue.shown = world.dialogue.current ? world.dialogue.current.text.length : 0;
}

export function stageShot(name) {
  const world = newWorld();
  world.seed = 1;
  world.dialogue.instant = true;
  world.time = 1.6; // fixed pulse phase, so every capture matches

  if (name === "cover") {
    // Opening frame: Sari's first line, cursor on the drawer.
    world.dialogue.say("openingSari");
    world.hoverId = "drawer";
    world.cursor = { x: 625, y: 480 };
    settle(world);
  } else if (name === "dialogue") {
    // Keroncong playing: Darno upright, music notes, his 1978 line.
    clickHotspot(world, "radio");
    stepWorld(world, 1.2);
    clickHotspot(world, "radio");
    stepWorld(world, 1.2);
    clickHotspot(world, "radio");
    settle(world);
    world.dialogue.clear();
    world.dialogue.say("keroncong");
    world.dialogue.shown = world.dialogue.current.text.length;
  } else if (name === "puzzle") {
    // Drawer open, recipe card out, spoon selected, the memory line.
    world.keroncongOn = true;
    world.station = "keroncong";
    world.stationIndex = 3;
    world.photoShown = true;
    clickHotspot(world, "drawer");
    stepWorld(world, 1.2);
    clickHotspot(world, "drawer");
    settle(world);
    // Step back to the counter so the card and its tag read cleanly.
    walkTo(world, SARI_HOME_X);
    stepWorld(world, 1.5);
    selectItem(world, "spoon");
    world.dialogue.clear();
    world.dialogue.say("drawerOpen");
    world.dialogue.shown = world.dialogue.current.text.length;
  } else if (name === "ending") {
    // Won: Darno drinks with both hands, photo + spoon on the lit counter,
    // rain stopped, dawn light, end caption in the scene.
    world.keroncongOn = true;
    world.photoShown = true;
    world.drawerOpen = false; // card read and put away; the payoff is on the counter
    world.cardRead = true;
    world.brewDone = true;
    world.won = true;
    world.wonAt = world.time;
    world.dialogue.clear();
    world.dialogue.say("endingDarno");
    world.dialogue.shown = world.dialogue.current.text.length;
    stepWorld(world, 0.5);
  } else {
    world.dialogue.say("openingSari");
    settle(world);
  }
  // Freeze the pulse phase so the frame is identical on every capture.
  world.time = 1.6;
  return world;
}
