// Double Take — the three postcard scenes, painted procedurally on canvas.
// drawScene paints one panel in panel space (560x452). The left picture is
// painted with an empty `changed` set; the right picture with every
// difference id in the set, and pick() swaps the detail that differs.
// Everything else — including the seeded speckle — is identical by construction.

import {
  barrel, cat, circle, cloud, ellipse, fruitCrate, gradient, line, person,
  pine, polygon, rect, ring, roundRect, seededRandom, sparkle, text, triangle,
} from './paint.js';

/** The left picture's detail, or the right picture's when `id` has changed. */
function pick(changed, id, left, right) {
  return changed.has(id) ? right : left;
}

export function drawScene(ctx, levelId, changed, timeMs) {
  if (levelId === 'harbour') drawHarbourMarket(ctx, changed, timeMs);
  else if (levelId === 'alpine') drawAlpineVillage(ctx, changed, timeMs);
  else drawObservatoryGarden(ctx, changed, timeMs);
}

/* ------------------------------------------------------------------ */
/* Scene 1: Harbour Market — morning at the fish quay                  */
/* ------------------------------------------------------------------ */

function drawHarbourMarket(ctx, changed, timeMs) {
  const rand = seededRandom(1103);
  gradient(ctx, 0, 0, 560, 452, [[0, '#7ec8e3'], [0.55, '#cdeffd'], [1, '#fdf3d8']]);

  // Sun and clouds.
  circle(ctx, 486, 56, 40, 'rgba(255,209,102,.35)');
  circle(ctx, 486, 56, 27, '#ffd166');
  cloud(ctx, 96, 54, 1, 'rgba(255,255,255,.92)');
  cloud(ctx, 252, 38, 0.75, 'rgba(255,255,255,.85)');
  cloud(ctx, 404, 88, 0.65, 'rgba(255,255,255,.8)');

  // Seagulls — one of them is a difference.
  drawGull(ctx, 150, 96, 1);
  drawGull(ctx, 214, 74, 0.8);
  if (!changed.has('gull')) drawGull(ctx, 358, 70, 1.05);
  drawGull(ctx, 428, 128, 0.7);

  // Distant headland and the sea.
  polygon(ctx, [[330, 252], [430, 196], [560, 232], [560, 252]], '#7fb069');
  gradient(ctx, 0, 248, 560, 96, [[0, '#219ebc'], [1, '#126782']]);
  ctx.strokeStyle = 'rgba(255,255,255,.55)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const x = rand() * 540 + 8;
    const y = 258 + rand() * 76;
    const w = 12 + rand() * 22;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + w / 2, y - 3, x + w, y);
    ctx.stroke();
  }

  drawLighthouse(ctx, changed);
  drawHarbourHouse(ctx, changed);
  drawFishingBoat(ctx, changed, timeMs);
  drawSmallBoat(ctx, timeMs);

  // The stone quay.
  gradient(ctx, 0, 340, 560, 112, [[0, '#cbb9a0'], [1, '#a98f6f']]);
  rect(ctx, 0, 340, 560, 6, '#8a7355');
  ctx.strokeStyle = 'rgba(90,70,45,.35)';
  ctx.lineWidth = 2;
  for (let x = 24; x < 560; x += 56) line(ctx, x, 348, x - 10, 452, 'rgba(90,70,45,.30)', 2);
  line(ctx, 0, 388, 560, 388, 'rgba(90,70,45,.30)', 2);
  line(ctx, 0, 424, 560, 424, 'rgba(90,70,45,.30)', 2);

  drawMarketStall(ctx, changed, 118, 'fish');
  drawMarketStall(ctx, changed, 336, 'bread');
  drawBunting(ctx, 118, 292, 470, 292);

  // Crates, barrels and the quay cat.
  fruitCrate(ctx, 158, 404, pick(changed, 'fruit', '#f4842c', '#f7d154'));
  fruitCrate(ctx, 262, 412, '#e63946');
  barrel(ctx, 492, 404);
  if (changed.has('barrel')) barrel(ctx, 526, 396);
  barrel(ctx, 34, 408);
  cat(ctx, 88, 424, pick(changed, 'cat', '#f4842c', '#8d99ae'),
    pick(changed, 'cat', '#c25e1e', '#5c677d'));

  // People: a vendor, a shopper with a basket, a child pointing at gulls.
  person(ctx, 262, 356, '#2a9d8f', '#f2c29b', '#e9c46a');
  person(ctx, 300, 392, '#9b5de5');
  roundRect(ctx, 312, 408, 20, 16, 3, '#b07d4f');
  person(ctx, 452, 398, '#ef6461', '#c68642');
  line(ctx, 462, 404, 478, 386, '#c68642', 5);
}

function drawGull(ctx, x, y, scale) {
  ctx.beginPath();
  ctx.arc(x - 9 * scale, y, 9 * scale, Math.PI * 1.15, Math.PI * 1.95);
  ctx.arc(x + 9 * scale, y, 9 * scale, Math.PI * 1.05, Math.PI * 1.85);
  ctx.strokeStyle = '#33566b';
  ctx.lineWidth = 2.4 * scale;
  ctx.lineCap = 'round';
  ctx.stroke();
}

function drawLighthouse(ctx, changed) {
  // Rocky foot, striped tower, gallery and lamp room.
  polygon(ctx, [[22, 344], [48, 306], [104, 306], [128, 344]], '#7d8597');
  polygon(ctx, [[52, 306], [58, 150], [92, 150], [98, 306]], '#f8f4ec');
  polygon(ctx, [[55, 262], [95, 262], [97, 300], [53, 300]], '#e63946');
  polygon(ctx, [[57, 196], [93, 196], [94, 230], [56, 230]], '#e63946');
  roundRect(ctx, 68, 238, 14, 20, 6, '#33415c');
  rect(ctx, 48, 142, 54, 9, '#33415c');
  const lit = !changed.has('lamp');
  if (lit) circle(ctx, 75, 118, 30, 'rgba(255,209,102,.45)');
  roundRect(ctx, 60, 100, 30, 42, 4, lit ? '#ffe29a' : '#5c677d');
  circle(ctx, 75, 118, 10, lit ? '#ffb703' : '#33415c');
  line(ctx, 68, 100, 68, 142, '#33415c', 3);
  line(ctx, 82, 100, 82, 142, '#33415c', 3);
  triangle(ctx, 54, 102, 96, 102, 75, 78, '#b23a48');
  circle(ctx, 75, 76, 4, '#33415c');
}

function drawHarbourHouse(ctx, changed) {
  // A tall house behind the right stall; one shutter is a difference.
  rect(ctx, 466, 190, 84, 152, '#f4e1c1');
  polygon(ctx, [[458, 192], [558, 192], [508, 152]], '#b23a48');
  rect(ctx, 522, 160, 14, 30, '#9c6644');
  for (const [x, y] of [[482, 216], [508, 216], [482, 262], [508, 262], [495, 306]]) {
    rect(ctx, x - 11, y - 14, 22, 28, '#a8dadc');
    line(ctx, x, y - 14, x, y + 14, '#457b9d', 2);
    rect(ctx, x - 13, y + 14, 26, 4, '#e63946');
    circle(ctx, x - 6, y + 11, 3, '#ef6461');
    circle(ctx, x + 5, y + 11, 3, '#ffd166');
  }
  // Shutters on the top-right window: open both sides, or one swung shut.
  rect(ctx, 486, 202, 9, 28, '#2a9d8f');
  if (changed.has('shutter')) rect(ctx, 497, 202, 22, 28, '#2a9d8f');
  else rect(ctx, 521, 202, 9, 28, '#2a9d8f');
  roundRect(ctx, 488, 318, 26, 24, 3, '#6d4c41');
}

function drawFishingBoat(ctx, changed, timeMs) {
  const bob = Math.sin(timeMs / 900) * 2;
  ctx.save();
  ctx.translate(0, bob);
  // Mast, flag and sail.
  line(ctx, 292, 108, 292, 292, '#6d4c41', 5);
  polygon(ctx, [[292, 108], [322, 117], [292, 128]],
    pick(changed, 'flag', '#e63946', '#2a9d8f'));
  polygon(ctx, [[298, 140], [298, 268], [366, 268]],
    pick(changed, 'sail', '#2a9d8f', '#ef6461'));
  polygon(ctx, [[286, 152], [286, 268], [232, 268]], '#fdf3d8');
  line(ctx, 292, 112, 366, 268, 'rgba(51,65,92,.6)', 1.6);
  line(ctx, 292, 112, 232, 268, 'rgba(51,65,92,.6)', 1.6);
  // Hull, stripe, portholes, name.
  polygon(ctx, [[214, 272], [378, 272], [356, 310], [238, 310]], '#8a4b2a');
  polygon(ctx, [[214, 272], [378, 272], [372, 286], [222, 286]], '#e9c46a');
  for (const x of [258, 292, 326]) circle(ctx, x, 296, 6, '#fdf3d8');
  text(ctx, 'WAVE', 292, 279, '700 11px "Trebuchet MS", sans-serif', '#5b3a29');
  // Fisher with a rod off the stern.
  person(ctx, 240, 244, '#457b9d', '#c68642', '#e63946');
  line(ctx, 248, 252, 196, 214, '#33415c', 2.4);
  line(ctx, 196, 214, 196, 262, 'rgba(51,65,92,.7)', 1.2);
  circle(ctx, 196, 264, 3, '#e63946');
  ctx.restore();
  ellipse(ctx, 296, 316, 86, 7, 'rgba(255,255,255,.35)');
}

function drawSmallBoat(ctx, timeMs) {
  const bob = Math.cos(timeMs / 1100) * 2;
  ctx.save();
  ctx.translate(0, bob);
  line(ctx, 448, 208, 448, 292, '#6d4c41', 4);
  polygon(ctx, [[453, 222], [453, 284], [492, 284]], '#f4a261');
  polygon(ctx, [[443, 232], [443, 284], [414, 284]], '#fdf3d8');
  polygon(ctx, [[404, 288], [500, 288], [486, 312], [418, 312]], '#457b9d');
  circle(ctx, 438, 300, 5, '#fdf3d8');
  circle(ctx, 466, 300, 5, '#fdf3d8');
  ctx.restore();
  ellipse(ctx, 452, 318, 52, 6, 'rgba(255,255,255,.3)');
}

function drawMarketStall(ctx, changed, x, kind) {
  const w = 152;
  // Counter and posts.
  rect(ctx, x, 368, w, 62, '#9c6644');
  rect(ctx, x, 368, w, 8, '#7f5539');
  rect(ctx, x + 4, 300, 7, 130, '#6d4c41');
  rect(ctx, x + w - 11, 300, 7, 130, '#6d4c41');
  // Striped awning; the bread stall's stripes are a difference.
  const stripeA = kind === 'fish' ? '#e63946' : pick(changed, 'awning', '#2a9d8f', '#9b5de5');
  for (let i = 0; i < 8; i++) {
    polygon(ctx, [
      [x - 8 + i * 21, 326], [x + 13 + i * 21, 326],
      [x + 4 + i * 21, 292], [x - 17 + i * 21, 292],
    ], i % 2 ? '#fdf3d8' : stripeA);
  }
  for (let i = 0; i < 8; i++) circle(ctx, x + 2 + i * 21, 327, 10, i % 2 ? '#fdf3d8' : stripeA);
  if (kind === 'fish') {
    // Price sign, fish on ice, hanging lanterns.
    roundRect(ctx, x + 38, 316, 84, 36, 5, '#33415c');
    text(ctx, 'FRESH FISH', x + 80, 328, '700 13px "Trebuchet MS", sans-serif', '#fdf3d8');
    text(ctx, pick(changed, 'sign', '12', '15'), x + 80, 344,
      '800 17px "Trebuchet MS", sans-serif', '#ffd166');
    ellipse(ctx, x + 42, 364, 34, 9, '#eaf6fb');
    ellipse(ctx, x + 110, 364, 34, 9, '#eaf6fb');
    for (const dx of [26, 48, 94, 118]) {
      ellipse(ctx, x + dx, 360, 13, 5, '#8ecae6');
      triangle(ctx, x + dx + 12, 360, x + dx + 20, 354, x + dx + 20, 366, '#5e8fb8');
      circle(ctx, x + dx - 7, 358, 1.8, '#16213c');
    }
  } else {
    // Bread loaves and jars.
    for (const dx of [30, 58, 86, 114]) {
      ellipse(ctx, x + dx, 360, 15, 9, '#e0a458');
      line(ctx, x + dx - 6, 356, x + dx - 2, 352, '#b07d4f', 2);
      line(ctx, x + dx + 2, 356, x + dx + 6, 352, '#b07d4f', 2);
    }
    for (const dx of [40, 76, 112]) {
      roundRect(ctx, x + dx, 392, 20, 30, 4, '#a8dadc');
      rect(ctx, x + dx, 388, 20, 7, '#e63946');
      circle(ctx, x + dx + 10, 408, 6, '#f4842c');
    }
  }
  // Hanging lanterns under both awnings.
  for (const dx of [24, w - 24]) {
    line(ctx, x + dx, 330, x + dx, 342, '#33415c', 2);
    ellipse(ctx, x + dx, 352, 8, 11, '#ffd166');
    line(ctx, x + dx - 8, 352, x + dx + 8, 352, '#e0a458', 2);
  }
}

function drawBunting(ctx, x1, y1, x2, y2) {
  const colours = ['#e63946', '#ffd166', '#2a9d8f', '#457b9d', '#f4842c'];
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, y1 + 34, x2, y2);
  ctx.strokeStyle = 'rgba(51,65,92,.65)';
  ctx.lineWidth = 2;
  ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const t = (i + 0.5) / 12;
    const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
    const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (y1 + 34) + t * t * y2;
    triangle(ctx, x - 9, y, x + 9, y, x, y + 20, colours[i % colours.length]);
  }
}

/* ------------------------------------------------------------------ */
/* Scene 2: Alpine Village — dusk, first snow, woodsmoke               */
/* ------------------------------------------------------------------ */

function drawAlpineVillage(ctx, changed, timeMs) {
  const rand = seededRandom(2207);
  gradient(ctx, 0, 0, 560, 452, [[0, '#2b3a67'], [0.5, '#7d6ba8'], [0.78, '#e8a87c'], [1, '#f7dcc4']]);

  // Early stars and the moon (its crescent is a difference).
  for (let i = 0; i < 46; i++) {
    const x = rand() * 560;
    const y = rand() * 150;
    circle(ctx, x, y, rand() * 1.6 + 0.6, `rgba(255,246,227,${0.35 + rand() * 0.6})`);
  }
  circle(ctx, 84, 82, 24, '#fdf3d8');
  circle(ctx, pick(changed, 'moon', 96, 72), 76, 20, '#33406e');

  // Mountain range with snow caps.
  polygon(ctx, [[-10, 270], [90, 120], [180, 270]], '#5d6b8f');
  polygon(ctx, [[120, 270], [262, 92], [400, 270]], '#4c5a80');
  polygon(ctx, [[330, 270], [452, 140], [570, 270]], '#5d6b8f');
  polygon(ctx, [[66, 158], [90, 120], [114, 158], [98, 148], [86, 160], [76, 148]], '#f4f7fb');
  polygon(ctx, [[228, 138], [262, 92], [296, 138], [276, 126], [260, 142], [244, 126]], '#f4f7fb');
  polygon(ctx, [[428, 172], [452, 140], [476, 172], [460, 162], [448, 174], [438, 162]], '#f4f7fb');

  // Snow field.
  gradient(ctx, 0, 262, 560, 190, [[0, '#eef4fb'], [1, '#cfdff2']]);
  ellipse(ctx, 120, 300, 190, 34, '#e6effa');
  ellipse(ctx, 470, 316, 180, 40, '#e6effa');
  for (let i = 0; i < 60; i++) {
    circle(ctx, rand() * 560, 280 + rand() * 165, 1.3, 'rgba(255,255,255,.8)');
  }

  drawChurch(ctx, changed);
  drawChalet(ctx, changed, 104, 252, 128, '#8a5a3b', true);
  drawChalet(ctx, changed, 252, 272, 104, '#a9744f', false);
  drawStringLights(ctx, changed);

  // Pines, one baby pine is a difference.
  pine(ctx, 44, 360, 120, '#2d6a4f', '#eef4fb');
  pine(ctx, 76, 384, 92, '#35805f', '#eef4fb');
  if (changed.has('sapling')) pine(ctx, 96, 372, 44, '#40916c', '#eef4fb');
  pine(ctx, 392, 352, 104, '#2d6a4f', '#eef4fb');
  pine(ctx, 528, 372, 118, '#2d6a4f', '#eef4fb');
  pine(ctx, 362, 330, 70, '#35805f', '#eef4fb');

  drawFrozenPond(ctx, changed);
  drawSnowman(ctx, changed);
  drawSignpost(ctx, changed);

  // Rabbit and sled in the foreground.
  drawRabbit(ctx, 148, 420, pick(changed, 'rabbit', '#f4f7fb', '#b8a9c9'));
  drawSled(ctx, 456, 414, pick(changed, 'sled', '#e63946', '#2a9d8f'));
  person(ctx, 486, 386, '#457b9d', '#f2c29b', '#ffd166');
  line(ctx, 476, 398, 462, 412, '#f2c29b', 5);

  // Falling snow, same flakes in both panels.
  const snowRand = seededRandom(99);
  for (let i = 0; i < 70; i++) {
    const x = (snowRand() * 560 + timeMs / 60) % 560;
    const y = (snowRand() * 452 + timeMs / 26) % 452;
    circle(ctx, x, y, 1.8, 'rgba(255,255,255,.75)');
  }
}

function drawChurch(ctx, changed) {
  rect(ctx, 420, 238, 92, 96, '#f4e9d8');
  polygon(ctx, [[412, 240], [520, 240], [466, 204]], '#7d4a56');
  rect(ctx, 434, 128, 36, 118, '#efe0c8');
  polygon(ctx, [[428, 130], [476, 130], [452, 86]], '#5d6b8f');
  circle(ctx, 452, 82, 4, '#ffd166');
  line(ctx, 452, 86, 452, 72, '#ffd166', 2.4);
  line(ctx, 445, 78, 459, 78, '#ffd166', 2.4);
  // Clock face; the hour hand is a difference.
  circle(ctx, 452, 150, 21, '#fffaf0');
  ring(ctx, 452, 150, 21, '#5d4a2f', 3);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    circle(ctx, 452 + Math.sin(a) * 16, 150 - Math.cos(a) * 16, 1.6, '#5d4a2f');
  }
  const hourAngle = pick(changed, 'clock', -0.9, 0.35);
  line(ctx, 452, 150, 452 + Math.sin(hourAngle) * 11, 150 - Math.cos(hourAngle) * 11, '#33415c', 3.4);
  line(ctx, 452, 150, 452 + Math.sin(2.6) * 16, 150 - Math.cos(2.6) * 16, '#33415c', 2.4);
  circle(ctx, 452, 150, 2.6, '#b23a48');
  // Arched glowing windows and door.
  for (const x of [440, 492]) {
    roundRect(ctx, x - 8, 262, 16, 30, 8, '#ffd166');
    line(ctx, x, 262, x, 292, '#b07d4f', 2);
  }
  roundRect(ctx, 458, 292, 20, 42, 9, '#6d4c41');
  circle(ctx, 472, 314, 2.4, '#ffd166');
}

function drawChalet(ctx, changed, x, y, w, wood, isMain) {
  const h = w * 0.72;
  rect(ctx, x, y, w, h, wood);
  for (let i = 1; i < 5; i++) line(ctx, x, y + i * (h / 5), x + w, y + i * (h / 5), 'rgba(60,38,20,.35)', 2);
  // Wide roof; on the main chalet the snow blanket is a difference.
  polygon(ctx, [[x - 16, y + 6], [x + w + 16, y + 6], [x + w / 2, y - w * 0.42]], '#6d3b47');
  if (!(isMain && changed.has('roof'))) {
    polygon(ctx, [[x - 10, y + 2], [x + w + 10, y + 2], [x + w / 2, y - w * 0.40]], '#f4f7fb');
    polygon(ctx, [[x + 6, y + 4], [x + w - 6, y + 4], [x + w / 2, y - w * 0.34]], '#6d3b47');
  }
  // Chimney with smoke puffs (one puff is a difference on the small chalet).
  const chimneyX = x + w * 0.72;
  rect(ctx, chimneyX, y - w * 0.34, 14, 30, '#8d6e63');
  rect(ctx, chimneyX - 2, y - w * 0.34 - 5, 18, 7, '#f4f7fb');
  if (!isMain) {
    circle(ctx, chimneyX + 10, y - w * 0.34 - 20, 8, 'rgba(244,247,251,.85)');
    if (!changed.has('smoke')) circle(ctx, chimneyX - 4, y - w * 0.34 - 38, 11, 'rgba(244,247,251,.7)');
    circle(ctx, chimneyX + 14, y - w * 0.34 - 58, 14, 'rgba(244,247,251,.5)');
  } else {
    circle(ctx, chimneyX + 8, y - w * 0.34 - 18, 7, 'rgba(244,247,251,.8)');
    circle(ctx, chimneyX - 2, y - w * 0.34 - 34, 10, 'rgba(244,247,251,.6)');
  }
  // Windows with shutters and flower boxes.
  const cols = isMain ? [0.22, 0.5, 0.78] : [0.28, 0.72];
  for (const fx of cols) {
    for (const fy of [0.3, 0.68]) {
      const wx = x + w * fx;
      const wy = y + h * fy;
      const dark = !isMain && changed.has('window') && fx === 0.28 && fy === 0.3;
      rect(ctx, wx - 10, wy - 12, 20, 24, dark ? '#33415c' : '#ffd166');
      line(ctx, wx, wy - 12, wx, wy + 12, '#6d4c41', 2);
      line(ctx, wx - 10, wy, wx + 10, wy, '#6d4c41', 2);
      rect(ctx, wx - 17, wy - 12, 6, 24, '#2d6a4f');
      rect(ctx, wx + 11, wy - 12, 6, 24, '#2d6a4f');
      rect(ctx, wx - 12, wy + 12, 24, 5, '#7f5539');
    }
  }
  roundRect(ctx, x + w / 2 - 11, y + h - 38, 22, 38, 8, '#5b3a29');
  circle(ctx, x + w / 2 + 6, y + h - 19, 2.4, '#ffd166');
  // Firewood stack beside the door.
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 4 - row; i++) {
      circle(ctx, x + 14 + i * 11 + row * 5, y + h - 6 - row * 10, 5, '#c08a5e');
      circle(ctx, x + 14 + i * 11 + row * 5, y + h - 6 - row * 10, 2.2, '#8a5f39');
    }
  }
}

function drawStringLights(ctx, changed) {
  // Festoon lights between the chalets; one bulb's colour is a difference.
  const x1 = 222, y1 = 246, x2 = 478, y2 = 252;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(350, 300, x2, y2);
  ctx.strokeStyle = 'rgba(22,33,60,.8)';
  ctx.lineWidth = 2;
  ctx.stroke();
  const colours = ['#ffd166', '#ef6461', '#7bf1a8', '#8ecae6', '#f4a261'];
  for (let i = 0; i < 11; i++) {
    const t = (i + 0.5) / 11;
    const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * 350 + t * t * x2;
    const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * 300 + t * t * y2;
    let colour = colours[i % colours.length];
    if (i === 5) colour = pick(changed, 'lights', '#ffd166', '#c77dff');
    circle(ctx, x, y + 7, 9, 'rgba(255,209,102,.28)');
    circle(ctx, x, y + 7, 4.6, colour);
    line(ctx, x, y, x, y + 3, '#16213c', 2);
  }
}

function drawFrozenPond(ctx, changed) {
  ellipse(ctx, 252, 416, 96, 30, '#bcd9f2');
  ellipse(ctx, 252, 413, 88, 25, '#d6e9f9');
  ctx.strokeStyle = 'rgba(120,160,200,.6)';
  ctx.lineWidth = 1.6;
  for (const [x, y, w] of [[200, 408, 44], [262, 424, 52], [222, 432, 36]]) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + w * 0.4, y + 4);
    ctx.lineTo(x + w, y - 2);
    ctx.stroke();
  }
  // The moon's reflection is a difference.
  if (!changed.has('pond')) {
    circle(ctx, 252, 414, 13, 'rgba(253,243,216,.9)');
    ellipse(ctx, 252, 414, 22, 5, 'rgba(253,243,216,.45)');
  }
  // Reeds at the edge.
  for (const x of [168, 178, 332, 342]) {
    line(ctx, x, 428, x - 3, 404, '#7d8c5c', 2.4);
    ellipse(ctx, x - 3, 402, 3, 7, '#8a5f39');
  }
}

function drawSnowman(ctx, changed) {
  ellipse(ctx, 394, 416, 34, 9, 'rgba(140,170,210,.5)');
  circle(ctx, 394, 398, 27, '#ffffff');
  circle(ctx, 394, 362, 19, '#ffffff');
  circle(ctx, 394, 334, 14, '#ffffff');
  // Scarf: its colour is a difference.
  const scarf = pick(changed, 'scarf', '#e63946', '#2a9d8f');
  roundRect(ctx, 378, 344, 32, 9, 4, scarf);
  roundRect(ctx, 402, 350, 10, 26, 4, scarf);
  line(ctx, 402, 370, 412, 370, 'rgba(0,0,0,.25)', 2);
  // Face, buttons, twig arms, hat.
  circle(ctx, 389, 331, 2, '#16213c');
  circle(ctx, 399, 331, 2, '#16213c');
  triangle(ctx, 394, 334, 412, 338, 394, 340, '#f4842c');
  for (const y of [358, 370, 392, 404]) circle(ctx, 394, y, 2.6, '#33415c');
  line(ctx, 378, 362, 350, 342, '#6d4c41', 3.4);
  line(ctx, 410, 362, 436, 346, '#6d4c41', 3.4);
  line(ctx, 356, 348, 350, 336, '#6d4c41', 2.4);
  rect(ctx, 378, 318, 32, 5, '#33415c');
  rect(ctx, 384, 300, 20, 19, '#33415c');
  rect(ctx, 384, 313, 20, 5, scarf);
}

function drawSignpost(ctx, changed) {
  rect(ctx, 496, 306, 8, 78, '#6d4c41');
  polygon(ctx, [[472, 314], [524, 314], [536, 324], [524, 334], [472, 334]], '#8a5f39');
  text(ctx, `INN ${pick(changed, 'signpost', '2', '5')} km`, 500, 324,
    '700 14px "Trebuchet MS", sans-serif', '#fdf3d8');
  polygon(ctx, [[528, 344], [476, 344], [464, 354], [476, 364], [528, 364]], '#7f5539');
  text(ctx, 'PISTE', 500, 354, '700 13px "Trebuchet MS", sans-serif', '#fdf3d8');
  ellipse(ctx, 500, 388, 26, 7, '#ffffff');
}

function drawRabbit(ctx, x, y, fur) {
  ellipse(ctx, x, y, 17, 12, fur);
  circle(ctx, x + 15, y - 8, 9, fur);
  ellipse(ctx, x + 11, y - 26, 4, 13, fur, -0.25);
  ellipse(ctx, x + 19, y - 26, 4, 13, fur, 0.2);
  ellipse(ctx, x + 11, y - 26, 2, 8, '#f4acb7', -0.25);
  circle(ctx, x + 18, y - 10, 1.8, '#16213c');
  circle(ctx, x - 17, y - 4, 6, '#ffffff');
  ellipse(ctx, x + 6, y + 11, 10, 4, fur);
}

function drawSled(ctx, x, y, colour) {
  ctx.beginPath();
  ctx.moveTo(x - 34, y + 16);
  ctx.lineTo(x + 30, y + 16);
  ctx.quadraticCurveTo(x + 44, y + 16, x + 44, y + 2);
  ctx.strokeStyle = '#8a5f39';
  ctx.lineWidth = 4;
  ctx.stroke();
  for (let i = 0; i < 4; i++) rect(ctx, x - 30 + i * 17, y - 2, 13, 6, colour);
  line(ctx, x - 24, y + 4, x - 24, y + 16, '#6d4c41', 3.4);
  line(ctx, x + 22, y + 4, x + 22, y + 16, '#6d4c41', 3.4);
  line(ctx, x + 40, y + 4, x + 58, y - 8, '#b23a48', 2.4);
}

/* ------------------------------------------------------------------ */
/* Scene 3: Observatory Garden — midnight, and the stars are out       */
/* ------------------------------------------------------------------ */

function drawObservatoryGarden(ctx, changed, timeMs) {
  const rand = seededRandom(3301);
  gradient(ctx, 0, 0, 560, 452, [[0, '#0b1026'], [0.55, '#1d2a52'], [1, '#2c3e6b']]);

  // Starfield and a constellation with one star that can go out.
  for (let i = 0; i < 130; i++) {
    const x = rand() * 560;
    const y = rand() * 300;
    circle(ctx, x, y, rand() * 1.5 + 0.5, `rgba(255,246,227,${0.3 + rand() * 0.7})`);
  }
  const constellation = [[108, 96], [132, 78], [152, 72], [176, 88], [198, 66]];
  ctx.beginPath();
  constellation.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.strokeStyle = 'rgba(174,194,255,.45)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  constellation.forEach(([x, y], i) => {
    if (i === 2 && changed.has('star')) return;
    sparkle(ctx, x, y, i === 2 ? 8 : 6, '#ffe29a');
  });

  // Moon with a bite taken out, comet, Saturn.
  circle(ctx, 72, 88, 26, '#f6ead2');
  circle(ctx, 62, 80, 5, '#e3d3ae');
  circle(ctx, 82, 98, 4, '#e3d3ae');
  if (changed.has('moonphase')) circle(ctx, 92, 78, 21, '#141d3d');
  drawComet(ctx, changed);
  drawSaturn(ctx, changed);

  drawObservatory(ctx, changed);
  drawGreenhouse(ctx, changed);
  drawOwlBranch(ctx, changed);

  // Garden ground, hedges and path.
  gradient(ctx, 0, 330, 560, 122, [[0, '#1e4634'], [1, '#123324']]);
  polygon(ctx, [[238, 452], [272, 344], [306, 344], [348, 452]], '#cbb9a0');
  for (let i = 0; i < 5; i++) {
    ellipse(ctx, 292 + (i % 2) * 14 - 7, 362 + i * 20, 26 - i * 2, 7, '#b7a184');
  }
  for (let i = 0; i < 90; i++) {
    const x = rand() * 560;
    const y = 338 + rand() * 108;
    line(ctx, x, y, x + 2, y - 6, 'rgba(90,180,120,.5)', 1.6);
  }

  drawTopiary(ctx, changed);
  drawFountain(ctx, changed, timeMs);
  drawGardenLamp(ctx, 104, 372, pick(changed, 'lamp', '#ffd166', '#7bf1a8'));
  drawGardenLamp(ctx, 368, 372, '#ffd166');
  drawFlowerBed(ctx, changed);
  drawBenchAndSign(ctx, changed);

  // Fireflies drifting; the cluster by the path is a difference.
  const flyRand = seededRandom(77);
  for (let i = 0; i < 16; i++) {
    const x = 30 + flyRand() * 500;
    const y = 250 + flyRand() * 150;
    const glow = 0.35 + 0.3 * Math.sin(timeMs / 700 + i * 1.7);
    circle(ctx, x, y, 5, `rgba(255,238,150,${glow * 0.5})`);
    circle(ctx, x, y, 2, `rgba(255,238,150,${glow + 0.3})`);
  }
  if (!changed.has('fireflies')) {
    for (const [dx, dy] of [[-14, -8], [0, 4], [14, -6], [6, 14], [-8, 12]]) {
      circle(ctx, 356 + dx, 288 + dy, 7, 'rgba(255,238,150,.30)');
      circle(ctx, 356 + dx, 288 + dy, 2.6, '#ffee96');
    }
  }
}

function drawComet(ctx, changed) {
  if (!changed.has('comet')) {
    const tail = ctx.createLinearGradient(330, 58, 258, 96);
    tail.addColorStop(0, 'rgba(174,226,255,.85)');
    tail.addColorStop(1, 'rgba(174,226,255,0)');
    ctx.fillStyle = tail;
    polygon(ctx, [[330, 50], [258, 104], [272, 108], [336, 66]], tail);
    polygon(ctx, [[328, 54], [282, 76], [292, 80], [334, 62]], 'rgba(255,255,255,.5)');
  }
  circle(ctx, 334, 58, 9, 'rgba(174,226,255,.45)');
  circle(ctx, 334, 58, 5.5, '#eaf6fb');
}

function drawSaturn(ctx, changed) {
  circle(ctx, 472, 80, 30, 'rgba(244,205,140,.18)');
  if (!changed.has('saturn')) {
    ctx.beginPath();
    ctx.ellipse(472, 80, 34, 10, -0.32, Math.PI, Math.PI * 2);
    ctx.strokeStyle = '#e8c98a';
    ctx.lineWidth = 5;
    ctx.stroke();
  }
  circle(ctx, 472, 80, 17, '#f0c987');
  ctx.beginPath();
  ctx.arc(472, 80, 17, 0.3, Math.PI - 0.3);
  ctx.strokeStyle = '#d9a95c';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(472, 80, 12, Math.PI + 0.4, Math.PI * 2 - 0.4);
  ctx.strokeStyle = '#f7dcab';
  ctx.lineWidth = 3;
  ctx.stroke();
  if (!changed.has('saturn')) {
    ctx.beginPath();
    ctx.ellipse(472, 80, 34, 10, -0.32, 0, Math.PI);
    ctx.strokeStyle = '#f2d9a0';
    ctx.lineWidth = 5;
    ctx.stroke();
  }
  circle(ctx, 516, 52, 4, '#cdb4db');
}

function drawObservatory(ctx, changed) {
  // Round tower, dome with a slit, and the telescope poking out.
  rect(ctx, 118, 238, 150, 112, '#8d7fb8');
  for (let i = 1; i < 5; i++) line(ctx, 118, 238 + i * 22, 268, 238 + i * 22, 'rgba(40,30,80,.35)', 2);
  for (const x of [146, 193, 240]) {
    roundRect(ctx, x - 10, 286, 20, 28, 9, '#ffd166');
    line(ctx, x, 286, x, 314, '#6d5a9e', 2);
  }
  roundRect(ctx, 180, 312, 26, 38, 12, '#4a3b78');
  circle(ctx, 200, 332, 2.6, '#ffd166');
  // Dome.
  ctx.beginPath();
  ctx.arc(193, 240, 82, Math.PI, Math.PI * 2);
  ctx.closePath();
  ctx.fillStyle = '#5e548e';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(193, 240, 82, Math.PI * 1.15, Math.PI * 1.62);
  ctx.strokeStyle = 'rgba(255,255,255,.35)';
  ctx.lineWidth = 6;
  ctx.stroke();
  rect(ctx, 108, 236, 170, 10, '#4a3b78');
  // Dome window: dark on the left, lit on the right.
  circle(ctx, 188, 238, 13, changed.has('domewin') ? '#ffe29a' : '#2c2450');
  ring(ctx, 188, 238, 13, '#ffd166', 3);
  line(ctx, 188, 225, 188, 251, '#ffd166', 2);
  // Slit and telescope; its angle is a difference.
  polygon(ctx, [[222, 240], [252, 240], [238, 168], [216, 176]], '#241b45');
  const lift = changed.has('telescope') ? 26 : 0;
  ctx.save();
  ctx.translate(238, 216);
  ctx.rotate(changed.has('telescope') ? -0.28 : -0.62);
  roundRect(ctx, -8, -14, 104, 28, 12, '#c0aede');
  roundRect(ctx, 78, -17, 24, 34, 8, '#8d7fb8');
  circle(ctx, 102, 0, 11, '#aee2ff');
  circle(ctx, 102, 0, 6, '#457b9d');
  roundRect(ctx, -26, -6, 20, 12, 5, '#5e548e');
  ctx.restore();
  if (lift) sparkle(ctx, 330, 196, 7, 'rgba(174,226,255,.8)');
  else sparkle(ctx, 344, 150, 7, 'rgba(174,226,255,.8)');
  // Astronomer on the balcony with a chart.
  person(ctx, 292, 316, '#b23a48', '#f2c29b', '#ffd166');
  roundRect(ctx, 302, 318, 26, 20, 3, '#fdf3d8');
  circle(ctx, 310, 326, 2, '#457b9d');
  circle(ctx, 319, 332, 2, '#b23a48');
  line(ctx, 310, 326, 319, 332, '#8d99ae', 1.4);
}

function drawGreenhouse(ctx, changed) {
  // Glasshouse behind the fountain, plants inside.
  polygon(ctx, [[452, 330], [452, 262], [500, 228], [548, 262], [548, 330]], 'rgba(174,226,255,.28)');
  polygon(ctx, [[452, 330], [452, 262], [500, 228], [548, 262], [548, 330]], 'rgba(0,0,0,0)');
  ctx.strokeStyle = 'rgba(220,240,255,.75)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(452, 330); ctx.lineTo(452, 262); ctx.lineTo(500, 228);
  ctx.lineTo(548, 262); ctx.lineTo(548, 330);
  ctx.stroke();
  line(ctx, 500, 228, 500, 330, 'rgba(220,240,255,.6)', 2.4);
  line(ctx, 452, 296, 548, 296, 'rgba(220,240,255,.6)', 2.4);
  // Plants: broad leaves and one tall flower.
  for (const x of [472, 500, 528]) {
    line(ctx, x, 330, x, 300, '#2d6a4f', 3.4);
    ellipse(ctx, x - 9, 304, 10, 5, '#40916c', -0.6);
    ellipse(ctx, x + 9, 298, 10, 5, '#35805f', 0.6);
  }
  circle(ctx, 500, 288, 7, '#ef6461');
  circle(ctx, 500, 288, 3, '#ffd166');
  circle(ctx, 472, 292, 5, '#f4a261');
  circle(ctx, 528, 290, 5, '#c77dff');
}

function drawOwlBranch(ctx, changed) {
  // A bare tree at the right edge; the owl on it can fall asleep.
  line(ctx, 548, 452, 540, 300, '#3b2d4f', 13);
  line(ctx, 542, 330, 492, 272, '#3b2d4f', 7);
  line(ctx, 544, 300, 512, 238, '#3b2d4f', 6);
  line(ctx, 512, 238, 486, 222, '#3b2d4f', 4);
  for (const [x, y] of [[486, 218], [528, 262], [498, 282]]) {
    ellipse(ctx, x, y, 12, 6, '#1e4634', 0.5);
    ellipse(ctx, x + 8, y - 6, 10, 5, '#265c44', -0.4);
  }
  // Owl.
  ellipse(ctx, 510, 206, 15, 18, '#9c6644');
  ellipse(ctx, 510, 212, 9, 11, '#e6ccb2');
  circle(ctx, 510, 188, 12, '#b07d4f');
  triangle(ctx, 500, 180, 503, 168, 508, 179, '#9c6644');
  triangle(ctx, 512, 179, 517, 168, 520, 180, '#9c6644');
  if (changed.has('owl')) {
    line(ctx, 501, 188, 507, 188, '#2c1e12', 2.4);
    line(ctx, 513, 188, 519, 188, '#2c1e12', 2.4);
    text(ctx, 'z', 528, 172, '700 15px "Trebuchet MS", sans-serif', '#aee2ff');
    text(ctx, 'z', 538, 158, '700 11px "Trebuchet MS", sans-serif', '#aee2ff');
  } else {
    circle(ctx, 504, 188, 4.6, '#fffaf0');
    circle(ctx, 516, 188, 4.6, '#fffaf0');
    circle(ctx, 504, 188, 2.2, '#16213c');
    circle(ctx, 516, 188, 2.2, '#16213c');
  }
  triangle(ctx, 507, 193, 513, 193, 510, 198, '#f4842c');
  line(ctx, 503, 224, 503, 230, '#f4842c', 2.6);
  line(ctx, 517, 224, 517, 230, '#f4842c', 2.6);
}

function drawTopiary(ctx, changed) {
  // A clipped shrub in a pot: round on the left, conical on the right.
  polygon(ctx, [[44, 452], [80, 452], [74, 420], [50, 420]], '#b23a48');
  rect(ctx, 42, 414, 40, 9, '#8e2f3c');
  line(ctx, 62, 420, 62, 392, '#5b3a29', 6);
  if (changed.has('topiary')) {
    triangle(ctx, 34, 396, 90, 396, 62, 282, '#265c44');
    triangle(ctx, 44, 360, 80, 360, 62, 296, '#2d6a4f');
  } else {
    circle(ctx, 62, 330, 40, '#265c44');
    circle(ctx, 40, 352, 26, '#2d6a4f');
    circle(ctx, 84, 352, 26, '#2d6a4f');
    circle(ctx, 62, 306, 26, '#35805f');
  }
  const rand = seededRandom(41);
  for (let i = 0; i < 22; i++) {
    circle(ctx, 34 + rand() * 56, 292 + rand() * 92, 2.4, 'rgba(140,220,170,.55)');
  }
  for (const [x, y] of [[48, 322], [76, 340], [58, 366]]) circle(ctx, x, y, 3.4, '#ef6461');
}

function drawFountain(ctx, changed, timeMs) {
  // Basin, pedestal and — on the left — splashing arcs of water.
  ellipse(ctx, 442, 392, 66, 18, '#5e548e');
  ellipse(ctx, 442, 386, 60, 15, '#7fb8d8');
  ellipse(ctx, 442, 384, 50, 11, '#aee2ff');
  rect(ctx, 434, 340, 16, 46, '#8d7fb8');
  ellipse(ctx, 442, 340, 30, 9, '#5e548e');
  ellipse(ctx, 442, 337, 25, 7, '#aee2ff');
  circle(ctx, 442, 324, 8, '#c0aede');
  if (!changed.has('fountain')) {
    ctx.strokeStyle = 'rgba(174,226,255,.9)';
    ctx.lineWidth = 3;
    for (const spread of [-38, -20, 20, 38]) {
      ctx.beginPath();
      ctx.moveTo(442, 322);
      ctx.quadraticCurveTo(442 + spread * 0.7, 306, 442 + spread, 380);
      ctx.stroke();
    }
    const drip = (timeMs / 14) % 26;
    for (const dx of [-30, -8, 14, 32]) {
      circle(ctx, 442 + dx, 352 + drip, 2.4, 'rgba(234,246,251,.9)');
    }
    ellipse(ctx, 442, 384, 34, 7, 'rgba(255,255,255,.55)');
  }
  // A duck on the rim.
  ellipse(ctx, 398, 378, 11, 7, '#ffd166');
  circle(ctx, 389, 371, 6, '#ffd166');
  triangle(ctx, 384, 371, 376, 374, 384, 376, '#f4842c');
  circle(ctx, 388, 370, 1.4, '#16213c');
}

function drawGardenLamp(ctx, x, y, colour) {
  line(ctx, x, y + 62, x, y, '#241b45', 5);
  circle(ctx, x, y - 8, 22, 'rgba(255,209,102,.22)');
  polygon(ctx, [[x - 11, y + 2], [x + 11, y + 2], [x + 7, y - 20], [x - 7, y - 20]], colour);
  triangle(ctx, x - 13, y - 19, x + 13, y - 19, x, y - 30, '#241b45');
  circle(ctx, x, y - 32, 3, '#ffd166');
  ellipse(ctx, x, y + 64, 16, 4, 'rgba(0,0,0,.3)');
}

function drawFlowerBed(ctx, changed) {
  // A crescent bed of flowers; their colour is a difference.
  ellipse(ctx, 142, 424, 78, 24, '#3b2d4f');
  ellipse(ctx, 142, 420, 72, 20, '#2c2140');
  const petal = pick(changed, 'flowers', '#ef6461', '#c77dff');
  const rand = seededRandom(1234);
  for (let i = 0; i < 26; i++) {
    const x = 82 + rand() * 120;
    const y = 404 + rand() * 30;
    line(ctx, x, y + 8, x, y, '#35805f', 2);
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      circle(ctx, x + Math.cos(a) * 4, y + Math.sin(a) * 4, 3.2, petal);
    }
    circle(ctx, x, y, 2.6, '#ffd166');
  }
  // Stepping stones and a watering can.
  ellipse(ctx, 216, 436, 16, 6, '#8d99ae');
  ellipse(ctx, 246, 444, 14, 5, '#8d99ae');
}

function drawBenchAndSign(ctx, changed) {
  // Bench with (on the right) a forgotten book.
  rect(ctx, 292, 404, 76, 7, '#7f5539');
  rect(ctx, 292, 388, 76, 6, '#8a5f39');
  rect(ctx, 292, 396, 76, 5, '#7f5539');
  rect(ctx, 298, 411, 7, 24, '#3b2d4f');
  rect(ctx, 356, 411, 7, 24, '#3b2d4f');
  if (changed.has('book')) {
    roundRect(ctx, 314, 392, 26, 12, 2, '#b23a48');
    rect(ctx, 318, 394, 18, 8, '#fdf3d8');
    line(ctx, 327, 394, 327, 402, '#b23a48', 2);
  }
  // Cat asleep at the other end of the bench.
  ellipse(ctx, 352, 398, 13, 7, '#5c677d');
  circle(ctx, 340, 396, 6, '#5c677d');
  triangle(ctx, 336, 392, 338, 386, 341, 392, '#5c677d');
  line(ctx, 337, 397, 342, 397, '#16213c', 1.6);
  // Garden sign; its number is a difference.
  rect(ctx, 248, 404, 7, 40, '#5b3a29');
  roundRect(ctx, 206, 382, 92, 36, 6, '#2c3e6b');
  ring(ctx, 252, 400, 0, '#ffd166', 0);
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 2;
  ctx.strokeRect(210, 386, 84, 28);
  text(ctx, `STAR GARDEN ${pick(changed, 'sign', '9', '6')}`, 252, 400,
    '700 11px "Trebuchet MS", sans-serif', '#fdf3d8');
}
