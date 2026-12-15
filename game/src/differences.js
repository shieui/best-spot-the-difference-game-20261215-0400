// Double Take — the three postcard scenes and every difference hidden in them.
// A difference is a spot in panel space (x, y, radius r) plus a plain-English
// label shown when it is found. scenes.js reads the same ids to paint the
// right-hand picture differently, so the art and the answer key cannot drift.

export const LEVELS = [
  {
    id: 'harbour',
    name: 'Harbour Market',
    tagline: 'Morning at the fish quay',
    seconds: 170,
    differences: [
      { id: 'lamp',    x: 74,  y: 118, r: 26, label: 'The lighthouse lamp went dark' },
      { id: 'flag',    x: 292, y: 116, r: 22, label: 'The mast flag changed colour' },
      { id: 'gull',    x: 358, y: 70,  r: 24, label: 'A seagull flew away' },
      { id: 'sail',    x: 292, y: 196, r: 46, label: 'The big sail changed colour' },
      { id: 'shutter', x: 508, y: 216, r: 26, label: 'A shutter closed upstairs' },
      { id: 'awning',  x: 416, y: 308, r: 40, label: 'The stall awning changed colour' },
      { id: 'sign',    x: 198, y: 334, r: 34, label: 'The fish price went up' },
      { id: 'fruit',   x: 158, y: 388, r: 30, label: 'Oranges became lemons' },
      { id: 'cat',     x: 88,  y: 416, r: 28, label: 'The quay cat changed colour' },
      { id: 'barrel',  x: 526, y: 396, r: 28, label: 'An extra barrel appeared' },
    ],
  },
  {
    id: 'alpine',
    name: 'Alpine Village',
    tagline: 'Dusk, first snow, woodsmoke',
    seconds: 190,
    differences: [
      { id: 'moon',     x: 84,  y: 82,  r: 26, label: 'The moon turned around' },
      { id: 'clock',    x: 452, y: 150, r: 28, label: 'The church clock jumped an hour' },
      { id: 'smoke',    x: 322, y: 192, r: 26, label: 'A puff of chimney smoke vanished' },
      { id: 'roof',     x: 168, y: 222, r: 36, label: 'Snow slid off the chalet roof' },
      { id: 'lights',   x: 350, y: 282, r: 30, label: 'A string-light bulb changed colour' },
      { id: 'window',   x: 281, y: 294, r: 26, label: 'A window light went out' },
      { id: 'sapling',  x: 96,  y: 358, r: 26, label: 'A baby pine sprouted' },
      { id: 'signpost', x: 500, y: 332, r: 30, label: 'The inn got farther away' },
      { id: 'scarf',    x: 398, y: 358, r: 28, label: "The snowman's scarf changed colour" },
      { id: 'pond',     x: 252, y: 414, r: 34, label: 'The moon left the frozen pond' },
      { id: 'rabbit',   x: 148, y: 414, r: 26, label: 'The rabbit changed colour' },
      { id: 'sled',     x: 456, y: 408, r: 30, label: 'The sled changed colour' },
    ],
  },
  {
    id: 'observatory',
    name: 'Observatory Garden',
    tagline: 'Midnight, and the stars are out',
    seconds: 210,
    differences: [
      { id: 'moonphase', x: 72,  y: 88,  r: 26, label: 'The moon lost a bite' },
      { id: 'star',      x: 152, y: 72,  r: 22, label: 'A constellation star went out' },
      { id: 'comet',     x: 330, y: 58,  r: 30, label: "The comet lost its tail" },
      { id: 'saturn',    x: 472, y: 80,  r: 30, label: 'Saturn lost its ring' },
      { id: 'telescope', x: 302, y: 172, r: 36, label: 'The telescope swung lower' },
      { id: 'owl',       x: 510, y: 198, r: 26, label: 'The owl fell asleep' },
      { id: 'domewin',   x: 188, y: 238, r: 24, label: 'The dome window lit up' },
      { id: 'topiary',   x: 62,  y: 304, r: 30, label: 'The topiary changed shape' },
      { id: 'fireflies', x: 356, y: 288, r: 28, label: 'The fireflies scattered' },
      { id: 'fountain',  x: 442, y: 332, r: 34, label: 'The fountain stopped splashing' },
      { id: 'lamp',      x: 104, y: 356, r: 24, label: 'A garden lamp changed colour' },
      { id: 'sign',      x: 252, y: 400, r: 30, label: 'The garden sign changed its number' },
      { id: 'flowers',   x: 142, y: 414, r: 30, label: 'The flower bed changed colour' },
      { id: 'book',      x: 327, y: 398, r: 26, label: 'A book appeared on the bench' },
    ],
  },
];

/** The difference at a panel-space point, or null. Nearest centre wins. */
export function differenceAt(level, x, y) {
  let best = null;
  let bestDistance = Infinity;
  for (const diff of level.differences) {
    const distance = Math.hypot(diff.x - x, diff.y - y);
    // A forgiving rim: small differences get a few extra pixels of grace.
    if (distance <= diff.r + 6 && distance < bestDistance) {
      best = diff;
      bestDistance = distance;
    }
  }
  return best;
}
