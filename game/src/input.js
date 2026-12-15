// Double Take — mouse and keyboard input, translated into game actions.
// The game logic in main.js receives plain callbacks; this module owns the
// DOM listeners and the conversion from screen pixels to stage coordinates.

import { PANEL_H, PANEL_LEFT_X, PANEL_RIGHT_X, PANEL_W, PANEL_Y, STAGE_H, STAGE_W } from './config.js';

/**
 * Wire input on the canvas.
 * handlers: { onPanelClick(side, x, y), onStageClick(x, y), onKey(action),
 *             onCrosshairMove() }
 * Returns the shared crosshair object the renderer draws.
 */
export function attachInput(canvas, handlers) {
  const crosshair = { side: 0, x: PANEL_W / 2, y: PANEL_H / 2, visible: false };

  function toStage(event) {
    const bounds = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - bounds.left) / bounds.width) * STAGE_W,
      y: ((event.clientY - bounds.top) / bounds.height) * STAGE_H,
    };
  }

  function panelAt(stage) {
    for (const [side, originX] of [[0, PANEL_LEFT_X], [1, PANEL_RIGHT_X]]) {
      const x = stage.x - originX;
      const y = stage.y - PANEL_Y;
      if (x >= 0 && x <= PANEL_W && y >= 0 && y <= PANEL_H) return { side, x, y };
    }
    return null;
  }

  canvas.addEventListener('pointerdown', (event) => {
    canvas.focus();
    const stage = toStage(event);
    const panel = panelAt(stage);
    if (panel) {
      crosshair.side = panel.side;
      crosshair.x = panel.x;
      crosshair.y = panel.y;
      crosshair.visible = false;
      handlers.onPanelClick(panel.side, panel.x, panel.y);
    } else {
      handlers.onStageClick(stage.x, stage.y);
    }
  });

  canvas.addEventListener('pointermove', (event) => {
    const panel = panelAt(toStage(event));
    canvas.style.cursor = panel ? 'crosshair' : 'pointer';
  });

  const KEY_ACTIONS = {
    KeyH: 'hint',
    KeyP: 'pause',
    KeyR: 'restart',
    KeyM: 'mute',
    Enter: 'confirm',
    Space: 'confirm',
    Tab: 'switch-panel',
    Escape: 'pause',
  };

  canvas.addEventListener('keydown', (event) => {
    const step = event.shiftKey ? 42 : 14;
    let moved = true;
    if (event.code === 'ArrowLeft') crosshair.x -= step;
    else if (event.code === 'ArrowRight') crosshair.x += step;
    else if (event.code === 'ArrowUp') crosshair.y -= step;
    else if (event.code === 'ArrowDown') crosshair.y += step;
    else moved = false;

    if (moved) {
      crosshair.x = Math.max(8, Math.min(PANEL_W - 8, crosshair.x));
      crosshair.y = Math.max(8, Math.min(PANEL_H - 8, crosshair.y));
      crosshair.visible = true;
      handlers.onCrosshairMove();
      event.preventDefault();
      return;
    }

    const action = KEY_ACTIONS[event.code];
    if (!action) return;
    event.preventDefault();
    if (action === 'switch-panel') {
      crosshair.side = 1 - crosshair.side;
      crosshair.visible = true;
      handlers.onCrosshairMove();
    } else if (action === 'confirm' && crosshair.visible) {
      handlers.onPanelClick(crosshair.side, crosshair.x, crosshair.y);
    } else {
      handlers.onKey(action);
    }
  });

  return crosshair;
}
