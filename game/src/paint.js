// Double Take — small canvas painting helpers shared by every scene.
// Each helper takes the 2D context first and draws one simple shape.

export function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function ellipse(ctx, x, y, rx, ry, fill, rotation = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function rect(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}

export function roundRect(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function triangle(ctx, x1, y1, x2, y2, x3, y3, fill) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineTo(x3, y3);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

export function polygon(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

export function line(ctx, x1, y1, x2, y2, stroke, width = 2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
}

export function ring(ctx, x, y, r, stroke, width = 3) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.stroke();
}

export function text(ctx, value, x, y, font, fill, align = 'center') {
  ctx.font = font;
  ctx.fillStyle = fill;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
}

export function gradient(ctx, x, y, w, h, stops) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

/** Deterministic pseudo-random numbers, so both panels speckle identically. */
export function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

/** A puffy cartoon cloud centred on (x, y). */
export function cloud(ctx, x, y, scale, fill) {
  ellipse(ctx, x, y, 34 * scale, 15 * scale, fill);
  circle(ctx, x - 20 * scale, y + 2 * scale, 14 * scale, fill);
  circle(ctx, x + 4 * scale, y - 9 * scale, 18 * scale, fill);
  circle(ctx, x + 24 * scale, y + 2 * scale, 13 * scale, fill);
}

/** A simple standing figure: head, coat, legs. `hat` is a colour or null. */
export function person(ctx, x, y, coat, skin = '#f2c29b', hat = null) {
  rect(ctx, x - 7, y + 26, 6, 20, '#33415c');
  rect(ctx, x + 2, y + 26, 6, 20, '#33415c');
  roundRect(ctx, x - 11, y - 4, 22, 34, 8, coat);
  circle(ctx, x, y - 14, 10, skin);
  if (hat) {
    ellipse(ctx, x, y - 20, 14, 4, hat);
    roundRect(ctx, x - 8, y - 30, 16, 11, 4, hat);
  } else {
    ctx.beginPath();
    ctx.arc(x, y - 16, 10, Math.PI, Math.PI * 2);
    ctx.fillStyle = '#5b3a29';
    ctx.fill();
  }
  circle(ctx, x - 3.5, y - 14, 1.4, '#263238');
  circle(ctx, x + 3.5, y - 14, 1.4, '#263238');
}

/** A sitting cat, tail curled round its feet. */
export function cat(ctx, x, y, fur, stripe) {
  ellipse(ctx, x, y, 16, 13, fur);
  circle(ctx, x, y - 15, 11, fur);
  triangle(ctx, x - 10, y - 21, x - 4, y - 32, x - 1, y - 21, fur);
  triangle(ctx, x + 1, y - 21, x + 5, y - 32, x + 10, y - 21, fur);
  ctx.beginPath();
  ctx.arc(x + 14, y + 6, 10, -0.4, Math.PI * 1.1);
  ctx.strokeStyle = stripe;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.stroke();
  circle(ctx, x - 4, y - 16, 1.6, '#263238');
  circle(ctx, x + 4, y - 16, 1.6, '#263238');
  line(ctx, x - 6, y + 2, x + 6, y + 2, stripe, 3);
}

/** A wooden barrel with two dark hoops. */
export function barrel(ctx, x, y, wood = '#a9744f') {
  roundRect(ctx, x - 15, y - 24, 30, 48, 9, wood);
  rect(ctx, x - 15, y - 14, 30, 4, '#6d4c41');
  rect(ctx, x - 15, y + 8, 30, 4, '#6d4c41');
  ellipse(ctx, x, y - 24, 15, 5, '#c08a5e');
}

/** A crate of round fruit. */
export function fruitCrate(ctx, x, y, fruit, leaf = '#43aa5b') {
  rect(ctx, x - 30, y - 4, 60, 30, '#b07d4f');
  rect(ctx, x - 30, y + 6, 60, 4, '#8a5f39');
  rect(ctx, x - 30, y + 18, 60, 4, '#8a5f39');
  const spots = [[-20, -10], [-7, -14], [7, -14], [20, -10], [-13, -20], [1, -23], [14, -20]];
  for (const [dx, dy] of spots) {
    circle(ctx, x + dx, y + dy, 8.5, fruit);
    ellipse(ctx, x + dx + 3, y + dy - 8, 4, 2.2, leaf, -0.6);
  }
}

/** A pine tree with snowy or plain tiers. */
export function pine(ctx, x, y, h, green, snow = null) {
  rect(ctx, x - 4, y - 12, 8, 14, '#6d4c41');
  const tiers = 3;
  for (let i = 0; i < tiers; i++) {
    const w = (h * 0.62) * (1 - i * 0.24);
    const baseY = y - 8 - i * (h * 0.27);
    triangle(ctx, x - w / 2, baseY, x + w / 2, baseY, x, baseY - h * 0.42, green);
    if (snow) triangle(ctx, x - w * 0.22, baseY - h * 0.27, x + w * 0.22, baseY - h * 0.27, x, baseY - h * 0.42, snow);
  }
}

/** A four-point sparkle star. */
export function sparkle(ctx, x, y, r, fill) {
  polygon(ctx, [[x, y - r], [x + r * 0.28, y - r * 0.28], [x + r, y], [x + r * 0.28, y + r * 0.28],
    [x, y + r], [x - r * 0.28, y + r * 0.28], [x - r, y], [x - r * 0.28, y - r * 0.28]], fill);
}
