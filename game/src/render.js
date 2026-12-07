// render.js — composes each frame: painted room, living details (fireflies,
// steam, whisper rings), the cast, hotspot labels, dialogue, inventory and
// the custom cursor that always says what will answer back.

import { GAME_SUBTITLE, GAME_TITLE, ITEMS, ROOMS } from './story.js';
import { objective } from './logic.js';
import { roomBackdrop } from './paint-rooms.js';
import { drawBucket, drawCat, drawDad, drawItemIcon, drawJang, drawMom, drawNyi } from './paint-actors.js';

export const VIEW = { width: 1280, height: 720, inventoryY: 632 };
export const BUTTONS = {
  hint: { x: 1012, y: 16, w: 78, h: 40, label: 'Hint' },
  sound: { x: 1098, y: 16, w: 78, h: 40, label: 'Sound' },
  help: { x: 1184, y: 16, w: 78, h: 40, label: 'Help' },
};
export const TITLE_BUTTONS = {
  play: { x: 452, y: 452, w: 376, h: 68 },
  how: { x: 512, y: 536, w: 256, h: 48 },
};
export const ENDING_BUTTON = { x: 512, y: 618, w: 256, h: 52 };

export function inventorySlotRect(index) {
  return { x: 16 + index * 84, y: 640, w: 76, h: 72 };
}

export function choiceRects(count) {
  const rects = [];
  const w = 340;
  const total = count * w + (count - 1) * 16;
  const startX = 640 - total / 2;
  for (let i = 0; i < count; i += 1) {
    rects.push({ x: startX + i * (w + 16), y: 570, w, h: 40 });
  }
  return rects;
}

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let current = '';
  for (const word of words) {
    const trial = current ? `${current} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = trial;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function pill(ctx, x, y, text, fill = 'rgba(10,14,30,.82)', color = '#f4e7cf', font = '600 17px Georgia, serif') {
  ctx.font = font;
  const w = ctx.measureText(text).width + 28;
  ctx.fillStyle = fill;
  roundRectPath(ctx, x, y, w, 34, 17);
  ctx.fill();
  ctx.strokeStyle = 'rgba(244,231,207,.35)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + 14, y + 18);
  ctx.textBaseline = 'alphabetic';
  return w;
}

function fireflies(ctx, time, count, seedOffset) {
  for (let i = 0; i < count; i += 1) {
    const px = 90 + ((i * 173 + seedOffset) % 1100) + Math.sin(time * 0.7 + i * 1.7) * 34;
    const py = 330 + ((i * 97) % 240) + Math.cos(time * 0.9 + i * 2.3) * 22;
    const glow = 0.35 + 0.65 * Math.abs(Math.sin(time * 1.8 + i * 2.1));
    ctx.fillStyle = `rgba(255,233,140,${0.75 * glow})`;
    ctx.beginPath(); ctx.arc(px, py, 2.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = `rgba(255,233,140,${0.16 * glow})`;
    ctx.beginPath(); ctx.arc(px, py, 9, 0, Math.PI * 2); ctx.fill();
  }
}

function drawWellLife(ctx, state) {
  const t = state.time;
  fireflies(ctx, t, 16, 40);
  // Whisper rings rising from the well mouth while Nyi is stuck.
  if (!state.flags.bucketOff) {
    for (let i = 0; i < 3; i += 1) {
      const p = (t * 0.32 + i / 3) % 1;
      ctx.strokeStyle = `rgba(170,225,255,${0.4 * (1 - p)})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(640, 452 - p * 130, 60 + p * 90, 16 + p * 26, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  if (state.flags.lanternOn) {
    const flicker = 0.85 + Math.sin(t * 9) * 0.06 + Math.sin(t * 23) * 0.04;
    const glow = ctx.createRadialGradient(1006, 462, 8, 1006, 462, 150 * flicker);
    glow.addColorStop(0, 'rgba(255,205,110,.5)');
    glow.addColorStop(1, 'rgba(255,205,110,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(1006, 462, 150 * flicker, 0, Math.PI * 2); ctx.fill();
  }
}

function drawKitchenLife(ctx, state) {
  const t = state.time;
  // Steam curls from Mom's pot.
  for (let i = 0; i < 5; i += 1) {
    const p = (t * 0.4 + i / 5) % 1;
    ctx.fillStyle = `rgba(255,250,240,${0.34 * (1 - p)})`;
    ctx.beginPath();
    ctx.ellipse(270 + Math.sin(t * 2 + i * 2) * 14, 336 - p * 96, 13 + p * 18, 9 + p * 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  const flicker = 0.8 + Math.sin(t * 11) * 0.12;
  const glow = ctx.createRadialGradient(268, 492, 8, 268, 492, 170 * flicker);
  glow.addColorStop(0, 'rgba(255,160,70,.34)');
  glow.addColorStop(1, 'rgba(255,160,70,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(268, 492, 170 * flicker, 0, Math.PI * 2); ctx.fill();
}

function drawHallwayDark(ctx, state) {
  // Darkness with a flashlight pool around Jang and a soft beam ahead.
  const p = state.player;
  const dark = ctx.createRadialGradient(p.x, p.y - 90, 90, p.x, p.y - 90, 560);
  dark.addColorStop(0, 'rgba(4,6,18,0)');
  dark.addColorStop(0.55, 'rgba(4,6,18,.3)');
  dark.addColorStop(1, 'rgba(4,6,18,.6)');
  ctx.fillStyle = dark;
  ctx.fillRect(0, 0, 1280, 632);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const beam = ctx.createLinearGradient(p.x, p.y - 96, p.x + p.facing * 340, p.y - 60);
  beam.addColorStop(0, 'rgba(255,240,190,.3)');
  beam.addColorStop(1, 'rgba(255,240,190,0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(p.x + p.facing * 18, p.y - 104);
  ctx.lineTo(p.x + p.facing * 350, p.y - 168);
  ctx.lineTo(p.x + p.facing * 350, p.y + 26);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawCast(ctx, state) {
  const t = state.time;
  const p = state.player;
  const jangScale = 0.82 + ((p.y - 470) / 150) * 0.26;
  const drawJangHere = () => drawJang(ctx, p.x, p.y, jangScale, p.facing, p.phase, p.walking);
  if (state.room === 'well') {
    drawNyi(ctx, 640, 428, 1.02, t, !state.flags.bucketOff);
    drawJangHere();
  } else if (state.room === 'kitchen') {
    if (state.flags.catFed) drawCat(ctx, 726, 606, 0.92, t, true);
    else drawCat(ctx, 628, 514, 1.0, t, false);
    if (p.y < 585) drawJangHere();
    drawMom(ctx, 888, 588, 1.0, t);
    if (p.y >= 585) drawJangHere();
  } else {
    if (p.y < 588) drawJangHere();
    drawDad(ctx, 845, 592, 1.0, t, state.flags.dadAwake);
    if (p.y >= 588) drawJangHere();
  }
}

function drawHotspotHints(ctx, state) {
  const showLabels = state.time < state.hintUntil;
  const hotspots = ROOMS[state.room].hotspots;
  hotspots.forEach((h, i) => {
    const pulse = 0.55 + 0.45 * Math.sin(state.time * 3 + i * 1.3);
    ctx.fillStyle = `rgba(255,233,140,${0.5 * pulse})`;
    ctx.beginPath(); ctx.arc(h.cx, h.cy, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = `rgba(255,233,140,${0.35 * pulse})`;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(h.cx, h.cy, 9 + pulse * 4, 0, Math.PI * 2); ctx.stroke();
    if (showLabels) {
      ctx.font = '600 16px Georgia, serif';
      const w = ctx.measureText(h.label).width + 22;
      const x = Math.min(1272 - w, Math.max(8, h.cx - w / 2));
      const y = Math.max(64, h.cy - h.ry - 40);
      ctx.strokeStyle = 'rgba(255,233,140,.55)';
      ctx.setLineDash([6, 5]);
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(h.cx, h.cy, h.rx, h.ry, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      pill(ctx, x, y, h.label, 'rgba(24,20,8,.88)', '#ffe9a8', '600 16px Georgia, serif');
    }
  });
  if (state.clickMarker) {
    const age = state.time - state.clickMarker.born;
    if (age < 0.6) {
      ctx.strokeStyle = `rgba(255,244,200,${1 - age / 0.6})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(state.clickMarker.x, state.clickMarker.y, 10 + age * 46, 4 + age * 16, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}

function drawTopBar(ctx, state) {
  pill(ctx, 16, 16, objective(state));
  Object.entries(BUTTONS).forEach(([id, b]) => {
    const active = (id === 'sound' && state.muted) || (id === 'help' && state.showHelp);
    ctx.fillStyle = active ? 'rgba(122,58,80,.92)' : 'rgba(10,14,30,.82)';
    roundRectPath(ctx, b.x, b.y, b.w, b.h, 12);
    ctx.fill();
    ctx.strokeStyle = 'rgba(244,231,207,.4)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#f4e7cf';
    ctx.font = '600 16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(id === 'sound' && state.muted ? 'Muted' : b.label, b.x + b.w / 2, b.y + b.h / 2 + 1);
    ctx.textBaseline = 'alphabetic';
  });
  pill(ctx, 16, 58, ROOMS[state.room].name, 'rgba(10,14,30,.55)', '#cfe0f4', 'italic 600 15px Georgia, serif');
}

function drawInventory(ctx, state) {
  const bar = ctx.createLinearGradient(0, VIEW.inventoryY, 0, 720);
  bar.addColorStop(0, '#2a2118');
  bar.addColorStop(1, '#171208');
  ctx.fillStyle = bar;
  ctx.fillRect(0, VIEW.inventoryY, 1280, 720 - VIEW.inventoryY);
  ctx.fillStyle = '#8a6238';
  ctx.fillRect(0, VIEW.inventoryY, 1280, 4);
  state.inventory.forEach((item, i) => {
    const r = inventorySlotRect(i);
    const selected = state.selected === item;
    ctx.fillStyle = selected ? '#5c4a26' : '#33291c';
    roundRectPath(ctx, r.x, r.y, r.w, r.h, 12);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffe9a8' : 'rgba(201,180,140,.45)';
    ctx.lineWidth = selected ? 3.5 : 1.8;
    ctx.stroke();
    drawItemIcon(ctx, item, r.x + r.w / 2, r.y + 30, 0.82);
    ctx.fillStyle = selected ? '#ffe9a8' : '#e9dcc0';
    ctx.font = '600 12.5px Georgia, serif';
    ctx.textAlign = 'center';
    const name = ITEMS[item].name.replace(' (Left)', ' ◐').replace(' (Right)', ' ◑');
    ctx.fillText(name, r.x + r.w / 2, r.y + 64);
    ctx.fillStyle = 'rgba(233,220,192,.55)';
    ctx.font = '11px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(String(i + 1), r.x + 7, r.y + 15);
  });
  // Right-hand note: selected item or how to use the bag.
  const noteX = 16 + Math.max(state.inventory.length, 2) * 84 + 14;
  ctx.fillStyle = '#e9dcc0';
  ctx.font = 'italic 600 16px Georgia, serif';
  ctx.textAlign = 'left';
  const note = state.selected
    ? `Using: ${ITEMS[state.selected].name} — now click a hotspot. (Esc to put away)`
    : 'Click a hotspot to walk & use it · select an item, then click where it belongs · H = hint';
  wrapText(ctx, note, 1264 - noteX).slice(0, 3).forEach((ln, i) => {
    ctx.fillText(ln, noteX, 668 + i * 22);
  });
}

const SPEAKER_COLORS = {
  Jang: '#7fb069', 'Nyi Ember': '#a8d8ea', Mom: '#e8a7c3', Dad: '#8ab4d6',
  Momo: '#f2b13c', '???': '#c9b8e8',
};

function drawDialogue(ctx, state) {
  const d = state.dialogue;
  if (!d || d.queue.length === 0) return;
  const current = d.queue[0];
  ctx.fillStyle = 'rgba(8,10,24,.9)';
  roundRectPath(ctx, 90, 488, 1100, 132, 18);
  ctx.fill();
  ctx.strokeStyle = 'rgba(244,231,207,.5)';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Speaker tab.
  const color = SPEAKER_COLORS[current.speaker] || '#f4e7cf';
  ctx.font = '700 19px Georgia, serif';
  const nameW = ctx.measureText(current.speaker).width + 34;
  ctx.fillStyle = '#1c2340';
  roundRectPath(ctx, 118, 468, nameW, 38, 12);
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(current.speaker, 135, 488);
  ctx.textBaseline = 'alphabetic';
  // Typewriter text.
  ctx.fillStyle = '#fdf6e3';
  ctx.font = '23px Georgia, serif';
  const shown = current.text.slice(0, Math.floor(d.chars));
  wrapText(ctx, shown, 1020).slice(0, 3).forEach((ln, i) => {
    ctx.fillText(ln, 130, 540 + i * 30);
  });
  if (d.choices && d.queue.length === 1 && d.chars >= current.text.length) {
    const rects = choiceRects(d.choices.length);
    d.choices.forEach((choice, i) => {
      const r = rects[i];
      const hovered = state.mouse.x >= r.x && state.mouse.x <= r.x + r.w
        && state.mouse.y >= r.y && state.mouse.y <= r.y + r.h;
      ctx.fillStyle = hovered ? '#3d4a7a' : '#232c52';
      roundRectPath(ctx, r.x, r.y, r.w, r.h, 12);
      ctx.fill();
      ctx.strokeStyle = '#ffe9a8';
      ctx.lineWidth = hovered ? 3 : 1.8;
      ctx.stroke();
      ctx.fillStyle = '#fdf6e3';
      ctx.font = '600 17px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(choice.label, r.x + r.w / 2, r.y + r.h / 2 + 1);
      ctx.textBaseline = 'alphabetic';
    });
  } else if (d.chars >= current.text.length) {
    const bounce = Math.sin(state.time * 5) * 3;
    ctx.fillStyle = '#ffe9a8';
    ctx.font = '600 15px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(d.queue.length > 1 ? 'click / space ▸' : 'click / space ✦', 1158, 602 + bounce * 0.4);
    ctx.beginPath();
    ctx.moveTo(1166, 594 + bounce);
    ctx.lineTo(1178, 594 + bounce);
    ctx.lineTo(1172, 604 + bounce);
    ctx.closePath(); ctx.fill();
  }
}

function drawToast(ctx, state) {
  if (!state.toast || state.time > state.toast.until) return;
  ctx.font = '700 20px Georgia, serif';
  const w = ctx.measureText(state.toast.text).width + 44;
  const x = 640 - w / 2;
  ctx.fillStyle = 'rgba(46,36,14,.94)';
  roundRectPath(ctx, x, 108, w, 46, 14);
  ctx.fill();
  ctx.strokeStyle = '#ffe9a8';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(state.toast.text, 640, 132);
  ctx.textBaseline = 'alphabetic';
}

function drawHelp(ctx, state) {
  if (!state.showHelp) return;
  ctx.fillStyle = 'rgba(5,7,18,.72)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = '#141a33';
  roundRectPath(ctx, 340, 120, 600, 452, 20);
  ctx.fill();
  ctx.strokeStyle = '#c9b48c';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '700 30px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('How to Play', 640, 172);
  ctx.fillStyle = '#fdf6e3';
  ctx.font = '20px Georgia, serif';
  ctx.textAlign = 'left';
  const lines = [
    '🖱  Click the ground to walk. Double-click to hurry.',
    '✦  Click a sparkling hotspot to look, talk or take.',
    '🎒  Select an inventory item, then click where it belongs.',
    '💬  Click or press Space to advance dialogue. Choose replies!',
    '⌨  Arrow keys / WASD walk · E uses the nearest hotspot.',
    '🔢  Keys 1–8 select inventory items · Esc puts an item away.',
    '💡  H or the Hint button shows every hotspot, labelled.',
    '🔊  M mutes the crickets, drips and bucket percussion.',
    '',
    'Free Nyi Ember from her bucket, then make the family whole.',
  ];
  lines.forEach((ln, i) => ctx.fillText(ln, 396, 222 + i * 34));
  ctx.fillStyle = '#c9b48c';
  ctx.font = 'italic 16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Click anywhere to close', 640, 548);
}

function drawCursor(ctx, state) {
  if (!state.mouse.inside) return;
  const { x, y } = state.mouse;
  const hover = state.hover;
  // Hover label pill follows the cursor.
  if (hover && state.screen === 'play' && !state.dialogue) {
    const label = state.selected
      ? `Use ${ITEMS[state.selected].name} on ${hover.label}`
      : hover.label;
    ctx.font = '600 16px Georgia, serif';
    const w = ctx.measureText(label).width + 26;
    const lx = Math.min(1272 - w, x + 20);
    const ly = Math.max(8, y - 52);
    pill(ctx, lx, ly, label, 'rgba(24,20,8,.92)', '#ffe9a8', '600 16px Georgia, serif');
  }
  ctx.save();
  ctx.translate(x, y);
  ctx.shadowColor = 'rgba(0,0,0,.55)';
  ctx.shadowBlur = 5;
  ctx.shadowOffsetY = 2;
  if (hover && hover.verb === 'talk' && !state.selected) {
    // Speech-bubble cursor for people (and one cat).
    ctx.fillStyle = '#fdf6e3';
    roundRectPath(ctx, -4, -26, 34, 24, 8);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(2, -3); ctx.lineTo(2, 8); ctx.lineTo(12, -3);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#31556e';
    [-2, 7, 16].forEach((dx) => {
      ctx.beginPath(); ctx.arc(dx + 6, -14, 2.8, 0, Math.PI * 2); ctx.fill();
    });
  } else if (hover && (hover.verb === 'take' || hover.verb === 'use' || state.selected)) {
    // Pointing hand for things you can grab or use.
    ctx.fillStyle = '#f2c99a';
    ctx.strokeStyle = '#8a5a34';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-3, 14); ctx.lineTo(-3, -14);
    ctx.quadraticCurveTo(-3, -20, 3, -20);
    ctx.quadraticCurveTo(8, -20, 8, -13);
    ctx.lineTo(9, -6);
    ctx.quadraticCurveTo(16, -8, 16, -1);
    ctx.quadraticCurveTo(16, 12, 7, 16);
    ctx.lineTo(-3, 16); ctx.closePath();
    ctx.fill(); ctx.stroke();
  } else {
    // Classic arrow, gold on hover, cream otherwise.
    ctx.fillStyle = hover ? '#ffe9a8' : '#fdf6e3';
    ctx.strokeStyle = '#2a2118';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(0, 26); ctx.lineTo(7, 20);
    ctx.lineTo(11, 30); ctx.lineTo(16, 27); ctx.lineTo(12, 18);
    ctx.lineTo(20, 18); ctx.closePath();
    ctx.fill(); ctx.stroke();
  }
  ctx.restore();
  if (state.selected && state.screen === 'play') {
    drawItemIcon(ctx, state.selected, x + 30, y + 26, 0.55);
  }
}

function drawTitle(ctx, state) {
  ctx.drawImage(roomBackdrop('well', state), 0, 0);
  drawWellLife(ctx, state);
  drawNyi(ctx, 640, 428, 1.02, state.time, true);
  drawJang(ctx, 330, 590, 1.05, 1, state.time * 2, false);
  ctx.fillStyle = 'rgba(5,7,18,.42)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(0,0,0,.8)';
  ctx.shadowBlur = 16;
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '700 88px Georgia, serif';
  ctx.fillText(GAME_TITLE, 640, 168);
  ctx.fillStyle = '#fdf6e3';
  ctx.font = 'italic 600 34px Georgia, serif';
  ctx.fillText('Whispers of the Bucket', 640, 222);
  ctx.font = '19px Georgia, serif';
  ctx.fillStyle = '#cfe0f4';
  ctx.fillText(GAME_SUBTITLE.split('·')[1].trim() + ' — a light horror-comedy point & click', 640, 258);
  ctx.shadowBlur = 0;
  ctx.font = '20px Georgia, serif';
  ctx.fillStyle = '#fdf6e3';
  ctx.fillText('A ghost is stuck in a bucket. A cat guards the cooking oil. Family is waiting.', 640, 308);
  const play = TITLE_BUTTONS.play;
  const hovered = state.mouse.x >= play.x && state.mouse.x <= play.x + play.w
    && state.mouse.y >= play.y && state.mouse.y <= play.y + play.h;
  ctx.fillStyle = hovered ? '#8a4a6e' : '#6d3b63';
  roundRectPath(ctx, play.x, play.y, play.w, play.h, 18);
  ctx.fill();
  ctx.strokeStyle = '#ffe9a8';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#fdf6e3';
  ctx.font = '700 32px Georgia, serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('▶  Play', 640, play.y + play.h / 2 + 2);
  ctx.textBaseline = 'alphabetic';
  const how = TITLE_BUTTONS.how;
  ctx.fillStyle = 'rgba(20,26,51,.92)';
  roundRectPath(ctx, how.x, how.y, how.w, how.h, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(201,180,140,.8)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#f4e7cf';
  ctx.font = '600 21px Georgia, serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('How to Play', 640, how.y + how.h / 2 + 1);
  ctx.textBaseline = 'alphabetic';
  ctx.font = 'italic 16px Georgia, serif';
  ctx.fillStyle = 'rgba(207,224,244,.85)';
  ctx.fillText('3 rooms · a puzzle chain · one very patient ghost · sound on, if you can', 640, 648);
}

function drawEnding(ctx, state) {
  ctx.drawImage(roomBackdrop('well', state), 0, 0);
  drawWellLife(ctx, state);
  ctx.fillStyle = 'rgba(5,7,18,.5)';
  ctx.fillRect(0, 0, 1280, 720);
  const age = Math.min(1, (state.time - state.endingAt) / 1.2);
  // The new family photo, framed and glowing.
  ctx.save();
  ctx.translate(640, 336);
  ctx.rotate(Math.sin(state.time * 0.8) * 0.008);
  ctx.shadowColor = 'rgba(255,220,150,.65)';
  ctx.shadowBlur = 44 * age;
  ctx.fillStyle = '#f4e7cf';
  roundRectPath(ctx, -330, -238, 660, 476, 14);
  ctx.fill();
  ctx.shadowBlur = 0;
  const photoBg = ctx.createLinearGradient(0, -214, 0, 150);
  photoBg.addColorStop(0, '#1d2c5c');
  photoBg.addColorStop(0.7, '#33507a');
  photoBg.addColorStop(1, '#2c4a3a');
  ctx.fillStyle = photoBg;
  ctx.fillRect(-306, -214, 612, 364);
  ctx.save();
  ctx.beginPath();
  ctx.rect(-306, -214, 612, 364);
  ctx.clip();
  ctx.fillStyle = '#fdf3cf';
  ctx.beginPath(); ctx.arc(238, -158, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#16281f';
  ctx.fillRect(-306, 92, 612, 58);
  // Well silhouette behind the family.
  ctx.fillStyle = '#5b6577';
  ctx.beginPath(); ctx.ellipse(0, 96, 128, 30, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(-128, 96, 256, 44);
  // The whole family, posing. Nyi wears the bucket on purpose this time.
  drawMom(ctx, -196, 132, 0.92, state.time);
  drawJang(ctx, -64, 140, 0.98, 1, state.time * 2, false);
  drawNyi(ctx, 66, 118, 0.9, state.time, false);
  drawBucket(ctx, 66, 118 - 196 * 0.9, 0.8, 0.16);
  drawDad(ctx, 198, 134, 0.92, state.time, true);
  drawCat(ctx, 120, 146, 0.7, state.time, true);
  ctx.restore();
  ctx.fillStyle = '#4a3626';
  ctx.font = 'italic 600 25px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('The Ember Family — whole again at last.', 0, 196);
  ctx.restore();
  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(0,0,0,.85)';
  ctx.shadowBlur = 14;
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '700 56px Georgia, serif';
  ctx.fillText('THE END', 640, 72);
  ctx.shadowBlur = 0;
  const b = ENDING_BUTTON;
  const hovered = state.mouse.x >= b.x && state.mouse.x <= b.x + b.w
    && state.mouse.y >= b.y && state.mouse.y <= b.y + b.h;
  ctx.fillStyle = hovered ? '#8a4a6e' : '#6d3b63';
  roundRectPath(ctx, b.x, b.y, b.w, b.h, 14);
  ctx.fill();
  ctx.strokeStyle = '#ffe9a8';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = '#fdf6e3';
  ctx.font = '700 24px Georgia, serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('Play Again', 640, b.y + b.h / 2 + 1);
  ctx.textBaseline = 'alphabetic';
}

export function drawGame(ctx, state) {
  ctx.clearRect(0, 0, 1280, 720);
  if (state.screen === 'title') {
    drawTitle(ctx, state);
  } else if (state.screen === 'ending') {
    drawEnding(ctx, state);
  } else {
    ctx.drawImage(roomBackdrop(state.room, state), 0, 0);
    if (state.room === 'well') drawWellLife(ctx, state);
    if (state.room === 'kitchen') drawKitchenLife(ctx, state);
    drawCast(ctx, state);
    if (state.room === 'hallway') drawHallwayDark(ctx, state);
    drawHotspotHints(ctx, state);
    drawTopBar(ctx, state);
    drawInventory(ctx, state);
    drawDialogue(ctx, state);
    drawToast(ctx, state);
  }
  drawHelp(ctx, state);
  drawCursor(ctx, state);
}
