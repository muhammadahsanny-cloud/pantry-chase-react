export const COLS = 17;
export const ROWS = 15;
export const CELL = 30;

export const COLORS = {
  tileA: '#ece0c6',
  tileB: '#e3d3ab',
  wall: '#2f4858',
  wallEdge: '#1f313d',
  crumb: '#d8a23a',
  mouse: '#9aa0a6',
  mousePink: '#e8a6a6',
  cat: '#d9803c',
  catDark: '#a85f28',
  catBelly: '#f3ead9',
};

export const MOUSE_SPEED = 0.115;
export const MOUSE_START = { r: 13, c: 1 };
export const CAT_START = { r: 1, c: 15 };

// The cat's speed is always a fraction of MOUSE_SPEED (catSpeedMult maxes
// out at 1.0 on hard) so it can never simply outrun the mouse - difficulty
// instead comes from randomness (how often it abandons the optimal chase
// to wander) and lookahead (how many cells ahead of the mouse's current
// heading it aims, so it can cut corners instead of just tailing it).
export const DIFFICULTIES = {
  easy: { key: 'easy', label: 'Easy', catSpeedMult: 0.78, randomness: 0.32, lookahead: 0 },
  medium: { key: 'medium', label: 'Medium', catSpeedMult: 0.9, randomness: 0.14, lookahead: 1 },
  hard: { key: 'hard', label: 'Hard', catSpeedMult: 1.0, randomness: 0.02, lookahead: 3 },
};
export const DEFAULT_DIFFICULTY = 'medium';

export const SPEED_MIN = 0.5;
export const SPEED_MAX = 2;
export const SPEED_STEP = 0.1;
export const DEFAULT_SPEED = 1;
