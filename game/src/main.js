// main.js — boot + fixed-step 1/60 loop + ?shot=<name>&seed=1 staging hook.
// No stored state anywhere. Shot mode paints twice and sets window.__shotReady.
import { FIELD } from "./config.js";
import { newWorld, updateWorld } from "./world.js";
import { paintWarung } from "./paint.js";
import { drawDialogueBar, drawInventoryStrip, drawCursorVerb } from "./hud.js";
import { handlePointerMove, handlePointerClick, handleKey, toGameCoords } from "./input.js";
import { stageShot } from "./staging.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const statusEl = document.getElementById("status");

function paint(world) {
  ctx.clearRect(0, 0, FIELD.w, FIELD.h);
  paintWarung(ctx, world);
  drawDialogueBar(ctx, world);
  drawInventoryStrip(ctx, world);
  drawCursorVerb(ctx, world);
}

function boot() {
  const params = new URLSearchParams(location.search);
  const shot = params.get("shot");
  const seed = Number(params.get("seed") || "1");

  let world;
  if (shot) {
    world = stageShot(shot);
    world.seed = seed;
    paint(world);
    paint(world);
    window.__shotReady = true;
    if (statusEl) statusEl.textContent = "shot:" + shot;
    return;
  }

  world = newWorld();
  world.dialogue.say("openingSari");

  canvas.addEventListener("pointermove", (e) => {
    const p = toGameCoords(canvas, e.clientX, e.clientY);
    handlePointerMove(world, p.x, p.y);
  });
  canvas.addEventListener("pointerdown", (e) => {
    const p = toGameCoords(canvas, e.clientX, e.clientY);
    handlePointerClick(world, p.x, p.y);
  });
  window.addEventListener("keydown", (e) => {
    if (e.key === "Tab") e.preventDefault();
    handleKey(world, e.key);
  });

  let last = performance.now();
  let acc = 0;
  const STEP = 1000 / 60;
  function frame(now) {
    acc += Math.min(now - last, 100);
    last = now;
    while (acc >= STEP) {
      updateWorld(world, 1 / 60);
      acc -= STEP;
    }
    paint(world);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

boot();
