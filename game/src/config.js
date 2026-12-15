// Double Take — shared constants: stage geometry, scoring and palette.
// One clear job: every number another module needs lives here.

export const STAGE_W = 1280;
export const STAGE_H = 720;

// The two postcards. Scene art is drawn in panel space (0..560, 0..452),
// so a difference has the same coordinates in both pictures.
export const PANEL_W = 560;
export const PANEL_H = 452;
export const PANEL_Y = 112;
export const PANEL_LEFT_X = 34;
export const PANEL_RIGHT_X = 686;

export const RULES = {
  maxStrikes: 5,          // wrong clicks that end a scene
  wrongClickSeconds: 8,   // time shaved off per wrong click
  hintsPerScene: 3,
  hintCost: 150,          // score points a hint costs
  findPoints: 100,        // base points per difference found
  comboWindowMs: 9000,    // find again inside this window to grow the streak
  comboStepPoints: 25,    // extra points per streak step
  timeBonusPerSecond: 5,  // banked when a scene is finished early
  lowTimeSeconds: 20,     // the clock turns red and ticks under this
};

export const PALETTE = {
  ink: '#16213c',
  cream: '#fff6e3',
  paper: '#fdf3d8',
  gold: '#ffd166',
  coral: '#ef6461',
  teal: '#2a9d8f',
  sky: '#8ecae6',
  marker: '#ffcf3f',
  markerEdge: '#7a4a00',
  good: '#37d67a',
  bad: '#ff5a5a',
};

export const FONT = {
  title: '800 34px "Trebuchet MS", "Segoe UI", system-ui, sans-serif',
  big: '800 30px "Trebuchet MS", "Segoe UI", system-ui, sans-serif',
  hud: '700 19px "Trebuchet MS", "Segoe UI", system-ui, sans-serif',
  small: '600 15px "Trebuchet MS", "Segoe UI", system-ui, sans-serif',
  tiny: '600 13px "Trebuchet MS", "Segoe UI", system-ui, sans-serif',
};

/** Panel-space point -> stage-space point for side 0 (left) or 1 (right). */
export function panelPoint(side, x, y) {
  return { x: (side === 0 ? PANEL_LEFT_X : PANEL_RIGHT_X) + x, y: PANEL_Y + y };
}

/** Seconds -> "m:ss" for the clock. */
export function formatClock(totalSeconds) {
  const s = Math.max(0, Math.ceil(totalSeconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
