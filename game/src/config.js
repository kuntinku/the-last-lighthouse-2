// The Last Lighthouse: tuning, palette and layout constants.
// One job: every magic number the rest of the game shares lives here.
export const VIEW = { width: 1280, height: 720 };
export const GROUND_Y = 460; // the walk line: above the dialogue box, so Wren and Tam are never hidden by it
export const WALK_SPEED = 150; // pixels per second
export const SHIP_DEADLINE_SECONDS = 540; // the ship reaches the rocks after 9 minutes
export const DIALOGUE_CHARS_PER_SECOND = 34;
export const THUNDER_FIRST_SECONDS = 26; // the first distant thunder, then every 24–44 seconds
export const THUNDER_GAP_MIN = 24;
export const THUNDER_GAP_MAX = 44;

// Dusk palette: deep indigo sea and sky, warm amber lamplight.
export const PALETTE = {
  skyTop: '#1c2450',
  skyMid: '#3b3a6e',
  skyLow: '#c96f3f',
  horizonGlow: '#f2a65a',
  seaDeep: '#16233f',
  seaLight: '#2c4a6e',
  cliffDark: '#23202e',
  cliffLight: '#4a3f4d',
  cottageWall: '#5a3d2b',
  cottageFloor: '#3d2a1e',
  cellarWall: '#3a3230',
  cellarFloor: '#241c18',
  lampBrass: '#c9973f',
  lampGlow: '#ffd98a',
  wrenCoat: '#f2c230',
  wrenScarf: '#c0392b',
  tamCoat: '#3f6d8e',
  jettyWood: '#6b4a2f',
  jettyWoodDark: '#4a3220',
  flagGreen: '#4a7a3d',
  dialogueBg: 'rgba(12, 12, 26, 0.88)',
  dialogueBorder: '#f2c230',
  inventoryBg: 'rgba(12, 12, 26, 0.82)',
  hotspotRing: '#ffd98a',
  textLight: '#f5ead2',
  textDim: '#b9ac93',
};

// Where the ship sits on its approach, 0 = far on the horizon, 1 = at the rocks.
export function shipProgress(elapsedSeconds) {
  return Math.min(1, Math.max(0, elapsedSeconds / SHIP_DEADLINE_SECONDS));
}

// Stars on the win screen: faster, cleaner wins earn more.
export function starsForWin(elapsedSeconds, hintsUsed) {
  if (elapsedSeconds < 300 && hintsUsed === 0) return 3;
  if (elapsedSeconds < 420 && hintsUsed <= 2) return 2;
  return 1;
}
