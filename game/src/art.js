// Every picture in the game is painted here, in code: no image files.
// One job: the dusk cliff, the cottage, the jetty, the lamp room, the dawn,
// and the people and animals who live in them. All drawing is plain canvas 2D.
import { VIEW, PALETTE } from './config.js';
import { mulberry32 } from './random.js';

const STAR_SEED = mulberry32(7);
const STARS = [];
for (let i = 0; i < 90; i += 1) {
  STARS.push({ x: STAR_SEED() * VIEW.width, y: STAR_SEED() * 300, r: 0.6 + STAR_SEED() * 1.4, tw: STAR_SEED() * 6.28 });
}

function linearGradient(ctx, x0, y0, x1, y1, stops) {
  const gradient = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [offset, color] of stops) gradient.addColorStop(offset, color);
  return gradient;
}

function radialGlow(ctx, x, y, radius, color, alpha) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = gradient;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  ctx.restore();
}

function paintStars(ctx, time) {
  ctx.save();
  for (const star of STARS) {
    ctx.globalAlpha = 0.35 + 0.4 * Math.abs(Math.sin(time * 0.6 + star.tw));
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function paintSea(ctx, time, horizonY, bottomY, shipX, shipY, shipScale, shipTilt, lit, sunScale = 1) {
  ctx.fillStyle = linearGradient(ctx, 0, horizonY, 0, bottomY, [
    [0, PALETTE.seaLight],
    [1, PALETTE.seaDeep],
  ]);
  ctx.fillRect(0, horizonY, VIEW.width, bottomY - horizonY);
  // The last light of the sun, a road of gold on the water.
  ctx.save();
  ctx.globalAlpha = lit ? 0.25 : 0.5;
  ctx.fillStyle = PALETTE.horizonGlow;
  for (let row = 0; row < 5; row += 1) {
    const y = horizonY + 8 + row * 16;
    const wobble = Math.sin(time * 0.9 + row * 1.7) * 14;
    const width = (80 + row * 40) * sunScale;
    ctx.fillRect(300 - width / 2 + wobble, y, width, 4);
  }
  ctx.restore();
  // Rolling waves, drawn as long sine strokes.
  ctx.save();
  ctx.strokeStyle = 'rgba(180, 210, 240, 0.35)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row += 1) {
    const y = horizonY + 26 + row * 22;
    ctx.beginPath();
    for (let x = 0; x <= VIEW.width; x += 16) {
      const wave = Math.sin(x * 0.02 + time * 1.1 + row * 2.1) * 5;
      if (x === 0) ctx.moveTo(x, y + wave);
      else ctx.lineTo(x, y + wave);
    }
    ctx.stroke();
  }
  ctx.restore();
  drawShip(ctx, shipX, shipY, shipScale, shipTilt);
}

export function drawShip(ctx, x, y, scale, tilt) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#14101f';
  // Hull with a high bow and stern, the way the old coasters are built.
  ctx.beginPath();
  ctx.moveTo(-58, 0);
  ctx.lineTo(58, 0);
  ctx.lineTo(44, 16);
  ctx.lineTo(-44, 16);
  ctx.closePath();
  ctx.fill();
  // Two masts and their sails, dark against the sunset.
  ctx.fillRect(-34, -52, 4, 54);
  ctx.fillRect(22, -44, 4, 46);
  ctx.beginPath();
  ctx.moveTo(-30, -50);
  ctx.lineTo(-30, -8);
  ctx.lineTo(-58, -8);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(26, -42);
  ctx.lineTo(26, -8);
  ctx.lineTo(52, -8);
  ctx.closePath();
  ctx.fill();
  // A single lamp on the stern, the ship's own small light.
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(48, -6, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function paintGull(ctx, x, y, time, scale = 1) {
  const flap = Math.sin(time * 6 + x * 0.05) * 6;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = '#e8e4da';
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-12, 0);
  ctx.quadraticCurveTo(-5, -6 - flap, 0, 0);
  ctx.quadraticCurveTo(5, -6 - flap, 12, 0);
  ctx.stroke();
  ctx.restore();
}

// ---- The cliff outside the lighthouse, at dusk ----
export function paintCliff(ctx, time, shipProgressValue, lampLit, beamAngle) {
  ctx.fillStyle = linearGradient(ctx, 0, 0, 0, 340, [
    [0, PALETTE.skyTop],
    [0.55, PALETTE.skyMid],
    [0.85, PALETTE.skyLow],
    [1, PALETTE.horizonGlow],
  ]);
  ctx.fillRect(0, 0, VIEW.width, 340);
  paintStars(ctx, time);
  // The sun has just gone down: its glow still sits on the horizon.
  radialGlow(ctx, 300, 340, 260, '#f2a65a', 0.75);
  radialGlow(ctx, 300, 340, 120, '#ffe1a0', 0.8);

  const shipX = 1080 - shipProgressValue * 460;
  const shipY = 348 - shipProgressValue * 6;
  paintSea(ctx, time, 340, 460, shipX, shipY, 0.85, Math.sin(time * 0.8) * 0.03, lampLit);

  // The gull that lives on the cliff, circling the lamp.
  const gullX = 640 + Math.sin(time * 0.25) * 420;
  const gullY = 150 + Math.sin(time * 0.7) * 40;
  paintGull(ctx, gullX, gullY, time, 1.1);

  // The cliff top: dark earth, a worn path, tufts of grass.
  ctx.fillStyle = linearGradient(ctx, 0, 460, 0, VIEW.height, [
    [0, PALETTE.cliffLight],
    [1, PALETTE.cliffDark],
  ]);
  ctx.fillRect(0, 460, VIEW.width, 260);
  ctx.fillStyle = 'rgba(242, 194, 48, 0.16)';
  ctx.beginPath();
  ctx.moveTo(560, 720);
  ctx.lineTo(660, 460);
  ctx.lineTo(760, 460);
  ctx.lineTo(860, 720);
  ctx.closePath();
  ctx.fill();
  const grassSeed = mulberry32(21);
  ctx.strokeStyle = '#6d7a52';
  ctx.lineWidth = 2;
  for (let i = 0; i < 46; i += 1) {
    const x = grassSeed() * VIEW.width;
    const y = 466 + grassSeed() * 150;
    const h = 8 + grassSeed() * 10;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 3, y - h);
    ctx.moveTo(x + 3, y);
    ctx.lineTo(x + 5, y - h * 0.8);
    ctx.stroke();
  }
  // Rocks at the cliff's edge, right and left.
  ctx.fillStyle = '#1b1826';
  ctx.beginPath();
  ctx.moveTo(1150, 720);
  ctx.lineTo(1200, 600);
  ctx.lineTo(1280, 620);
  ctx.lineTo(1280, 720);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, 720);
  ctx.lineTo(0, 640);
  ctx.lineTo(70, 600);
  ctx.lineTo(130, 720);
  ctx.closePath();
  ctx.fill();

  paintCottageExterior(ctx, time);
  paintLighthouse(ctx, time, lampLit, beamAngle);
  paintJettySteps(ctx, time);
}

// Wooden steps down to the jetty, worn smooth by forty years of boots.
function paintJettySteps(ctx, time) {
  ctx.save();
  ctx.fillStyle = PALETTE.jettyWood;
  for (let i = 0; i < 4; i += 1) {
    const y = 470 + i * 26;
    ctx.fillRect(52 + i * 6, y, 128 - i * 12, 12);
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(52 + i * 6, y + 10, 128 - i * 12, 2);
    ctx.fillStyle = PALETTE.jettyWood;
  }
  // A rope handrail, sagging between two posts.
  ctx.strokeStyle = '#c9b48a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(60, 470);
  ctx.quadraticCurveTo(120, 500, 180, 540);
  ctx.stroke();
  ctx.fillStyle = PALETTE.jettyWoodDark;
  ctx.fillRect(56, 452, 10, 40);
  ctx.fillRect(176, 522, 10, 40);
  // A small sign nailed to the top post: JETTY, in Tam's hand.
  ctx.fillStyle = '#e8dcc3';
  ctx.fillRect(8, 428, 66, 22);
  ctx.fillStyle = '#2e1d12';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('JETTY', 41, 444);
  ctx.textAlign = 'left';
  ctx.restore();
  void time;
}

function paintCottageExterior(ctx, time) {
  // Tam's cottage, stone walls and a thatch roof, one window lit warm.
  ctx.save();
  ctx.translate(90, -100);
  ctx.fillStyle = '#8a7a68';
  ctx.fillRect(0, 400, 240, 160);
  ctx.fillStyle = '#6e5a44';
  for (let row = 0; row < 4; row += 1) {
    ctx.fillRect(0, 408 + row * 40, 240, 3);
  }
  // Thatch roof.
  ctx.fillStyle = '#a8843f';
  ctx.beginPath();
  ctx.moveTo(-20, 404);
  ctx.lineTo(120, 330);
  ctx.lineTo(260, 404);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(60, 40, 20, 0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i += 1) {
    ctx.beginPath();
    ctx.moveTo(10 + i * 24, 396 - i * 3);
    ctx.lineTo(30 + i * 22, 352 - i * 2);
    ctx.stroke();
  }
  // Chimney with a lazy ribbon of smoke.
  ctx.fillStyle = '#5d4a3a';
  ctx.fillRect(196, 330, 26, 60);
  ctx.strokeStyle = 'rgba(230, 230, 230, 0.35)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(209, 328);
  ctx.bezierCurveTo(200, 300, 224, 288, 210, 258 + Math.sin(time * 0.8) * 6);
  ctx.stroke();
  // The lit window: supper is on, the lamp is low.
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(28, 440, 62, 62);
  radialGlow(ctx, 59, 471, 70, '#ffb85c', 0.55);
  ctx.fillStyle = '#ffcf7d';
  ctx.fillRect(34, 446, 50, 50);
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(59, 446);
  ctx.lineTo(59, 496);
  ctx.moveTo(34, 471);
  ctx.lineTo(84, 471);
  ctx.stroke();
  // The cottage door, with a brass handle that catches the light.
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(150, 430, 66, 130);
  ctx.fillStyle = '#c9973f';
  ctx.beginPath();
  ctx.arc(204, 496, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function paintLighthouse(ctx, time, lampLit, beamAngle) {
  ctx.save();
  ctx.translate(950, 0);
  // The tower: cream stone with three red bands, the focal point of the scene.
  ctx.fillStyle = '#e8dcc3';
  ctx.beginPath();
  ctx.moveTo(-52, 460);
  ctx.lineTo(-38, 170);
  ctx.lineTo(38, 170);
  ctx.lineTo(52, 460);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#b0413e';
  ctx.fillRect(-46, 280, 92, 46);
  ctx.fillRect(-42, 390, 84, 46);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(8, 170, 44, 290);
  // The gallery and the lamp room.
  ctx.fillStyle = '#2c2c38';
  ctx.fillRect(-58, 150, 116, 22);
  ctx.strokeStyle = '#1c1c26';
  ctx.lineWidth = 3;
  for (let x = -52; x <= 52; x += 13) {
    ctx.beginPath();
    ctx.moveTo(x, 150);
    ctx.lineTo(x, 128);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(-58, 128);
  ctx.lineTo(58, 128);
  ctx.stroke();
  // The lamp itself: dark glass at dusk, blazing when lit.
  if (lampLit) {
    radialGlow(ctx, 0, 96, 150, '#ffd98a', 0.95);
    ctx.fillStyle = '#ffe9b0';
  } else {
    ctx.fillStyle = '#232733';
  }
  ctx.fillRect(-34, 62, 68, 66);
  ctx.strokeStyle = '#c9973f';
  ctx.lineWidth = 4;
  ctx.strokeRect(-34, 62, 68, 66);
  ctx.beginPath();
  ctx.moveTo(-34, 95);
  ctx.lineTo(34, 95);
  ctx.stroke();
  ctx.fillStyle = '#2c2c38';
  ctx.beginPath();
  ctx.moveTo(-44, 62);
  ctx.lineTo(0, 34);
  ctx.lineTo(44, 62);
  ctx.closePath();
  ctx.fill();
  // The door at the foot of the tower.
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(-26, 378, 52, 82);
  ctx.fillStyle = '#c9973f';
  ctx.beginPath();
  ctx.arc(16, 420, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // The beam, sweeping the sea when the lamp is lit.
  if (lampLit) {
    ctx.save();
    ctx.translate(950, 96);
    ctx.rotate(beamAngle);
    const beam = ctx.createLinearGradient(0, 0, 640, 0);
    beam.addColorStop(0, 'rgba(255, 225, 150, 0.55)');
    beam.addColorStop(1, 'rgba(255, 225, 150, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(640, -90);
    ctx.lineTo(640, 90);
    ctx.lineTo(0, 14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  void time;
}

// ---- The cottage interior, warm lamplight ----
export function paintCottage(ctx, time, catOnBench, lampLit, hasCrank, hasOil) {
  ctx.fillStyle = linearGradient(ctx, 0, 0, 0, VIEW.height, [
    [0, '#6b4a33'],
    [0.7, '#54382a'],
    [1, '#4a3423'],
  ]);
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // Wooden beams across the ceiling.
  ctx.fillStyle = '#33221663';
  ctx.fillRect(0, 0, VIEW.width, 26);
  ctx.fillStyle = '#2e1d12';
  ctx.fillRect(0, 90, VIEW.width, 14);
  for (const x of [220, 620, 1020]) {
    ctx.fillRect(x, 0, 18, 104);
  }
  // Floor planks.
  ctx.fillStyle = '#4a3423';
  ctx.fillRect(0, 460, VIEW.width, 260);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let y = 490; y < VIEW.height; y += 30) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW.width, y);
    ctx.stroke();
  }
  // The window: dusk sea and the lighthouse outside.
  ctx.save();
  ctx.translate(950, 110);
  ctx.fillStyle = '#2e1d12';
  ctx.fillRect(-6, -6, 252, 222);
  ctx.fillStyle = linearGradient(ctx, 0, 0, 0, 210, [
    [0, '#3b3a6e'],
    [0.7, '#c96f3f'],
    [1, '#2c4a6e'],
  ]);
  ctx.fillRect(0, 0, 240, 210);
  ctx.fillStyle = '#16233f';
  ctx.fillRect(0, 150, 240, 60);
  ctx.fillStyle = '#e8dcc3';
  ctx.fillRect(96, 30, 26, 120);
  ctx.fillStyle = '#b0413e';
  ctx.fillRect(96, 70, 26, 18);
  ctx.fillStyle = lampLit ? '#ffe9b0' : '#232733';
  ctx.fillRect(92, 12, 34, 20);
  if (lampLit) radialGlow(ctx, 109, 22, 60, '#ffd98a', 0.8);
  ctx.strokeStyle = '#2e1d12';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(120, 0);
  ctx.lineTo(120, 210);
  ctx.moveTo(0, 105);
  ctx.lineTo(240, 105);
  ctx.stroke();
  ctx.restore();

  // The shelf with the oil can, jars and a spare wick.
  ctx.fillStyle = '#2e1d12';
  ctx.fillRect(110, 250, 320, 14);
  ctx.fillStyle = '#c9973f';
  ctx.fillRect(150, 196, 20, 54);
  ctx.fillStyle = '#7a9a6d';
  ctx.fillRect(196, 206, 34, 44);
  ctx.fillStyle = '#8a6d4d';
  ctx.fillRect(256, 214, 28, 36);
  if (!hasOil) drawOilCan(ctx, 330, 250, 1);
  // A framed chart of the coast on the wall.
  ctx.fillStyle = '#e8dcc3';
  ctx.fillRect(500, 150, 150, 110);
  ctx.strokeStyle = '#2e1d12';
  ctx.lineWidth = 5;
  ctx.strokeRect(500, 150, 150, 110);
  ctx.strokeStyle = '#3f6d8e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(510, 240);
  ctx.bezierCurveTo(560, 200, 600, 230, 640, 190);
  ctx.stroke();
  ctx.fillStyle = '#b0413e';
  ctx.beginPath();
  ctx.arc(632, 186, 5, 0, Math.PI * 2);
  ctx.fill();

  // Tam's oilskin coat, hanging on its peg by the door.
  ctx.fillStyle = '#c9973f';
  ctx.beginPath();
  ctx.arc(245, 296, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a5a52';
  ctx.beginPath();
  ctx.moveTo(228, 306);
  ctx.lineTo(262, 306);
  ctx.lineTo(276, 420);
  ctx.lineTo(214, 420);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2e4a44';
  ctx.fillRect(214, 414, 62, 8);
  ctx.fillStyle = '#3a5a52';
  ctx.beginPath();
  ctx.ellipse(245, 292, 22, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // The workbench, where the crank handle waits under the cat's watch.
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(470, 400, 380, 22);
  ctx.fillStyle = '#332216';
  ctx.fillRect(486, 422, 18, 38);
  ctx.fillRect(816, 422, 18, 38);
  ctx.strokeStyle = '#c9973f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(520, 400);
  ctx.lineTo(520, 370);
  ctx.moveTo(800, 400);
  ctx.lineTo(800, 376);
  ctx.stroke();
  if (!catOnBench && !hasCrank) drawCrankHandle(ctx, 640, 400, 1);
  // Tools hung above the bench.
  ctx.strokeStyle = '#8a8a92';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(560, 300);
  ctx.lineTo(560, 340);
  ctx.moveTo(600, 300);
  ctx.lineTo(600, 336);
  ctx.stroke();

  // The rug, and the cat who owns it.
  ctx.fillStyle = '#7a2e2e';
  ctx.beginPath();
  ctx.ellipse(640, 445, 220, 40, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f2c230';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(640, 445, 190, 30, 0, 0, Math.PI * 2);
  ctx.stroke();
  if (catOnBench) drawCat(ctx, 640, 398, time, 'sit');
  else drawCat(ctx, 640, 445, time, 'sleep');

  // The door back to the cliff, and the mat that hides the key.
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(60, 260, 110, 200);
  ctx.fillStyle = '#c9973f';
  ctx.beginPath();
  ctx.arc(152, 410, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5d4a3a';
  ctx.fillRect(56, 446, 130, 18);
  ctx.strokeStyle = 'rgba(242, 194, 48, 0.5)';
  ctx.lineWidth = 2;
  ctx.strokeRect(56, 446, 130, 18);

  // The stove and its kettle, ticking as it cools.
  ctx.fillStyle = '#22222c';
  ctx.fillRect(1080, 380, 130, 80);
  ctx.fillStyle = '#c9973f';
  ctx.beginPath();
  ctx.arc(1145, 370, 22, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#8a8a92';
  ctx.fillRect(1130, 346, 30, 12);

  // The wall clock, stopped at the hour the lamp went out.
  ctx.fillStyle = '#f2ead8';
  ctx.beginPath();
  ctx.arc(880, 180, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2e1d12';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(880, 180, 26, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(880, 180);
  ctx.lineTo(880, 162);
  ctx.moveTo(880, 180);
  ctx.lineTo(896, 186);
  ctx.stroke();
  radialGlow(ctx, 640, 60, 420, '#ffb85c', 0.16);

  // The hanging lamp, the heart of the room's light.
  ctx.strokeStyle = '#1c1c26';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(640, 0);
  ctx.lineTo(640, 60);
  ctx.stroke();
  ctx.fillStyle = '#2c2c38';
  ctx.beginPath();
  ctx.moveTo(610, 60);
  ctx.lineTo(670, 60);
  ctx.lineTo(652, 92);
  ctx.lineTo(628, 92);
  ctx.closePath();
  ctx.fill();
  radialGlow(ctx, 640, 96, 130, '#ffcf7d', 0.5);
  ctx.fillStyle = '#ffe9b0';
  ctx.beginPath();
  ctx.arc(640, 92, 12, 0, Math.PI * 2);
  ctx.fill();
}

// ---- The jetty, down the wooden steps from the cliff ----
// The cellar under the cottage: stone walls, a shaft of light from the
// trapdoor above, a barrel, a locked chest, and one slow, patient drip.
export function paintCellar(ctx, time, chestOpen, hasPrism, hasRustyKey) {
  // Stone walls, cool and dark, and a floor of worn slabs.
  ctx.fillStyle = PALETTE.cellarWall;
  ctx.fillRect(0, 0, VIEW.width, 470);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  for (let row = 0; row < 5; row += 1) {
    for (let col = 0; col < 9; col += 1) {
      const bx = col * 150 + (row % 2 === 0 ? 0 : 75);
      ctx.fillRect(bx, 40 + row * 80, 140, 4);
    }
  }
  ctx.fillStyle = PALETTE.cellarFloor;
  ctx.fillRect(0, 470, VIEW.width, 250);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
  for (let i = 0; i < 8; i += 1) {
    ctx.fillRect(120 + i * 150, 470 + (i % 3) * 60, 130, 3);
  }
  // The shaft of lamplight falling from the trapdoor above.
  ctx.fillStyle = 'rgba(255, 217, 138, 0.10)';
  ctx.beginPath();
  ctx.moveTo(480, 0);
  ctx.lineTo(620, 0);
  ctx.lineTo(700, 470);
  ctx.lineTo(400, 470);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 217, 138, 0.16)';
  ctx.beginPath();
  ctx.ellipse(550, 470, 150, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  // The cobweb in the top-right corner, strung between two beams.
  ctx.strokeStyle = 'rgba(220, 220, 230, 0.35)';
  ctx.lineWidth = 1.5;
  for (let r = 1; r <= 4; r += 1) {
    ctx.beginPath();
    ctx.arc(1150, 110, r * 26, Math.PI / 2, Math.PI);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(1150, 110);
  ctx.lineTo(1040, 110);
  ctx.moveTo(1150, 110);
  ctx.lineTo(1150, 220);
  ctx.moveTo(1150, 110);
  ctx.lineTo(1075, 185);
  ctx.stroke();

  // The drip from the ceiling, falling slow as a clock, into its puddle.
  const dropY = 80 + ((time * 45) % 360);
  ctx.fillStyle = 'rgba(180, 210, 235, 0.8)';
  ctx.beginPath();
  ctx.arc(925, dropY, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(180, 210, 235, 0.35)';
  ctx.lineWidth = 2;
  const ripple = ((time * 45) % 360) / 360;
  ctx.beginPath();
  ctx.ellipse(925, 472, 14 + ripple * 40, 5 + ripple * 8, 0, 0, Math.PI * 2);
  ctx.stroke();

  // The barrel: oak staves, iron hoops, and — until Wren finds it — the
  // rusty key resting on its lid, glinting in the trapdoor light.
  ctx.save();
  ctx.translate(235, 400);
  ctx.fillStyle = '#6b4a2f';
  ctx.beginPath();
  ctx.moveTo(-70, -60);
  ctx.quadraticCurveTo(-82, 0, -70, 60);
  ctx.lineTo(70, 60);
  ctx.quadraticCurveTo(82, 0, 70, -60);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 3;
  for (const sx of [-40, 0, 40]) {
    ctx.beginPath();
    ctx.moveTo(sx, -62);
    ctx.quadraticCurveTo(sx + 6, 0, sx, 62);
    ctx.stroke();
  }
  ctx.strokeStyle = '#4a4a52';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-76, -38);
  ctx.quadraticCurveTo(0, -28, 76, -38);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-80, 38);
  ctx.quadraticCurveTo(0, 48, 80, 38);
  ctx.stroke();
  if (!hasRustyKey) {
    drawRustyKey(ctx, 0, -68, 0.8);
    const glint = 0.5 + 0.5 * Math.sin(time * 3);
    radialGlow(ctx, 0, -68, 22, '#ffd98a', glint * 0.5);
  }
  ctx.restore();

  // The chest: brass-banded and locked while shut; open, its lid thrown back
  // and the spare prism inside until Wren takes it.
  ctx.save();
  ctx.translate(635, 400);
  if (chestOpen) {
    ctx.fillStyle = '#4a3220';
    ctx.save();
    ctx.translate(-90, -70);
    ctx.rotate(-0.9);
    ctx.fillRect(0, -30, 180, 30);
    ctx.restore();
    ctx.fillStyle = '#2a1c10';
    ctx.fillRect(-90, -70, 180, 70);
    if (!hasPrism) {
      drawPrism(ctx, 0, -40, 1.1);
      const glint = 0.5 + 0.5 * Math.sin(time * 3);
      radialGlow(ctx, 0, -40, 30, '#c8e1ff', glint * 0.6);
    }
  } else {
    ctx.fillStyle = '#5a3d2b';
    ctx.fillRect(-90, -70, 180, 70);
    ctx.fillStyle = '#4a3220';
    ctx.beginPath();
    ctx.ellipse(0, -70, 90, 26, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#c9973f';
    ctx.fillRect(-8, -48, 16, 26);
    ctx.beginPath();
    ctx.arc(0, -30, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#1c1c26';
    ctx.fill();
    ctx.strokeStyle = '#c9973f';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-60, -72);
    ctx.lineTo(-60, 0);
    ctx.moveTo(60, -72);
    ctx.lineTo(60, 0);
    ctx.stroke();
  }
  ctx.restore();

  // A jar and a coiled rope, because a keeper's cellar is never empty.
  ctx.fillStyle = '#3f4a3a';
  ctx.beginPath();
  ctx.ellipse(120, 445, 26, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a5a44';
  ctx.beginPath();
  ctx.ellipse(1120, 445, 30, 22, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function paintJetty(ctx, time, shipProgressValue, lampLit, hasWick, beamAngle, flagsAnswered) {
  ctx.fillStyle = linearGradient(ctx, 0, 0, 0, 300, [
    [0, PALETTE.skyTop],
    [0.55, PALETTE.skyMid],
    [0.85, PALETTE.skyLow],
    [1, PALETTE.horizonGlow],
  ]);
  ctx.fillRect(0, 0, VIEW.width, 300);
  paintStars(ctx, time);
  radialGlow(ctx, 300, 300, 240, '#f2a65a', 0.7);

  const shipX = 1080 - shipProgressValue * 460;
  const shipY = 320 - shipProgressValue * 6;
  paintSea(ctx, time, 300, 470, shipX, shipY, 1.0, Math.sin(time * 0.8) * 0.03, lampLit, 0.55);

  // The lighthouse, small and far away up on its cliff, still dark.
  ctx.save();
  ctx.translate(1180, 0);
  ctx.fillStyle = '#c9bda2';
  ctx.beginPath();
  ctx.moveTo(-26, 300);
  ctx.lineTo(-18, 190);
  ctx.lineTo(18, 190);
  ctx.lineTo(26, 300);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8e3a36';
  ctx.fillRect(-22, 230, 44, 20);
  ctx.fillStyle = lampLit ? '#ffe9b0' : '#232733';
  ctx.fillRect(-14, 168, 28, 22);
  if (lampLit) radialGlow(ctx, 0, 179, 60, '#ffd98a', 0.8);
  ctx.restore();
  if (lampLit) {
    ctx.save();
    ctx.translate(1180, 179);
    ctx.rotate(beamAngle);
    const beam = ctx.createLinearGradient(0, 0, 500, 0);
    beam.addColorStop(0, 'rgba(255, 225, 150, 0.4)');
    beam.addColorStop(1, 'rgba(255, 225, 150, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(500, -70);
    ctx.lineTo(500, 70);
    ctx.lineTo(0, 10);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // The flagpole at the cliff's edge, and the ship's answering lamp.
  ctx.save();
  ctx.strokeStyle = '#8a6d2f';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(1210, 180);
  ctx.lineTo(1210, 460);
  ctx.stroke();
  ctx.fillStyle = '#c9973f';
  ctx.beginPath();
  ctx.arc(1210, 176, 6, 0, Math.PI * 2);
  ctx.fill();
  if (flagsAnswered) {
    // The green flag, flying: the ship answers with its own lamp.
    const wave = Math.sin(time * 4) * 4;
    ctx.fillStyle = PALETTE.flagGreen;
    ctx.beginPath();
    ctx.moveTo(1210, 182);
    ctx.lineTo(1256, 194 + wave);
    ctx.lineTo(1210, 208);
    ctx.closePath();
    ctx.fill();
    const blink = 0.45 + 0.55 * Math.sin(time * 3);
    radialGlow(ctx, shipX - 12, shipY - 16, 18, '#ffd98a', blink * 0.8);
  } else {
    // Furled at the foot of the pole, waiting for a reason to fly.
    ctx.fillStyle = '#3d5a33';
    ctx.beginPath();
    ctx.ellipse(1210, 448, 14, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // The cliff edge behind the jetty, where the steps come down.
  ctx.fillStyle = '#23202e';
  ctx.beginPath();
  ctx.moveTo(0, 300);
  ctx.lineTo(0, 470);
  ctx.lineTo(210, 470);
  ctx.lineTo(150, 300);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.jettyWood;
  for (let i = 0; i < 4; i += 1) {
    const y = 380 + i * 22;
    ctx.fillRect(60 + i * 8, y, 120 - i * 10, 10);
  }

  // The deck: planks running out over the water, posts and a sagging rope rail.
  ctx.fillStyle = linearGradient(ctx, 0, 470, 0, VIEW.height, [
    [0, PALETTE.jettyWood],
    [1, PALETTE.jettyWoodDark],
  ]);
  ctx.fillRect(0, 470, VIEW.width, 250);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 2;
  for (let y = 500; y < VIEW.height; y += 36) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW.width, y);
    ctx.stroke();
  }
  for (let x = 90; x < VIEW.width; x += 180) {
    ctx.beginPath();
    ctx.moveTo(x, 470);
    ctx.lineTo(x - 30, 720);
    ctx.stroke();
  }
  // Posts along the far edge, rope between them.
  ctx.fillStyle = PALETTE.jettyWoodDark;
  for (const x of [120, 420, 720, 1020, 1240]) {
    ctx.fillRect(x - 6, 420, 12, 52);
  }
  ctx.strokeStyle = '#c9b48a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(120, 428);
  ctx.quadraticCurveTo(270, 452, 420, 428);
  ctx.quadraticCurveTo(570, 452, 720, 428);
  ctx.quadraticCurveTo(870, 452, 1020, 428);
  ctx.quadraticCurveTo(1130, 452, 1240, 428);
  ctx.stroke();

  // The tackle box, where the spare wick lives, sitting on the deck's edge.
  ctx.save();
  ctx.translate(620, 428);
  ctx.fillStyle = '#3a5a52';
  ctx.fillRect(-60, -34, 120, 64);
  ctx.fillStyle = '#2e4a44';
  ctx.fillRect(-60, -34, 120, 12);
  ctx.fillStyle = '#c9973f';
  ctx.fillRect(-10, -44, 20, 12);
  ctx.fillStyle = '#f2c230';
  ctx.beginPath();
  ctx.arc(44, -2, 6, 0, Math.PI * 2);
  ctx.fill();
  if (!hasWick) {
    // The spare wick, coiled white, on top of the box.
    ctx.strokeStyle = '#f2ead8';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, -44, 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -44, 6, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // The rowboat, moored alongside in the water, bobbing on the swell.
  const bob = Math.sin(time * 1.1) * 4;
  ctx.save();
  ctx.translate(800, 424 + bob);
  ctx.fillStyle = '#5d3a1a';
  ctx.beginPath();
  ctx.moveTo(-100, 0);
  ctx.lineTo(100, 0);
  ctx.lineTo(78, 34);
  ctx.lineTo(-78, 34);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7a4a22';
  ctx.fillRect(-100, -4, 200, 8);
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(-70, 6, 140, 8);
  ctx.fillRect(-30, 6, 12, 22);
  ctx.fillRect(18, 6, 12, 22);
  // Oars shipped inside, and a rope to the jetty post.
  ctx.strokeStyle = '#c9b48a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-80, -2);
  ctx.lineTo(-40, -26);
  ctx.moveTo(80, -2);
  ctx.lineTo(40, -26);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-100, 10);
  ctx.quadraticCurveTo(-160, -10, -180, -40);
  ctx.stroke();
  ctx.restore();

  // The coil of rope, salt-stiff and smelling of tar.
  ctx.save();
  ctx.translate(345, 440);
  ctx.strokeStyle = '#c9b48a';
  ctx.lineWidth = 6;
  for (const r of [26, 18, 10]) {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // Tam's brass telescope, on its tripod at the jetty's end.
  ctx.save();
  ctx.translate(1045, 380);
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-24, 80);
  ctx.moveTo(0, 0);
  ctx.lineTo(24, 80);
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 80);
  ctx.stroke();
  ctx.fillStyle = '#c9973f';
  ctx.save();
  ctx.rotate(-0.28);
  ctx.fillRect(-46, -12, 92, 22);
  ctx.fillStyle = '#8a6d2f';
  ctx.fillRect(38, -14, 14, 26);
  ctx.fillStyle = '#2c4a6e';
  ctx.beginPath();
  ctx.arc(-48, -1, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.restore();

  // A gull on a post, watching the sea the way Tam watches the lamp.
  ctx.fillStyle = PALETTE.jettyWoodDark;
  ctx.fillRect(1150, 300, 12, 90);
  paintGull(ctx, 1156, 292, time, 1.0);
  ctx.strokeStyle = '#e8e4da';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(1144, 292);
  ctx.lineTo(1168, 292);
  ctx.stroke();

  // Two gulls circling over the water.
  paintGull(ctx, 420 + Math.sin(time * 0.4) * 60, 180 + Math.sin(time * 0.9) * 20, time, 0.9);
  paintGull(ctx, 700 + Math.sin(time * 0.3 + 2) * 50, 140 + Math.sin(time * 0.7) * 16, time + 2, 0.8);
}

// ---- The lamp room, at the top of the tower ----
export function paintLampRoom(ctx, time, lampOiled, lampCleaned, wickFitted, prismFitted, lampLit, lampRaised, beamAngle, shipProgressValue, crankAttached) {
  ctx.fillStyle = linearGradient(ctx, 0, 0, 0, VIEW.height, [
    [0, '#1d2b3a'],
    [0.6, '#24384a'],
    [1, '#1a2530'],
  ]);
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // Round-arched windows on both sides, the sea beyond.
  for (const wx of [90, 1010]) {
    ctx.save();
    ctx.translate(wx, 120);
    ctx.fillStyle = '#101820';
    ctx.beginPath();
    ctx.moveTo(0, 220);
    ctx.lineTo(0, 60);
    ctx.quadraticCurveTo(85, -30, 170, 60);
    ctx.lineTo(170, 220);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = linearGradient(ctx, 0, 0, 0, 220, [
      [0, '#3b3a6e'],
      [0.75, '#c96f3f'],
      [1, '#16233f'],
    ]);
    ctx.beginPath();
    ctx.moveTo(8, 212);
    ctx.lineTo(8, 64);
    ctx.quadraticCurveTo(85, -16, 162, 64);
    ctx.lineTo(162, 212);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#16233f';
    ctx.fillRect(8, 160, 154, 52);
    const shipX = 30 + shipProgressValue * 90;
    ctx.save();
    ctx.translate(shipX, 150);
    ctx.scale(0.32, 0.32);
    drawShip(ctx, 0, 0, 1, 0);
    ctx.restore();
    ctx.strokeStyle = '#101820';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(85, -8);
    ctx.lineTo(85, 212);
    ctx.moveTo(8, 110);
    ctx.lineTo(162, 110);
    ctx.stroke();
    ctx.restore();
  }
  // Brass rails and rivets around the room.
  ctx.fillStyle = '#c9973f';
  ctx.fillRect(0, 330, VIEW.width, 8);
  ctx.fillStyle = '#8a6d2f';
  for (let x = 40; x < VIEW.width; x += 80) {
    ctx.beginPath();
    ctx.arc(x, 334, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Floor: dark iron plates.
  ctx.fillStyle = '#232b33';
  ctx.fillRect(0, 460, VIEW.width, 260);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 2;
  for (let x = 0; x < VIEW.width; x += 120) {
    ctx.beginPath();
    ctx.moveTo(x, 460);
    ctx.lineTo(x, 720);
    ctx.stroke();
  }
  // The stairwell spiralling down, bottom left.
  ctx.fillStyle = '#141a20';
  ctx.fillRect(60, 380, 200, 80);
  ctx.fillStyle = '#2a323c';
  for (let i = 0; i < 4; i += 1) {
    ctx.fillRect(70 + i * 12, 446 - i * 14, 180 - i * 24, 10);
  }
  ctx.strokeStyle = '#c9973f';
  ctx.lineWidth = 3;
  ctx.strokeRect(60, 380, 200, 80);

  // The cupboard where the lens cloth lives.
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(330, 330, 130, 130);
  ctx.fillStyle = '#5d4028';
  ctx.fillRect(340, 340, 110, 60);
  ctx.fillRect(340, 405, 110, 55);
  ctx.fillStyle = '#c9973f';
  ctx.beginPath();
  ctx.arc(438, 372, 5, 0, Math.PI * 2);
  ctx.arc(438, 432, 5, 0, Math.PI * 2);
  ctx.fill();

  // The logbook on its lectern, forty years of dusk in Tam's hand.
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(505, 400, 14, 60);
  ctx.fillStyle = '#5d4028';
  ctx.beginPath();
  ctx.moveTo(470, 400);
  ctx.lineTo(560, 400);
  ctx.lineTo(548, 420);
  ctx.lineTo(482, 420);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f2ead8';
  ctx.beginPath();
  ctx.moveTo(478, 396);
  ctx.lineTo(512, 396);
  ctx.lineTo(512, 410);
  ctx.lineTo(478, 410);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(518, 396);
  ctx.lineTo(552, 396);
  ctx.lineTo(552, 410);
  ctx.lineTo(518, 410);
  ctx.closePath();
  ctx.fill();

  // The winch that raises the lamp into the lens.
  ctx.fillStyle = '#3a3a44';
  ctx.fillRect(1020, 400, 150, 60);
  ctx.fillStyle = '#c9973f';
  ctx.beginPath();
  ctx.arc(1095, 430, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a6d2f';
  ctx.beginPath();
  ctx.arc(1095, 430, 12, 0, Math.PI * 2);
  ctx.fill();
  if (crankAttached) drawCrankHandle(ctx, 1095, 430, 0.9);
  ctx.strokeStyle = '#8a8a92';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(1095, 396);
  ctx.lineTo(1095, 180);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(640, 180);
  ctx.lineTo(1095, 180);
  ctx.stroke();

  // The great lamp: a brass Fresnel lens, the biggest thing in the room.
  const lampY = lampRaised ? 130 : 210;
  if (lampLit) radialGlow(ctx, 640, lampY + 130, 260, '#ffd98a', 0.95);
  ctx.save();
  ctx.translate(640, lampY);
  ctx.fillStyle = '#8a6d2f';
  ctx.fillRect(-90, 230, 180, 26);
  ctx.fillRect(-12, 256, 24, 40);
  // The lens: rings of glass, dark when out, blazing when lit.
  ctx.fillStyle = lampLit ? '#ffe9b0' : '#1d2b3a';
  ctx.beginPath();
  ctx.ellipse(0, 120, 92, 130, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c9973f';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.ellipse(0, 120, 92, 130, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 3;
  for (const ry of [-70, -35, 0, 35, 70]) {
    ctx.beginPath();
    ctx.ellipse(0, 120, 92 * Math.cos(ry / 130), 130 - Math.abs(ry), 0, -1.2, 1.2);
    ctx.stroke();
  }
  // The wick: a burnt stump before the spare is fitted, a clean white cord after.
  if (lampOiled && !wickFitted) {
    ctx.fillStyle = '#14100c';
    ctx.fillRect(-4, 168, 8, 26);
  }
  if (wickFitted && !lampLit) {
    ctx.strokeStyle = '#f2ead8';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 196);
    ctx.lineTo(0, 168);
    ctx.stroke();
  }
  if (lampLit) {
    // The flame, dancing at the wick's tip.
    const flicker = Math.sin(time * 9) * 3;
    radialGlow(ctx, 0, 160, 46, '#ff9a3d', 0.85);
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath();
    ctx.moveTo(0, 132 + flicker);
    ctx.quadraticCurveTo(12, 152, 0, 170);
    ctx.quadraticCurveTo(-12, 152, 0, 132 + flicker);
    ctx.fill();
  }
  // The prism: a jagged crack across the lens until the spare is fitted,
  // and a bright faceted glint once it is.
  if (lampCleaned && !prismFitted) {
    ctx.strokeStyle = 'rgba(20, 20, 26, 0.85)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-46, 30);
    ctx.lineTo(-20, 70);
    ctx.lineTo(-34, 110);
    ctx.lineTo(-6, 140);
    ctx.lineTo(12, 180);
    ctx.lineTo(40, 210);
    ctx.stroke();
  }
  if (prismFitted) {
    ctx.fillStyle = lampLit ? 'rgba(255, 244, 200, 0.9)' : 'rgba(220, 235, 255, 0.55)';
    ctx.beginPath();
    ctx.moveTo(0, 66);
    ctx.lineTo(26, 120);
    ctx.lineTo(0, 174);
    ctx.lineTo(-26, 120);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, 66);
    ctx.lineTo(0, 174);
    ctx.moveTo(-26, 120);
    ctx.lineTo(26, 120);
    ctx.stroke();
  }
  // Oil and soot tell the lamp's story on its glass.
  if (lampOiled && !lampCleaned) {
    ctx.fillStyle = 'rgba(20, 16, 10, 0.55)';
    ctx.beginPath();
    ctx.ellipse(0, 190, 70, 50, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (lampOiled && lampCleaned) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.beginPath();
    ctx.ellipse(-30, 60, 40, 60, 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#c9973f';
  ctx.beginPath();
  ctx.moveTo(-100, -10);
  ctx.lineTo(100, -10);
  ctx.lineTo(70, -44);
  ctx.lineTo(-70, -44);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // The beam out of the windows when the lamp is raised and lit.
  if (lampLit && lampRaised) {
    ctx.save();
    ctx.translate(640, lampY + 120);
    ctx.rotate(beamAngle);
    const beam = ctx.createLinearGradient(0, 0, 700, 0);
    beam.addColorStop(0, 'rgba(255, 230, 160, 0.5)');
    beam.addColorStop(1, 'rgba(255, 230, 160, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -18);
    ctx.lineTo(700, -110);
    ctx.lineTo(700, 110);
    ctx.lineTo(0, 18);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

// ---- The dawn after the win ----
export function paintDawn(ctx, time) {
  ctx.fillStyle = linearGradient(ctx, 0, 0, 0, 460, [
    [0, '#7a5a8e'],
    [0.45, '#d97b5f'],
    [0.8, '#f2b25c'],
    [1, '#ffd98a'],
  ]);
  ctx.fillRect(0, 0, VIEW.width, 460);
  radialGlow(ctx, 640, 430, 320, '#fff3c0', 0.9);
  ctx.fillStyle = '#fff3c0';
  ctx.beginPath();
  ctx.arc(640, 440, 52, 0, Math.PI * 2);
  ctx.fill();
  // The sea, gold now, and the ship turning away from the rocks.
  ctx.fillStyle = linearGradient(ctx, 0, 440, 0, 560, [
    [0, '#e89a5a'],
    [1, '#3a5a7a'],
  ]);
  ctx.fillRect(0, 440, VIEW.width, 120);
  ctx.strokeStyle = 'rgba(255, 240, 200, 0.6)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 3; row += 1) {
    const y = 470 + row * 26;
    ctx.beginPath();
    for (let x = 0; x <= VIEW.width; x += 16) {
      const wave = Math.sin(x * 0.02 + time * 1.2 + row * 2) * 4;
      if (x === 0) ctx.moveTo(x, y + wave);
      else ctx.lineTo(x, y + wave);
    }
    ctx.stroke();
  }
  drawShip(ctx, 620 + Math.sin(time * 0.4) * 8, 452, 1.05, -0.06);
  // The lighthouse, its beam still sweeping, and the cliff in morning light.
  ctx.fillStyle = linearGradient(ctx, 0, 560, 0, VIEW.height, [
    [0, '#6d5a52'],
    [1, '#3a3230'],
  ]);
  ctx.fillRect(0, 560, VIEW.width, 160);
  ctx.save();
  ctx.translate(950, 0);
  ctx.fillStyle = '#f2e8d0';
  ctx.beginPath();
  ctx.moveTo(-52, 560);
  ctx.lineTo(-38, 170);
  ctx.lineTo(38, 170);
  ctx.lineTo(52, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c25a52';
  ctx.fillRect(-46, 300, 92, 46);
  ctx.fillRect(-42, 430, 84, 46);
  ctx.fillStyle = '#fff3c0';
  ctx.fillRect(-34, 62, 68, 66);
  ctx.fillStyle = '#2c2c38';
  ctx.beginPath();
  ctx.moveTo(-44, 62);
  ctx.lineTo(0, 34);
  ctx.lineTo(44, 62);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  radialGlow(ctx, 950, 96, 200, '#ffd98a', 0.7);
  ctx.save();
  ctx.translate(950, 96);
  ctx.rotate(-0.5 + Math.sin(time * 0.3) * 0.35);
  const beam = ctx.createLinearGradient(0, 0, 640, 0);
  beam.addColorStop(0, 'rgba(255, 240, 190, 0.6)');
  beam.addColorStop(1, 'rgba(255, 240, 190, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.lineTo(640, -90);
  ctx.lineTo(640, 90);
  ctx.lineTo(0, 14);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // Birds, heading home in the new light.
  for (let i = 0; i < 4; i += 1) {
    paintGull(ctx, 200 + i * 130 + Math.sin(time * 0.5 + i) * 30, 120 + i * 36, time + i, 0.9);
  }
}

// ---- The people and the cat ----
export function drawWren(ctx, x, y, facing, walking, walkPhase, carrying) {
  const bob = walking ? Math.abs(Math.sin(walkPhase)) * 3 : Math.sin(walkPhase * 0.4) * 1;
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(facing, 1);
  const legSwing = walking ? Math.sin(walkPhase) * 9 : 0;
  // Legs, stepping.
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -52);
  ctx.lineTo(-4 + legSwing, 0);
  ctx.moveTo(5, -52);
  ctx.lineTo(5 - legSwing, 0);
  ctx.stroke();
  // The yellow raincoat, Wren's silhouette.
  ctx.fillStyle = '#f2c230';
  ctx.beginPath();
  ctx.moveTo(-16, -52);
  ctx.lineTo(16, -52);
  ctx.lineTo(20, -6);
  ctx.lineTo(-20, -6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d9a91f';
  ctx.fillRect(-20, -12, 40, 6);
  // Arms, one swinging as she walks.
  ctx.strokeStyle = '#f2c230';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-14, -48);
  ctx.lineTo(-20, -22 + (walking ? Math.sin(walkPhase) * 5 : 0));
  ctx.moveTo(14, -48);
  ctx.lineTo(20, -22 - (walking ? Math.sin(walkPhase) * 5 : 0));
  ctx.stroke();
  // The red scarf, fluttering behind her.
  ctx.fillStyle = '#c0392b';
  const flutter = Math.sin(walkPhase * 1.3 + 1) * 4;
  ctx.beginPath();
  ctx.moveTo(-8, -62);
  ctx.lineTo(-30, -58 + flutter);
  ctx.lineTo(-28, -48 + flutter);
  ctx.lineTo(-6, -54);
  ctx.closePath();
  ctx.fill();
  // Head, brown hair, and a face that is mostly determination.
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(2, -74, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5d3a1a';
  ctx.beginPath();
  ctx.arc(0, -78, 13, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fill();
  ctx.fillRect(-11, -80, 6, 14);
  ctx.fillStyle = '#1c1c26';
  ctx.beginPath();
  ctx.arc(7, -75, 1.8, 0, Math.PI * 2);
  ctx.fill();
  // What she is carrying, held up in one hand.
  if (carrying === 'oilcan') drawOilCan(ctx, 26, -30, 0.7);
  if (carrying === 'crank') drawCrankHandle(ctx, 26, -30, 0.7);
  if (carrying === 'wick') drawWick(ctx, 26, -30, 0.7);
  if (carrying === 'prism') drawPrism(ctx, 26, -30, 0.7);
  ctx.restore();
}

export function drawTam(ctx, x, y, time) {
  ctx.save();
  ctx.translate(x, y);
  const sway = Math.sin(time * 0.8) * 1.5;
  // Long blue coat, down to his boots.
  ctx.fillStyle = '#3f6d8e';
  ctx.beginPath();
  ctx.moveTo(-22, -118);
  ctx.lineTo(22, -118);
  ctx.lineTo(28, 0);
  ctx.lineTo(-28, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2e526b';
  ctx.fillRect(-28, -8, 56, 8);
  // Boots.
  ctx.fillStyle = '#2a2018';
  ctx.fillRect(-24, -6, 18, 8);
  ctx.fillRect(6, -6, 18, 8);
  // One arm holds the lantern out.
  ctx.strokeStyle = '#3f6d8e';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(18, -104);
  ctx.lineTo(38, -78);
  ctx.stroke();
  // The lantern, warm and steady.
  radialGlow(ctx, 44, -66, 42, '#ffcf7d', 0.7);
  ctx.fillStyle = '#2c2c38';
  ctx.fillRect(36, -80, 16, 26);
  ctx.fillStyle = '#ffe9b0';
  ctx.fillRect(39, -76, 10, 18);
  // The white beard, the flat cap, and kind eyes.
  ctx.fillStyle = '#f2ead8';
  ctx.beginPath();
  ctx.moveTo(-12, -138);
  ctx.lineTo(12, -138);
  ctx.lineTo(6, -108 + sway);
  ctx.lineTo(-6, -108 + sway);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8b48a';
  ctx.beginPath();
  ctx.arc(0, -146, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2ead8';
  ctx.beginPath();
  ctx.arc(-13, -148, 5, 0, Math.PI * 2);
  ctx.arc(13, -148, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a5a52';
  ctx.beginPath();
  ctx.ellipse(0, -158, 16, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-16, -162, 32, 6);
  ctx.fillStyle = '#1c1c26';
  ctx.beginPath();
  ctx.arc(-5, -147, 1.8, 0, Math.PI * 2);
  ctx.arc(5, -147, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawCat(ctx, x, y, time, pose) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#d98a3d';
  if (pose === 'sleep') {
    // Curled up tight, tail around the nose, dreaming of fish.
    ctx.beginPath();
    ctx.ellipse(0, 0, 46, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(34, -10, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(24, -20);
    ctx.lineTo(28, -30);
    ctx.lineTo(33, -20);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(38, -22);
    ctx.lineTo(44, -30);
    ctx.lineTo(47, -20);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#b06a28';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-40, -6);
    ctx.quadraticCurveTo(-52, 8, -30, 12);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-12, -14);
    ctx.lineTo(-12, 6);
    ctx.moveTo(2, -16);
    ctx.lineTo(2, 6);
    ctx.stroke();
    // A sleepy "z" drifting up.
    ctx.fillStyle = 'rgba(245, 234, 210, 0.8)';
    ctx.font = 'bold 16px Georgia, serif';
    const zY = -34 - (time % 2) * 10;
    ctx.globalAlpha = 0.9 - (time % 2) * 0.4;
    ctx.fillText('z', 48, zY);
    ctx.globalAlpha = 1;
  } else {
    // Sitting up, tail curled, watching everything.
    ctx.beginPath();
    ctx.ellipse(0, 0, 30, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(4, -34, 16, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-8, -52);
    ctx.lineTo(-4, -64);
    ctx.lineTo(2, -52);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(10, -54);
    ctx.lineTo(16, -64);
    ctx.lineTo(20, -52);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#b06a28';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-28, 8);
    ctx.quadraticCurveTo(-46, 10, -40, -14);
    ctx.stroke();
    ctx.fillStyle = '#1c1c26';
    ctx.beginPath();
    ctx.arc(-1, -38, 2, 0, Math.PI * 2);
    ctx.arc(9, -38, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c0392b';
    ctx.beginPath();
    ctx.moveTo(2, -30);
    ctx.lineTo(6, -30);
    ctx.lineTo(4, -27);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

// ---- The things Wren carries, drawn as inventory icons ----
export function drawOilCan(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#8a8a92';
  ctx.fillRect(-16, -34, 32, 34);
  ctx.fillStyle = '#6e6e76';
  ctx.beginPath();
  ctx.moveTo(16, -34);
  ctx.lineTo(28, -22);
  ctx.lineTo(28, -12);
  ctx.lineTo(16, -18);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5a5a62';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(-20, -24, 8, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  ctx.fillStyle = '#c9973f';
  ctx.fillRect(-4, -42, 10, 8);
  ctx.restore();
}

export function drawCrankHandle(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = '#8a8a92';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-18, 0);
  ctx.lineTo(10, 0);
  ctx.lineTo(10, -22);
  ctx.lineTo(24, -22);
  ctx.stroke();
  ctx.fillStyle = '#5a3a1a';
  ctx.fillRect(20, -32, 10, 20);
  ctx.fillStyle = '#c9973f';
  ctx.beginPath();
  ctx.arc(-20, 0, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawBrassKey(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = '#c9973f';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(-14, 0, 9, 0, Math.PI * 2);
  ctx.moveTo(-5, 0);
  ctx.lineTo(20, 0);
  ctx.moveTo(12, 0);
  ctx.lineTo(12, 8);
  ctx.moveTo(20, 0);
  ctx.lineTo(20, 8);
  ctx.stroke();
  ctx.restore();
}

export function drawMatches(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#b0413e';
  ctx.fillRect(-18, -12, 36, 24);
  ctx.fillStyle = '#f2ead8';
  ctx.fillRect(-18, -12, 36, 6);
  ctx.fillStyle = '#1c1c26';
  ctx.font = 'bold 7px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('MATCHES', 0, 6);
  ctx.strokeStyle = '#f2c230';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(20, -8);
  ctx.lineTo(26, -14);
  ctx.stroke();
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.arc(27, -16, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawLensCloth(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#7a9a6d';
  ctx.beginPath();
  ctx.moveTo(-20, -12);
  ctx.quadraticCurveTo(0, -22, 20, -10);
  ctx.quadraticCurveTo(24, 6, 8, 12);
  ctx.quadraticCurveTo(-14, 14, -20, -12);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5a7a4d';
  ctx.lineWidth = 2;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(-14, -8);
  ctx.quadraticCurveTo(0, -14, 14, -6);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

export function drawWick(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  // A coil of fresh white wick, with one end trailing loose.
  ctx.strokeStyle = '#f2ead8';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, -4, 14, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, -4, 7, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(12, 6);
  ctx.quadraticCurveTo(22, 12, 18, 20);
  ctx.stroke();
  ctx.fillStyle = '#c9973f';
  ctx.fillRect(-16, -20, 32, 4);
  ctx.restore();
}

// One icon per inventory item id, used by the inventory strip.
// The spare prism: a faceted diamond of glass, catching what little light
// there is. Drawn at its own centre, about 30 pixels across.
export function drawPrism(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(200, 225, 255, 0.9)';
  ctx.beginPath();
  ctx.moveTo(0, -16);
  ctx.lineTo(13, 0);
  ctx.lineTo(0, 16);
  ctx.lineTo(-13, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, -16);
  ctx.lineTo(0, 16);
  ctx.moveTo(-13, 0);
  ctx.lineTo(13, 0);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.beginPath();
  ctx.moveTo(-4, -8);
  ctx.lineTo(2, -10);
  ctx.lineTo(-1, -2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// The rusty key: an old iron key, orange with rust at the teeth.
export function drawRustyKey(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = '#7a4a28';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(-6, 0, 7, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(1, 0);
  ctx.lineTo(16, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(12, 0);
  ctx.lineTo(12, 6);
  ctx.moveTo(16, 0);
  ctx.lineTo(16, 6);
  ctx.stroke();
  ctx.fillStyle = '#a86a3a';
  ctx.fillRect(10, -2, 3, 3);
  ctx.fillRect(14, -2, 3, 3);
  ctx.restore();
}

export function drawItemIcon(ctx, itemId, x, y, scale = 1) {
  if (itemId === 'oilcan') drawOilCan(ctx, x, y, scale);
  else if (itemId === 'crank') drawCrankHandle(ctx, x, y, scale);
  else if (itemId === 'key') drawBrassKey(ctx, x, y, scale);
  else if (itemId === 'matches') drawMatches(ctx, x, y, scale);
  else if (itemId === 'cloth') drawLensCloth(ctx, x, y, scale);
  else if (itemId === 'wick') drawWick(ctx, x, y, scale);
  else if (itemId === 'prism') drawPrism(ctx, x, y, scale);
  else if (itemId === 'rustykey') drawRustyKey(ctx, x, y, scale);
}
