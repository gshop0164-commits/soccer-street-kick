// Street Kick Alley — court settings: walled pitch, crews, match, tuning.
export const COURT = { x: 30, y: 82, w: 900, h: 510, wall: 14, mouthHalf: 56 };
export const GAME_LEN = 120;
export const SCREEN_W = 960;
export const SCREEN_H = 640;

export const REDS = {
  name: 'Alley Reds',
  short: 'RED',
  kit: '#e5382a',
  dark: '#8f1d12',
  trim: '#ffe66d',
  dir: 1,
};

export const BLUES = {
  name: 'Blue Block',
  short: 'BLU',
  kit: '#2a6fe3',
  dark: '#153a7d',
  trim: '#eafcff',
  dir: -1,
};

// Three-a-side: keeper, runner, striker.
export const LINEUP = [
  { pos: 'GK', fx: 0.06, fy: 0.5, pace: 3.3 },
  { pos: 'RN', fx: 0.42, fy: 0.5, pace: 4.2 },
  { pos: 'ST', fx: 0.72, fy: 0.5, pace: 4.4 },
];

export const TUNE = {
  pr: 13,
  br: 9,
  walk: 4.0,
  dash: 6.0,
  drain: 0.6,
  regen: 0.28,
  passSpd: 9.0,
  shotLo: 8,
  shotHi: 15.5,
  drag: 0.986,
  maxSpd: 17,
  trap: 26,
  nick: 20,
  hunt: 300,
  wallBounce: 0.72,
  party: 3,
};

export function shotQuery() {
  return new URLSearchParams(location.search).get('shot') || '';
}
