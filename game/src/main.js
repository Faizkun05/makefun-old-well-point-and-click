// main.js — boot, input and the game loop. Clicks answer at once: a ripple
// where you clicked, Jang walks there, and the hotspot fires on arrival.
// Double-click hurries. Keyboard walks too, for players who prefer it.

import { ROOMS, hotspotAt } from './story.js';
import { createState, say } from './state.js';
import { contextualHint, examineItem, interact } from './logic.js';
import { BUTTONS, ENDING_BUTTON, TITLE_BUTTONS, VIEW, choiceRects, drawGame, inventorySlotRect } from './render.js';
import { SoundBox } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const state = createState();
const sound = new SoundBox();
const keys = new Set();
let lastClickAt = 0;
let stepSoundAt = 0;

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const shotMode = shotName ? stageShot(state, shotName) : false;

function announce(text) {
  if (statusEl) statusEl.textContent = text;
}

function toGameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW.width,
    y: ((event.clientY - rect.top) / rect.height) * VIEW.height,
  };
}

function inside(point, rect) {
  return point.x >= rect.x && point.x <= rect.x + rect.w
    && point.y >= rect.y && point.y <= rect.y + rect.h;
}

function walkTo(x, y, hurry = false) {
  const floor = ROOMS[state.room].floor;
  state.player.tx = Math.min(1236, Math.max(44, x));
  state.player.ty = Math.min(floor.maxY, Math.max(floor.minY, y));
  state.player.hurry = hurry;
  state.player.walking = true;
}

function startGame() {
  state.screen = 'play';
  state.room = 'well';
  sound.wake();
  sound.ghostHum();
  say(state, [
    { speaker: 'Jang', text: 'Midnight. The house is asleep, the moon is up, and the old well is… whispering my name.' },
    { speaker: '???', text: 'Psst. Jang. Jang! Over here, dear.' },
    { speaker: 'Jang', text: 'Okay. Either I am dreaming, or the well has a resident. Click the ghost, Jang. Be brave.' },
  ]);
  announce('The game begins at the old well. Click the ghost to talk.');
}

function resetGame() {
  const fresh = createState();
  Object.assign(state, fresh);
  startGame();
}

function advanceDialogue() {
  const d = state.dialogue;
  if (!d || d.queue.length === 0) return;
  const current = d.queue[0];
  if (d.chars < current.text.length) {
    d.chars = current.text.length;
    return;
  }
  if (d.choices && d.queue.length === 1) return; // waiting for a choice click
  d.queue.shift();
  d.chars = 0;
  sound.click();
  if (d.queue.length === 0) {
    const done = d.onDone;
    state.dialogue = null;
    if (done) done();
  }
}

function chooseReply(index) {
  const d = state.dialogue;
  if (!d || !d.choices || !d.choices[index]) return;
  const choice = d.choices[index];
  state.dialogue = null;
  sound.click();
  choice.run(state, sound);
}

function pressButton(id) {
  sound.wake();
  if (id === 'hint') {
    state.hintUntil = state.time + 5;
    sound.click();
    if (state.screen === 'play' && !state.dialogue) {
      say(state, [{ speaker: 'Jang', text: contextualHint(state) }]);
    }
  } else if (id === 'sound') {
    state.muted = !state.muted;
    sound.setMuted(state.muted);
    if (!state.muted) sound.click();
  } else if (id === 'help') {
    state.showHelp = !state.showHelp;
    sound.click();
  }
}

function handleClick(point) {
  sound.wake();
  if (state.showHelp) {
    state.showHelp = false;
    return;
  }
  if (state.screen === 'title') {
    if (inside(point, TITLE_BUTTONS.play)) startGame();
    else if (inside(point, TITLE_BUTTONS.how)) state.showHelp = true;
    return;
  }
  if (state.screen === 'ending') {
    if (inside(point, ENDING_BUTTON)) resetGame();
    return;
  }
  for (const [id, rect] of Object.entries(BUTTONS)) {
    if (inside(point, rect)) {
      pressButton(id);
      return;
    }
  }
  if (state.dialogue) {
    const d = state.dialogue;
    if (d.choices && d.queue.length === 1 && d.chars >= d.queue[0].text.length) {
      const rects = choiceRects(d.choices.length);
      const index = rects.findIndex((r) => inside(point, r));
      if (index >= 0) chooseReply(index);
      return;
    }
    advanceDialogue();
    return;
  }
  // Inventory: select, deselect, or examine with a second click on the slot.
  if (point.y >= VIEW.inventoryY) {
    for (let i = 0; i < state.inventory.length; i += 1) {
      if (inside(point, inventorySlotRect(i))) {
        const item = state.inventory[i];
        if (state.selected === item) {
          state.selected = null;
          examineItem(state, item);
        } else {
          state.selected = item;
          sound.click();
        }
        return;
      }
    }
    return;
  }
  const now = performance.now();
  const hurry = now - lastClickAt < 320;
  lastClickAt = now;
  state.clickMarker = { x: point.x, y: point.y, born: state.time };
  const hotspot = hotspotAt(state.room, point.x, point.y);
  if (hotspot) {
    state.pendingHotspot = hotspot.id;
    walkTo(hotspot.walk[0], hotspot.walk[1], hurry);
    // Already standing there? Answer at once, no waiting.
    const dx = state.player.x - hotspot.walk[0];
    const dy = state.player.y - hotspot.walk[1];
    if (dx * dx + dy * dy < 900) arriveAtHotspot();
  } else {
    state.pendingHotspot = null;
    walkTo(point.x, point.y, hurry);
  }
}

function arriveAtHotspot() {
  if (!state.pendingHotspot) return;
  const id = state.pendingHotspot;
  state.pendingHotspot = null;
  state.player.walking = false;
  interact(state, id, sound);
  const d = state.dialogue;
  if (d && d.queue[0]) announce(`${d.queue[0].speaker}: ${d.queue[0].text}`);
}

canvas.addEventListener('pointermove', (event) => {
  const point = toGameCoords(event);
  state.mouse.x = point.x;
  state.mouse.y = point.y;
  state.mouse.inside = true;
  state.hover = state.screen === 'play' && point.y < VIEW.inventoryY
    ? hotspotAt(state.room, point.x, point.y)
    : null;
});
canvas.addEventListener('pointerleave', () => {
  state.mouse.inside = false;
  state.hover = null;
});
canvas.addEventListener('pointerdown', (event) => {
  if (event.button === 2) {
    state.selected = null;
    return;
  }
  handleClick(toGameCoords(event));
});
canvas.addEventListener('contextmenu', (event) => event.preventDefault());

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  keys.add(key);
  if (key === ' ' || key === 'enter') {
    event.preventDefault();
    sound.wake();
    if (state.screen === 'title') startGame();
    else if (state.dialogue) advanceDialogue();
  } else if (key === 'h') {
    pressButton('hint');
  } else if (key === 'm') {
    pressButton('sound');
  } else if (key === 'escape') {
    state.selected = null;
    state.showHelp = false;
  } else if (key >= '1' && key <= '8') {
    const item = state.inventory[Number(key) - 1];
    if (item) state.selected = state.selected === item ? null : item;
  } else if (key === 'e' && state.screen === 'play' && !state.dialogue) {
    const p = state.player;
    let nearest = null;
    let best = Infinity;
    for (const h of ROOMS[state.room].hotspots) {
      const dx = p.x - h.walk[0];
      const dy = p.y - h.walk[1];
      const dist = dx * dx + dy * dy;
      if (dist < best) { best = dist; nearest = h; }
    }
    if (nearest) {
      state.pendingHotspot = nearest.id;
      walkTo(nearest.walk[0], nearest.walk[1], false);
      if (best < 900) arriveAtHotspot();
    }
  }
});
window.addEventListener('keyup', (event) => keys.delete(event.key.toLowerCase()));

function update(dt) {
  if (shotMode) return; // staged screenshot: hold the perfect frame
  state.time += dt;
  const d = state.dialogue;
  if (d && d.queue.length > 0) {
    const before = Math.floor(d.chars);
    d.chars = Math.min(d.queue[0].text.length, d.chars + dt * 46);
    if (Math.floor(d.chars) !== before && Math.floor(d.chars) % 4 === 0) sound.blip();
  }
  if (state.screen !== 'play' || state.dialogue) return;
  const p = state.player;
  // Keyboard walking cancels any click target.
  let kx = 0;
  let ky = 0;
  if (keys.has('arrowleft') || keys.has('a')) kx -= 1;
  if (keys.has('arrowright') || keys.has('d')) kx += 1;
  if (keys.has('arrowup') || keys.has('w')) ky -= 1;
  if (keys.has('arrowdown') || keys.has('s')) ky += 1;
  if (kx !== 0 || ky !== 0) {
    const floor = ROOMS[state.room].floor;
    const speed = 265;
    p.x = Math.min(1236, Math.max(44, p.x + kx * speed * dt));
    p.y = Math.min(floor.maxY, Math.max(floor.minY, p.y + ky * speed * 0.55 * dt));
    if (kx !== 0) p.facing = kx > 0 ? 1 : -1;
    p.walking = true;
    p.phase += dt * 11;
    state.pendingHotspot = null;
    p.tx = p.x;
    p.ty = p.y;
    return;
  }
  if (!p.walking) {
    p.phase += dt * 2.2; // gentle idle breathing
    return;
  }
  const dx = p.tx - p.x;
  const dy = p.ty - p.y;
  const dist = Math.hypot(dx, dy);
  const speed = p.hurry ? 520 : 300;
  if (dist < 6) {
    p.x = p.tx;
    p.y = p.ty;
    p.walking = false;
    arriveAtHotspot();
    return;
  }
  const step = Math.min(dist, speed * dt);
  p.x += (dx / dist) * step;
  p.y += (dy / dist) * step;
  if (Math.abs(dx) > 4) p.facing = dx > 0 ? 1 : -1;
  p.phase += dt * (p.hurry ? 15 : 11);
  if (state.time > stepSoundAt) {
    stepSoundAt = state.time + 0.27;
    sound.step();
  }
}

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  update(dt);
  drawGame(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// A small handle for playtesting tools; harmless in the browser.
window.__oldWell = { state, interact: (id) => interact(state, id, sound), startGame };
