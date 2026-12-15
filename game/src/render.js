// Double Take — everything drawn around the two postcards: header, counter,
// markers, particles, footer controls and the overlay cards.
// The scene art itself lives in scenes.js; game state lives in main.js.

import {
  FONT, PALETTE, PANEL_H, PANEL_LEFT_X, PANEL_RIGHT_X, PANEL_W, PANEL_Y,
  RULES, STAGE_H, STAGE_W, formatClock, panelPoint,
} from './config.js';
import { circle, ellipse, line, rect, ring, roundRect, text } from './paint.js';
import { drawScene } from './scenes.js';

/** Clickable rectangles for the current screen, shared with main.js. */
export function buttonRects(state) {
  if (state.screen === 'title') {
    return [{ id: 'start', x: 490, y: 512, w: 300, h: 62, label: '▶  Start hunting' }];
  }
  if (state.screen === 'paused') {
    return [
      { id: 'resume', x: 490, y: 398, w: 300, h: 56, label: '▶  Keep looking' },
      { id: 'restart', x: 490, y: 466, w: 300, h: 50, label: '↻  Restart scene' },
    ];
  }
  if (state.screen === 'complete') {
    return [{ id: 'next', x: 490, y: 486, w: 300, h: 60, label: 'Next postcard  ▶' }];
  }
  if (state.screen === 'gameover') {
    return [{ id: 'retry', x: 490, y: 486, w: 300, h: 60, label: '↻  Try this scene again' }];
  }
  if (state.screen === 'victory') {
    return [{ id: 'again', x: 490, y: 500, w: 300, h: 60, label: '↻  Play again' }];
  }
  return [
    { id: 'hint', x: 852, y: 596, w: 176, h: 52, label: `💡 Hint (${state.hintsLeft})  H` },
    { id: 'pause', x: 1040, y: 596, w: 96, h: 52, label: '❚❚  P' },
    { id: 'restart', x: 1148, y: 596, w: 98, h: 52, label: '↻  R' },
  ];
}

export function drawGame(ctx, state, now) {
  drawBackdrop(ctx, state, now);
  drawHeader(ctx, state, now);
  drawPanel(ctx, state, 0, now);
  drawPanel(ctx, state, 1, now);
  drawFooter(ctx, state, now);
  if (state.screen !== 'playing') drawOverlay(ctx, state, now);
  if (state.screen === 'playing' && state.timeLeft <= RULES.lowTimeSeconds) {
    const pulse = 0.10 + 0.08 * Math.sin(now / 160);
    ctx.strokeStyle = `rgba(255,70,70,${pulse + 0.12})`;
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, STAGE_W - 10, STAGE_H - 10);
  }
}

function drawBackdrop(ctx, state, now) {
  const g = ctx.createRadialGradient(640, 300, 120, 640, 360, 900);
  g.addColorStop(0, '#263a66');
  g.addColorStop(0.6, '#16233f');
  g.addColorStop(1, '#0a1020');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  if (state.shakeUntil > now) {
    const shake = Math.sin(now / 18) * 4;
    ctx.translate(shake, 0);
  }
}

function drawHeader(ctx, state, now) {
  const level = state.level;
  const remaining = level.differences.length - state.found.size;

  // Title block, top left.
  text(ctx, 'DOUBLE TAKE', 36, 34, FONT.title, PALETTE.cream, 'left');
  text(ctx, `Scene ${state.levelIndex + 1} of 3 · ${level.name} — ${level.tagline}`,
    38, 68, FONT.small, '#a9bde0', 'left');

  // The big remaining counter, dead centre: the number the hunt is about.
  roundRect(ctx, 548, 12, 184, 80, 18, remaining === 0 ? '#1d5c3a' : '#f4b942');
  roundRect(ctx, 548, 12, 184, 80, 18, 'rgba(0,0,0,0)');
  ctx.strokeStyle = 'rgba(255,246,227,.85)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(548, 12, 184, 80, 18);
  ctx.stroke();
  text(ctx, String(remaining), 612, 52, '800 56px "Trebuchet MS", sans-serif',
    remaining === 0 ? '#d9ffe6' : '#3a2703');
  text(ctx, remaining === 1 ? 'LEFT' : 'LEFT', 682, 38, '800 19px "Trebuchet MS", sans-serif',
    remaining === 0 ? '#d9ffe6' : '#3a2703');
  text(ctx, 'TO FIND', 682, 62, '700 14px "Trebuchet MS", sans-serif',
    remaining === 0 ? '#a9e8c2' : '#6b4a08');

  // Score, combo and clock, top right.
  drawPill(ctx, 756, 16, 168, 34, `★ ${state.score.toLocaleString('en-US')}`, PALETTE.gold);
  const comboLabel = state.combo >= 2 ? `🔥 Combo ×${state.combo}` : 'Combo —';
  drawPill(ctx, 756, 58, 168, 34, comboLabel, state.combo >= 2 ? '#ffb703' : '#7f93b8');
  const low = state.timeLeft <= RULES.lowTimeSeconds && state.screen === 'playing';
  const clockColour = low && Math.floor(now / 400) % 2 ? '#ff5a5a' : PALETTE.cream;
  drawPill(ctx, 938, 16, 140, 76, '', PALETTE.cream);
  text(ctx, '⏱ TIME', 1008, 34, FONT.tiny, '#a9bde0');
  text(ctx, formatClock(state.timeLeft), 1008, 66,
    '800 36px "Trebuchet MS", sans-serif', clockColour);
  drawPill(ctx, 1092, 16, 154, 76, '', PALETTE.cream);
  text(ctx, 'FOUND', 1169, 34, FONT.tiny, '#a9bde0');
  text(ctx, `${state.found.size} / ${level.differences.length}`, 1169, 66,
    '800 32px "Trebuchet MS", sans-serif', PALETTE.cream);

  // Time-pressure bar under the header.
  const fraction = Math.max(0, Math.min(1, state.timeLeft / level.seconds));
  rect(ctx, 34, 100, STAGE_W - 68, 6, 'rgba(255,255,255,.14)');
  rect(ctx, 34, 100, (STAGE_W - 68) * fraction, 6,
    low ? '#ff5a5a' : fraction < 0.35 ? '#ffb703' : '#37d67a');
}

function drawPill(ctx, x, y, w, h, label, colour) {
  roundRect(ctx, x, y, w, h, 12, 'rgba(10,18,36,.62)');
  ctx.strokeStyle = 'rgba(169,189,224,.35)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.stroke();
  if (label) text(ctx, label, x + w / 2, y + h / 2 + 1, FONT.hud, colour);
}

function drawPanel(ctx, state, side, now) {
  const originX = side === 0 ? PANEL_LEFT_X : PANEL_RIGHT_X;
  // Postcard frame with a soft shadow.
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.5)';
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 8;
  roundRect(ctx, originX - 8, PANEL_Y - 8, PANEL_W + 16, PANEL_H + 16, 16, PALETTE.paper);
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(originX, PANEL_Y, PANEL_W, PANEL_H, 10);
  ctx.clip();
  ctx.translate(originX, PANEL_Y);
  drawScene(ctx, state.level.id, side === 0 ? EMPTY_SET : ALL_DIFFS(state), now);
  ctx.restore();

  // Corner tag so the pair reads as two pictures at a glance.
  roundRect(ctx, originX + 12, PANEL_Y + 12, 118, 30, 15, 'rgba(10,18,36,.72)');
  text(ctx, side === 0 ? '● PICTURE 1' : '● PICTURE 2', originX + 71, PANEL_Y + 28,
    '700 15px "Trebuchet MS", sans-serif', PALETTE.cream);

  drawMarkers(ctx, state, side, now);
  drawHintPulse(ctx, state, side, now);
  drawWrongMarks(ctx, state, side, now);
  if (state.crosshair.visible && state.crosshair.side === side && state.screen === 'playing') {
    drawCrosshair(ctx, state, side);
  }
}

const EMPTY_SET = new Set();
const diffSetCache = new Map();
function ALL_DIFFS(state) {
  if (!diffSetCache.has(state.level.id)) {
    diffSetCache.set(state.level.id, new Set(state.level.differences.map((d) => d.id)));
  }
  return diffSetCache.get(state.level.id);
}

function drawMarkers(ctx, state, side, now) {
  state.foundOrder.forEach((id, index) => {
    const diff = state.level.differences.find((d) => d.id === id);
    const p = panelPoint(side, diff.x, diff.y);
    const age = now - (state.foundAt.get(id) ?? now);
    const pop = age < 350 ? 1 + 0.45 * (1 - age / 350) : 1;
    const r = (diff.r + 9) * pop;
    // Gold ring with a dark edge and a white inner line: readable at any size.
    ring(ctx, p.x, p.y, r, 'rgba(60,35,0,.85)', 7);
    ring(ctx, p.x, p.y, r, PALETTE.marker, 4.4);
    ring(ctx, p.x, p.y, r - 4, 'rgba(255,255,255,.85)', 1.6);
    // Numbered badge so the order of finds can be read off the picture.
    const bx = p.x + r * 0.72;
    const by = p.y - r * 0.72;
    circle(ctx, bx, by, 13, PALETTE.coral);
    ring(ctx, bx, by, 13, '#fff6e3', 2.4);
    text(ctx, String(index + 1), bx, by + 1, '800 15px "Trebuchet MS", sans-serif', '#ffffff');
  });
  // Particles and floating score labels live above the markers.
  for (const particle of state.particles) {
    if (particle.side !== side) continue;
    const p = panelPoint(side, particle.x, particle.y);
    circle(ctx, p.x, p.y, particle.size, particle.colour);
  }
  for (const floater of state.floaters) {
    if (floater.side !== side) continue;
    const p = panelPoint(side, floater.x, floater.y);
    text(ctx, floater.label, p.x, p.y, '800 24px "Trebuchet MS", sans-serif', floater.colour);
  }
}

function drawHintPulse(ctx, state, side, now) {
  if (!state.hintDiff || now > state.hintUntil || state.screen !== 'playing') return;
  const p = panelPoint(side, state.hintDiff.x, state.hintDiff.y);
  const phase = (now % 900) / 900;
  const r = state.hintDiff.r + 46 - phase * 26;
  ctx.save();
  ctx.setLineDash([10, 8]);
  ring(ctx, p.x, p.y, r, 'rgba(123,241,168,.95)', 4);
  ctx.restore();
  ring(ctx, p.x, p.y, state.hintDiff.r + 16, `rgba(123,241,168,${0.35 + 0.3 * Math.sin(now / 140)})`, 3);
}

function drawWrongMarks(ctx, state, side, now) {
  for (const mark of state.wrongMarks) {
    if (mark.side !== side || now > mark.until) continue;
    const p = panelPoint(side, mark.x, mark.y);
    const fade = Math.min(1, (mark.until - now) / 500);
    ctx.save();
    ctx.globalAlpha = fade;
    line(ctx, p.x - 15, p.y - 15, p.x + 15, p.y + 15, '#ff3b30', 7);
    line(ctx, p.x + 15, p.y - 15, p.x - 15, p.y + 15, '#ff3b30', 7);
    ring(ctx, p.x, p.y, 24, '#ff3b30', 3.4);
    ctx.restore();
  }
}

function drawCrosshair(ctx, state, side) {
  const p = panelPoint(side, state.crosshair.x, state.crosshair.y);
  ring(ctx, p.x, p.y, 20, '#ffffff', 3);
  ring(ctx, p.x, p.y, 20, 'rgba(22,33,60,.8)', 1.4);
  line(ctx, p.x - 30, p.y, p.x - 12, p.y, '#ffffff', 3);
  line(ctx, p.x + 12, p.y, p.x + 30, p.y, '#ffffff', 3);
  line(ctx, p.x, p.y - 30, p.x, p.y - 12, '#ffffff', 3);
  line(ctx, p.x, p.y + 12, p.x, p.y + 30, '#ffffff', 3);
  circle(ctx, p.x, p.y, 3, PALETTE.coral);
}

function drawFooter(ctx, state, now) {
  const level = state.level;
  // Strikes: five hearts, lost ones greyed.
  text(ctx, 'STRIKES', 36, 604, FONT.tiny, '#a9bde0', 'left');
  for (let i = 0; i < RULES.maxStrikes; i++) {
    const x = 52 + i * 40;
    const lost = i < state.strikes;
    drawHeart(ctx, x, 634, 15, lost ? '#3a4a6b' : '#ff5a76');
    if (lost) line(ctx, x - 11, 623, x + 11, 645, '#ff5a5a', 3.4);
  }
  text(ctx, `wrong click: −${RULES.wrongClickSeconds}s`, 36, 668, FONT.tiny, '#7f93b8', 'left');

  // Progress dots, one per difference, centre stage.
  const total = level.differences.length;
  const spacing = Math.min(34, 420 / total);
  const startX = 640 - ((total - 1) * spacing) / 2;
  for (let i = 0; i < total; i++) {
    const found = i < state.found.size;
    circle(ctx, startX + i * spacing, 618, found ? 11 : 9,
      found ? PALETTE.good : 'rgba(255,255,255,.16)');
    if (found) {
      text(ctx, '✓', startX + i * spacing, 619, '800 13px "Trebuchet MS", sans-serif', '#0d2b18');
    } else {
      ring(ctx, startX + i * spacing, 618, 9, 'rgba(169,189,224,.55)', 1.8);
    }
  }
  // The last thing that happened, in words.
  if (state.message) {
    text(ctx, state.message, 640, 656, FONT.hud,
      now < state.messageUntil ? PALETTE.cream : '#8fa5c9');
  }
  text(ctx, 'Click either picture · Arrows + Enter · Tab switches picture · H hint · P pause · R restart · M sound',
    640, 692, FONT.tiny, '#6f84ab');

  // Buttons (playing screen only; overlays draw their own).
  if (state.screen === 'playing') {
    for (const button of buttonRects(state)) {
      const disabled = button.id === 'hint' && state.hintsLeft === 0;
      drawButton(ctx, button, disabled, state.hoverButton === button.id);
    }
  }
}

function drawHeart(ctx, x, y, size, fill) {
  ctx.beginPath();
  ctx.moveTo(x, y + size * 0.85);
  ctx.bezierCurveTo(x - size * 1.25, y, x - size * 0.7, y - size, x, y - size * 0.35);
  ctx.bezierCurveTo(x + size * 0.7, y - size, x + size * 1.25, y, x, y + size * 0.85);
  ctx.fillStyle = fill;
  ctx.fill();
}

function drawButton(ctx, button, disabled = false, hover = false) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.4)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 4;
  roundRect(ctx, button.x, button.y, button.w, button.h, 14,
    disabled ? '#33415c' : hover ? '#ffb703' : '#f4b942');
  ctx.restore();
  text(ctx, button.label, button.x + button.w / 2, button.y + button.h / 2 + 1,
    '800 19px "Trebuchet MS", sans-serif', disabled ? '#8fa5c9' : '#3a2703');
}

function drawOverlay(ctx, state, now) {
  ctx.fillStyle = 'rgba(7,12,26,.62)';
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  const card = { x: 360, y: 150, w: 560, h: 440 };
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.55)';
  ctx.shadowBlur = 34;
  ctx.shadowOffsetY = 12;
  roundRect(ctx, card.x, card.y, card.w, card.h, 24, '#fff6e3');
  ctx.restore();
  ctx.strokeStyle = '#f4b942';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(card.x, card.y, card.w, card.h, 24);
  ctx.stroke();

  const cx = 640;
  if (state.screen === 'title') {
    text(ctx, '✉  DOUBLE TAKE  ✉', cx, 212, '800 44px "Trebuchet MS", sans-serif', PALETTE.ink);
    text(ctx, 'Postcard Pairs — a spot-the-difference hunt', cx, 250, FONT.hud, '#7a5a12');
    const lines = [
      'Two postcards, near-identical. Click every difference',
      'in either picture before the clock runs out.',
      '',
      '🏖  Harbour Market — 10 differences',
      '🏔  Alpine Village — 12, smaller and sneakier',
      '🔭  Observatory Garden — 14, by starlight',
      '',
      'Wrong clicks cost 8 seconds and a heart. Hints pulse',
      'the hiding place. Chain finds quickly for combo points!',
    ];
    lines.forEach((lineText, i) => {
      text(ctx, lineText, cx, 292 + i * 25, FONT.small, '#33415c');
    });
  } else if (state.screen === 'paused') {
    text(ctx, '❚❚  Paused', cx, 248, '800 42px "Trebuchet MS", sans-serif', PALETTE.ink);
    text(ctx, 'The postcards are face-down. No peeking!', cx, 292, FONT.hud, '#7a5a12');
    text(ctx, `${state.level.name} · ${state.level.differences.length - state.found.size} still hiding · ${formatClock(state.timeLeft)} left`,
      cx, 336, FONT.small, '#33415c');
  } else if (state.screen === 'complete') {
    text(ctx, '🎉  Postcard complete!', cx, 222, '800 40px "Trebuchet MS", sans-serif', PALETTE.ink);
    text(ctx, `Every difference in ${state.level.name} found.`, cx, 262, FONT.hud, '#7a5a12');
    drawStats(ctx, state, cx, 318);
  } else if (state.screen === 'gameover') {
    text(ctx, state.gameOverReason === 'strikes' ? '💔  Out of hearts' : '⏰  Out of time',
      cx, 222, '800 40px "Trebuchet MS", sans-serif', PALETTE.ink);
    text(ctx, `${state.level.differences.length - state.found.size} differences were still hiding in ${state.level.name}.`,
      cx, 262, FONT.hud, '#7a5a12');
    drawStats(ctx, state, cx, 318);
  } else if (state.screen === 'victory') {
    text(ctx, '🏆  Master of the double take!', cx, 222, '800 38px "Trebuchet MS", sans-serif', PALETTE.ink);
    text(ctx, 'All three postcards, every difference found.', cx, 262, FONT.hud, '#7a5a12');
    drawStats(ctx, state, cx, 318);
  }

  for (const button of buttonRects(state)) {
    drawButton(ctx, button, false, state.hoverButton === button.id);
  }
  if (state.screen === 'title') {
    text(ctx, 'Mouse or keyboard · sound on for chimes (M to mute)', cx, 600, FONT.tiny, '#7f93b8');
  }
}

function drawStats(ctx, state, cx, y) {
  const rows = [
    ['Score', state.score.toLocaleString('en-US')],
    ['Found', `${state.found.size} / ${state.level.differences.length} this scene · ${state.totalFound} in all`],
    ['Best combo', `×${Math.max(1, state.bestCombo)}`],
    ['Time left', formatClock(state.timeLeft)],
    ['Hints left', String(state.hintsLeft)],
  ];
  rows.forEach(([label, value], i) => {
    const rowY = y + i * 32;
    text(ctx, label, cx - 190, rowY, FONT.hud, '#7a5a12', 'left');
    text(ctx, value, cx + 190, rowY, FONT.hud, PALETTE.ink, 'right');
  });
}
