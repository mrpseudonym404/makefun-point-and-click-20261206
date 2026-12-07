// dialogue.js — the dialogue queue lives here and ONLY here.
// world.js calls it; it never duplicates queue logic. Lines hold no "http".
import { LINES } from "./config.js";

export class DialogueQueue {
  constructor() {
    this.queue = [];      // pending {speaker, text}
    this.current = null;  // line being shown
    this.shown = 0;       // chars revealed by the typewriter
    this.instant = false; // shot mode: render the whole line at once
    this.choices = null;  // brew choices {prompt, options:[..]} or null
    this.choiceRects = [];
  }

  say(key) {
    const line = LINES[key];
    if (!line) return;
    this.queue.push({ speaker: line.speaker, text: line.text });
    this.pump();
  }

  sayRaw(speaker, text) {
    this.queue.push({ speaker, text });
    this.pump();
  }

  // Show the next queued line if the bar is empty.
  pump() {
    if (!this.current && this.queue.length > 0) {
      this.current = this.queue.shift();
      this.shown = this.instant ? this.current.text.length : 0;
    }
  }

  // Advance the typewriter one step; returns true when the line is complete.
  tick() {
    if (!this.current) return true;
    if (this.shown < this.current.text.length) {
      this.shown = Math.min(this.current.text.length, this.shown + 2);
      return this.shown >= this.current.text.length;
    }
    return true;
  }

  // Click / Space on the bar: complete the line, then dismiss it.
  advance() {
    if (!this.current) return false;
    if (this.shown < this.current.text.length) {
      this.shown = this.current.text.length;
      return true;
    }
    this.current = null;
    this.pump();
    return true;
  }

  clear() {
    this.queue = [];
    this.current = null;
    this.shown = 0;
    this.choices = null;
    this.choiceRects = [];
  }

  get active() {
    return this.current !== null;
  }

  get visibleText() {
    if (!this.current) return "";
    return this.current.text.slice(0, this.shown);
  }

  get doneTyping() {
    return this.current && this.shown >= this.current.text.length;
  }

  // Brew choice UI: replaces the dialogue line until an option is picked.
  openChoices(prompt, options) {
    this.choices = { prompt, options };
    this.current = null;
    this.queue = [];
  }

  closeChoices() {
    this.choices = null;
    this.choiceRects = [];
  }
}

// Wrap a line to at most two rendered lines of <=70 chars each.
export function wrapLine(text, maxChars = 70) {
  const words = text.split(" ");
  const lines = [];
  let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length > maxChars && cur) {
      lines.push(cur);
      cur = w;
    } else {
      cur = (cur + " " + w).trim();
    }
  }
  if (cur) lines.push(cur);
  return lines.slice(0, 2);
}
