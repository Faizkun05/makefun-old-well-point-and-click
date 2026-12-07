// paint-actors.js — hand-drawn vector cast: Jang, Nyi Ember, Mom, Dad, Momo,
// plus the little inventory icons. Everyone reads by silhouette first.

function shadow(ctx, x, y, rx, alpha = 0.35) {
  ctx.save();
  ctx.fillStyle = `rgba(5,8,20,${alpha})`;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, rx * 0.24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function limb(ctx, x1, y1, x2, y2, width, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}

export function drawJang(ctx, x, y, scale, facing, phase, walking) {
  const s = scale;
  const swing = walking ? Math.sin(phase) : 0;
  const bob = walking ? Math.abs(Math.cos(phase)) * 4 * s : Math.sin(phase * 0.4) * 1.2 * s;
  shadow(ctx, x, y + 4 * s, 34 * s);
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(facing * s, s);
  // Cargo trousers and shoes, legs swinging against each other.
  limb(ctx, -6, -62, -6 + swing * 20, -6, 17, '#23262e');
  limb(ctx, 8, -62, 8 - swing * 20, -6, 17, '#2c3038');
  ctx.fillStyle = '#15171c';
  ctx.beginPath(); ctx.ellipse(-4 + swing * 20, -4, 13, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(10 - swing * 20, -4, 13, 6, 0, 0, Math.PI * 2); ctx.fill();
  // Olive jacket over a black tee.
  ctx.fillStyle = '#5a6b3a';
  ctx.beginPath();
  ctx.moveTo(-24, -128); ctx.quadraticCurveTo(0, -140, 24, -128);
  ctx.lineTo(20, -58); ctx.quadraticCurveTo(0, -50, -20, -58);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#17181c';
  ctx.beginPath();
  ctx.moveTo(-9, -132); ctx.lineTo(11, -132); ctx.lineTo(8, -60); ctx.lineTo(-7, -60);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8b13c';
  ctx.fillRect(-21, -118, 13, 8); // the little chest patch
  // Arms swing opposite the legs; a black watch rides the front wrist.
  limb(ctx, -20, -122, -26 - swing * 14, -72, 14, '#4c5c31');
  limb(ctx, 20, -122, 27 + swing * 14, -74, 14, '#647544');
  ctx.fillStyle = '#c98d5f';
  ctx.beginPath(); ctx.arc(27 + swing * 14, -70, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#101216';
  ctx.fillRect(20 + swing * 14, -82, 13, 7);
  // Head: warm skin, black hair swept up, determined eyebrows.
  ctx.fillStyle = '#d69a68';
  ctx.beginPath(); ctx.ellipse(2, -152, 21, 24, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#17130f';
  ctx.beginPath();
  ctx.moveTo(-20, -158); ctx.quadraticCurveTo(-18, -184, 4, -182);
  ctx.quadraticCurveTo(26, -180, 23, -154); ctx.quadraticCurveTo(12, -168, -2, -166);
  ctx.quadraticCurveTo(-14, -166, -20, -158); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#241a12';
  ctx.beginPath(); ctx.arc(11, -150, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#241a12'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(5, -159); ctx.lineTo(16, -157); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(9, -137); ctx.quadraticCurveTo(14, -134, 19, -137); ctx.stroke();
  ctx.restore();
}

export function drawBucket(ctx, x, y, s, tilt = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(s, s);
  const wood = ctx.createLinearGradient(-34, 0, 34, 0);
  wood.addColorStop(0, '#7a5230'); wood.addColorStop(0.5, '#a9763f'); wood.addColorStop(1, '#6e4827');
  ctx.fillStyle = wood;
  ctx.beginPath();
  ctx.moveTo(-36, -34); ctx.lineTo(36, -34); ctx.lineTo(28, 36); ctx.lineTo(-28, 36);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(60,36,16,.55)'; ctx.lineWidth = 2;
  [-20, -7, 7, 20].forEach((px) => {
    ctx.beginPath(); ctx.moveTo(px, -34); ctx.lineTo(px * 0.78, 36); ctx.stroke();
  });
  ctx.fillStyle = '#3d3f46';
  ctx.fillRect(-35, -22, 70, 7);
  ctx.fillRect(-31, 20, 62, 7);
  ctx.strokeStyle = '#2c2e34'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(0, -34, 34, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
  ctx.restore();
}

export function drawNyi(ctx, x, y, s, time, bucketOn) {
  const bob = Math.sin(time * 1.6) * 7;
  const sway = Math.sin(time * 1.1) * 0.04;
  // Ghostly glow first, so she reads against the night.
  const glow = ctx.createRadialGradient(x, y - 60 * s + bob, 10, x, y - 60 * s + bob, 150 * s);
  glow.addColorStop(0, 'rgba(190,235,255,.34)');
  glow.addColorStop(1, 'rgba(190,235,255,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(x, y - 60 * s + bob, 150 * s, 0, Math.PI * 2); ctx.fill();
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.rotate(sway);
  ctx.scale(s, s);
  ctx.globalAlpha = 0.94;
  // Long hair behind everything.
  ctx.fillStyle = '#2b2438';
  ctx.beginPath();
  ctx.moveTo(-30, -150); ctx.quadraticCurveTo(-46, -40, -34, 34);
  ctx.quadraticCurveTo(-18, 16, -12, 40); ctx.quadraticCurveTo(0, 14, 12, 40);
  ctx.quadraticCurveTo(18, 16, 34, 34); ctx.quadraticCurveTo(46, -40, 30, -150);
  ctx.quadraticCurveTo(0, -172, -30, -150); ctx.closePath(); ctx.fill();
  // Pale dress with a wavy, floating hem.
  const dress = ctx.createLinearGradient(0, -130, 0, 60);
  dress.addColorStop(0, '#eef6f4'); dress.addColorStop(1, 'rgba(178,220,226,.55)');
  ctx.fillStyle = dress;
  ctx.beginPath();
  ctx.moveTo(-22, -128); ctx.quadraticCurveTo(0, -138, 22, -128);
  ctx.quadraticCurveTo(34, -40, 40, 44);
  for (let i = 0; i < 5; i += 1) {
    const hx = 40 - i * 16;
    ctx.quadraticCurveTo(hx - 8, 44 + Math.sin(time * 3 + i) * 7, hx - 16, 44);
  }
  ctx.quadraticCurveTo(-34, -40, -22, -128);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7fb6ad';
  ctx.fillRect(-23, -92, 46, 9); // sash
  // Arms drifting out, sleeves like mist.
  limb(ctx, -20, -118, -52, -66 + Math.sin(time * 2) * 5, 13, 'rgba(226,242,240,.9)');
  limb(ctx, 20, -118, 52, -70 + Math.cos(time * 2.2) * 5, 13, 'rgba(226,242,240,.9)');
  ctx.fillStyle = '#f2d7c4';
  ctx.beginPath(); ctx.arc(-54, -63 + Math.sin(time * 2) * 5, 7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(54, -67 + Math.cos(time * 2.2) * 5, 7, 0, Math.PI * 2); ctx.fill();
  // Face.
  ctx.fillStyle = '#f6ddca';
  ctx.beginPath(); ctx.ellipse(0, -146, 22, 25, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(240,140,140,.5)';
  ctx.beginPath(); ctx.ellipse(-14, -136, 6, 4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(14, -136, 6, 4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2b2438';
  if (bucketOn) {
    // Eyes peek out from under the bucket rim, a little sheepish.
    ctx.beginPath(); ctx.arc(-8, -142, 3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(8, -142, 3, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8a5a44'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, -128, 6, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.arc(-8, -148, 3.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(8, -148, 3.2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8a5a44'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, -138, 8, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
    // Hair bun with a frangipani flower once the bucket is off.
    ctx.fillStyle = '#2b2438';
    ctx.beginPath(); ctx.arc(0, -172, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff6e8';
    for (let i = 0; i < 5; i += 1) {
      const a = (i / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(14 + Math.cos(a) * 6, -168 + Math.sin(a) * 6, 6, 3.6, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#f2b13c';
    ctx.beginPath(); ctx.arc(14, -168, 3.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  if (bucketOn) {
    drawBucket(ctx, x, y - 192 * s + bob, s * 1.0, Math.sin(time * 2.4) * 0.05);
  }
}

export function drawMom(ctx, x, y, s, time) {
  shadow(ctx, x, y + 4 * s, 36 * s);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  const stir = Math.sin(time * 2.6) * 6;
  // Batik skirt, teal kebaya, cream apron.
  ctx.fillStyle = '#6d3b63';
  ctx.beginPath();
  ctx.moveTo(-20, -86); ctx.lineTo(20, -86); ctx.lineTo(30, 0); ctx.lineTo(-30, 0);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(242,177,60,.55)';
  for (let i = 0; i < 7; i += 1) {
    ctx.beginPath();
    ctx.arc(-18 + (i % 3) * 17, -64 + Math.floor(i / 3) * 26, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#1f7a72';
  ctx.beginPath();
  ctx.moveTo(-24, -140); ctx.quadraticCurveTo(0, -150, 24, -140);
  ctx.lineTo(20, -84); ctx.lineTo(-20, -84); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f4e7cf';
  ctx.beginPath();
  ctx.moveTo(-15, -122); ctx.lineTo(15, -122); ctx.lineTo(19, -62); ctx.lineTo(-19, -62);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#d9c49c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-15, -122); ctx.lineTo(-24, -140); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(15, -122); ctx.lineTo(24, -140); ctx.stroke();
  // One hand on her hip, the other waving a spatula as she talks.
  limb(ctx, -22, -134, -40, -96, 13, '#1a6a63');
  limb(ctx, -40, -96, -22, -84, 11, '#c98d5f');
  limb(ctx, 22, -134, 44, -108 + stir, 13, '#22837a');
  ctx.fillStyle = '#c98d5f';
  ctx.beginPath(); ctx.arc(46, -106 + stir, 7, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a5a34'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(48, -108 + stir); ctx.lineTo(66, -132 + stir); ctx.stroke();
  ctx.fillStyle = '#b9bec8';
  ctx.beginPath(); ctx.ellipse(70, -138 + stir, 10, 13, 0.5, 0, Math.PI * 2); ctx.fill();
  // Head with a neat bun and kind, knowing eyes.
  ctx.fillStyle = '#d69a68';
  ctx.beginPath(); ctx.ellipse(0, -164, 21, 24, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#241a14';
  ctx.beginPath(); ctx.arc(0, -190, 12, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-21, -166); ctx.quadraticCurveTo(-20, -190, 0, -189);
  ctx.quadraticCurveTo(20, -190, 21, -166); ctx.quadraticCurveTo(10, -176, 0, -175);
  ctx.quadraticCurveTo(-10, -176, -21, -166); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#241a12';
  ctx.beginPath(); ctx.arc(-8, -162, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(8, -162, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#7a4630'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(0, -152, 7, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
  ctx.restore();
}

export function drawDad(ctx, x, y, s, time, awake) {
  shadow(ctx, x, y + 4 * s, 52 * s);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (!awake) {
    // Slumped in a rattan chair, sarong over his knees, head tipped back.
    ctx.strokeStyle = '#8a6238'; ctx.lineWidth = 10; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-52, 0); ctx.lineTo(-44, -128); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(52, 0); ctx.lineTo(44, -128); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-46, -118); ctx.quadraticCurveTo(0, -140, 46, -118); ctx.stroke();
    ctx.strokeStyle = 'rgba(138,98,56,.6)'; ctx.lineWidth = 5;
    for (let i = -3; i <= 3; i += 1) {
      ctx.beginPath(); ctx.moveTo(i * 13, -126); ctx.lineTo(i * 15, -40); ctx.stroke();
    }
    const breathe = Math.sin(time * 1.1) * 2;
    ctx.fillStyle = '#31556e'; // shirt
    ctx.beginPath();
    ctx.moveTo(-30, -128 + breathe); ctx.quadraticCurveTo(0, -140 + breathe, 30, -128 + breathe);
    ctx.lineTo(34, -58); ctx.lineTo(-34, -58); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#7a4a72'; // sarong
    ctx.beginPath();
    ctx.moveTo(-36, -62); ctx.lineTo(36, -62); ctx.lineTo(44, -6); ctx.lineTo(-44, -6);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(242,177,60,.6)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-38, -34); ctx.lineTo(40, -34); ctx.stroke();
    limb(ctx, -28, -120, -46, -70, 14, '#2a4a60');
    limb(ctx, 28, -120, 46, -70, 14, '#385f7a');
    ctx.fillStyle = '#c98d5f';
    ctx.beginPath(); ctx.arc(-47, -66, 8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(47, -66, 8, 0, Math.PI * 2); ctx.fill();
    ctx.save();
    ctx.translate(6, -152 + breathe);
    ctx.rotate(0.32);
    ctx.fillStyle = '#c98d5f';
    ctx.beginPath(); ctx.ellipse(0, 0, 21, 24, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3a332c';
    ctx.beginPath();
    ctx.moveTo(-21, -6); ctx.quadraticCurveTo(-18, -26, 2, -25);
    ctx.quadraticCurveTo(20, -24, 21, -4); ctx.quadraticCurveTo(8, -14, -4, -13);
    ctx.quadraticCurveTo(-16, -12, -21, -6); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#241a12'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-13, -2); ctx.quadraticCurveTo(-8, 1, -3, -2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(4, -2); ctx.quadraticCurveTo(9, 1, 14, -2); ctx.stroke();
    ctx.fillStyle = '#7a4630';
    ctx.beginPath(); ctx.ellipse(2, 12, 5, 6 + Math.sin(time * 1.1) * 1.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    // Floating Zzz.
    ctx.fillStyle = 'rgba(200,220,255,.9)';
    ctx.font = 'bold 26px Georgia, serif';
    for (let i = 0; i < 3; i += 1) {
      const p = (time * 0.35 + i / 3) % 1;
      ctx.globalAlpha = 1 - p;
      ctx.font = `bold ${18 + p * 22}px Georgia, serif`;
      ctx.fillText('z', 34 + p * 34, -168 - p * 52);
    }
    ctx.globalAlpha = 1;
  } else {
    // Awake and standing, holding the torn photo half he kept as a bookmark.
    limb(ctx, -8, -64, -12, -4, 17, '#4a3b52');
    limb(ctx, 10, -64, 14, -4, 17, '#55455e');
    ctx.fillStyle = '#31556e';
    ctx.beginPath();
    ctx.moveTo(-26, -132); ctx.quadraticCurveTo(0, -142, 26, -132);
    ctx.lineTo(22, -60); ctx.lineTo(-22, -60); ctx.closePath(); ctx.fill();
    limb(ctx, -24, -124, -38, -78, 14, '#2a4a60');
    limb(ctx, 24, -124, 42, -92, 14, '#385f7a');
    ctx.fillStyle = '#f4e7cf';
    ctx.save(); ctx.translate(50, -98); ctx.rotate(0.2); ctx.fillRect(-13, -17, 26, 34); ctx.restore();
    ctx.fillStyle = '#c98d5f';
    ctx.beginPath(); ctx.ellipse(0, -156, 21, 24, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3a332c';
    ctx.beginPath();
    ctx.moveTo(-21, -160); ctx.quadraticCurveTo(-18, -182, 2, -181);
    ctx.quadraticCurveTo(20, -180, 21, -158); ctx.quadraticCurveTo(8, -168, -4, -167);
    ctx.quadraticCurveTo(-16, -166, -21, -160); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#241a12';
    ctx.beginPath(); ctx.arc(-8, -154, 2.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(8, -154, 2.6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#7a4630'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, -144, 7, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
  }
  ctx.restore();
}

export function drawCat(ctx, x, y, s, time, fed) {
  shadow(ctx, x, y + 3 * s, 34 * s, 0.3);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  const tail = Math.sin(time * (fed ? 1.2 : 3.2)) * 0.35;
  ctx.strokeStyle = '#d97e2b'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(26, -16);
  ctx.quadraticCurveTo(58, -22, 54 + Math.sin(tail) * 16, -58 - Math.cos(tail) * 8);
  ctx.stroke();
  ctx.strokeStyle = '#b35f1a'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(52 + Math.sin(tail) * 14, -50); ctx.lineTo(58 + Math.sin(tail) * 16, -42); ctx.stroke();
  // Round orange body, cream belly.
  ctx.fillStyle = '#e8913a';
  ctx.beginPath(); ctx.ellipse(0, -24, 38, 27, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f7e3c2';
  ctx.beginPath(); ctx.ellipse(-4, -14, 24, 16, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(179,95,26,.75)'; ctx.lineWidth = 5;
  [-18, -2, 14].forEach((px) => {
    ctx.beginPath(); ctx.moveTo(px, -48); ctx.quadraticCurveTo(px + 3, -36, px, -26); ctx.stroke();
  });
  // Head with ears; eyes narrow when guarding, closed when fed and happy.
  ctx.fillStyle = '#e8913a';
  ctx.beginPath(); ctx.arc(-30, -48, 23, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-48, -62); ctx.lineTo(-44, -84); ctx.lineTo(-30, -68); ctx.closePath();
  ctx.moveTo(-26, -68); ctx.lineTo(-14, -84); ctx.lineTo(-10, -60); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f2a7a7';
  ctx.beginPath();
  ctx.moveTo(-44, -66); ctx.lineTo(-42, -78); ctx.lineTo(-34, -68); ctx.closePath();
  ctx.moveTo(-21, -68); ctx.lineTo(-15, -78); ctx.lineTo(-14, -64); ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5a3410'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  if (fed) {
    ctx.beginPath(); ctx.arc(-39, -48, 5, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
    ctx.beginPath(); ctx.arc(-21, -48, 5, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(-45, -50); ctx.lineTo(-34, -47); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-15, -50); ctx.lineTo(-26, -47); ctx.stroke();
  }
  ctx.fillStyle = '#c65b5b';
  ctx.beginPath(); ctx.moveTo(-33, -40); ctx.lineTo(-27, -40); ctx.lineTo(-30, -35); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(90,52,16,.7)'; ctx.lineWidth = 1.8;
  [-1, 0, 1].forEach((i) => {
    ctx.beginPath(); ctx.moveTo(-42, -38 + i * 4); ctx.lineTo(-60, -40 + i * 6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-18, -38 + i * 4); ctx.lineTo(0, -40 + i * 6); ctx.stroke();
  });
  ctx.fillStyle = '#f7e3c2';
  ctx.beginPath(); ctx.ellipse(-26, -4, 13, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(8, -4, 13, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawItemIcon(ctx, item, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (item === 'flashlight') {
    ctx.rotate(-0.5);
    ctx.fillStyle = '#c73e3e'; ctx.fillRect(-7, -6, 14, 30);
    ctx.fillStyle = '#8f2b2b'; ctx.fillRect(-7, 2, 14, 5); ctx.fillRect(-7, 13, 14, 5);
    ctx.fillStyle = '#f2b13c';
    ctx.beginPath(); ctx.moveTo(-11, -6); ctx.lineTo(11, -6); ctx.lineTo(8, -20); ctx.lineTo(-8, -20); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath(); ctx.ellipse(0, -20, 8, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,240,170,.5)';
    ctx.beginPath(); ctx.moveTo(-8, -22); ctx.lineTo(8, -22); ctx.lineTo(20, -46); ctx.lineTo(-20, -46); ctx.closePath(); ctx.fill();
  } else if (item === 'crackers') {
    ctx.fillStyle = '#e8b13c';
    ctx.beginPath(); ctx.ellipse(0, 4, 24, 17, -0.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-4, -8, 22, 15, 0.25, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c98a2b';
    [[-12, -12], [2, -16], [10, -6], [-16, 2], [6, 6], [16, 10]].forEach(([px, py]) => {
      ctx.beginPath(); ctx.arc(px, py, 2.6, 0, Math.PI * 2); ctx.fill();
    });
    ctx.strokeStyle = '#a86f1e'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(-4, -8, 22, 15, 0.25, 0, Math.PI * 2); ctx.stroke();
  } else if (item === 'banana') {
    ctx.strokeStyle = '#f2c93c'; ctx.lineWidth = 13; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(2, -14, 26, Math.PI * 0.15, Math.PI * 0.95); ctx.stroke();
    ctx.strokeStyle = '#d9a91f'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(2, -14, 26, Math.PI * 0.3, Math.PI * 0.85); ctx.stroke();
    ctx.strokeStyle = '#6d8f3a'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(26, -8); ctx.lineTo(32, -18); ctx.stroke();
  } else if (item === 'oil') {
    ctx.fillStyle = 'rgba(242,197,66,.92)';
    ctx.beginPath();
    ctx.moveTo(-13, 24); ctx.lineTo(-13, -6); ctx.quadraticCurveTo(-13, -16, -5, -20);
    ctx.lineTo(-5, -28); ctx.lineTo(7, -28); ctx.lineTo(7, -20);
    ctx.quadraticCurveTo(15, -16, 15, -6); ctx.lineTo(15, 24);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c73e3e'; ctx.fillRect(-6, -34, 14, 8);
    ctx.fillStyle = '#fff6e8'; ctx.fillRect(-13, -2, 28, 16);
    ctx.fillStyle = '#c73e3e';
    ctx.font = 'bold 10px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('OIL', 1, 10);
  } else if (item === 'bucket') {
    drawBucket(ctx, 0, 0, 0.72);
  } else if (item === 'key') {
    ctx.rotate(0.6);
    ctx.strokeStyle = '#d9a441'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(-12, -12, 11, 0, Math.PI * 2); ctx.stroke();
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-4, -4); ctx.lineTo(20, 20); ctx.stroke();
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(12, 12); ctx.lineTo(22, 6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(19, 19); ctx.lineTo(29, 13); ctx.stroke();
  } else if (item === 'photoLeft' || item === 'photoRight' || item === 'photo') {
    ctx.fillStyle = '#f4e7cf';
    const w = item === 'photo' ? 52 : 30;
    ctx.fillRect(-w / 2, -20, w, 40);
    ctx.fillStyle = '#31556e';
    ctx.fillRect(-w / 2 + 4, -16, w - 8, 26);
    ctx.fillStyle = '#f2d7c4';
    const heads = item === 'photo' ? [-16, -5, 6, 17] : item === 'photoLeft' ? [-6, 5] : [-5, 6];
    heads.forEach((hx) => { ctx.beginPath(); ctx.arc(hx, -2, 5, 0, Math.PI * 2); ctx.fill(); });
    if (item !== 'photo') {
      ctx.strokeStyle = '#c9b48c'; ctx.lineWidth = 2;
      ctx.beginPath();
      const edge = item === 'photoLeft' ? w / 2 : -w / 2;
      ctx.moveTo(edge, -20);
      for (let i = 1; i <= 5; i += 1) ctx.lineTo(edge + (i % 2 ? -4 : 0) * Math.sign(edge), -20 + i * 8);
      ctx.stroke();
    }
  }
  ctx.restore();
}
