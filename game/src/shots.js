// Double Take — deterministic staged states for screenshots.
// Opening the game with ?shot=cover (or alpine / observatory / complete /
// title) arranges a mid-hunt moment exactly the same way every time, so the
// screenshots in the entry are real renders of reproducible game states.
// `find` lists difference indexes already found, in the order found.

export const SHOT_STAGES = {
  // The cover: harbour market mid-hunt, four rings up, six still hiding.
  cover: {
    level: 0, find: [0, 3, 5, 8], screen: 'playing',
    score: 1450, combo: 3, bestCombo: 3, strikes: 1, hintsLeft: 2,
    timeLeft: 107, message: 'The quay cat changed colour!',
  },
  // Alpine dusk: five found, seven to go, clock getting interesting.
  alpine: {
    level: 1, find: [0, 1, 4, 8, 10], screen: 'playing',
    score: 3260, combo: 2, bestCombo: 4, strikes: 0, hintsLeft: 3,
    timeLeft: 96, message: 'The rabbit changed colour!',
  },
  // Observatory garden with a hint pulse ringing the telescope.
  observatory: {
    level: 2, find: [1, 3, 5, 7, 9, 12], screen: 'playing', hintIndex: 4,
    score: 5480, combo: 4, bestCombo: 5, strikes: 2, hintsLeft: 1,
    timeLeft: 88, message: 'Hint: something near the dome…',
  },
  // Scene-complete card over a fully ringed harbour.
  complete: {
    level: 0, find: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], screen: 'complete',
    score: 2210, combo: 0, bestCombo: 4, strikes: 1, hintsLeft: 2,
    timeLeft: 63, message: '',
  },
  title: {
    level: 0, find: [], screen: 'title',
    score: 0, combo: 0, bestCombo: 0, strikes: 0, hintsLeft: 3,
    timeLeft: 170, message: '',
  },
};

/** The staged state named in the URL query, or null for a normal game. */
export function shotStageFromUrl() {
  const name = new URLSearchParams(window.location.search).get('shot');
  return name && SHOT_STAGES[name] ? { name, ...SHOT_STAGES[name] } : null;
}
