// paint-rooms.js — three procedurally painted backdrops, pre-rendered once:
// the moonlit well yard, Mom's warm kitchen and the dark hallway. A seeded
// random keeps every speckle and star identical on every load.

function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function speckle(ctx, rand, x, y, w, h, count, colors, rMax = 2.4) {
  for (let i = 0; i < count; i += 1) {
    ctx.fillStyle = colors[Math.floor(rand() * colors.length)];
    ctx.globalAlpha = 0.12 + rand() * 0.3;
    ctx.beginPath();
    ctx.arc(x + rand() * w, y + rand() * h, 0.6 + rand() * rMax, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function vignette(ctx, strength = 0.42) {
  const g = ctx.createRadialGradient(640, 350, 380, 640, 380, 900);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, `rgba(2,4,14,${strength})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 720);
}

function nightSky(ctx, rand) {
  const sky = ctx.createLinearGradient(0, 0, 0, 520);
  sky.addColorStop(0, '#101a3e');
  sky.addColorStop(0.55, '#1d2c5c');
  sky.addColorStop(1, '#33507a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 540);
  for (let i = 0; i < 170; i += 1) {
    const x = rand() * 1280;
    const y = rand() * 380;
    ctx.fillStyle = rand() > 0.85 ? '#ffe9a8' : '#dfe9ff';
    ctx.globalAlpha = 0.35 + rand() * 0.65;
    ctx.beginPath();
    ctx.arc(x, y, rand() > 0.92 ? 2.2 : 1.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // A big storybook moon with a halo and craters.
  const halo = ctx.createRadialGradient(1092, 108, 30, 1092, 108, 190);
  halo.addColorStop(0, 'rgba(255,244,196,.5)');
  halo.addColorStop(1, 'rgba(255,244,196,0)');
  ctx.fillStyle = halo;
  ctx.beginPath(); ctx.arc(1092, 108, 190, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fdf3cf';
  ctx.beginPath(); ctx.arc(1092, 108, 58, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(214,192,140,.55)';
  [[1072, 88, 12], [1112, 126, 9], [1096, 96, 6], [1064, 122, 7]].forEach(([x, y, r]) => {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  });
  // Distant rooftops and a water tower silhouette.
  ctx.fillStyle = '#16224a';
  ctx.beginPath();
  ctx.moveTo(0, 470);
  ctx.lineTo(0, 408); ctx.lineTo(120, 362); ctx.lineTo(250, 408); ctx.lineTo(250, 470);
  ctx.lineTo(880, 470); ctx.lineTo(880, 398); ctx.lineTo(1010, 352); ctx.lineTo(1140, 398);
  ctx.lineTo(1140, 470); ctx.lineTo(1280, 470); ctx.lineTo(1280, 540); ctx.lineTo(0, 540);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,205,110,.85)';
  [[92, 424], [168, 432], [958, 420], [1052, 430]].forEach(([x, y]) => ctx.fillRect(x, y, 16, 20));
}

function bananaTree(ctx, rand) {
  ctx.strokeStyle = '#4a6b35';
  ctx.lineCap = 'round';
  ctx.lineWidth = 30;
  ctx.beginPath(); ctx.moveTo(150, 560); ctx.quadraticCurveTo(138, 400, 168, 250); ctx.stroke();
  ctx.strokeStyle = 'rgba(30,50,22,.6)';
  ctx.lineWidth = 5;
  for (let i = 0; i < 6; i += 1) {
    ctx.beginPath();
    ctx.moveTo(132 + i * 3, 520 - i * 48);
    ctx.quadraticCurveTo(150 + i * 3, 508 - i * 48, 170 + i * 3, 518 - i * 48);
    ctx.stroke();
  }
  const leaf = (angle, len, tone) => {
    ctx.save();
    ctx.translate(168, 248);
    ctx.rotate(angle);
    const g = ctx.createLinearGradient(0, 0, len, 0);
    g.addColorStop(0, tone);
    g.addColorStop(1, '#2e5226');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(len * 0.5, -34, len, 26);
    ctx.quadraticCurveTo(len * 0.5, 18, 0, 10);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(20,40,16,.65)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 2); ctx.quadraticCurveTo(len * 0.5, -8, len - 4, 24); ctx.stroke();
    ctx.restore();
  };
  leaf(-2.75, 210, '#4d7d38');
  leaf(-2.15, 240, '#5c8f40');
  leaf(-1.55, 225, '#4d7d38');
  leaf(-0.95, 245, '#679c48');
  leaf(-0.35, 205, '#54853c');
  leaf(0.25, 165, '#477234');
  // A bunch of bananas and the purple heart flower.
  ctx.fillStyle = '#f2c93c';
  for (let i = 0; i < 6; i += 1) {
    ctx.save();
    ctx.translate(196 + (i % 3) * 17, 292 + Math.floor(i / 3) * 24);
    ctx.rotate(0.5 - (i % 3) * 0.35);
    ctx.beginPath(); ctx.ellipse(0, 12, 8, 19, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#7a3b69';
  ctx.beginPath(); ctx.ellipse(214, 368, 15, 30, 0.25, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#96507f';
  ctx.beginPath(); ctx.ellipse(208, 352, 10, 18, 0.25, 0, Math.PI * 2); ctx.fill();
  speckle(ctx, rand, 60, 500, 220, 90, 60, ['#2e5226', '#679c48']);
}

function wellStructure(ctx, rand) {
  // Wooden A-frame, crossbar, pulley and rope.
  ctx.strokeStyle = '#5e4023';
  ctx.lineCap = 'round';
  ctx.lineWidth = 20;
  ctx.beginPath(); ctx.moveTo(492, 540); ctx.lineTo(560, 238); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(788, 540); ctx.lineTo(720, 238); ctx.stroke();
  ctx.lineWidth = 16;
  ctx.beginPath(); ctx.moveTo(528, 252); ctx.lineTo(752, 252); ctx.stroke();
  ctx.strokeStyle = 'rgba(40,26,12,.6)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(540, 246); ctx.lineTo(740, 246); ctx.stroke();
  // Little tiled roof over the frame.
  ctx.fillStyle = '#8a3b34';
  ctx.beginPath();
  ctx.moveTo(486, 252); ctx.lineTo(640, 168); ctx.lineTo(794, 252); ctx.lineTo(752, 252);
  ctx.lineTo(640, 196); ctx.lineTo(528, 252); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(70,24,20,.7)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 7; i += 1) {
    ctx.beginPath();
    ctx.moveTo(516 + i * 20, 252 - i * 11);
    ctx.lineTo(640, 184 + (i > 3 ? (i - 3) * 4 : 0));
    ctx.stroke();
  }
  ctx.fillStyle = '#3d3f46';
  ctx.beginPath(); ctx.arc(640, 252, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#23252b';
  ctx.beginPath(); ctx.arc(640, 252, 7, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c9b48c';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(640, 266); ctx.quadraticCurveTo(634, 340, 642, 408); ctx.stroke();
  // Stone ring: two courses of rounded stones with moss.
  const stoneRow = (y, h, offset) => {
    for (let i = 0; i < 8; i += 1) {
      const x = 468 + i * 43 + offset;
      const g = ctx.createLinearGradient(x, y, x, y + h);
      g.addColorStop(0, '#8d97a8');
      g.addColorStop(1, '#5b6577');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.roundRect(x, y, 40, h, 10);
      ctx.fill();
      ctx.strokeStyle = 'rgba(28,34,48,.7)';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
  };
  ctx.fillStyle = '#0a1226';
  ctx.beginPath(); ctx.ellipse(640, 452, 176, 40, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(90,160,200,.35)';
  ctx.beginPath(); ctx.ellipse(640, 458, 128, 24, 0, 0, Math.PI * 2); ctx.fill();
  stoneRow(452, 52, 0);
  stoneRow(504, 54, -20);
  ctx.fillStyle = '#a7b2c4';
  ctx.beginPath(); ctx.ellipse(640, 452, 184, 42, 0, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#0a1226';
  ctx.beginPath(); ctx.ellipse(640, 452, 158, 33, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(120,190,225,.4)';
  ctx.beginPath(); ctx.ellipse(622, 458, 96, 17, 0, 0, Math.PI * 2); ctx.fill();
  speckle(ctx, rand, 470, 452, 340, 105, 130, ['#4d7d38', '#679c48', '#39445a'], 3.4);
  // Carved initials on the front stone.
  ctx.fillStyle = 'rgba(30,38,54,.85)';
  ctx.font = 'bold 21px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('E ♥ J', 512, 538);
  ctx.font = '13px Georgia, serif';
  ctx.fillText('1962', 512, 556);
}

function houseWall(ctx, rand) {
  // The family house on the right, warm door ajar to the kitchen.
  ctx.fillStyle = '#4a3a52';
  ctx.fillRect(1052, 250, 228, 330);
  ctx.fillStyle = '#382b40';
  for (let y = 268; y < 570; y += 34) ctx.fillRect(1052, y, 228, 4);
  ctx.fillStyle = '#6e332e';
  ctx.beginPath();
  ctx.moveTo(1028, 258); ctx.lineTo(1166, 176); ctx.lineTo(1304, 258); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(50,20,16,.7)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 6; i += 1) {
    ctx.beginPath(); ctx.moveTo(1050 + i * 22, 250 - i * 12); ctx.lineTo(1166, 188); ctx.stroke();
  }
  // Glowing window with curtains.
  ctx.fillStyle = '#2c2136';
  ctx.fillRect(1082, 292, 74, 88);
  const win = ctx.createLinearGradient(0, 292, 0, 380);
  win.addColorStop(0, '#ffd98a'); win.addColorStop(1, '#f0a84e');
  ctx.fillStyle = win;
  ctx.fillRect(1088, 298, 62, 76);
  ctx.fillStyle = '#b8546e';
  ctx.beginPath(); ctx.moveTo(1088, 298); ctx.lineTo(1112, 298); ctx.quadraticCurveTo(1100, 340, 1088, 374); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(1150, 298); ctx.lineTo(1126, 298); ctx.quadraticCurveTo(1138, 340, 1150, 374); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#2c2136'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(1119, 298); ctx.lineTo(1119, 374); ctx.stroke();
  // Door, warm light spilling out.
  ctx.fillStyle = '#241a2e';
  ctx.fillRect(1176, 330, 86, 250);
  const spill = ctx.createLinearGradient(1176, 330, 1262, 580);
  spill.addColorStop(0, '#ffce7a'); spill.addColorStop(1, '#c97e35');
  ctx.fillStyle = spill;
  ctx.fillRect(1184, 338, 70, 242);
  ctx.fillStyle = '#7a4a2a';
  ctx.beginPath();
  ctx.moveTo(1184, 338); ctx.lineTo(1224, 352); ctx.lineTo(1224, 580); ctx.lineTo(1184, 580);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(50,30,14,.7)'; ctx.lineWidth = 3;
  ctx.strokeRect(1192, 372, 24, 74);
  ctx.strokeRect(1192, 466, 24, 74);
  ctx.fillStyle = '#f2b13c';
  ctx.beginPath(); ctx.arc(1214, 462, 5, 0, Math.PI * 2); ctx.fill();
  speckle(ctx, rand, 1052, 250, 228, 330, 90, ['#5c4a66', '#2e2438']);
}

function stoneLantern(ctx) {
  ctx.fillStyle = '#6b7688';
  ctx.beginPath(); ctx.moveTo(962, 580); ctx.lineTo(1050, 580); ctx.lineTo(1036, 548); ctx.lineTo(976, 548); ctx.closePath(); ctx.fill();
  ctx.fillRect(992, 478, 28, 72);
  ctx.fillStyle = '#7d8799';
  ctx.fillRect(966, 442, 80, 40);
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(984, 450, 44, 26);
  ctx.fillStyle = '#5b6577';
  ctx.beginPath(); ctx.moveTo(950, 444); ctx.lineTo(1006, 404); ctx.lineTo(1062, 444); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.arc(1006, 398, 10, 0, Math.PI * 2); ctx.fill();
}

export function paintWellYard(ctx) {
  const rand = seeded(1962);
  nightSky(ctx, rand);
  // Ground: deep blue-green grass with a worn stone path to the well.
  const ground = ctx.createLinearGradient(0, 470, 0, 720);
  ground.addColorStop(0, '#2c4a3a');
  ground.addColorStop(1, '#16281f');
  ctx.fillStyle = ground;
  ctx.fillRect(0, 470, 1280, 250);
  ctx.fillStyle = 'rgba(150,160,175,.5)';
  [[330, 612, 58], [430, 596, 50], [540, 612, 56], [700, 600, 52], [820, 614, 58], [950, 600, 48]].forEach(([x, y, r]) => {
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.3, 0, 0, Math.PI * 2); ctx.fill();
  });
  speckle(ctx, rand, 0, 480, 1280, 220, 700, ['#3a6248', '#22402e', '#4d7d55'], 2);
  // Grass tufts and tiny night flowers.
  ctx.strokeStyle = '#3f6b4a';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  for (let i = 0; i < 90; i += 1) {
    const x = rand() * 1280;
    const y = 500 + rand() * 190;
    ctx.beginPath();
    ctx.moveTo(x, y); ctx.lineTo(x - 5, y - 13 - rand() * 8);
    ctx.moveTo(x + 4, y); ctx.lineTo(x + 8, y - 11 - rand() * 8);
    ctx.stroke();
  }
  for (let i = 0; i < 26; i += 1) {
    ctx.fillStyle = rand() > 0.5 ? '#e8a7c3' : '#f2d38a';
    ctx.beginPath();
    ctx.arc(rand() * 1280, 520 + rand() * 160, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  bananaTree(ctx, rand);
  houseWall(ctx, rand);
  stoneLantern(ctx);
  wellStructure(ctx, rand);
  vignette(ctx, 0.38);
}

function kitchenWall(ctx, rand) {
  const wall = ctx.createLinearGradient(0, 0, 0, 520);
  wall.addColorStop(0, '#7a4a3a');
  wall.addColorStop(1, '#96604a');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, 1280, 530);
  // Cream tiles with a teal border row.
  ctx.fillStyle = '#e9dcc0';
  ctx.fillRect(0, 300, 1280, 150);
  ctx.strokeStyle = 'rgba(150,120,90,.55)';
  ctx.lineWidth = 2;
  for (let x = 0; x <= 1280; x += 64) { ctx.beginPath(); ctx.moveTo(x, 300); ctx.lineTo(x, 450); ctx.stroke(); }
  for (let y = 300; y <= 450; y += 50) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke(); }
  ctx.fillStyle = '#1f7a72';
  ctx.fillRect(0, 284, 1280, 16);
  ctx.fillStyle = '#f2b13c';
  for (let x = 16; x < 1280; x += 64) {
    ctx.beginPath(); ctx.arc(x, 292, 4, 0, Math.PI * 2); ctx.fill();
  }
  // Wooden floorboards.
  const floor = ctx.createLinearGradient(0, 530, 0, 720);
  floor.addColorStop(0, '#8a5f3a');
  floor.addColorStop(1, '#5e3f24');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 530, 1280, 190);
  ctx.strokeStyle = 'rgba(50,32,16,.6)';
  ctx.lineWidth = 3;
  for (let x = -200; x < 1400; x += 110) {
    ctx.beginPath(); ctx.moveTo(x, 720); ctx.lineTo(x + 130, 530); ctx.stroke();
  }
  speckle(ctx, rand, 0, 0, 1280, 280, 160, ['#8a5a44', '#6b4030']);
}

function kitchenDoor(ctx, x, label, dark) {
  ctx.fillStyle = '#3a2a20';
  ctx.fillRect(x - 62, 222, 124, 358);
  const g = ctx.createLinearGradient(0, 230, 0, 580);
  if (dark) { g.addColorStop(0, '#131c38'); g.addColorStop(1, '#0a1024'); }
  else { g.addColorStop(0, '#274a6e'); g.addColorStop(1, '#16283e'); }
  ctx.fillStyle = g;
  ctx.fillRect(x - 52, 232, 104, 348);
  if (!dark) {
    ctx.fillStyle = '#fdf3cf';
    ctx.beginPath(); ctx.arc(x + 24, 282, 17, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#dfe9ff';
    [[-30, 262], [-8, 300], [34, 330], [-36, 348]].forEach(([dx, dy]) => {
      ctx.beginPath(); ctx.arc(x + dx, dy, 2, 0, Math.PI * 2); ctx.fill();
    });
  }
  ctx.fillStyle = '#5e4023';
  ctx.beginPath();
  ctx.moveTo(x - 52, 232); ctx.lineTo(x - 16, 246); ctx.lineTo(x - 16, 580); ctx.lineTo(x - 52, 580);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2b13c';
  ctx.beginPath(); ctx.arc(x - 24, 412, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(20,14,10,.75)';
  ctx.beginPath(); ctx.roundRect(x - 58, 186, 116, 28, 8); ctx.fill();
  ctx.fillStyle = '#f4e7cf';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, x, 206);
}

export function paintKitchen(ctx, state) {
  const rand = seeded(77);
  kitchenWall(ctx, rand);
  kitchenDoor(ctx, 72, 'WELL YARD', false);
  kitchenDoor(ctx, 1196, 'HALLWAY', true);
  // Hanging pans and dried chilies by the stove.
  ctx.strokeStyle = '#4a3626'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(170, 120); ctx.lineTo(400, 120); ctx.stroke();
  [[205, 34], [268, 42], [335, 30]].forEach(([x, r]) => {
    ctx.strokeStyle = '#6b6f78'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x, 120); ctx.lineTo(x, 140); ctx.stroke();
    ctx.fillStyle = '#9aa0ab';
    ctx.beginPath(); ctx.arc(x, 140 + r, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c3c9d4';
    ctx.beginPath(); ctx.arc(x - r * 0.25, 132 + r, r * 0.55, 0, Math.PI * 2); ctx.fill();
  });
  ctx.strokeStyle = '#4a6b35'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(428, 108); ctx.lineTo(428, 230); ctx.stroke();
  for (let i = 0; i < 9; i += 1) {
    ctx.fillStyle = i % 2 ? '#c73e3e' : '#e05a3a';
    ctx.save();
    ctx.translate(428 + (i % 2 ? 11 : -11), 126 + i * 12);
    ctx.rotate(i % 2 ? 0.7 : -0.7);
    ctx.beginPath(); ctx.ellipse(0, 8, 5, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // Wood stove with a steaming pot.
  ctx.fillStyle = '#4a4d55';
  ctx.beginPath(); ctx.roundRect(172, 418, 192, 132, 14); ctx.fill();
  ctx.fillStyle = '#33363e';
  ctx.fillRect(160, 402, 216, 24);
  ctx.fillStyle = '#1c1e24';
  ctx.beginPath(); ctx.roundRect(216, 452, 104, 74, 10); ctx.fill();
  const fire = ctx.createRadialGradient(268, 500, 6, 268, 500, 58);
  fire.addColorStop(0, '#ffe9a8'); fire.addColorStop(0.5, '#f08a3c'); fire.addColorStop(1, 'rgba(160,50,20,0)');
  ctx.fillStyle = fire;
  ctx.beginPath(); ctx.roundRect(224, 458, 88, 62, 8); ctx.fill();
  ctx.fillStyle = '#6b6f78';
  ctx.beginPath(); ctx.roundRect(214, 348, 112, 58, 12); ctx.fill();
  ctx.fillStyle = '#9aa0ab';
  ctx.beginPath(); ctx.ellipse(270, 350, 56, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4a4d55';
  ctx.beginPath(); ctx.arc(270, 340, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2c20';
  ctx.fillRect(190, 550, 22, 34); ctx.fillRect(324, 550, 22, 34);
  // Firewood basket.
  ctx.fillStyle = '#8a6238';
  ctx.beginPath(); ctx.moveTo(382, 520); ctx.lineTo(452, 520); ctx.lineTo(440, 584); ctx.lineTo(394, 584); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6e4a28';
  [[398, 506], [420, 498], [438, 510]].forEach(([x, y]) => {
    ctx.save(); ctx.translate(x, y); ctx.rotate(0.5);
    ctx.fillRect(-7, -26, 14, 52); ctx.restore();
  });
  // High shelf: jars, plates and the famous cooking oil.
  ctx.fillStyle = '#5e4023';
  ctx.fillRect(392, 252, 310, 16);
  ctx.fillRect(410, 268, 14, 34); ctx.fillRect(668, 268, 14, 34);
  const jar = (x, color, lid) => {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.roundRect(x, 196, 44, 56, 8); ctx.fill();
    ctx.fillStyle = lid;
    ctx.fillRect(x - 2, 186, 48, 12);
    ctx.fillStyle = 'rgba(255,255,255,.35)';
    ctx.fillRect(x + 7, 204, 8, 40);
  };
  jar(408, '#d9c49c', '#8a3b34');
  jar(462, '#b8546e', '#5e4023');
  ctx.fillStyle = '#e9dcc0';
  [596, 606, 616].forEach((x) => { ctx.beginPath(); ctx.ellipse(x, 224, 9, 30, 0, 0, Math.PI * 2); ctx.fill(); });
  if (!state.flags.oilTaken) {
    ctx.fillStyle = 'rgba(242,197,66,.95)';
    ctx.beginPath();
    ctx.moveTo(528, 252); ctx.lineTo(528, 202); ctx.quadraticCurveTo(528, 188, 540, 182);
    ctx.lineTo(540, 168); ctx.lineTo(556, 168); ctx.lineTo(556, 182);
    ctx.quadraticCurveTo(568, 188, 568, 202); ctx.lineTo(568, 252);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c73e3e'; ctx.fillRect(538, 158, 20, 12);
    ctx.fillStyle = '#fff6e8'; ctx.fillRect(528, 212, 40, 24);
    ctx.fillStyle = '#c73e3e';
    ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('OIL', 548, 229);
  }
  // Stool Momo guards, and her bowl on the floor.
  ctx.fillStyle = '#7a5230';
  ctx.beginPath(); ctx.ellipse(628, 512, 62, 15, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#5e4023'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(592, 518); ctx.lineTo(578, 584); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(664, 518); ctx.lineTo(678, 584); ctx.stroke();
  ctx.fillStyle = '#b8546e';
  ctx.beginPath(); ctx.moveTo(700, 578); ctx.lineTo(762, 578); ctx.lineTo(748, 602); ctx.lineTo(714, 602); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8b13c';
  ctx.beginPath(); ctx.ellipse(731, 578, 31, 7, 0, 0, Math.PI * 2); ctx.fill();
  // Fridge with magnets and a shopping list.
  ctx.fillStyle = '#b9c4c9';
  ctx.beginPath(); ctx.roundRect(982, 238, 118, 342, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(90,105,112,.8)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(982, 352); ctx.lineTo(1100, 352); ctx.stroke();
  ctx.fillStyle = '#8d9aa1';
  ctx.fillRect(1084, 272, 8, 52); ctx.fillRect(1084, 368, 8, 52);
  ctx.fillStyle = '#fff6e8';
  ctx.save(); ctx.translate(1026, 300); ctx.rotate(-0.06); ctx.fillRect(-26, -34, 52, 68); ctx.restore();
  ctx.strokeStyle = 'rgba(90,70,50,.7)'; ctx.lineWidth = 2;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath(); ctx.moveTo(1008, 284 + i * 13); ctx.lineTo(1044 - (i % 2) * 10, 284 + i * 13); ctx.stroke();
  }
  [['#c73e3e', 1006, 262], ['#1f7a72', 1058, 316], ['#f2b13c', 1018, 392]].forEach(([c, x, y]) => {
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill();
  });
  // Rug under Mom's feet.
  ctx.fillStyle = 'rgba(122,58,80,.75)';
  ctx.beginPath(); ctx.ellipse(760, 606, 250, 34, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(242,177,60,.6)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(760, 606, 218, 25, 0, 0, Math.PI * 2); ctx.stroke();
  vignette(ctx, 0.3);
}

export function paintHallway(ctx, state) {
  const rand = seeded(31);
  // Striped wallpaper, wainscot, floorboards.
  const wall = ctx.createLinearGradient(0, 0, 0, 540);
  wall.addColorStop(0, '#2e3554');
  wall.addColorStop(1, '#3d4468');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, 1280, 540);
  ctx.fillStyle = 'rgba(220,200,160,.09)';
  for (let x = 20; x < 1280; x += 72) ctx.fillRect(x, 0, 26, 440);
  speckle(ctx, rand, 0, 0, 1280, 440, 220, ['#454f78', '#262c46']);
  ctx.fillStyle = '#4a3626';
  ctx.fillRect(0, 440, 1280, 100);
  ctx.strokeStyle = 'rgba(30,20,12,.8)'; ctx.lineWidth = 3;
  for (let x = 0; x <= 1280; x += 128) { ctx.beginPath(); ctx.moveTo(x, 440); ctx.lineTo(x, 540); ctx.stroke(); }
  ctx.fillStyle = '#5e4630';
  ctx.fillRect(0, 428, 1280, 14);
  const floor = ctx.createLinearGradient(0, 540, 0, 720);
  floor.addColorStop(0, '#5e4630');
  floor.addColorStop(1, '#38281a');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 540, 1280, 180);
  ctx.strokeStyle = 'rgba(24,16,8,.65)';
  for (let x = -200; x < 1400; x += 110) {
    ctx.beginPath(); ctx.moveTo(x, 720); ctx.lineTo(x + 130, 540); ctx.stroke();
  }
  // Long runner rug.
  ctx.fillStyle = '#6d2f3e';
  ctx.beginPath();
  ctx.moveTo(240, 720); ctx.lineTo(360, 556); ctx.lineTo(980, 556); ctx.lineTo(1120, 720);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(242,177,60,.55)'; ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(282, 720); ctx.lineTo(392, 572); ctx.lineTo(950, 572); ctx.lineTo(1072, 720);
  ctx.stroke();
  kitchenDoor(ctx, 72, 'KITCHEN', false);
  // Faded portrait of a young woman holding a bucket like a trophy.
  ctx.fillStyle = '#8a6238';
  ctx.beginPath(); ctx.roundRect(176, 140, 172, 236, 8); ctx.fill();
  ctx.fillStyle = '#c9b48c';
  ctx.beginPath(); ctx.roundRect(190, 154, 144, 208, 4); ctx.fill();
  const portraitBg = ctx.createLinearGradient(0, 154, 0, 362);
  portraitBg.addColorStop(0, '#7d9bb5'); portraitBg.addColorStop(1, '#4a6b8a');
  ctx.fillStyle = portraitBg;
  ctx.fillRect(198, 162, 128, 192);
  ctx.fillStyle = '#2b2438';
  ctx.beginPath(); ctx.ellipse(262, 252, 34, 62, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#eef6f4';
  ctx.beginPath();
  ctx.moveTo(238, 262); ctx.lineTo(286, 262); ctx.lineTo(298, 354); ctx.lineTo(226, 354);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f6ddca';
  ctx.beginPath(); ctx.ellipse(262, 226, 24, 28, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#a9763f';
  ctx.beginPath();
  ctx.moveTo(232, 196); ctx.lineTo(292, 196); ctx.lineTo(284, 236); ctx.lineTo(240, 236);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(240,230,205,.5)';
  ctx.fillRect(198, 162, 128, 192);
  ctx.fillStyle = '#4a3626';
  ctx.font = 'italic 15px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('Aunt Ember, 1962', 262, 392);
  // Smaller crooked frames.
  const frame = (x, y, w, h, tilt, tone) => {
    ctx.save(); ctx.translate(x, y); ctx.rotate(tilt);
    ctx.fillStyle = '#6e4a28'; ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.fillStyle = tone; ctx.fillRect(-w / 2 + 8, -h / 2 + 8, w - 16, h - 16);
    ctx.fillStyle = 'rgba(246,221,202,.85)';
    ctx.beginPath(); ctx.arc(0, -6, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(49,85,110,.9)';
    ctx.beginPath(); ctx.ellipse(0, 22, 18, 14, 0, Math.PI, Math.PI * 2); ctx.fill();
    ctx.restore();
  };
  frame(690, 196, 96, 118, 0.045, '#8aa5b8');
  frame(690, 348, 84, 100, -0.06, '#a58a6e');
  // The locked cabinet with glass doors and keepsakes inside.
  ctx.fillStyle = '#4a2f1c';
  ctx.beginPath(); ctx.roundRect(414, 214, 212, 366, 10); ctx.fill();
  ctx.fillStyle = '#5e3d24';
  ctx.beginPath(); ctx.roundRect(428, 228, 184, 252, 6); ctx.fill();
  ctx.fillStyle = 'rgba(170,205,225,.28)';
  ctx.fillRect(438, 238, 76, 232);
  ctx.fillRect(526, 238, 76, 232);
  ctx.strokeStyle = '#3a2413'; ctx.lineWidth = 5;
  ctx.strokeRect(438, 238, 76, 232);
  ctx.strokeRect(526, 238, 76, 232);
  ctx.fillStyle = '#6e4a28';
  [318, 398].forEach((y) => ctx.fillRect(438, y, 164, 8));
  // Keepsakes: a teapot, stacked letters, a tiny bucket.
  ctx.fillStyle = '#b8546e';
  ctx.beginPath(); ctx.ellipse(476, 296, 26, 19, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(476, 274, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f4e7cf';
  ctx.fillRect(540, 282, 50, 34);
  ctx.strokeStyle = '#c9b48c'; ctx.lineWidth = 2; ctx.strokeRect(540, 282, 50, 34);
  ctx.fillStyle = '#a9763f';
  ctx.beginPath();
  ctx.moveTo(452, 356); ctx.lineTo(492, 356); ctx.lineTo(486, 394); ctx.lineTo(458, 394);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7fb6ad';
  ctx.beginPath(); ctx.ellipse(564, 376, 24, 20, 0, 0, Math.PI * 2); ctx.fill();
  if (state.flags.cabinetOpen) {
    ctx.fillStyle = 'rgba(255,220,150,.24)';
    ctx.fillRect(438, 238, 164, 232);
  } else {
    // Brass lock and keyhole.
    ctx.fillStyle = '#d9a441';
    ctx.beginPath(); ctx.roundRect(502, 336, 36, 44, 8); ctx.fill();
    ctx.strokeStyle = '#a87a28'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(520, 336, 15, Math.PI, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#4a3410';
    ctx.beginPath(); ctx.arc(520, 354, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(517, 354, 6, 13);
  }
  ctx.fillStyle = '#3a2413';
  ctx.fillRect(428, 492, 184, 72);
  ctx.strokeStyle = '#5e3d24'; ctx.lineWidth = 3;
  ctx.strokeRect(444, 504, 152, 48);
  ctx.fillStyle = '#d9a441';
  ctx.beginPath(); ctx.arc(520, 528, 6, 0, Math.PI * 2); ctx.fill();
  // Moonlit window with curtains, light pooling on the rug.
  ctx.fillStyle = '#241c30';
  ctx.fillRect(1006, 116, 212, 292);
  const moonWin = ctx.createLinearGradient(0, 116, 0, 408);
  moonWin.addColorStop(0, '#2c4470'); moonWin.addColorStop(1, '#5c7ba6');
  ctx.fillStyle = moonWin;
  ctx.fillRect(1018, 128, 188, 268);
  ctx.fillStyle = '#fdf3cf';
  ctx.beginPath(); ctx.arc(1148, 188, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#dfe9ff';
  for (let i = 0; i < 26; i += 1) {
    ctx.globalAlpha = 0.4 + rand() * 0.6;
    ctx.beginPath(); ctx.arc(1026 + rand() * 172, 136 + rand() * 250, 1.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = '#241c30'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(1112, 128); ctx.lineTo(1112, 396); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(1018, 262); ctx.lineTo(1206, 262); ctx.stroke();
  ctx.fillStyle = '#5c3a5e';
  ctx.beginPath(); ctx.moveTo(1006, 116); ctx.lineTo(1058, 116); ctx.quadraticCurveTo(1036, 262, 1006, 408); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(1218, 116); ctx.lineTo(1166, 116); ctx.quadraticCurveTo(1188, 262, 1218, 408); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(190,215,255,.13)';
  ctx.beginPath();
  ctx.moveTo(1030, 408); ctx.lineTo(1194, 408); ctx.lineTo(1080, 640); ctx.lineTo(880, 640);
  ctx.closePath(); ctx.fill();
  vignette(ctx, 0.46);
}

const cache = new Map();

export function roomBackdrop(room, state) {
  const variant = room === 'kitchen'
    ? (state.flags.oilTaken ? 'kitchen-no-oil' : 'kitchen-oil')
    : room === 'hallway'
      ? (state.flags.cabinetOpen ? 'hallway-open' : 'hallway-locked')
      : 'well';
  if (!cache.has(variant)) {
    const canvas = document.createElement('canvas');
    canvas.width = 1280;
    canvas.height = 720;
    const ctx = canvas.getContext('2d');
    if (room === 'well') paintWellYard(ctx);
    else if (room === 'kitchen') paintKitchen(ctx, state);
    else paintHallway(ctx, state);
    cache.set(variant, canvas);
  }
  return cache.get(variant);
}
