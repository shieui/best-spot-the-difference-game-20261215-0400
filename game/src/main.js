// Double Take — game state and rules: the hunt, the clock, combo scoring,
// strikes, hints, scene flow and the animation loop.
// Painting lives in render.js / scenes.js, input in input.js, sound in audio.js.

import { PANEL_LEFT_X, PANEL_RIGHT_X, PANEL_Y, RULES } from './config.js';
import { LEVELS, differenceAt } from './differences.js';
import { buttonRects, drawGame } from './render.js';
import { attachInput } from './input.js';
import { shotStageFromUrl } from './shots.js';
import {
  isMuted, playClick, playFind, playGameOver, playHint, playSceneComplete,
  playTick, playWrong, setMuted, unlockAudio,
} from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');

const state = {
  screen: 'title',
  levelIndex: 0,
  level: LEVELS[0],
  found: new Set(),
  foundOrder: [],
  foundAt: new Map(),
  score: 0,
  scoreAtSceneStart: 0,
  totalFound: 0,
  totalFoundAtSceneStart: 0,
  combo: 0,
  bestCombo: 0,
  lastFindAt: -Infinity,
  strikes: 0,
  hintsLeft: RULES.hintsPerScene,
  timeLeft: LEVELS[0].seconds,
  message: '',
  messageUntil: 0,
  hintDiff: null,
  hintUntil: 0,
  particles: [],
  floaters: [],
  wrongMarks: [],
  shakeUntil: 0,
  gameOverReason: 'time',
  hoverButton: null,
  crosshair: { side: 0, x: 280, y: 226, visible: false },
};

function announce(message) {
  statusLine.textContent = message;
}

function setMessage(message, now) {
  state.message = message;
  state.messageUntil = now + 4200;
  announce(message);
}

/** Load a scene fresh: full clock, full hearts, nothing found yet. */
function loadLevel(index) {
  state.levelIndex = index;
  state.level = LEVELS[index];
  state.found = new Set();
  state.foundOrder = [];
  state.foundAt = new Map();
  state.combo = 0;
  state.lastFindAt = -Infinity;
  state.strikes = 0;
  state.hintsLeft = RULES.hintsPerScene;
  state.timeLeft = state.level.seconds;
  state.hintDiff = null;
  state.particles = [];
  state.floaters = [];
  state.wrongMarks = [];
  state.scoreAtSceneStart = state.score;
  state.totalFoundAtSceneStart = state.totalFound;
  setMessage(
    `${state.level.name}: ${state.level.differences.length} differences hiding. Good hunting!`,
    performance.now(),
  );
}

function startGame() {
  state.score = 0;
  state.totalFound = 0;
  state.bestCombo = 0;
  loadLevel(0);
  state.screen = 'playing';
}

function restartScene() {
  state.score = state.scoreAtSceneStart;
  state.totalFound = state.totalFoundAtSceneStart;
  loadLevel(state.levelIndex);
  state.screen = 'playing';
}

function burstParticles(diff) {
  const colours = ['#ffd166', '#37d67a', '#ef6461', '#8ecae6', '#fff6e3'];
  for (const side of [0, 1]) {
    for (let i = 0; i < 22; i++) {
      const angle = (i / 22) * Math.PI * 2 + Math.random() * 0.3;
      const speed = 40 + Math.random() * 90;
      state.particles.push({
        side,
        x: diff.x,
        y: diff.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 34,
        size: 2 + Math.random() * 3.4,
        colour: colours[i % colours.length],
        life: 0.85,
      });
    }
  }
}

/** A click landed on a difference that was still hiding. */
function registerFind(diff, side, now) {
  const chained = now - state.lastFindAt <= RULES.comboWindowMs;
  state.combo = chained ? state.combo + 1 : 1;
  state.bestCombo = Math.max(state.bestCombo, state.combo);
  state.lastFindAt = now;
  const points = RULES.findPoints + (state.combo - 1) * RULES.comboStepPoints;
  state.score += points;
  state.found.add(diff.id);
  state.foundOrder.push(diff.id);
  state.foundAt.set(diff.id, now);
  state.totalFound += 1;
  if (state.hintDiff && state.hintDiff.id === diff.id) state.hintDiff = null;
  burstParticles(diff);
  state.floaters.push({
    side, x: diff.x, y: diff.y - diff.r - 16,
    label: `+${points}`, colour: '#ffd166', life: 1.15,
  });
  playFind(state.combo);
  const remaining = state.level.differences.length - state.found.size;
  setMessage(
    remaining === 0 ? diff.label : `${diff.label} — ${remaining} to go!`,
    now,
  );
  if (remaining === 0) finishScene(now);
}

function finishScene(now) {
  const bonus = Math.ceil(state.timeLeft) * RULES.timeBonusPerSecond;
  state.score += bonus;
  state.combo = 0;
  playSceneComplete();
  state.screen = state.levelIndex === LEVELS.length - 1 ? 'victory' : 'complete';
  announce(`Scene complete. Time bonus ${bonus} points. Score ${state.score}.`);
}

/** A click that found nothing: lose time, lose a heart, break the combo. */
function registerWrongClick(side, x, y, now) {
  state.strikes += 1;
  state.combo = 0;
  state.timeLeft -= RULES.wrongClickSeconds;
  state.shakeUntil = now + 260;
  state.wrongMarks.push({ side, x, y, until: now + 1100 });
  playWrong();
  const hearts = RULES.maxStrikes - state.strikes;
  setMessage(
    `Not there! −${RULES.wrongClickSeconds}s · ${hearts} ${hearts === 1 ? 'heart' : 'hearts'} left`,
    now,
  );
  if (state.strikes >= RULES.maxStrikes) endGame('strikes');
  else if (state.timeLeft <= 0) endGame('time');
}

function endGame(reason) {
  state.gameOverReason = reason;
  state.timeLeft = Math.max(0, state.timeLeft);
  state.screen = 'gameover';
  playGameOver();
  announce(reason === 'strikes' ? 'Out of hearts.' : 'Out of time.');
}

/** Spend a hint: pulse a ring around one still-hidden difference. */
function useHint(now) {
  if (state.screen !== 'playing' || state.hintsLeft <= 0) return;
  const hiding = state.level.differences.filter((d) => !state.found.has(d.id));
  if (hiding.length === 0) return;
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score - RULES.hintCost);
  state.hintDiff = hiding[Math.floor(Math.random() * hiding.length)];
  state.hintUntil = now + 3400;
  playHint();
  setMessage(`Hint (−${RULES.hintCost}): watch the green ring…`, now);
}

function pressButton(id, now) {
  playClick();
  if (id === 'start' || id === 'again') startGame();
  else if (id === 'next') {
    loadLevel(state.levelIndex + 1);
    state.screen = 'playing';
  } else if (id === 'retry' || id === 'restart') restartScene();
  else if (id === 'resume') state.screen = 'playing';
  else if (id === 'pause') state.screen = 'paused';
  else if (id === 'hint') useHint(now);
}

function handlePanelClick(side, x, y) {
  unlockAudio();
  const now = performance.now();
  if (state.screen !== 'playing') {
    // Overlay cards sit over the panels: treat the click as a stage click.
    const stageX = (side === 0 ? PANEL_LEFT_X : PANEL_RIGHT_X) + x;
    handleStageClick(stageX, PANEL_Y + y);
    return;
  }
  const diff = differenceAt(state.level, x, y);
  if (diff && !state.found.has(diff.id)) registerFind(diff, side, now);
  else if (diff) setMessage('Already ringed — keep hunting!', now);
  else registerWrongClick(side, x, y, now);
}

function handleStageClick(x, y) {
  unlockAudio();
  const now = performance.now();
  const button = buttonRects(state).find(
    (b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h,
  );
  if (button) pressButton(button.id, now);
}

function handleKey(action) {
  unlockAudio();
  const now = performance.now();
  if (action === 'hint') useHint(now);
  else if (action === 'pause') {
    if (state.screen === 'playing') state.screen = 'paused';
    else if (state.screen === 'paused') state.screen = 'playing';
  } else if (action === 'restart') {
    if (state.screen === 'playing' || state.screen === 'paused' || state.screen === 'gameover') {
      restartScene();
    }
  } else if (action === 'mute') {
    setMuted(!isMuted());
    setMessage(isMuted() ? 'Sound off' : 'Sound on', now);
  } else if (action === 'confirm') {
    const primary = buttonRects(state)[0];
    if (primary && state.screen !== 'playing') pressButton(primary.id, now);
  }
}

state.crosshair = attachInput(canvas, {
  onPanelClick: handlePanelClick,
  onStageClick: handleStageClick,
  onKey: handleKey,
  onCrosshairMove: () => {},
});

// Button hover highlight.
canvas.addEventListener('pointermove', (event) => {
  const bounds = canvas.getBoundingClientRect();
  const x = ((event.clientX - bounds.left) / bounds.width) * 1280;
  const y = ((event.clientY - bounds.top) / bounds.height) * 720;
  const button = buttonRects(state).find(
    (b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h,
  );
  state.hoverButton = button ? button.id : null;
});

/** Arrange a deterministic screenshot state (see shots.js), if requested. */
function applyShotStage(stage) {
  state.score = stage.score;
  state.totalFound = 0;
  loadLevel(stage.level);
  state.score = stage.score;
  state.combo = stage.combo;
  state.bestCombo = stage.bestCombo;
  state.strikes = stage.strikes;
  state.hintsLeft = stage.hintsLeft;
  state.timeLeft = stage.timeLeft;
  const longAgo = performance.now() - 60000;
  for (const index of stage.find) {
    const diff = state.level.differences[index];
    state.found.add(diff.id);
    state.foundOrder.push(diff.id);
    state.foundAt.set(diff.id, longAgo);
    state.totalFound += 1;
  }
  if (stage.hintIndex !== undefined) {
    state.hintDiff = state.level.differences[stage.hintIndex];
    state.hintUntil = performance.now() + 600000;
  }
  state.message = stage.message;
  state.messageUntil = performance.now() + 600000;
  state.screen = stage.screen;
}

const shotStage = shotStageFromUrl();
if (shotStage) applyShotStage(shotStage);
else loadLevel(0);

let lastFrameAt = performance.now();
let lastWholeSecond = Math.ceil(state.timeLeft);

function frame(now) {
  const dt = Math.min(0.05, (now - lastFrameAt) / 1000);
  lastFrameAt = now;

  if (state.screen === 'playing' && !shotStage) {
    state.timeLeft -= dt;
    const whole = Math.ceil(state.timeLeft);
    if (whole !== lastWholeSecond) {
      lastWholeSecond = whole;
      if (whole <= 10 && whole > 0) playTick();
    }
    if (state.timeLeft <= 0) endGame('time');
  }

  // Particles fall and fade; floaters rise; old wrong-marks are dropped.
  for (const particle of state.particles) {
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.vy += 190 * dt;
    particle.life -= dt;
  }
  state.particles = state.particles.filter((p) => p.life > 0);
  for (const floater of state.floaters) {
    floater.y -= 42 * dt;
    floater.life -= dt;
  }
  state.floaters = state.floaters.filter((f) => f.life > 0);
  state.wrongMarks = state.wrongMarks.filter((m) => now <= m.until);

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  drawGame(ctx, state, now);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
canvas.focus();
