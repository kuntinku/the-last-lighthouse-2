// The Last Lighthouse: every picture, drawn in code.
// Canvas 2D only, no image files: dusk skies, the sea, the lighthouse, the
// cottage, the jetty, the lamp room, the cellar, the dawn — and Wren, Tam
// and Marmalade, walking through them.
import { VIEW, PALETTE } from './config.js';

// A straight gradient from one colour to another, through the stops given.
function grad(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  return g;
}

// A soft round glow: a radial gradient that fades to nothing at its edge.
function glow(c, x, y, radius, colour, alpha) {
  const g = c.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, colour);
  g.addColorStop(1, 'rgba(0, 0, 0, 0)');
  c.save();
  c.globalAlpha = alpha;
  c.fillStyle = g;
  c.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  c.restore();
}

// The first stars, pricked out across the darkening sky, twinkling slowly.
function starField(c, t) {
  c.fillStyle = '#f5ead2';
  for (let i = 0; i < 90; i += 1) {
    const sx = (i * 137.5) % VIEW.width;
    const sy = (i * 89.3) % 210;
    const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.6 + i));
    c.globalAlpha = twinkle;
    c.fillRect(sx, sy, i % 3 === 0 ? 2 : 1, i % 3 === 0 ? 2 : 1);
  }
  c.globalAlpha = 1;
}

// The sea below the horizon: a dark swell, a sun-road when the lamp burns,
// and the ship riding it, small and far away.
function sea(c, t, top, bottom, sx, sy, scale, tilt, lit, sun = 1) {
  c.fillStyle = grad(c, 0, top, 0, bottom, [
    [0, PALETTE.seaLight],
    [1, PALETTE.seaDeep],
  ]);
  c.fillRect(0, top, VIEW.width, bottom - top);
  // Wave lines, drifting slowly left to right.
  c.strokeStyle = 'rgba(180, 210, 235, 0.16)';
  c.lineWidth = 2;
  for (let row = 0; row < 5; row += 1) {
    const wy = top + 22 + row * 26;
    c.beginPath();
    for (let wx = 0; wx <= VIEW.width; wx += 40) {
      const wave = Math.sin(wx * 0.02 + t * 0.7 + row * 1.7) * 4;
      if (wx === 0) c.moveTo(wx, wy + wave);
      else c.lineTo(wx, wy + wave);
    }
    c.stroke();
  }
  if (lit) {
    // The sun-road: the lamp's gold path across the water to the ship.
    const road = c.createLinearGradient(0, top, 0, bottom);
    road.addColorStop(0, 'rgba(255, 217, 138, 0.35)');
    road.addColorStop(1, 'rgba(255, 217, 138, 0)');
    c.fillStyle = road;
    c.beginPath();
    c.moveTo(sx - 30 * sun, sy + 10);
    c.lineTo(sx + 30 * sun, sy + 10);
    c.lineTo(sx + 120 * sun, bottom);
    c.lineTo(sx - 120 * sun, bottom);
    c.closePath();
    c.fill();
  }
  ship(c, sx, sy, scale, tilt);
}

// The Meridian: a small three-masted ship, dark against the sunset.
export function ship(c, x, y, s, tilt) {
  c.save();
  c.translate(x, y);
  c.rotate(tilt);
  c.scale(s, s);
  c.fillStyle = '#14100c';
  c.beginPath();
  c.moveTo(-42, 0);
  c.lineTo(42, 0);
  c.lineTo(30, 16);
  c.lineTo(-30, 16);
  c.closePath();
  c.fill();
  for (const mx of [-24, 0, 24]) {
    c.fillRect(mx - 1, -44, 2, 44);
  }
  c.fillStyle = '#f5ead2';
  c.beginPath();
  c.moveTo(-25, -42);
  c.lineTo(-25, -14);
  c.lineTo(-4, -14);
  c.closePath();
  c.fill();
  c.beginPath();
  c.moveTo(1, -42);
  c.lineTo(1, -14);
  c.lineTo(22, -14);
  c.closePath();
  c.fill();
  c.beginPath();
  c.moveTo(23, -38);
  c.lineTo(23, -14);
  c.lineTo(40, -14);
  c.closePath();
  c.fill();
  c.fillStyle = '#ffd98a';
  c.beginPath();
  c.arc(0, -48, 3, 0, Math.PI * 2);
  c.fill();
  c.restore();
}

// A gull, two strokes of white, riding the wind.
function gull(c, x, y, t, s = 1) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.strokeStyle = '#f5ead2';
  c.lineWidth = 2;
  const flap = Math.sin(t * 3 + x) * 4;
  c.beginPath();
  c.moveTo(-10, 0);
  c.quadraticCurveTo(-5, -6 - flap, 0, 0);
  c.quadraticCurveTo(5, -6 - flap, 10, 0);
  c.stroke();
  c.restore();
}

// The cliff at dusk: the lighthouse above, the cottage below, the sea and
// the ship beyond, and the steps down to the jetty.
export function cliff(c, t, prog, lit, angle) {
  c.fillStyle = grad(c, 0, 0, 0, 300, [
    [0, PALETTE.skyTop],
    [0.55, PALETTE.skyMid],
    [0.85, PALETTE.skyLow],
    [1, PALETTE.horizonGlow],
  ]);
  c.fillRect(0, 0, VIEW.width, 300);
  starField(c, t);
  glow(c, 300, 300, 240, '#f2a65a', 0.7);

  const sx = 1080 - prog * 460;
  const sy = 320 - prog * 6;
  sea(c, t, 300, 470, sx, sy, 1.0, Math.sin(t * 0.8) * 0.03, lit, 0.55);

  // The lighthouse itself, big and close, its door at the foot of the tower.
  towerBig(c, t, lit, angle);

  // The cliff face itself, dark rock against the sunset.
  c.fillStyle = PALETTE.cliffDark;
  c.beginPath();
  c.moveTo(0, 300);
  c.lineTo(0, 470);
  c.lineTo(420, 470);
  c.lineTo(340, 300);
  c.closePath();
  c.fill();
  c.fillStyle = PALETTE.cliffLight;
  c.beginPath();
  c.moveTo(60, 300);
  c.lineTo(60, 470);
  c.lineTo(140, 470);
  c.lineTo(110, 300);
  c.closePath();
  c.fill();

  // The cottage, warm-lit, tucked against the cliff.
  cottageFront(c, t);

  // The steps down to the jetty, cut into the rock, with their little sign.
  jettySteps(c, t);

  // Gulls over the water, going nowhere in particular.
  gull(c, 420, 110, t, 1.1);
  gull(c, 640, 150, t, 0.9);
  gull(c, 880, 150, t, 1.0);
}

// The steps down to the jetty: worn stone, a rope handrail, and a sign.
function jettySteps(c, t) {
  c.fillStyle = '#3a3340';
  for (let i = 0; i < 4; i += 1) {
    c.fillRect(40 + i * 30, 436 + i * 8, 50, 8);
  }
  c.strokeStyle = '#c9bda2';
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(40, 436);
  c.lineTo(30, 470);
  c.stroke();
  // The little wooden sign that says JETTY.
  c.fillStyle = '#6b4a2f';
  c.fillRect(14, 428, 52, 20);
  c.fillStyle = '#f5ead2';
  c.font = 'bold 11px sans-serif';
  c.textAlign = 'center';
  c.fillText('JETTY', 40, 443);
}

// The big lighthouse on the cliff: whitewashed stone, a red band, a railed
// gallery, and the lamp room at the top — dark until the lamp burns.
function towerBig(c, t, lit, angle) {
  c.save();
  c.translate(953, 460);
  // The tower body, wide at the foot, narrower at the top.
  c.fillStyle = '#c9bda2';
  c.beginPath();
  c.moveTo(-55, 0);
  c.lineTo(-42, -330);
  c.lineTo(42, -330);
  c.lineTo(55, 0);
  c.closePath();
  c.fill();
  // The red band round its middle.
  c.fillStyle = '#8e3a36';
  c.fillRect(-50, -160, 100, 36);
  // The door at the foot, where Wren goes in to the lamp room.
  c.fillStyle = '#5a3d2b';
  c.fillRect(-26, -80, 52, 80);
  c.fillStyle = PALETTE.lampBrass;
  c.beginPath();
  c.arc(16, -40, 4, 0, Math.PI * 2);
  c.fill();
  // The gallery: a platform with a railing, under the lamp room.
  c.fillStyle = '#3a3340';
  c.fillRect(-60, -330, 120, 12);
  c.fillRect(-46, -352, 4, 22);
  c.fillRect(42, -352, 4, 22);
  c.fillRect(-60, -352, 120, 4);
  // The lamp room: dark glass until the lamp burns, then blazing.
  c.fillStyle = lit ? '#ffe9b0' : '#232733';
  c.fillRect(-31, -398, 62, 46);
  c.strokeStyle = PALETTE.lampBrass;
  c.lineWidth = 4;
  c.strokeRect(-31, -398, 62, 46);
  c.beginPath();
  c.moveTo(0, -398);
  c.lineTo(0, -352);
  c.stroke();
  if (lit) glow(c, 0, -375, 90, '#ffd98a', 0.8);
  c.restore();
  if (lit) {
    c.save();
    c.translate(953, 100);
    c.rotate(angle);
    const beam = c.createLinearGradient(0, 0, 500, 0);
    beam.addColorStop(0, 'rgba(255, 225, 150, 0.4)');
    beam.addColorStop(1, 'rgba(255, 225, 150, 0)');
    c.fillStyle = beam;
    c.beginPath();
    c.moveTo(0, -10);
    c.lineTo(500, -70);
    c.lineTo(500, 70);
    c.lineTo(0, 10);
    c.closePath();
    c.fill();
    c.restore();
  }
}

// The cottage from outside: stone walls, a slate roof, one warm window.
function cottageFront(c, t) {
  c.save();
  c.translate(210, 300);
  c.fillStyle = '#4a3f4d';
  c.beginPath();
  c.moveTo(-120, 170);
  c.lineTo(-120, 40);
  c.lineTo(120, 40);
  c.lineTo(120, 170);
  c.closePath();
  c.fill();
  c.fillStyle = '#23202e';
  c.beginPath();
  c.moveTo(-150, 50);
  c.lineTo(0, -65);
  c.lineTo(150, 50);
  c.closePath();
  c.fill();
  // The warm window, and the door Wren goes in and out of.
  c.fillStyle = '#ffd98a';
  c.fillRect(-90, 60, 50, 50);
  c.fillStyle = '#23202e';
  c.fillRect(-67, 60, 4, 50);
  c.fillRect(-90, 82, 50, 4);
  c.fillStyle = '#5a3d2b';
  c.fillRect(30, 60, 56, 110);
  c.fillStyle = PALETTE.lampBrass;
  c.beginPath();
  c.arc(76, 115, 4, 0, Math.PI * 2);
  c.fill();
  // A chimney, with smoke curling up into the dusk.
  c.fillStyle = '#3a3340';
  c.fillRect(70, -55, 30, 50);
  c.strokeStyle = 'rgba(220, 220, 230, 0.4)';
  c.lineWidth = 4;
  c.beginPath();
  c.moveTo(85, -55);
  c.quadraticCurveTo(70, -90, 90, -120 - Math.sin(t * 0.8) * 6);
  c.stroke();
  c.restore();
}

// The lighthouse tower: whitewashed stone, a red band, and the lamp room
// at the top — dark until the lamp burns, then blazing.
function tower(c, t, lit, angle) {
  c.save();
  c.translate(1180, 0);
  c.fillStyle = '#c9bda2';
  c.beginPath();
  c.moveTo(-26, 300);
  c.lineTo(-18, 190);
  c.lineTo(18, 190);
  c.lineTo(26, 300);
  c.closePath();
  c.fill();
  c.fillStyle = '#8e3a36';
  c.fillRect(-22, 230, 44, 20);
  c.fillStyle = lit ? '#ffe9b0' : '#232733';
  c.fillRect(-14, 168, 28, 22);
  if (lit) glow(c, 0, 179, 60, '#ffd98a', 0.8);
  c.restore();
  if (lit) {
    c.save();
    c.translate(1180, 179);
    c.rotate(angle);
    const beam = c.createLinearGradient(0, 0, 500, 0);
    beam.addColorStop(0, 'rgba(255, 225, 150, 0.4)');
    beam.addColorStop(1, 'rgba(255, 225, 150, 0)');
    c.fillStyle = beam;
    c.beginPath();
    c.moveTo(0, -10);
    c.lineTo(500, -70);
    c.lineTo(500, 70);
    c.lineTo(0, 10);
    c.closePath();
    c.fill();
    c.restore();
  }
}

// Inside the cottage: a warm room, the workbench where Marmalade guards
// the crank, the mat with the key under it, and the trapdoor to the cellar.
export function cottage(c, t, catHome, lit, crank, oil) {
  c.fillStyle = grad(c, 0, 0, 0, VIEW.height, [
    [0, '#3d2a1e'],
    [0.7, PALETTE.cottageWall],
    [1, '#2a1c12'],
  ]);
  c.fillRect(0, 0, VIEW.width, VIEW.height);
  // The floorboards, worn smooth by a keeper's boots.
  c.fillStyle = PALETTE.cottageFloor;
  c.fillRect(0, 470, VIEW.width, 250);
  c.strokeStyle = 'rgba(0, 0, 0, 0.3)';
  c.lineWidth = 2;
  for (let y = 500; y < VIEW.height; y += 46) {
    c.beginPath();
    c.moveTo(0, y);
    c.lineTo(VIEW.width, y);
    c.stroke();
  }
  // The window, the sea beyond, and the ship out there in the dusk.
  c.fillStyle = '#101820';
  c.fillRect(946, 106, 250, 220);
  c.fillStyle = grad(c, 0, 106, 0, 326, [
    [0, '#3b3a6e'],
    [0.75, '#c96f3f'],
    [1, '#16233f'],
  ]);
  c.fillRect(954, 114, 234, 204);
  c.fillStyle = '#16233f';
  c.fillRect(954, 260, 234, 58);
  c.save();
  c.translate(1020, 250);
  c.scale(0.5, 0.5);
  ship(c, 0, 0, 1, 0);
  c.restore();
  c.strokeStyle = '#101820';
  c.lineWidth = 8;
  c.beginPath();
  c.moveTo(1071, 106);
  c.lineTo(1071, 326);
  c.moveTo(946, 216);
  c.lineTo(1196, 216);
  c.stroke();

  // The chart on the wall, the kettle, and the door back to the cliff.
  c.fillStyle = '#c9bda2';
  c.fillRect(496, 146, 158, 118);
  c.strokeStyle = '#5a3d2b';
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(510, 240);
  c.quadraticCurveTo(560, 180, 640, 200);
  c.stroke();
  c.fillStyle = '#8e3a36';
  c.beginPath();
  c.arc(640, 200, 5, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#3a3a44';
  c.beginPath();
  c.moveTo(1092, 460);
  c.lineTo(1076, 380);
  c.lineTo(1096, 360);
  c.lineTo(1196, 360);
  c.lineTo(1216, 380);
  c.lineTo(1200, 460);
  c.closePath();
  c.fill();
  c.fillStyle = '#5a3d2b';
  c.fillRect(56, 256, 118, 180);
  c.fillStyle = PALETTE.lampBrass;
  c.beginPath();
  c.arc(156, 346, 4, 0, Math.PI * 2);
  c.fill();

  // The mat by the door — and the key under it, until Wren lifts it.
  c.fillStyle = '#7a6a4a';
  c.fillRect(52, 438, 138, 26);
  c.strokeStyle = '#5a4a30';
  c.lineWidth = 2;
  c.strokeRect(58, 442, 126, 18);
  if (!oil) {
    // The oil can, waiting on its shelf by the door.
    c.fillStyle = '#4a3220';
    c.fillRect(300, 252, 90, 10);
    oilCan(c, 336, 240, 1);
  }

  // The workbench: tools, an oil lamp, and Marmalade asleep on the crank.
  c.fillStyle = '#4a3220';
  c.fillRect(600, 368, 300, 34);
  c.fillRect(620, 402, 20, 68);
  c.fillRect(860, 402, 20, 68);
  c.fillStyle = '#6b4a2f';
  c.fillRect(620, 340, 60, 28);
  c.fillStyle = PALETTE.lampBrass;
  c.beginPath();
  c.arc(760, 360, 10, 0, Math.PI * 2);
  c.fill();
  if (!catHome && !crank) {
    crankHandle(c, 820, 350, 0.9);
  }

  // Marmalade, on the bench until she is petted, then by the door.
  if (catHome) cat(c, 640, 402, t, 'sit');
  else cat(c, 640, 450, t, 'walk');

  // The trapdoor in the floor, down to the cellar.
  c.fillStyle = '#2a1c12';
  c.fillRect(420, 430, 130, 30);
  c.strokeStyle = '#c9973f';
  c.lineWidth = 3;
  c.strokeRect(420, 430, 130, 30);
  c.beginPath();
  c.arc(540, 445, 5, 0, Math.PI * 2);
  c.fillStyle = '#c9973f';
  c.fill();

  // The fire's glow, breathing in the hearth.
  const flicker = 0.7 + 0.3 * Math.sin(t * 2.4);
  glow(c, 240, 420, 120, '#ff9a3d', 0.25 * flicker);
}

// The cellar under the cottage: stone walls, a shaft of light from the
// trapdoor above, a barrel, a locked chest, and one slow, patient drip.
export function cellar(c, t, open, prism, key) {
  c.fillStyle = PALETTE.cellarWall;
  c.fillRect(0, 0, VIEW.width, 470);
  c.fillStyle = 'rgba(0, 0, 0, 0.25)';
  for (let row = 0; row < 5; row += 1) {
    for (let col = 0; col < 9; col += 1) {
      const bx = col * 150 + (row % 2 === 0 ? 0 : 75);
      c.fillRect(bx, 40 + row * 80, 140, 4);
    }
  }
  c.fillStyle = PALETTE.cellarFloor;
  c.fillRect(0, 470, VIEW.width, 250);
  c.fillStyle = 'rgba(255, 255, 255, 0.05)';
  for (let i = 0; i < 8; i += 1) {
    c.fillRect(120 + i * 150, 470 + (i % 3) * 60, 130, 3);
  }
  // The shaft of lamplight falling from the trapdoor above.
  c.fillStyle = 'rgba(255, 217, 138, 0.10)';
  c.beginPath();
  c.moveTo(480, 0);
  c.lineTo(620, 0);
  c.lineTo(700, 470);
  c.lineTo(400, 470);
  c.closePath();
  c.fill();
  c.fillStyle = 'rgba(255, 217, 138, 0.16)';
  c.beginPath();
  c.ellipse(550, 470, 150, 18, 0, 0, Math.PI * 2);
  c.fill();

  // The cobweb in the top-right corner, strung between two beams.
  c.strokeStyle = 'rgba(220, 220, 230, 0.35)';
  c.lineWidth = 1.5;
  for (let r = 1; r <= 4; r += 1) {
    c.beginPath();
    c.arc(1150, 110, r * 26, Math.PI / 2, Math.PI);
    c.stroke();
  }
  c.beginPath();
  c.moveTo(1150, 110);
  c.lineTo(1040, 110);
  c.moveTo(1150, 110);
  c.lineTo(1150, 220);
  c.moveTo(1150, 110);
  c.lineTo(1075, 185);
  c.stroke();

  // The drip from the ceiling, falling slow as a clock, into its puddle.
  const dropY = 80 + ((t * 45) % 360);
  c.fillStyle = 'rgba(180, 210, 235, 0.8)';
  c.beginPath();
  c.arc(925, dropY, 4, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = 'rgba(180, 210, 235, 0.35)';
  c.lineWidth = 2;
  const ripple = ((t * 45) % 360) / 360;
  c.beginPath();
  c.ellipse(925, 472, 14 + ripple * 40, 5 + ripple * 8, 0, 0, Math.PI * 2);
  c.stroke();

  // The barrel: oak staves, iron hoops, and — until Wren finds it — the
  // rusty key resting on its lid, glinting in the trapdoor light.
  c.save();
  c.translate(235, 400);
  c.fillStyle = '#6b4a2f';
  c.beginPath();
  c.moveTo(-70, -60);
  c.quadraticCurveTo(-82, 0, -70, 60);
  c.lineTo(70, 60);
  c.quadraticCurveTo(82, 0, 70, -60);
  c.closePath();
  c.fill();
  c.strokeStyle = '#3a2a1a';
  c.lineWidth = 3;
  for (const sx of [-40, 0, 40]) {
    c.beginPath();
    c.moveTo(sx, -62);
    c.quadraticCurveTo(sx + 6, 0, sx, 62);
    c.stroke();
  }
  c.strokeStyle = '#4a4a52';
  c.lineWidth = 5;
  c.beginPath();
  c.moveTo(-76, -38);
  c.quadraticCurveTo(0, -28, 76, -38);
  c.stroke();
  c.beginPath();
  c.moveTo(-80, 38);
  c.quadraticCurveTo(0, 48, 80, 38);
  c.stroke();
  if (!key) {
    rustyKey(c, 0, -68, 0.8);
    const glint = 0.5 + 0.5 * Math.sin(t * 3);
    glow(c, 0, -68, 22, '#ffd98a', glint * 0.5);
  }
  c.restore();

  // The chest: brass-banded and locked while shut; open, its lid thrown back
  // and the spare prism inside until Wren takes it.
  c.save();
  c.translate(635, 400);
  if (open) {
    c.fillStyle = '#4a3220';
    c.save();
    c.translate(-90, -70);
    c.rotate(-0.9);
    c.fillRect(0, -30, 180, 30);
    c.restore();
    c.fillStyle = '#2a1c10';
    c.fillRect(-90, -70, 180, 70);
    if (!prism) {
      prism(c, 0, -40, 1.1);
      const glint = 0.5 + 0.5 * Math.sin(t * 3);
      glow(c, 0, -40, 30, '#c8e1ff', glint * 0.6);
    }
  } else {
    c.fillStyle = '#5a3d2b';
    c.fillRect(-90, -70, 180, 70);
    c.fillStyle = '#4a3220';
    c.beginPath();
    c.ellipse(0, -70, 90, 26, 0, Math.PI, 0);
    c.fill();
    c.fillStyle = PALETTE.lampBrass;
    c.fillRect(-8, -48, 16, 26);
    c.beginPath();
    c.arc(0, -30, 5, 0, Math.PI * 2);
    c.fillStyle = '#1c1c26';
    c.fill();
    c.strokeStyle = PALETTE.lampBrass;
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(-60, -72);
    c.lineTo(-60, 0);
    c.moveTo(60, -72);
    c.lineTo(60, 0);
    c.stroke();
  }
  c.restore();

  // A jar and a coiled rope, because a keeper's cellar is never empty.
  c.fillStyle = '#3f4a3a';
  c.beginPath();
  c.ellipse(1010, 448, 26, 30, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#4a5a44';
  c.beginPath();
  c.ellipse(1120, 445, 30, 22, 0, 0, Math.PI * 2);
  c.fill();

  // The stone steps back up to the cottage.
  c.fillStyle = '#4a4440';
  for (let i = 0; i < 4; i += 1) {
    c.fillRect(60 + i * 26, 448 - i * 18, 60, 12);
  }
}

// The jetty: wooden planks over dark water, the tackle box with the spare
// wick, the telescope, the rowboat, and the signal flagpole at the end.
export function jetty(c, t, prog, lit, wick, angle, flagged) {
  c.fillStyle = grad(c, 0, 0, 0, 300, [
    [0, PALETTE.skyTop],
    [0.55, PALETTE.skyMid],
    [0.85, PALETTE.skyLow],
    [1, PALETTE.horizonGlow],
  ]);
  c.fillRect(0, 0, VIEW.width, 300);
  starField(c, t);
  glow(c, 300, 300, 240, '#f2a65a', 0.7);

  const sx = 1080 - prog * 460;
  const sy = 320 - prog * 6;
  sea(c, t, 300, 470, sx, sy, 1.0, Math.sin(t * 0.8) * 0.03, lit, 0.55);

  // The lighthouse, small and far away up on its cliff, still dark.
  tower(c, t, lit, angle);

  // The flagpole at the cliff's edge, and the ship's answering lamp.
  c.save();
  c.strokeStyle = '#8a6d2f';
  c.lineWidth = 5;
  c.beginPath();
  c.moveTo(1210, 180);
  c.lineTo(1210, 460);
  c.stroke();
  c.fillStyle = PALETTE.lampBrass;
  c.beginPath();
  c.arc(1210, 176, 6, 0, Math.PI * 2);
  c.fill();
  if (flagged) {
    // The green flag, flying: the ship answers with its own lamp.
    const wave = Math.sin(t * 4) * 4;
    c.fillStyle = PALETTE.flagGreen;
    c.beginPath();
    c.moveTo(1210, 182);
    c.lineTo(1256, 194 + wave);
    c.lineTo(1210, 208);
    c.closePath();
    c.fill();
    const blink = 0.45 + 0.55 * Math.sin(t * 3);
    glow(c, sx - 12, sy - 16, 18, '#ffd98a', blink * 0.8);
  } else {
    // Furled at the foot of the pole, waiting for a reason to fly.
    c.fillStyle = '#3d5a33';
    c.beginPath();
    c.ellipse(1210, 448, 14, 6, 0, 0, Math.PI * 2);
    c.fill();
  }
  c.restore();

  // The cliff edge behind the jetty, where the steps come down.
  c.fillStyle = '#23202e';
  c.beginPath();
  c.moveTo(0, 300);
  c.lineTo(0, 470);
  c.lineTo(210, 470);
  c.lineTo(150, 300);
  c.closePath();
  c.fill();
  c.fillStyle = PALETTE.jettyWood;
  for (let i = 0; i < 4; i += 1) {
    c.fillRect(0, 300 + i * 8, 210 - i * 14, 6);
  }

  // The jetty planks, stretching out over the water.
  c.fillStyle = PALETTE.jettyWood;
  c.fillRect(0, 470, VIEW.width, 250);
  c.fillStyle = PALETTE.jettyWoodDark;
  for (let x = 0; x < VIEW.width; x += 90) {
    c.fillRect(x, 470, 4, 250);
  }
  c.strokeStyle = 'rgba(0, 0, 0, 0.25)';
  c.lineWidth = 2;
  for (let y = 500; y < VIEW.height; y += 50) {
    c.beginPath();
    c.moveTo(0, y);
    c.lineTo(VIEW.width, y);
    c.stroke();
  }
  // The rope handrail, sagging between its posts.
  c.strokeStyle = '#c9bda2';
  c.lineWidth = 4;
  c.beginPath();
  c.moveTo(0, 420);
  c.quadraticCurveTo(320, 470, 640, 420);
  c.quadraticCurveTo(960, 470, 1280, 420);
  c.stroke();
  c.fillStyle = PALETTE.jettyWoodDark;
  for (const px of [120, 400, 640, 880, 1160]) {
    c.fillRect(px - 5, 400, 10, 70);
  }

  // The tackle box, the telescope, the rowboat and the coiled rope.
  c.fillStyle = '#3f6d8e';
  c.fillRect(560, 394, 120, 64);
  c.fillStyle = '#2c4a6e';
  c.fillRect(560, 394, 120, 14);
  c.fillStyle = PALETTE.lampBrass;
  c.fillRect(614, 420, 12, 12);
  if (!wick) {
    // The spare wick, white as new rope, coiled in the open box.
    c.strokeStyle = '#f2ead8';
    c.lineWidth = 4;
    c.beginPath();
    c.arc(620, 426, 16, 0, Math.PI * 2);
    c.stroke();
  }
  c.save();
  c.translate(1040, 330);
  c.rotate(-0.35);
  c.fillStyle = PALETTE.lampBrass;
  c.fillRect(-70, -16, 140, 32);
  c.fillStyle = '#2c4a6e';
  c.beginPath();
  c.arc(70, 0, 16, 0, Math.PI * 2);
  c.fill();
  c.restore();
  c.strokeStyle = '#3a2a1a';
  c.lineWidth = 5;
  c.beginPath();
  c.moveTo(1000, 360);
  c.lineTo(980, 460);
  c.moveTo(1080, 360);
  c.lineTo(1100, 460);
  c.stroke();
  c.fillStyle = '#5a3d2b';
  c.beginPath();
  c.moveTo(700, 400);
  c.lineTo(900, 400);
  c.lineTo(880, 460);
  c.lineTo(720, 460);
  c.closePath();
  c.fill();
  c.fillStyle = '#4a3220';
  c.fillRect(700, 400, 200, 10);
  c.strokeStyle = '#c9bda2';
  c.lineWidth = 5;
  c.beginPath();
  c.arc(345, 430, 26, 0, Math.PI * 2);
  c.stroke();
  c.beginPath();
  c.arc(345, 430, 14, 0, Math.PI * 2);
  c.stroke();
  // The gull on its post, watching the whole jetty.
  gull(c, 1160, 330, t, 1.2);
}

// The lamp room: the great Fresnel lens, the winch, the cupboard with the
// lens cloth, and the logbook — all under the arched windows.
export function lampRoom(c, t, oiled, cleaned, wicked, prismed, lit, raised, angle, prog, cranked) {
  c.fillStyle = grad(c, 0, 0, 0, VIEW.height, [
    [0, '#1d2b3a'],
    [0.6, '#24384a'],
    [1, '#1a2530'],
  ]);
  c.fillRect(0, 0, VIEW.width, VIEW.height);
  // Round-arched windows on both sides, the sea beyond.
  for (const wx of [90, 1010]) {
    c.save();
    c.translate(wx, 120);
    c.fillStyle = '#101820';
    c.beginPath();
    c.moveTo(0, 220);
    c.lineTo(0, 60);
    c.quadraticCurveTo(85, -30, 170, 60);
    c.lineTo(170, 220);
    c.closePath();
    c.fill();
    c.fillStyle = grad(c, 0, 0, 0, 220, [
      [0, '#3b3a6e'],
      [0.75, '#c96f3f'],
      [1, '#16233f'],
    ]);
    c.beginPath();
    c.moveTo(8, 212);
    c.lineTo(8, 64);
    c.quadraticCurveTo(85, -16, 162, 64);
    c.lineTo(162, 212);
    c.closePath();
    c.fill();
    c.fillStyle = '#16233f';
    c.fillRect(8, 160, 154, 52);
    const shipX = 30 + prog * 90;
    c.save();
    c.translate(shipX, 150);
    c.scale(0.32, 0.32);
    ship(c, 0, 0, 1, 0);
    c.restore();
    c.strokeStyle = '#101820';
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(85, 0);
    c.lineTo(85, 220);
    c.moveTo(0, 110);
    c.lineTo(170, 110);
    c.stroke();
    c.restore();
  }

  // The floor and the brass rail the lamp slides on.
  c.fillStyle = '#1a2530';
  c.fillRect(0, 470, VIEW.width, 250);
  c.fillStyle = PALETTE.lampBrass;
  c.fillRect(0, 460, VIEW.width, 8);

  // The stairs down to the cliff, worn smooth by a keeper's boots.
  c.fillStyle = '#3a3340';
  for (let i = 0; i < 4; i += 1) {
    c.fillRect(56 + i * 52, 448 - i * 18, 52, 14);
  }

  // The cupboard where the lens cloth lives.
  c.fillStyle = '#4a3220';
  c.fillRect(326, 326, 138, 138);
  c.fillStyle = '#5a3d2b';
  c.fillRect(334, 334, 122, 56);
  c.fillRect(334, 398, 122, 58);
  c.fillStyle = PALETTE.lampBrass;
  c.beginPath();
  c.arc(446, 362, 4, 0, Math.PI * 2);
  c.arc(446, 426, 4, 0, Math.PI * 2);
  c.fill();

  // The logbook on its little stand, open to the last entry.
  c.fillStyle = '#5a3d2b';
  c.fillRect(466, 388, 98, 36);
  c.fillStyle = '#f5ead2';
  c.fillRect(474, 392, 82, 28);
  c.strokeStyle = '#5a3d2b';
  c.lineWidth = 1;
  for (let i = 0; i < 3; i += 1) {
    c.beginPath();
    c.moveTo(480, 400 + i * 7);
    c.lineTo(550, 400 + i * 7);
    c.stroke();
  }

  // The winch that raises the lamp into the lens.
  c.fillStyle = '#3a3340';
  c.fillRect(1016, 396, 158, 68);
  c.fillStyle = PALETTE.lampBrass;
  c.beginPath();
  c.arc(1095, 430, 34, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#8a6d2f';
  c.beginPath();
  c.arc(1095, 430, 10, 0, Math.PI * 2);
  c.fill();
  if (cranked) {
    c.strokeStyle = PALETTE.lampBrass;
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(1095, 430);
    c.lineTo(1095 + 26, 430 - 20);
    c.stroke();
  }
  c.strokeStyle = '#c9bda2';
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(640, 210);
  c.lineTo(1095, 396);
  c.stroke();

  // The great lamp: a brass Fresnel lens, the biggest thing in the room.
  const ly = raised ? 130 : 210;
  if (lit) glow(c, 640, ly + 130, 260, '#ffd98a', 0.95);
  c.save();
  c.translate(640, ly);
  c.fillStyle = '#8a6d2f';
  c.fillRect(-90, 230, 180, 26);
  c.fillRect(-12, 256, 24, 40);
  // The lens: rings of glass, dark when out, blazing when lit.
  c.fillStyle = lit ? '#ffe9b0' : '#1d2b3a';
  c.beginPath();
  c.ellipse(0, 120, 92, 130, 0, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = PALETTE.lampBrass;
  c.lineWidth = 6;
  c.beginPath();
  c.ellipse(0, 120, 92, 130, 0, 0, Math.PI * 2);
  c.stroke();
  c.lineWidth = 3;
  for (const ry of [-70, -35, 0, 35, 70]) {
    c.beginPath();
    c.ellipse(0, 120, 92 * Math.cos(ry / 130), 130 - Math.abs(ry), 0, -1.2, 1.2);
    c.stroke();
  }
  // The prism: a jagged crack across the lens until the spare is fitted,
  // and a bright faceted glint once it is.
  if (cleaned && !prismed) {
    c.strokeStyle = 'rgba(20, 20, 26, 0.85)';
    c.lineWidth = 2.5;
    c.beginPath();
    c.moveTo(-46, 30);
    c.lineTo(-20, 70);
    c.lineTo(-34, 110);
    c.lineTo(-6, 140);
    c.lineTo(12, 180);
    c.lineTo(40, 210);
    c.stroke();
  }
  if (prismed) {
    c.fillStyle = lit ? 'rgba(255, 244, 200, 0.9)' : 'rgba(220, 235, 255, 0.55)';
    c.beginPath();
    c.moveTo(0, 66);
    c.lineTo(26, 120);
    c.lineTo(0, 174);
    c.lineTo(-26, 120);
    c.closePath();
    c.fill();
    c.strokeStyle = 'rgba(255, 255, 255, 0.8)';
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(0, 66);
    c.lineTo(0, 174);
    c.moveTo(-26, 120);
    c.lineTo(26, 120);
    c.stroke();
  }
  // The wick: a burnt stump before the spare is fitted, a clean white cord after.
  if (oiled && !wicked) {
    c.fillStyle = '#14100c';
    c.fillRect(-4, 168, 8, 26);
  }
  if (wicked && !lit) {
    c.strokeStyle = '#f2ead8';
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(0, 196);
    c.lineTo(0, 168);
    c.stroke();
  }
  if (lit) {
    // The flame, dancing at the wick's tip.
    const flicker = Math.sin(t * 9) * 3;
    glow(c, 0, 160, 46, '#ff9a3d', 0.85);
    c.fillStyle = '#ffd98a';
    c.beginPath();
    c.moveTo(0, 132 + flicker);
    c.quadraticCurveTo(12, 152, 0, 170);
    c.quadraticCurveTo(-12, 152, 0, 132 + flicker);
    c.fill();
  }
  // Oil and soot tell the lamp's story on its glass.
  if (oiled && !cleaned) {
    c.fillStyle = 'rgba(20, 16, 10, 0.55)';
    c.beginPath();
    c.ellipse(0, 190, 70, 50, 0, 0, Math.PI * 2);
    c.fill();
  }
  if (oiled && cleaned) {
    c.fillStyle = 'rgba(255, 255, 255, 0.25)';
    c.beginPath();
    c.ellipse(-30, 60, 40, 60, 0.3, 0, Math.PI * 2);
    c.fill();
  }
  c.fillStyle = PALETTE.lampBrass;
  c.beginPath();
  c.moveTo(-100, -10);
  c.lineTo(100, -10);
  c.lineTo(86, 30);
  c.lineTo(-86, 30);
  c.closePath();
  c.fill();
  c.fillStyle = '#8a6d2f';
  c.fillRect(-100, 30, 200, 10);
  c.restore();

  // The beam, sweeping out over the sea once the lamp is raised.
  if (lit && raised) {
    c.save();
    c.translate(640, 130);
    c.rotate(angle);
    const beam = c.createLinearGradient(0, 0, 700, 0);
    beam.addColorStop(0, 'rgba(255, 225, 150, 0.5)');
    beam.addColorStop(1, 'rgba(255, 225, 150, 0)');
    c.fillStyle = beam;
    c.beginPath();
    c.moveTo(0, -14);
    c.lineTo(700, -90);
    c.lineTo(700, 90);
    c.lineTo(0, 14);
    c.closePath();
    c.fill();
    c.restore();
  }
}

// The dawn after the win: the sun coming up over a calm sea, the ship safe,
// and the lighthouse standing quiet in the morning light.
export function dawn(c, t) {
  c.fillStyle = grad(c, 0, 0, 0, 400, [
    [0, '#2c4a6e'],
    [0.5, '#c96f3f'],
    [0.8, '#f2a65a'],
    [1, '#ffd98a'],
  ]);
  c.fillRect(0, 0, VIEW.width, 400);
  glow(c, 640, 380, 300, '#ffd98a', 0.9);
  c.fillStyle = '#ffe9b0';
  c.beginPath();
  c.arc(640, 380, 60, 0, Math.PI * 2);
  c.fill();
  sea(c, t, 400, 620, 760, 470, 1.2, 0, true, 1);
  // The lighthouse in the morning, its work done.
  c.fillStyle = '#c9bda2';
  c.beginPath();
  c.moveTo(180, 620);
  c.lineTo(200, 380);
  c.lineTo(240, 380);
  c.lineTo(260, 620);
  c.closePath();
  c.fill();
  c.fillStyle = '#8e3a36';
  c.fillRect(196, 470, 48, 22);
  c.fillStyle = '#232733';
  c.fillRect(206, 356, 28, 24);
  gull(c, 500, 160, t, 1.2);
  gull(c, 900, 120, t, 1);
}

// Wren, the apprentice: yellow coat, red scarf, brown hair, and whatever
// she is carrying held up in one hand.
export function wren(c, x, y, face, walk, phase, held) {
  c.save();
  c.translate(x, y);
  c.scale(face, 1);
  const step = walk ? Math.sin(phase) * 6 : 0;
  // Legs, stepping as she walks.
  c.strokeStyle = '#2a2a33';
  c.lineWidth = 6;
  c.beginPath();
  c.moveTo(0, -34);
  c.lineTo(-6 + step, 0);
  c.moveTo(0, -34);
  c.lineTo(6 - step, 0);
  c.stroke();
  // The yellow coat, and the red scarf flying behind her.
  c.fillStyle = PALETTE.wrenCoat;
  c.beginPath();
  c.moveTo(-14, -34);
  c.lineTo(14, -34);
  c.lineTo(18, 6);
  c.lineTo(-18, 6);
  c.closePath();
  c.fill();
  c.fillStyle = PALETTE.wrenScarf;
  c.beginPath();
  c.moveTo(-8, -58);
  c.lineTo(-26 - step, -48);
  c.lineTo(-22, -38);
  c.lineTo(-6, -50);
  c.closePath();
  c.fill();
  // Arms, one swinging, one holding what she carries.
  c.strokeStyle = PALETTE.wrenCoat;
  c.lineWidth = 5;
  c.beginPath();
  c.moveTo(-10, -52);
  c.lineTo(-18, -30 - step);
  c.moveTo(10, -52);
  c.lineTo(22, -34);
  c.stroke();
  // Head, brown hair, and a face that is mostly determination.
  c.fillStyle = '#f2c9a0';
  c.beginPath();
  c.arc(2, -74, 13, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#5d3a1a';
  c.beginPath();
  c.arc(0, -78, 13, Math.PI * 0.95, Math.PI * 2.05);
  c.fill();
  c.fillRect(-11, -80, 6, 14);
  c.fillStyle = '#1c1c26';
  c.beginPath();
  c.arc(7, -75, 1.8, 0, Math.PI * 2);
  c.fill();
  // What she is carrying, held up in one hand.
  if (held === 'oilcan') oilCan(c, 26, -30, 0.7);
  if (held === 'crank') crankHandle(c, 26, -30, 0.7);
  if (held === 'wick') wick(c, 26, -30, 0.7);
  if (held === 'prism') prism(c, 26, -30, 0.7);
  c.restore();
}

// Old Tam, the keeper: a long grey beard, a blue coat, and a pipe that is
// never lit — he gave up smoking the year the lamp went out the first time.
export function tam(c, x, y, t) {
  c.save();
  c.translate(x, y);
  // Legs and the long blue coat.
  c.strokeStyle = '#1c1c26';
  c.lineWidth = 6;
  c.beginPath();
  c.moveTo(-4, -40);
  c.lineTo(-6, 0);
  c.moveTo(4, -40);
  c.lineTo(6, 0);
  c.stroke();
  c.fillStyle = PALETTE.tamCoat;
  c.beginPath();
  c.moveTo(-16, -42);
  c.lineTo(16, -42);
  c.lineTo(20, 4);
  c.lineTo(-20, 4);
  c.closePath();
  c.fill();
  // Arms folded, mostly. The beard, grey and long enough to tuck in.
  c.strokeStyle = PALETTE.tamCoat;
  c.lineWidth = 5;
  c.beginPath();
  c.moveTo(-12, -60);
  c.lineTo(0, -44);
  c.moveTo(12, -60);
  c.lineTo(0, -44);
  c.stroke();
  c.fillStyle = '#d8d8d0';
  c.beginPath();
  c.moveTo(-8, -72);
  c.lineTo(8, -72);
  c.lineTo(12, -44);
  c.quadraticCurveTo(0, -36, -12, -44);
  c.closePath();
  c.fill();
  // Head, and the flat cap he has worn for forty years.
  c.fillStyle = '#e8b98a';
  c.beginPath();
  c.arc(0, -80, 12, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#3a3a44';
  c.beginPath();
  c.arc(0, -86, 12, Math.PI, 0);
  c.fill();
  c.fillRect(-13, -88, 26, 4);
  c.fillStyle = '#1c1c26';
  c.beginPath();
  c.arc(-4, -80, 1.6, 0, Math.PI * 2);
  c.arc(5, -80, 1.6, 0, Math.PI * 2);
  c.fill();
  // The pipe, waving a little as he talks.
  const wag = Math.sin(t * 2) * 2;
  c.strokeStyle = '#5a3d2b';
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(8, -70);
  c.lineTo(18 + wag, -66);
  c.stroke();
  c.restore();
}

// Marmalade, the lighthouse cat: orange, round, and exactly where the crank
// handle is. She sits on the bench, or by the door once she has been petted.
export function cat(c, x, y, t, pose) {
  c.save();
  c.translate(x, y);
  const breathe = Math.sin(t * 1.6) * 1.5;
  if (pose === 'sit') {
    // Sitting, tail curled round, eyes half shut.
    c.fillStyle = '#d88a3a';
    c.beginPath();
    c.ellipse(0, -12, 20, 16, 0, 0, Math.PI * 2);
    c.fill();
    c.beginPath();
    c.arc(0, -34 + breathe * 0.4, 13, 0, Math.PI * 2);
    c.fill();
    c.beginPath();
    c.moveTo(-10, -44);
    c.lineTo(-7, -54);
    c.lineTo(-3, -44);
    c.moveTo(10, -44);
    c.lineTo(7, -54);
    c.lineTo(3, -44);
    c.closePath();
    c.fill();
    c.strokeStyle = '#d88a3a';
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(18, -4);
    c.quadraticCurveTo(30, -8, 26, -22);
    c.stroke();
    c.fillStyle = '#1c1c26';
    c.beginPath();
    c.arc(-5, -35, 1.6, 0, Math.PI * 2);
    c.arc(5, -35, 1.6, 0, Math.PI * 2);
    c.fill();
  } else {
    // Walking, tail up, off to somewhere more interesting.
    c.fillStyle = '#d88a3a';
    c.beginPath();
    c.ellipse(0, -14, 22, 12, 0, 0, Math.PI * 2);
    c.fill();
    c.beginPath();
    c.arc(20, -24, 10, 0, Math.PI * 2);
    c.fill();
    c.beginPath();
    c.moveTo(14, -32);
    c.lineTo(16, -40);
    c.lineTo(20, -32);
    c.moveTo(26, -32);
    c.lineTo(28, -40);
    c.lineTo(31, -32);
    c.closePath();
    c.fill();
    c.strokeStyle = '#d88a3a';
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(-20, -18);
    c.quadraticCurveTo(-28, -34, -22, -40);
    c.stroke();
    c.strokeStyle = '#8a5a28';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(-12, -4);
    c.lineTo(-12, 0);
    c.moveTo(12, -4);
    c.lineTo(12, 0);
    c.stroke();
  }
  c.restore();
}

// The oil can: a squat tin can with a long spout, dented from years of use.
export function oilCan(c, x, y, s = 1) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.fillStyle = '#8a8a92';
  c.fillRect(-12, -8, 24, 20);
  c.fillStyle = '#6a6a72';
  c.fillRect(-12, -8, 24, 4);
  c.strokeStyle = '#8a8a92';
  c.lineWidth = 4;
  c.beginPath();
  c.moveTo(10, -4);
  c.lineTo(20, -14);
  c.stroke();
  c.strokeStyle = '#5a5a62';
  c.lineWidth = 3;
  c.beginPath();
  c.arc(-6, -8, 6, 0, Math.PI * 2);
  c.stroke();
  c.restore();
}

// The crank handle: heavy brass, with a wooden grip worn smooth.
export function crankHandle(c, x, y, s = 1) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.strokeStyle = PALETTE.lampBrass;
  c.lineWidth = 5;
  c.beginPath();
  c.moveTo(-10, 0);
  c.lineTo(10, 0);
  c.lineTo(10, -12);
  c.stroke();
  c.fillStyle = '#5a3d2b';
  c.fillRect(6, -18, 8, 12);
  c.fillStyle = PALETTE.lampBrass;
  c.beginPath();
  c.arc(-10, 0, 5, 0, Math.PI * 2);
  c.fill();
  c.restore();
}

// The brass key: small, old, and kept under the mat where it always is.
export function brassKey(c, x, y, s = 1) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.strokeStyle = PALETTE.lampBrass;
  c.lineWidth = 4;
  c.beginPath();
  c.arc(-6, 0, 7, 0, Math.PI * 2);
  c.stroke();
  c.beginPath();
  c.moveTo(1, 0);
  c.lineTo(16, 0);
  c.stroke();
  c.beginPath();
  c.moveTo(12, 0);
  c.lineTo(12, 6);
  c.moveTo(16, 0);
  c.lineTo(16, 6);
  c.stroke();
  c.restore();
}

// The matches: a little red box, half the matches gone already.
export function matches(c, x, y, s = 1) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.fillStyle = '#8e3a36';
  c.fillRect(-14, -10, 28, 20);
  c.fillStyle = '#f5ead2';
  c.fillRect(-14, -10, 28, 7);
  c.fillStyle = '#8e3a36';
  c.font = 'bold 8px sans-serif';
  c.textAlign = 'center';
  c.fillText('MATCHES', 0, 6);
  c.strokeStyle = '#f2c230';
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(-8, -14);
  c.lineTo(-4, -18);
  c.moveTo(4, -14);
  c.lineTo(8, -18);
  c.stroke();
  c.restore();
}

// The lens cloth: soft, pale, and smelling faintly of lamp oil.
export function lensCloth(c, x, y, s = 1) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.fillStyle = '#b8c4a8';
  c.beginPath();
  c.moveTo(-14, -8);
  c.quadraticCurveTo(0, -16, 14, -8);
  c.quadraticCurveTo(10, 8, 0, 12);
  c.quadraticCurveTo(-10, 8, -14, -8);
  c.closePath();
  c.fill();
  c.strokeStyle = 'rgba(255, 255, 255, 0.5)';
  c.lineWidth = 1.5;
  c.beginPath();
  c.moveTo(-8, -4);
  c.lineTo(8, -4);
  c.moveTo(-8, 3);
  c.lineTo(8, 3);
  c.stroke();
  c.restore();
}

// The spare wick: a coil of white cord, still stiff and new.
export function wick(c, x, y, s = 1) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.strokeStyle = '#f2ead8';
  c.lineWidth = 4;
  c.beginPath();
  c.arc(0, 0, 12, 0, Math.PI * 2);
  c.stroke();
  c.beginPath();
  c.arc(0, 0, 6, 0, Math.PI * 2);
  c.stroke();
  c.beginPath();
  c.moveTo(10, 8);
  c.lineTo(16, 14);
  c.stroke();
  c.restore();
}

// The spare prism: a faceted diamond of glass, catching what little light
// there is. Drawn at its own centre, about 30 pixels across.
export function prism(c, x, y, s = 1) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.fillStyle = 'rgba(200, 225, 255, 0.9)';
  c.beginPath();
  c.moveTo(0, -16);
  c.lineTo(13, 0);
  c.lineTo(0, 16);
  c.lineTo(-13, 0);
  c.closePath();
  c.fill();
  c.strokeStyle = '#ffffff';
  c.lineWidth = 1.5;
  c.beginPath();
  c.moveTo(0, -16);
  c.lineTo(0, 16);
  c.moveTo(-13, 0);
  c.lineTo(13, 0);
  c.stroke();
  c.fillStyle = 'rgba(255, 255, 255, 0.9)';
  c.beginPath();
  c.moveTo(-4, -8);
  c.lineTo(2, -10);
  c.lineTo(-1, -2);
  c.closePath();
  c.fill();
  c.restore();
}

// The rusty key: an old iron key, orange with rust at the teeth.
export function rustyKey(c, x, y, s = 1) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.strokeStyle = '#7a4a28';
  c.lineWidth = 4;
  c.beginPath();
  c.arc(-6, 0, 7, 0, Math.PI * 2);
  c.stroke();
  c.beginPath();
  c.moveTo(1, 0);
  c.lineTo(16, 0);
  c.stroke();
  c.beginPath();
  c.moveTo(12, 0);
  c.lineTo(12, 6);
  c.moveTo(16, 0);
  c.lineTo(16, 6);
  c.stroke();
  c.fillStyle = '#a86a3a';
  c.fillRect(10, -2, 3, 3);
  c.fillRect(14, -2, 3, 3);
  c.restore();
}

// The icon for an inventory slot: the item's own drawing, centred.
export function itemIcon(c, id, x, y, s = 1) {
  if (id === 'oilcan') oilCan(c, x, y, s);
  else if (id === 'crank') crankHandle(c, x, y, s);
  else if (id === 'key') brassKey(c, x, y, s);
  else if (id === 'matches') matches(c, x, y, s);
  else if (id === 'cloth') lensCloth(c, x, y, s);
  else if (id === 'wick') wick(c, x, y, s);
  else if (id === 'prism') prism(c, x, y, s);
  else if (id === 'rustykey') rustyKey(c, x, y, s);
}
