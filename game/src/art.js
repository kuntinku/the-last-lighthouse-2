// The Last Lighthouse — every painted scene, drawn in code.
//
// This file is the game's whole art department: the cliff, the cottage, the
// cellar, the jetty and the lamp room, plus Wren, Old Tam, Marmalade the cat
// and every object in Wren's pack. Nothing here is an image file — each scene
// is assembled from a small toolkit of shapes (polygons, discs, gradients,
// soft rectangles) and a dusk palette, so the pictures stay sharp at any size
// and the whole game ships as plain text.
//
// How a scene is built, top to bottom:
//   1. a sky — a vertical gradient with stars and a moon, or a dawn wash;
//   2. the sea — a dark band with slow, travelling wave strokes;
//   3. the middle distance — the ship, the lighthouse, the cottage;
//   4. the floor the characters walk on, at the walk line;
//   5. the furniture and props that the hotspots point at;
//   6. the people and animals standing in it.
// A scene function only has to honour the rectangle its hotspots describe:
// if the world says the lighthouse door is at (920, 378, 64, 82), the door
// is drawn there. Everything else is free composition.

const STAGE_W = 1280;
const STAGE_H = 720;
const WALK_LINE = 460;
const TAU = Math.PI * 2;

// Dusk palette: indigo night, amber lamplight, weathered wood and brass.
// Kept local to this file so a scene can reach for a colour by name.
const DUSK = {
  skyHigh: '#131838',
  skyMid: '#35335c',
  skyLow: '#a85436',
  horizon: '#e89a52',
  moon: '#f2e6c0',
  star: '#f5ead2',
  seaFar: '#1c2c4e',
  seaNear: '#0e1a30',
  wave: 'rgba(207, 227, 238, 0.35)',
  foam: '#d8e8f0',
  rockDark: '#1b1624',
  rockMid: '#322a3c',
  rockLight: '#55445a',
  grass: '#39552f',
  grassDry: '#77683c',
  stone: '#857a6e',
  stoneDark: '#574c40',
  stoneTrim: '#2a241e',
  towerWall: '#8a7f74',
  towerShade: '#5d5348',
  brass: '#c9973f',
  brassDark: '#8a6424',
  lampBright: '#ffd98a',
  lampHot: '#fff3c4',
  beam: 'rgba(255, 217, 138, 0.20)',
  wood: '#6b4a2f',
  woodDark: '#47311f',
  woodPale: '#8a6a45',
  wallWarm: '#5a3d2b',
  wallWarmDark: '#3c2a1e',
  floorWood: '#4a3423',
  floorLine: '#33241a',
  cellarWall: '#393130',
  cellarFloor: '#241c18',
  coat: '#f2c230',
  coatDark: '#c99a1e',
  scarf: '#c0392b',
  skin: '#e8b98a',
  hair: '#4a2e1c',
  tamCoat: '#3f6d8e',
  tamCoatDark: '#2c4f68',
  beard: '#e8e2d2',
  catGinger: '#d98a3d',
  catDark: '#a86428',
  catCream: '#f2e2c4',
  iron: '#3a3a42',
  glass: '#9fc4d4',
  glassDark: '#4a5a62',
  flagGreen: '#4a7a3d',
  paper: '#e8dcc0',
  paperInk: '#2c2620',
  soot: '#221d1a',
  rope: '#c9b183',
  shadow: 'rgba(0, 0, 0, 0.30)',
  nightVeil: 'rgba(10, 10, 24, 0.45)',
};

// ---------------------------------------------------------------------------
// The toolkit: a few small verbs every picture in this file is written with.
// ---------------------------------------------------------------------------

function ink(c, colour) {
  c.fillStyle = colour;
}

function edge(c, colour, width) {
  c.strokeStyle = colour;
  c.lineWidth = width;
}

// A filled polygon from an array of [x, y] corners.
function poly(c, corners) {
  c.beginPath();
  c.moveTo(corners[0][0], corners[0][1]);
  for (let i = 1; i < corners.length; i += 1) c.lineTo(corners[i][0], corners[i][1]);
  c.closePath();
  c.fill();
}

// A filled disc.
function disc(c, x, y, r) {
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.fill();
}

// A filled ellipse.
function oval(c, x, y, rx, ry) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, TAU);
  c.fill();
}

// A stroked ellipse, for rings and ripples.
function ovalRing(c, x, y, rx, ry) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, TAU);
  c.stroke();
}

// A filled rectangle with softly rounded corners, drawn with arcs.
function softRect(c, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + rr, y);
  c.lineTo(x + w - rr, y);
  c.arcTo(x + w, y, x + w, y + rr, rr);
  c.lineTo(x + w, y + h - rr);
  c.arcTo(x + w, y + h, x + w - rr, y + h, rr);
  c.lineTo(x + rr, y + h);
  c.arcTo(x, y + h, x, y + h - rr, rr);
  c.lineTo(x, y + rr);
  c.arcTo(x, y, x + rr, y, rr);
  c.closePath();
  c.fill();
}

// A vertical gradient spanning (x, y, w, h) through the given colour stops.
function vGrad(c, x, y, w, h, stops) {
  const g = c.createLinearGradient(x, y, x, y + h);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  return g;
}

// A soft radial glow centred on (x, y): bright in the middle, gone at r.
// `colour` is an rgba() string with the alpha written as the letter A.
function glow(c, x, y, r, colour, peak) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, colour.replace('A', String(peak)));
  g.addColorStop(1, colour.replace('A', '0'));
  c.fillStyle = g;
  disc(c, x, y, r);
}

// A deterministic wobble in [0, 1) from an integer seed — the same star is
// always in the same place, but no two share a position.
function hash(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

// A slow sway: sin(t * rate + phase) * amp.
function sway(t, rate, amp, phase) {
  return Math.sin(t * rate + (phase || 0)) * amp;
}

// ---------------------------------------------------------------------------
// Sky, sea and the things that move through them.
// ---------------------------------------------------------------------------

// Night sky down to horizonY: indigo at the top, ember-orange at the sea,
// with a field of twinkling stars and a low moon on the left.
function nightSky(c, t, horizonY) {
  c.fillStyle = vGrad(c, 0, 0, STAGE_W, horizonY + 60, [
    [0, DUSK.skyHigh],
    [0.55, DUSK.skyMid],
    [1, DUSK.skyLow],
  ]);
  c.fillRect(0, 0, STAGE_W, horizonY + 60);
  for (let i = 0; i < 110; i += 1) {
    const sx = hash(i) * STAGE_W;
    const sy = hash(i + 500) * (horizonY - 130);
    const twinkle = 0.25 + 0.75 * Math.abs(Math.sin(t * 0.8 + i * 1.7));
    c.globalAlpha = twinkle * (0.35 + 0.65 * hash(i + 900));
    ink(c, DUSK.star);
    const size = hash(i + 300) > 0.85 ? 3 : 2;
    c.fillRect(sx, sy, size, size);
  }
  c.globalAlpha = 1;
  // The moon, low and fat, with a halo and a bitten edge.
  glow(c, 178, 108, 92, 'rgba(242, 230, 192, A)', 0.5);
  ink(c, DUSK.moon);
  disc(c, 178, 108, 34);
  ink(c, DUSK.skyMid);
  disc(c, 192, 100, 30);
  ink(c, DUSK.moon);
  disc(c, 184, 112, 26);
}

// The sea between top and bottom: a dark gradient, a lit horizon line, and
// three rows of wave strokes that drift sideways with time.
function seaBand(c, t, top, bottom) {
  c.fillStyle = vGrad(c, 0, top, STAGE_W, bottom - top, [
    [0, DUSK.seaFar],
    [1, DUSK.seaNear],
  ]);
  c.fillRect(0, top, STAGE_W, bottom - top);
  ink(c, DUSK.horizon);
  c.globalAlpha = 0.55;
  c.fillRect(0, top - 1, STAGE_W, 2);
  c.globalAlpha = 1;
  edge(c, DUSK.wave, 2);
  for (let row = 0; row < 3; row += 1) {
    const wy = top + 18 + row * ((bottom - top - 30) / 3);
    const drift = ((t * (7 + row * 5)) % 120) - 60;
    c.beginPath();
    for (let x = -60; x <= STAGE_W + 60; x += 24) {
      const yy = wy + Math.sin((x + drift) * 0.02 + row * 2.1) * 3;
      if (x === -60) c.moveTo(x, yy);
      else c.lineTo(x, yy);
    }
    c.stroke();
  }
  // A few flecks of foam catching the moonlight.
  ink(c, DUSK.foam);
  for (let i = 0; i < 14; i += 1) {
    const fx = (hash(i + 77) * STAGE_W + t * (4 + (i % 3))) % STAGE_W;
    const fy = top + 26 + hash(i + 41) * (bottom - top - 40);
    c.globalAlpha = 0.25 + 0.45 * hash(i + 13);
    c.fillRect(fx, fy, 8 + hash(i) * 14, 2);
  }
  c.globalAlpha = 1;
}

// A gull in flight: two curved wings beating around a small body. The centre
// follows the same slow wander the world uses for its hotspot, so the ring
// the player sees always lands on the bird.
function gull(c, t) {
  const gx = 640 + Math.sin(t * 0.25) * 420;
  const gy = 150 + Math.sin(t * 0.7) * 40;
  const flap = Math.sin(t * 6) * 10;
  c.save();
  c.translate(gx, gy);
  edge(c, '#e8e2d2', 3);
  c.beginPath();
  c.moveTo(-34, -flap * 0.4);
  c.quadraticCurveTo(-16, -12 - flap, 0, 0);
  c.quadraticCurveTo(16, -12 - flap, 34, -flap * 0.4);
  c.stroke();
  ink(c, '#e8e2d2');
  oval(c, 0, 0, 7, 4);
  c.restore();
}

// The Meridian, three masts and a lamp in the stern window, heeling gently
// with the swell. Drawn centred on (x, y): the deck sits at y, the hull
// hangs below it and the masts rise above it.
export function ship(c, x, y, s, tilt) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.rotate(tilt);
  // Hull: a dark curved belly with a pale sheer line.
  ink(c, '#241a20');
  poly(c, [[-46, 0], [46, 0], [36, 16], [-34, 16]]);
  ink(c, DUSK.brass);
  c.fillRect(-46, -1, 92, 2);
  // A row of lit portholes along the hull.
  ink(c, DUSK.lampBright);
  for (let i = -3; i <= 3; i += 1) disc(c, i * 12, 8, 2.4);
  // Stern castle and bowsprit.
  ink(c, '#2c2028');
  poly(c, [[30, 0], [46, 0], [44, -14], [32, -12]]);
  edge(c, '#2c2028', 3);
  c.beginPath();
  c.moveTo(-46, -2);
  c.lineTo(-58, -12);
  c.stroke();
  // Three masts, tallest in the middle, with furled sails and a pennant.
  for (const [mx, mh] of [[-26, 34], [0, 52], [26, 38]]) {
    edge(c, '#3a2a1e', 3);
    c.beginPath();
    c.moveTo(mx, 0);
    c.lineTo(mx, -mh);
    c.stroke();
    ink(c, '#d8cbb2');
    softRect(c, mx - 13, -mh + 6, 26, 9, 4);
  }
  ink(c, DUSK.scarf);
  poly(c, [[0, -52], [14, -48], [0, -44]]);
  c.restore();
}

// ---------------------------------------------------------------------------
// Light beams and ground.
// ---------------------------------------------------------------------------

// The lighthouse beam: a wedge of warm light thrown from (ox, oy) along
// `angle` (radians, 0 = due right, positive = downwards), plus the hot lamp
// at its source. Drawn with two wedges so the core reads brighter.
function beamWedge(c, ox, oy, angle, length, spread, lit) {
  if (!lit) return;
  c.save();
  c.translate(ox, oy);
  c.rotate(angle);
  ink(c, 'rgba(255, 217, 138, 0.10)');
  poly(c, [[0, 0], [length, -spread], [length, spread]]);
  ink(c, 'rgba(255, 217, 138, 0.16)');
  poly(c, [[0, 0], [length, -spread * 0.45], [length, spread * 0.45]]);
  c.restore();
  glow(c, ox, oy, 46, 'rgba(255, 243, 196, A)', 0.9);
  ink(c, DUSK.lampHot);
  disc(c, ox, oy, 7);
}

// The walk line: a rocky plateau top with tufts of grass and loose stones,
// dropping into darkness below so the dialogue box has a clean edge to sit on.
function plateau(c, t, topY, baseColour) {
  ink(c, baseColour);
  c.beginPath();
  c.moveTo(0, topY + 4);
  for (let x = 0; x <= STAGE_W; x += 80) {
    c.lineTo(x, topY + Math.sin(x * 0.02 + 1) * 3 + hash(Math.floor(x / 80)) * 4);
  }
  c.lineTo(STAGE_W, STAGE_H);
  c.lineTo(0, STAGE_H);
  c.closePath();
  c.fill();
  // Grass tufts and pebbles, seeded so they never jump between frames.
  for (let i = 0; i < 46; i += 1) {
    const gx = hash(i + 11) * STAGE_W;
    const gy = topY + 8 + hash(i + 55) * 130;
    const lean = sway(t, 1.1, 3, i);
    edge(c, hash(i) > 0.5 ? DUSK.grass : DUSK.grassDry, 2);
    c.beginPath();
    c.moveTo(gx, gy);
    c.lineTo(gx - 4 + lean, gy - 12);
    c.moveTo(gx, gy);
    c.lineTo(gx + lean, gy - 15);
    c.moveTo(gx, gy);
    c.lineTo(gx + 5 + lean, gy - 11);
    c.stroke();
  }
  ink(c, DUSK.rockLight);
  for (let i = 0; i < 12; i += 1) {
    const px = hash(i + 200) * STAGE_W;
    const py = topY + 30 + hash(i + 240) * 90;
    oval(c, px, py, 6 + hash(i + 260) * 10, 4 + hash(i + 280) * 5);
  }
}

// ---------------------------------------------------------------------------
// People and animals.
// ---------------------------------------------------------------------------

// Wren, the keeper's apprentice: yellow coat, red scarf, hair in a bun.
// (x, y) is the ground under her boots; face is 1 (right) or -1 (left);
// walk bobs her and swings her legs with walkPhase; held names the item
// she carries in her raised hand, or null.
export function wren(c, x, y, face, walk, phase, held) {
  c.save();
  c.translate(x, y);
  c.scale(face, 1);
  const bob = walk ? Math.abs(Math.sin(phase)) * 3 : Math.sin(phase * 0.5) * 1;
  const swing = walk ? Math.sin(phase) * 11 : 0;
  // Boots and legs, stepping with the walk phase.
  ink(c, '#2c241e');
  softRect(c, -11 + swing, -26 - bob, 8, 26, 3);
  softRect(c, 3 - swing, -26 - bob, 8, 26, 3);
  // The coat: a flared yellow bell from shoulders to knees.
  ink(c, DUSK.coat);
  poly(c, [[-16, -72 - bob], [16, -72 - bob], [22, -26 - bob], [-22, -26 - bob]]);
  ink(c, DUSK.coatDark);
  c.fillRect(-2, -72 - bob, 4, 46);
  // Buttons down the front.
  ink(c, '#2c241e');
  disc(c, 0, -62 - bob, 2);
  disc(c, 0, -50 - bob, 2);
  disc(c, 0, -38 - bob, 2);
  // The red scarf, one end fluttering behind her.
  ink(c, DUSK.scarf);
  softRect(c, -12, -80 - bob, 26, 9, 4);
  const flutter = sway(phase, 3, 4, 2);
  poly(c, [[-12, -78 - bob], [-26, -70 - bob + flutter], [-12, -70 - bob]]);
  // Her arm: down by her side, or raised when she carries something.
  ink(c, DUSK.coatDark);
  if (held) {
    poly(c, [[10, -70 - bob], [24, -92 - bob], [28, -86 - bob], [14, -64 - bob]]);
    ink(c, DUSK.skin);
    disc(c, 26, -90 - bob, 5);
  } else {
    softRect(c, 12, -70 - bob, 8, 34, 4);
    ink(c, DUSK.skin);
    disc(c, 16, -34 - bob, 5);
  }
  // Head, hair bun, and a fringe that catches the wind.
  ink(c, DUSK.skin);
  disc(c, 2, -88 - bob, 13);
  ink(c, DUSK.hair);
  poly(c, [[-11, -90 - bob], [15, -90 - bob], [13, -102 - bob], [-9, -102 - bob]]);
  disc(c, -8, -102 - bob, 7);
  ink(c, '#2c241e');
  disc(c, 9, -90 - bob, 1.8);
  // Whatever she is carrying, drawn small above her raised hand.
  if (held) {
    c.save();
    c.translate(26, -108 - bob);
    c.scale(0.62, 0.62);
    drawItem(c, held);
    c.restore();
  }
  c.restore();
}

// Old Tam, the keeper: tall, stooped, blue coat, white beard, flat cap, and
// a driftwood staff he leans on. He sways a little, the way old sailors do.
export function tam(c, x, y, t) {
  const lean = sway(t, 0.8, 2, 0);
  c.save();
  c.translate(x + lean, y);
  // Boots and the long blue coat, flared at the hem.
  ink(c, '#241d18');
  softRect(c, -12, -24, 9, 24, 3);
  softRect(c, 3, -24, 9, 24, 3);
  ink(c, DUSK.tamCoat);
  poly(c, [[-20, -108], [20, -108], [27, -22], [-27, -22]]);
  ink(c, DUSK.tamCoatDark);
  c.fillRect(-2, -108, 4, 84);
  // Brass buttons and a belt.
  ink(c, DUSK.brass);
  disc(c, 0, -92, 2.4);
  disc(c, 0, -76, 2.4);
  disc(c, 0, -60, 2.4);
  ink(c, DUSK.woodDark);
  c.fillRect(-24, -44, 48, 6);
  // The staff in his right hand, planted on the ground.
  edge(c, DUSK.woodPale, 5);
  c.beginPath();
  c.moveTo(30, -8);
  c.lineTo(36, -128);
  c.stroke();
  ink(c, DUSK.skin);
  disc(c, 31, -96, 6);
  // His left arm rests across his belly.
  ink(c, DUSK.tamCoatDark);
  softRect(c, -26, -84, 9, 40, 4);
  // Head: weathered skin, a white beard down to his chest, a flat cap.
  ink(c, DUSK.skin);
  disc(c, 0, -122, 14);
  ink(c, DUSK.beard);
  poly(c, [[-13, -118], [13, -118], [9, -88], [-9, -88]]);
  ink(c, DUSK.beard);
  disc(c, 0, -114, 12);
  ink(c, '#2c241e');
  disc(c, -5, -124, 1.8);
  disc(c, 6, -124, 1.8);
  ink(c, DUSK.stoneDark);
  softRect(c, -15, -138, 30, 8, 4);
  c.restore();
}

// Marmalade the cat, drawn centred on (x, y). On the bench she is a curled
// loaf with her tail wrapped round her paws; on the floor she sits up,
// tail swaying, watching the door.
export function cat(c, x, y, t, pose) {
  const tailSway = sway(t, 2, 6, 1);
  c.save();
  c.translate(x, y);
  if (pose === 'bench') {
    // A loaf: one long ellipse, ears, and a tail curled along the base.
    ink(c, DUSK.catGinger);
    oval(c, 0, 2, 42, 17);
    disc(c, -26, -8, 13);
    poly(c, [[-36, -16], [-30, -28], [-24, -16]]);
    poly(c, [[-20, -17], [-16, -28], [-11, -15]]);
    ink(c, DUSK.catCream);
    oval(c, -24, -2, 8, 6);
    ink(c, '#2c241e');
    disc(c, -30, -10, 1.8);
    edge(c, DUSK.catDark, 2);
    c.beginPath();
    c.moveTo(-14, -6);
    c.lineTo(-6, -6);
    c.moveTo(4, -6);
    c.lineTo(12, -6);
    c.stroke();
    edge(c, DUSK.catDark, 4);
    c.beginPath();
    c.moveTo(38, 6);
    c.quadraticCurveTo(48, 10 + tailSway, 40, 16);
    c.stroke();
  } else {
    // Sitting up: haunches, chest, head, ears, tail sweeping the floor.
    ink(c, DUSK.catGinger);
    oval(c, 0, 8, 20, 14);
    oval(c, -2, -8, 13, 18);
    disc(c, -2, -26, 12);
    poly(c, [[-12, -32], [-9, -44], [-3, -34]]);
    poly(c, [[2, -34], [7, -44], [9, -32]]);
    ink(c, DUSK.catCream);
    oval(c, -2, 2, 8, 9);
    ink(c, '#2c241e');
    disc(c, -7, -28, 1.8);
    disc(c, 3, -28, 1.8);
    edge(c, DUSK.catDark, 2);
    c.beginPath();
    c.moveTo(-16, -12);
    c.lineTo(-8, -12);
    c.moveTo(4, -12);
    c.lineTo(12, -12);
    c.stroke();
    edge(c, DUSK.catGinger, 5);
    c.beginPath();
    c.moveTo(18, 16);
    c.quadraticCurveTo(34, 18 + tailSway, 30, 4 + tailSway);
    c.stroke();
  }
  c.restore();
}

// ---------------------------------------------------------------------------
// The pack: every object Wren can carry, drawn at icon size.
// Each one is centred on (x, y) and drawn at scale s, so the same drawing
// serves the shelf in the cottage, the chest in the cellar, Wren's hand and
// the inventory strip. drawItem is the shared dispatcher; itemIcon is the
// public entry point the renderer calls with an item id.
// ---------------------------------------------------------------------------

function drawItem(c, id) {
  if (id === 'oilcan') oilCanShape(c);
  else if (id === 'crank') crankShape(c);
  else if (id === 'key') brassKeyShape(c);
  else if (id === 'matches') matchesShape(c);
  else if (id === 'cloth') clothShape(c);
  else if (id === 'wick') wickShape(c);
  else if (id === 'prism') prismShape(c);
  else if (id === 'rustykey') rustyKeyShape(c);
  else {
    // An unknown id still gets a picture: a small brass gear.
    edge(c, DUSK.brass, 4);
    c.beginPath();
    c.arc(0, 0, 12, 0, TAU);
    c.stroke();
    ink(c, DUSK.brassDark);
    disc(c, 0, 0, 5);
  }
}

// The oil can: a squat red can with a long spout and a loop handle.
function oilCanShape(c) {
  ink(c, '#8a2f24');
  softRect(c, -16, -10, 32, 24, 5);
  ink(c, '#6e241b');
  c.fillRect(-16, 8, 32, 6);
  edge(c, '#c9973f', 4);
  c.beginPath();
  c.moveTo(14, -4);
  c.lineTo(26, -16);
  c.stroke();
  ink(c, '#c9973f');
  disc(c, 27, -17, 3);
  edge(c, '#c9973f', 4);
  c.beginPath();
  c.moveTo(-14, -10);
  c.quadraticCurveTo(-24, -22, -8, -24);
  c.stroke();
  ink(c, '#e8b98a');
  disc(c, 0, -12, 3);
}

// The crank handle: a brass shaft with a wooden grip, for the winch.
function crankShape(c) {
  edge(c, DUSK.brass, 6);
  c.beginPath();
  c.moveTo(-18, 0);
  c.lineTo(10, 0);
  c.stroke();
  ink(c, DUSK.brassDark);
  disc(c, -18, 0, 6);
  disc(c, -18, 0, 2.5);
  edge(c, DUSK.brass, 5);
  c.beginPath();
  c.moveTo(10, 0);
  c.lineTo(10, -14);
  c.stroke();
  ink(c, DUSK.wood);
  softRect(c, 5, -24, 10, 12, 4);
}

// The brass key: a round bow, a long shaft, two teeth.
function brassKeyShape(c) {
  edge(c, DUSK.brass, 5);
  c.beginPath();
  c.arc(-14, 0, 8, 0, TAU);
  c.stroke();
  c.beginPath();
  c.moveTo(-6, 0);
  c.lineTo(20, 0);
  c.stroke();
  ink(c, DUSK.brass);
  c.fillRect(12, 0, 4, 9);
  c.fillRect(18, 0, 4, 7);
}

// A box of matches, with two sticks laid across its lid.
function matchesShape(c) {
  ink(c, '#7a3a28');
  softRect(c, -16, -9, 32, 18, 3);
  ink(c, '#e8dcc0');
  c.fillRect(-16, -9, 32, 5);
  edge(c, '#e8c98a', 3);
  c.beginPath();
  c.moveTo(-10, 6);
  c.lineTo(4, -4);
  c.moveTo(-2, 8);
  c.lineTo(12, -2);
  c.stroke();
  ink(c, '#c0392b');
  disc(c, 5, -5, 2.4);
  disc(c, 13, -3, 2.4);
}

// The lens cloth: a folded square of pale linen with a stitched edge.
function clothShape(c) {
  ink(c, '#e8e2d2');
  softRect(c, -15, -12, 30, 24, 4);
  ink(c, '#cfc6ae');
  softRect(c, -15, -12, 30, 8, 4);
  edge(c, '#8a7f74', 1.5);
  c.setLineDash([3, 3]);
  softRect(c, -11, -8, 22, 16, 3);
  c.stroke();
  c.setLineDash([]);
}

// The spare wick: a spool of white cord, wound round and round.
function wickShape(c) {
  ink(c, '#f2ead8');
  oval(c, 0, 0, 17, 11);
  edge(c, '#c9b183', 2);
  for (let i = -2; i <= 2; i += 1) {
    c.beginPath();
    c.ellipse(0, i * 4, 15, 5, 0, 0, TAU);
    c.stroke();
  }
  ink(c, DUSK.woodDark);
  disc(c, 0, 0, 3);
}

// The spare prism: a triangle of cut glass that throws the light around.
function prismShape(c) {
  ink(c, 'rgba(159, 196, 212, 0.85)');
  poly(c, [[0, -20], [17, 12], [-17, 12]]);
  ink(c, '#ffffff');
  poly(c, [[0, -20], [8, 4], [-4, 2]]);
  edge(c, '#e8f2f6', 2);
  poly(c, [[0, -20], [17, 12], [-17, 12]]);
  c.stroke();
  ink(c, DUSK.lampBright);
  disc(c, 0, 2, 2.5);
}

// The rusty key: small, brown-orange, and almost certainly the chest's.
function rustyKeyShape(c) {
  edge(c, '#8a5a30', 4);
  c.beginPath();
  c.arc(-11, 0, 6, 0, TAU);
  c.stroke();
  c.beginPath();
  c.moveTo(-5, 0);
  c.lineTo(14, 0);
  c.stroke();
  ink(c, '#8a5a30');
  c.fillRect(8, 0, 3, 7);
  c.fillRect(13, 0, 3, 5);
  ink(c, '#6e4522');
  disc(c, -11, 0, 2);
}

// Public wrappers: each item at (x, y), scaled by s (default 1).
export function oilCan(c, x, y, s = 1) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  oilCanShape(c);
  c.restore();
}

export function crankHandle(c, x, y, s = 1) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  crankShape(c);
  c.restore();
}

export function brassKey(c, x, y, s = 1) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  brassKeyShape(c);
  c.restore();
}

export function matches(c, x, y, s = 1) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  matchesShape(c);
  c.restore();
}

export function lensCloth(c, x, y, s = 1) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  clothShape(c);
  c.restore();
}

export function wick(c, x, y, s = 1) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  wickShape(c);
  c.restore();
}

export function prism(c, x, y, s = 1) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  prismShape(c);
  c.restore();
}

export function rustyKey(c, x, y, s = 1) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  rustyKeyShape(c);
  c.restore();
}

// The inventory icon: pick the drawing by item id, centred on (x, y).
export function itemIcon(c, id, x, y, s = 1) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  drawItem(c, id);
  c.restore();
}

// ---------------------------------------------------------------------------
// The cliff: the lighthouse, Tam, the cottage and the sea beyond.
// ---------------------------------------------------------------------------

// The lighthouse tower, standing on the right of the cliff. The door the
// world describes at (920, 378, 64, 82) is drawn at (928, 378, 56, 82); the
// lamp room at the top throws the beam when lit.
function lighthouseTower(c, t, lit, angle) {
  // The tower: a tapered stone column with a dark shaded side.
  ink(c, DUSK.towerWall);
  poly(c, [[902, 462], [912, 206], [988, 206], [998, 462]]);
  ink(c, DUSK.towerShade);
  poly(c, [[958, 462], [962, 206], [988, 206], [998, 462]]);
  // Stone courses: faint horizontal bands up the tower.
  edge(c, 'rgba(42, 36, 30, 0.5)', 1.5);
  for (let y = 240; y < 460; y += 34) {
    c.beginPath();
    c.moveTo(906 + (460 - y) * 0.045, y);
    c.lineTo(994 - (460 - y) * 0.045, y);
    c.stroke();
  }
  // The gallery deck and its railing, just under the lamp room.
  ink(c, DUSK.stoneTrim);
  c.fillRect(894, 200, 112, 10);
  edge(c, DUSK.iron, 3);
  for (let x = 900; x <= 1000; x += 14) {
    c.beginPath();
    c.moveTo(x, 200);
    c.lineTo(x, 186);
    c.stroke();
  }
  c.beginPath();
  c.moveTo(896, 186);
  c.lineTo(1004, 186);
  c.stroke();
  // The lamp room: glass panes in a brass frame, glowing when lit.
  ink(c, DUSK.brassDark);
  softRect(c, 914, 148, 72, 40, 4);
  if (lit) {
    ink(c, DUSK.lampHot);
    softRect(c, 920, 153, 60, 30, 3);
    glow(c, 950, 168, 60, 'rgba(255, 243, 196, A)', 0.85);
  } else {
    ink(c, DUSK.glassDark);
    softRect(c, 920, 153, 60, 30, 3);
  }
  edge(c, DUSK.brass, 2);
  c.beginPath();
  c.moveTo(950, 153);
  c.lineTo(950, 183);
  c.moveTo(920, 168);
  c.lineTo(980, 168);
  c.stroke();
  // The cap: a little copper roof with a finial.
  ink(c, DUSK.brassDark);
  poly(c, [[910, 148], [990, 148], [950, 126]]);
  ink(c, DUSK.brass);
  disc(c, 950, 124, 4);
  // The door at the foot of the tower.
  ink(c, DUSK.woodDark);
  softRect(c, 928, 378, 56, 82, 6);
  ink(c, DUSK.wood);
  softRect(c, 934, 384, 44, 76, 4);
  edge(c, DUSK.woodDark, 2);
  softRect(c, 940, 392, 32, 28, 3);
  c.stroke();
  softRect(c, 940, 426, 32, 28, 3);
  c.stroke();
  ink(c, DUSK.brass);
  disc(c, 972, 424, 4);
  // A small window above the door, warm if the lamp is lit.
  ink(c, lit ? DUSK.lampBright : DUSK.glassDark);
  softRect(c, 940, 300, 20, 30, 8);
  // The beam sweeps out over the sea when the lamp is lit.
  beamWedge(c, 950, 168, angle, 760, 70, lit);
}

// The keeper's cottage on the left of the cliff: stone walls, a steep roof,
// a door the world puts at (236, 330, 74, 130), and windows that glow warm
// once the lamp is lit.
function cliffCottage(c, lit) {
  // Walls and a steep slate roof with a chimney.
  ink(c, '#7a6a55');
  poly(c, [[182, 462], [182, 330], [378, 330], [378, 462]]);
  ink(c, '#5d5044');
  poly(c, [[170, 332], [280, 252], [390, 332]]);
  ink(c, '#3a3230');
  poly(c, [[178, 330], [280, 258], [382, 330], [378, 344], [280, 272], [182, 344]]);
  // Chimney with a curl of smoke.
  ink(c, '#6e5a48');
  c.fillRect(330, 262, 26, 52);
  ink(c, '#4a3a2c');
  c.fillRect(326, 256, 34, 10);
  c.globalAlpha = 0.4;
  ink(c, '#d8d2c2');
  oval(c, 344, 238, 8, 12);
  oval(c, 350, 216, 11, 15);
  c.globalAlpha = 1;
  // The door, with a brass handle and a lintel stone.
  ink(c, DUSK.woodDark);
  softRect(c, 238, 330, 72, 130, 6);
  ink(c, DUSK.wood);
  softRect(c, 244, 336, 60, 124, 4);
  edge(c, DUSK.woodDark, 2);
  softRect(c, 250, 344, 48, 44, 3);
  c.stroke();
  softRect(c, 250, 396, 48, 52, 3);
  c.stroke();
  ink(c, DUSK.brass);
  disc(c, 294, 402, 4);
  ink(c, DUSK.stone);
  c.fillRect(232, 322, 84, 10);
  // Two windows: dark glass, or lamplight once the lamp burns.
  for (const wx of [196, 330]) {
    ink(c, DUSK.woodDark);
    softRect(c, wx, 352, 34, 40, 4);
    ink(c, lit ? DUSK.lampBright : '#2c3a4a');
    softRect(c, wx + 4, 356, 26, 32, 2);
    edge(c, DUSK.woodDark, 2);
    c.beginPath();
    c.moveTo(wx + 17, 356);
    c.lineTo(wx + 17, 388);
    c.moveTo(wx + 4, 372);
    c.lineTo(wx + 30, 372);
    c.stroke();
  }
  // A flower box under the nearer window, for a little colour.
  ink(c, DUSK.woodDark);
  c.fillRect(192, 394, 42, 10);
  ink(c, '#8a4a6e');
  disc(c, 200, 390, 4);
  disc(c, 212, 388, 4);
  disc(c, 224, 390, 4);
  ink(c, DUSK.grass);
  c.fillRect(198, 386, 3, 6);
  c.fillRect(210, 384, 3, 6);
  c.fillRect(222, 386, 3, 6);
}

// Wooden steps down from the cliff to the jetty, at the world's (60, 430).
function jettySteps(c) {
  ink(c, DUSK.woodDark);
  for (let i = 0; i < 4; i += 1) {
    const sx = 58 + i * 30;
    const sy = 428 + i * 22;
    softRect(c, sx, sy, 74, 16, 3);
    ink(c, DUSK.wood);
    c.fillRect(sx + 4, sy + 2, 66, 5);
    ink(c, DUSK.woodDark);
  }
  edge(c, DUSK.woodPale, 3);
  c.beginPath();
  c.moveTo(58, 428);
  c.lineTo(58, 500);
  c.stroke();
}

export function cliff(c, t, prog, lit, angle) {
  nightSky(c, t, 345);
  seaBand(c, t, 345, 470);
  ship(c, 1080 - prog * 460, 340, 1, sway(t, 0.8, 0.04, 0));
  gull(c, t);
  // A far headland on the right, to give the horizon a shape.
  ink(c, DUSK.rockDark);
  poly(c, [[1120, 470], [1180, 380], [1280, 420], [1280, 470]]);
  // The cliff top: rock down to the bottom of the frame.
  plateau(c, t, 458, DUSK.rockMid);
  cliffCottage(c, lit);
  jettySteps(c);
  lighthouseTower(c, t, lit, angle);
  // A low stone wall between the cottage and the tower.
  ink(c, DUSK.stoneDark);
  c.fillRect(420, 428, 420, 32);
  ink(c, DUSK.stone);
  for (let x = 424; x < 836; x += 34) c.fillRect(x, 428, 28, 8);
  // The path Wren walks: pale gravel from the cottage door to the tower.
  ink(c, 'rgba(214, 196, 164, 0.35)');
  oval(c, 620, 458, 260, 9);
}

// ---------------------------------------------------------------------------
// The cottage interior: Tam's kitchen, warm and cluttered.
// ---------------------------------------------------------------------------

// The window on the right wall, looking out at the night sea: the world's
// (946, 106, 250, 220). The ship shows through it, small and far away.
function cottageWindow(c, t, prog, lit) {
  ink(c, DUSK.woodDark);
  softRect(c, 946, 106, 250, 220, 8);
  // The view: a sliver of night sky and sea, with the Meridian in it.
  c.save();
  c.beginPath();
  c.rect(958, 118, 226, 196);
  c.clip();
  c.fillStyle = vGrad(c, 958, 118, 226, 196, [
    [0, DUSK.skyHigh],
    [0.6, DUSK.skyMid],
    [1, DUSK.seaFar],
  ]);
  c.fillRect(958, 118, 226, 196);
  ink(c, DUSK.moon);
  disc(c, 1000, 150, 16);
  ink(c, DUSK.seaFar);
  c.fillRect(958, 240, 226, 74);
  ship(c, 1000 + (1 - prog) * 90, 268, 0.45, 0.03);
  c.restore();
  // Mullions and a sill.
  edge(c, DUSK.woodDark, 5);
  c.beginPath();
  c.moveTo(1071, 118);
  c.lineTo(1071, 314);
  c.moveTo(958, 216);
  c.lineTo(1184, 216);
  c.stroke();
  ink(c, DUSK.woodPale);
  c.fillRect(940, 322, 262, 12);
  // A curtain, half drawn, and a plant on the sill.
  ink(c, '#5a3a4a');
  poly(c, [[946, 106], [1000, 106], [986, 326], [946, 326]]);
  ink(c, DUSK.grass);
  oval(c, 1160, 306, 14, 10);
  ink(c, '#8a4a6e');
  disc(c, 1152, 296, 4);
  disc(c, 1164, 292, 4);
  disc(c, 1172, 298, 4);
  if (lit) glow(c, 1071, 216, 130, 'rgba(255, 217, 138, A)', 0.14);
}

// The wall chart of the coast, framed, at the world's (496, 146, 158, 118).
function wallChart(c) {
  ink(c, DUSK.woodDark);
  softRect(c, 496, 146, 158, 118, 4);
  ink(c, DUSK.paper);
  softRect(c, 504, 154, 142, 102, 2);
  // A coastline, a dotted sailing route, and a compass rose.
  edge(c, DUSK.paperInk, 2);
  c.beginPath();
  c.moveTo(512, 240);
  c.quadraticCurveTo(540, 200, 560, 216);
  c.quadraticCurveTo(590, 232, 610, 200);
  c.quadraticCurveTo(626, 180, 638, 196);
  c.stroke();
  ink(c, '#3f6d8e');
  c.fillRect(512, 236, 126, 14);
  c.setLineDash([3, 4]);
  edge(c, DUSK.scarf, 2);
  c.beginPath();
  c.moveTo(516, 226);
  c.quadraticCurveTo(570, 170, 632, 176);
  c.stroke();
  c.setLineDash([]);
  ink(c, DUSK.paperInk);
  disc(c, 632, 176, 3);
  edge(c, DUSK.paperInk, 1.5);
  c.beginPath();
  c.arc(622, 240, 12, 0, TAU);
  c.stroke();
  c.beginPath();
  c.moveTo(622, 226);
  c.lineTo(622, 254);
  c.moveTo(608, 240);
  c.lineTo(636, 240);
  c.stroke();
  ink(c, DUSK.paperInk);
  c.font = 'bold 11px Georgia, serif';
  c.fillText('THE COAST', 516, 168);
}

// The workbench with the crank handle on it, at the world's (600, 368).
function workbench(c, crank) {
  // Legs and a scarred wooden top.
  ink(c, DUSK.woodDark);
  c.fillRect(606, 396, 10, 44);
  c.fillRect(674, 396, 10, 44);
  ink(c, DUSK.wood);
  softRect(c, 596, 368, 94, 30, 4);
  ink(c, DUSK.woodDark);
  c.fillRect(600, 380, 86, 3);
  // Tools laid out: a hammer and a coil of twine.
  ink(c, DUSK.iron);
  c.fillRect(612, 372, 18, 5);
  ink(c, DUSK.woodPale);
  c.fillRect(630, 371, 12, 6);
  edge(c, DUSK.rope, 2);
  c.beginPath();
  c.arc(668, 376, 6, 0, TAU);
  c.stroke();
  // The crank handle, still on the bench until Wren takes it.
  if (!crank) crankHandle(c, 640, 352, 1);
}

export function cottage(c, t, catHome, lit, crank, oil) {
  // Walls: warm plaster above a wooden wainscot; a plank floor below.
  c.fillStyle = vGrad(c, 0, 0, STAGE_W, 440, [
    [0, DUSK.wallWarm],
    [1, DUSK.wallWarmDark],
  ]);
  c.fillRect(0, 0, STAGE_W, 440);
  ink(c, DUSK.woodDark);
  c.fillRect(0, 386, STAGE_W, 10);
  c.fillRect(0, 396, STAGE_W, 44);
  ink(c, DUSK.floorWood);
  c.fillRect(0, 440, STAGE_W, 196);
  edge(c, DUSK.floorLine, 2);
  for (let x = 0; x < STAGE_W; x += 96) {
    c.beginPath();
    c.moveTo(x, 440);
    c.lineTo(x - 40, 636);
    c.stroke();
  }
  c.beginPath();
  c.moveTo(0, 520);
  c.lineTo(STAGE_W, 520);
  c.stroke();
  // The door out to the cliff, at the world's (56, 256, 118, 180).
  ink(c, DUSK.woodDark);
  softRect(c, 56, 256, 118, 180, 8);
  ink(c, DUSK.wood);
  softRect(c, 64, 264, 102, 172, 6);
  edge(c, DUSK.woodDark, 2);
  softRect(c, 72, 272, 86, 66, 4);
  c.stroke();
  softRect(c, 72, 348, 86, 76, 4);
  c.stroke();
  ink(c, DUSK.brass);
  disc(c, 152, 356, 5);
  // A rug in the middle of the floor, and the doormat by the door.
  ink(c, '#6e3a3a');
  oval(c, 640, 540, 190, 34);
  ink(c, '#8a4a4a');
  oval(c, 640, 540, 150, 24);
  ink(c, '#7a6a45');
  softRect(c, 52, 438, 138, 26, 6);
  edge(c, '#5d4f33', 2);
  softRect(c, 60, 444, 122, 14, 4);
  c.stroke();
  // The trapdoor to the cellar, at the world's (420, 430, 130, 30).
  ink(c, DUSK.woodDark);
  softRect(c, 420, 430, 130, 30, 4);
  ink(c, DUSK.wood);
  softRect(c, 426, 434, 118, 22, 3);
  edge(c, DUSK.iron, 3);
  c.beginPath();
  c.arc(486, 445, 7, 0, TAU);
  c.stroke();
  // The shelf with the oil can, at the world's (316, 196, 40, 56).
  ink(c, DUSK.woodDark);
  c.fillRect(296, 252, 92, 10);
  c.fillRect(304, 262, 8, 16);
  c.fillRect(372, 262, 8, 16);
  if (!oil) oilCan(c, 336, 226, 1);
  // A hanging lantern, swaying gently, lit warm.
  const hang = sway(t, 0.9, 5, 3);
  edge(c, DUSK.iron, 2);
  c.beginPath();
  c.moveTo(880, 0);
  c.lineTo(880 + hang, 78);
  c.stroke();
  ink(c, DUSK.iron);
  softRect(c, 868 + hang, 78, 24, 34, 4);
  ink(c, DUSK.lampBright);
  softRect(c, 873 + hang, 84, 14, 22, 3);
  glow(c, 880 + hang, 96, 70, 'rgba(255, 217, 138, A)', 0.3);
  wallChart(c);
  cottageWindow(c, t, 0.12, lit);
  // The stove and kettle on the right, at the world's (1076, 346, 140, 114).
  ink(c, DUSK.iron);
  softRect(c, 1076, 396, 140, 64, 6);
  ink(c, '#2c2c34');
  softRect(c, 1084, 404, 124, 48, 4);
  ink(c, '#c0392b');
  disc(c, 1146, 428, 8);
  ink(c, '#3a3a42');
  softRect(c, 1096, 346, 100, 52, 6);
  ink(c, '#1c1c22');
  disc(c, 1146, 372, 16);
  // The kettle itself, steaming.
  ink(c, '#5d5348');
  poly(c, [[1120, 346], [1172, 346], [1164, 316], [1128, 316]]);
  ink(c, '#857a6e');
  softRect(c, 1136, 302, 20, 16, 6);
  edge(c, '#857a6e', 4);
  c.beginPath();
  c.moveTo(1122, 322);
  c.quadraticCurveTo(1104, 312, 1108, 298);
  c.stroke();
  c.globalAlpha = 0.35;
  ink(c, '#e8e2d2');
  oval(c, 1146, 288, 7, 10);
  oval(c, 1150, 268, 9, 12);
  c.globalAlpha = 1;
  workbench(c, crank);
  // Marmalade: on the bench while the crank is hers, on the floor after.
  if (catHome) cat(c, 641, 366, t, 'bench');
  else cat(c, 641, 430, t, 'floor');
}

// ---------------------------------------------------------------------------
// The cellar: cold stone, barrels, and the sea chest.
// ---------------------------------------------------------------------------

// Stone blockwork for a wall: courses of blocks with staggered joints,
// darkened towards the edges so the room feels underground.
function stoneWall(c, x0, y0, w, h) {
  ink(c, DUSK.cellarWall);
  c.fillRect(x0, y0, w, h);
  edge(c, 'rgba(0, 0, 0, 0.35)', 2);
  for (let row = 0; row < h / 34; row += 1) {
    const ry = y0 + row * 34;
    c.beginPath();
    c.moveTo(x0, ry);
    c.lineTo(x0 + w, ry);
    c.stroke();
    const offset = row % 2 === 0 ? 0 : 42;
    for (let bx = x0 + offset; bx < x0 + w; bx += 84) {
      c.beginPath();
      c.moveTo(bx, ry);
      c.lineTo(bx, ry + 34);
      c.stroke();
    }
  }
}

// The sea chest at the world's (560, 330, 150, 100): iron-bound, domed,
// and full of lamplight when it stands open.
function seaChest(c, t, open, prism) {
  // The chest body.
  ink(c, '#4a2e1c');
  softRect(c, 560, 372, 150, 88, 6);
  ink(c, '#5d3a24');
  softRect(c, 566, 378, 138, 76, 4);
  // Iron bands and a lock plate.
  ink(c, DUSK.iron);
  c.fillRect(584, 372, 10, 88);
  c.fillRect(676, 372, 10, 88);
  softRect(c, 624, 412, 22, 26, 4);
  ink(c, DUSK.brass);
  disc(c, 635, 425, 4);
  if (open) {
    // The lid, thrown back, and the glow of the prism inside.
    ink(c, '#3c2416');
    poly(c, [[560, 372], [560, 316], [710, 316], [710, 372]]);
    ink(c, '#5d3a24');
    poly(c, [[568, 366], [568, 324], [702, 324], [702, 366]]);
    if (!prism) {
      glow(c, 635, 352, 54, 'rgba(159, 196, 212, A)', 0.55);
      c.save();
      c.translate(635, 352);
      c.scale(1.1, 1.1);
      prismShape(c);
      c.restore();
    }
    // A fold of sailcloth and a coil of rope, the chest's other treasures.
    ink(c, '#c9bfa4');
    poly(c, [[580, 372], [616, 372], [608, 352], [588, 352]]);
    edge(c, DUSK.rope, 3);
    c.beginPath();
    c.arc(686, 360, 9, 0, TAU);
    c.stroke();
  } else {
    // Shut: a domed lid, two hinges, and the keyhole waiting for its key.
    ink(c, '#4a2e1c');
    c.beginPath();
    c.moveTo(560, 372);
    c.quadraticCurveTo(635, 318, 710, 372);
    c.closePath();
    c.fill();
    ink(c, DUSK.iron);
    c.fillRect(584, 330, 10, 42);
    c.fillRect(676, 330, 10, 42);
    ink(c, '#1c1410');
    disc(c, 635, 398, 4);
  }
}

// The barrels at the world's (180, 330, 110, 130): a stack of three, with
// the rusty key glinting on top until Wren finds it.
function barrelStack(c, t, key) {
  // Two barrels on the floor, one balanced on top.
  for (const [bx, by, bs] of [[196, 396, 1], [256, 396, 1], [226, 336, 0.9]]) {
    c.save();
    c.translate(bx, by);
    c.scale(bs, bs);
    ink(c, '#5d3f26');
    oval(c, 0, 0, 30, 34);
    ink(c, '#6e4c2e');
    oval(c, 0, -6, 26, 28);
    edge(c, DUSK.iron, 3);
    ovalRing(c, 0, -16, 27, 8);
    ovalRing(c, 0, 10, 27, 8);
    edge(c, 'rgba(0, 0, 0, 0.3)', 1.5);
    c.beginPath();
    c.moveTo(-24, -28);
    c.lineTo(-24, 28);
    c.moveTo(0, -32);
    c.lineTo(0, 32);
    c.moveTo(24, -28);
    c.lineTo(24, 28);
    c.stroke();
    c.restore();
  }
  // A candle stub burning on the top barrel, the cellar's only light.
  const flicker = 0.7 + 0.3 * Math.sin(t * 11) * Math.sin(t * 5.3);
  ink(c, '#e8dcc0');
  c.fillRect(222, 292, 8, 18);
  ink(c, DUSK.lampBright);
  c.globalAlpha = flicker;
  oval(c, 226, 286, 4, 7);
  c.globalAlpha = 1;
  glow(c, 226, 290, 70, 'rgba(255, 217, 138, A)', 0.3 * flicker);
  if (!key) {
    // The rusty key, half-buried in the candle wax, catching the flame.
    rustyKey(c, 248, 306, 0.9);
    glow(c, 248, 306, 22, 'rgba(255, 217, 138, A)', 0.35);
  }
}

export function cellar(c, t, open, prism, key) {
  stoneWall(c, 0, 0, STAGE_W, 440);
  // The floor: big cold flagstones.
  ink(c, DUSK.cellarFloor);
  c.fillRect(0, 440, STAGE_W, 196);
  edge(c, 'rgba(0, 0, 0, 0.4)', 2);
  for (let x = 0; x < STAGE_W; x += 120) {
    c.beginPath();
    c.moveTo(x, 440);
    c.lineTo(x - 30, 636);
    c.stroke();
  }
  c.beginPath();
  c.moveTo(0, 530);
  c.lineTo(STAGE_W, 530);
  c.stroke();
  // The stairs back up to the cottage, at the world's (60, 380, 130, 90).
  ink(c, DUSK.stoneDark);
  for (let i = 0; i < 4; i += 1) {
    softRect(c, 60 + i * 6, 446 - i * 18, 130 - i * 6, 18, 3);
  }
  ink(c, DUSK.stone);
  c.fillRect(60, 374, 130, 8);
  // The cobweb in the top-right corner, at the world's (1020, 120, 130, 110).
  edge(c, 'rgba(232, 226, 210, 0.5)', 1.5);
  for (let i = 1; i <= 5; i += 1) {
    c.beginPath();
    c.arc(1150, 120, i * 20, 0.4, 1.35);
    c.stroke();
  }
  for (const a of [0.5, 0.75, 1.0, 1.25]) {
    c.beginPath();
    c.moveTo(1150, 120);
    c.lineTo(1150 + Math.cos(a) * 100, 120 + Math.sin(a) * 100);
    c.stroke();
  }
  ink(c, '#241d18');
  disc(c, 1108, 158, 5);
  // The dripping water, at the world's (880, 380, 90, 80).
  ink(c, '#5d6e7a');
  poly(c, [[912, 380], [928, 380], [920, 414]]);
  const dropY = 414 + ((t * 60) % 46);
  ink(c, DUSK.glass);
  disc(c, 920, dropY, 3);
  ink(c, '#2c3a4a');
  oval(c, 920, 462, 30, 7);
  edge(c, DUSK.glass, 1.5);
  ovalRing(c, 920, 462, 18 + ((t * 24) % 22), 4 + ((t * 24) % 22) * 0.25);
  barrelStack(c, t, key);
  seaChest(c, t, open, prism);
  // Darkness gathers at the edges: the candle is the only light down here.
  c.fillStyle = vGrad(c, 0, 0, STAGE_W, 200, [
    [0, 'rgba(8, 8, 16, 0.55)'],
    [1, 'rgba(8, 8, 16, 0)'],
  ]);
  c.fillRect(0, 0, STAGE_W, 200);
}

// ---------------------------------------------------------------------------
// The jetty: planks over black water, the telescope, the flagpole.
// ---------------------------------------------------------------------------

// The rowboat, bobbing beside the pier at the world's (700, 400, 200, 60).
function rowboat(c, t) {
  const bob = sway(t, 1.2, 4, 0);
  c.save();
  c.translate(800, 428 + bob);
  c.rotate(sway(t, 0.9, 0.02, 2));
  ink(c, '#4a3220');
  poly(c, [[-96, 0], [96, 0], [78, 22], [-78, 22]]);
  ink(c, '#6b4a2f');
  poly(c, [[-96, 0], [96, 0], [88, 6], [-88, 6]]);
  ink(c, '#3a2818');
  c.fillRect(-70, 2, 140, 5);
  c.fillRect(-30, 2, 6, 14);
  c.fillRect(24, 2, 6, 14);
  // Two oars shipped inside, and a coil of rope in the bow.
  edge(c, DUSK.woodPale, 4);
  c.beginPath();
  c.moveTo(-80, -2);
  c.lineTo(80, -2);
  c.stroke();
  edge(c, DUSK.rope, 3);
  c.beginPath();
  c.arc(62, 8, 8, 0, TAU);
  c.stroke();
  c.restore();
  // Ripples where the hull meets the water.
  edge(c, DUSK.wave, 2);
  ovalRing(c, 800, 456, 100, 6);
}

// The telescope on its tripod, at the world's (980, 250, 130, 140).
function telescope(c, t) {
  // Tripod legs, splayed on the planks.
  edge(c, DUSK.woodDark, 5);
  c.beginPath();
  c.moveTo(1045, 330);
  c.lineTo(1012, 436);
  c.moveTo(1045, 330);
  c.lineTo(1078, 436);
  c.moveTo(1045, 330);
  c.lineTo(1045, 438);
  c.stroke();
  // The tube, brass, aimed out at the Meridian.
  c.save();
  c.translate(1045, 300);
  c.rotate(-0.22 + sway(t, 0.5, 0.01, 0));
  ink(c, DUSK.brass);
  softRect(c, -62, -13, 124, 26, 10);
  ink(c, DUSK.brassDark);
  softRect(c, 52, -16, 18, 32, 6);
  ink(c, DUSK.glass);
  disc(c, 72, 0, 10);
  ink(c, DUSK.iron);
  softRect(c, -70, -10, 12, 20, 4);
  c.restore();
}

// The signal flagpole at the world's (1180, 180, 60, 220): a green flag
// flies at the masthead once Wren has answered the flag questions.
function flagpole(c, t, flagged) {
  edge(c, DUSK.woodPale, 5);
  c.beginPath();
  c.moveTo(1210, 436);
  c.lineTo(1210, 182);
  c.stroke();
  ink(c, DUSK.brass);
  disc(c, 1210, 180, 5);
  const wave = sway(t, 2.4, 5, 0);
  if (flagged) {
    // The green flag, high and snapping in the wind.
    ink(c, DUSK.flagGreen);
    poly(c, [[1212, 188], [1268, 200 + wave], [1212, 216]]);
    ink(c, '#f5ead2');
    disc(c, 1232, 202 + wave * 0.5, 5);
  } else {
    // Furled at half-mast: a rolled bundle of green cloth, waiting.
    ink(c, '#3a5a30');
    softRect(c, 1204, 330, 12, 34, 5);
    edge(c, DUSK.rope, 2);
    c.beginPath();
    c.moveTo(1204, 338);
    c.lineTo(1216, 338);
    c.moveTo(1204, 352);
    c.lineTo(1216, 352);
    c.stroke();
  }
}

// A gull perched on a post, at the world's (1120, 300, 80, 90).
function gullPost(c, t) {
  ink(c, DUSK.woodDark);
  c.fillRect(1150, 312, 14, 124);
  ink(c, DUSK.wood);
  c.fillRect(1144, 304, 26, 10);
  // The gull, white against the night, head tucked one moment, up the next.
  const peck = Math.sin(t * 0.7) > 0.6 ? 6 : 0;
  ink(c, '#e8e2d2');
  oval(c, 1157, 300, 16, 11);
  disc(c, 1146, 286 + peck, 7);
  ink(c, '#c9973f');
  poly(c, [[1140, 286 + peck], [1132, 289 + peck], [1140, 291 + peck]]);
  ink(c, '#2c241e');
  disc(c, 1144, 284 + peck, 1.6);
  edge(c, '#b9ac93', 3);
  c.beginPath();
  c.moveTo(1166, 294);
  c.quadraticCurveTo(1178, 290, 1180, 280);
  c.stroke();
}

export function jetty(c, t, prog, lit, wick, angle, flagged) {
  nightSky(c, t, 330);
  seaBand(c, t, 330, 636);
  ship(c, 1080 - prog * 460, 340, 1, sway(t, 0.8, 0.04, 1));
  gull(c, t);
  // The pier: planks running from the lower left to the right, with posts
  // going down into the water and a pale edge where the moon catches it.
  ink(c, DUSK.woodDark);
  poly(c, [[0, 470], [1280, 430], [1280, 470], [0, 512]]);
  ink(c, DUSK.wood);
  poly(c, [[0, 470], [1280, 430], [1280, 446], [0, 486]]);
  edge(c, DUSK.floorLine, 2);
  for (let x = 20; x < STAGE_W; x += 64) {
    const topY = 470 - (x / STAGE_W) * 40;
    c.beginPath();
    c.moveTo(x, topY);
    c.lineTo(x - 8, topY + 16);
    c.stroke();
  }
  ink(c, DUSK.woodDark);
  for (const px of [120, 420, 720, 1020, 1240]) {
    const topY = 470 - (px / STAGE_W) * 40;
    c.fillRect(px, topY + 12, 18, 90);
  }
  // Stone steps back up to the cliff, at the world's (60, 380, 130, 90).
  ink(c, DUSK.stoneDark);
  for (let i = 0; i < 3; i += 1) softRect(c, 60 + i * 8, 446 - i * 22, 130 - i * 8, 20, 3);
  // The tackle box with the spare wick, at the world's (560, 394, 120, 64).
  ink(c, '#5d3a24');
  softRect(c, 560, 410, 120, 48, 6);
  ink(c, '#6e4a2e');
  softRect(c, 560, 394, 120, 20, 6);
  ink(c, DUSK.iron);
  c.fillRect(614, 394, 12, 64);
  ink(c, DUSK.brass);
  softRect(c, 610, 420, 20, 12, 3);
  if (!wick) {
    // The white wick, coiled beside the box until Wren takes it.
    c.save();
    c.translate(700, 420);
    wickShape(c);
    c.restore();
    edge(c, DUSK.rope, 2);
    c.beginPath();
    c.arc(700, 420, 20, 0.4, 2.2);
    c.stroke();
  }
  // The rope coil, at the world's (300, 400, 90, 60).
  edge(c, DUSK.rope, 5);
  for (let r = 8; r <= 26; r += 6) {
    c.beginPath();
    c.arc(345, 432, r, 0, TAU);
    c.stroke();
  }
  c.beginPath();
  c.moveTo(345, 406);
  c.quadraticCurveTo(390, 400, 420, 420);
  c.stroke();
  rowboat(c, t);
  telescope(c, t);
  gullPost(c, t);
  flagpole(c, t, flagged);
  // If the lamp burns, its beam sweeps in from the lighthouse off-frame.
  beamWedge(c, -20, 168, angle * 0.4, 900, 60, lit);
}

// ---------------------------------------------------------------------------
// The lamp room: the great lamp, the winch, the cupboard and the logbook.
// ---------------------------------------------------------------------------

// An arched window in the lamp-room wall, looking out at the sea. The left
// one is the world's lamp-window hotspot at (90, 120, 170, 220).
function lampWindow(c, t, prog, wx, wy) {
  ink(c, DUSK.stoneDark);
  softRect(c, wx, wy, 170, 220, 60);
  c.save();
  c.beginPath();
  c.rect(wx + 10, wy + 10, 150, 200);
  c.clip();
  c.fillStyle = vGrad(c, wx, wy, 170, 220, [
    [0, DUSK.skyHigh],
    [0.55, DUSK.skyMid],
    [1, DUSK.seaFar],
  ]);
  c.fillRect(wx, wy, 170, 220);
  ink(c, DUSK.moon);
  disc(c, wx + 44, wy + 48, 13);
  ink(c, DUSK.seaFar);
  c.fillRect(wx, wy + 140, 170, 80);
  ship(c, wx + 60 + (1 - prog) * 40, wy + 168, 0.4, 0.02);
  c.restore();
  edge(c, DUSK.brassDark, 4);
  c.beginPath();
  c.moveTo(wx + 85, wy + 10);
  c.lineTo(wx + 85, wy + 210);
  c.moveTo(wx + 10, wy + 110);
  c.lineTo(wx + 160, wy + 110);
  c.stroke();
  ink(c, DUSK.stone);
  c.fillRect(wx - 8, wy + 218, 186, 10);
}

// The great lamp itself, at the world's (548, 200, 184, 300). Its state is
// written on its face: soot until cleaned, an oil sheen once oiled, a wick
// standing in the burner, a prism in the lens, a flame when lit — and the
// whole housing rides higher on its pedestal once raised.
function greatLamp(c, t, oiled, cleaned, wicked, prismed, lit, raised) {
  const lift = raised ? 34 : 0;
  const cx = 640;
  const housingTop = 206 - lift;
  // The pedestal: a brass column on a round iron base.
  ink(c, DUSK.iron);
  oval(c, cx, 500, 92, 14);
  ink(c, DUSK.brassDark);
  softRect(c, cx - 26, 420, 52, 80, 6);
  ink(c, DUSK.brass);
  softRect(c, cx - 34, 404, 68, 18, 6);
  // The burner and the glass housing above it.
  ink(c, DUSK.brassDark);
  softRect(c, cx - 14, housingTop + 128, 28, 26, 4);
  // The lens housing: a tall glass drum in a brass cage.
  const glassColour = cleaned ? 'rgba(159, 196, 212, 0.75)' : 'rgba(74, 90, 98, 0.85)';
  ink(c, glassColour);
  softRect(c, cx - 78, housingTop, 156, 132, 16);
  if (!cleaned) {
    // Soot: dark smudges creeping up the glass from the burner.
    ink(c, 'rgba(34, 29, 26, 0.7)');
    poly(c, [[cx - 78, housingTop + 132], [cx - 40, housingTop + 132], [cx - 58, housingTop + 60], [cx - 78, housingTop + 84]]);
    poly(c, [[cx + 78, housingTop + 132], [cx + 44, housingTop + 132], [cx + 60, housingTop + 72], [cx + 78, housingTop + 92]]);
  }
  // The brass cage: vertical ribs and two rings round the drum.
  edge(c, DUSK.brass, 4);
  for (const rx of [-52, -26, 0, 26, 52]) {
    c.beginPath();
    c.moveTo(cx + rx, housingTop + 4);
    c.lineTo(cx + rx, housingTop + 128);
    c.stroke();
  }
  c.beginPath();
  c.moveTo(cx - 82, housingTop + 10);
  c.lineTo(cx + 82, housingTop + 10);
  c.moveTo(cx - 82, housingTop + 122);
  c.lineTo(cx + 82, housingTop + 122);
  c.stroke();
  // The cap and the vent on top.
  ink(c, DUSK.brassDark);
  poly(c, [[cx - 84, housingTop], [cx + 84, housingTop], [cx + 60, housingTop - 22], [cx - 60, housingTop - 22]]);
  ink(c, DUSK.iron);
  c.fillRect(cx - 8, housingTop - 38, 16, 18);
  // Oil: a dark sheen at the bottom of the burner glass.
  if (oiled) {
    ink(c, 'rgba(60, 40, 16, 0.85)');
    softRect(c, cx - 70, housingTop + 108, 140, 20, 8);
  }
  // The wick: a pale cord standing up out of the burner.
  if (wicked) {
    ink(c, '#f2ead8');
    softRect(c, cx - 4, housingTop + 96, 8, 34, 3);
  }
  // The prism: a bright triangle hung in the middle of the lens.
  if (prismed) {
    glow(c, cx, housingTop + 66, 44, 'rgba(159, 196, 212, A)', 0.5);
    prism(c, cx, housingTop + 66, 1.2);
  }
  // The flame, when the lamp burns: a teardrop that flickers with time.
  if (lit) {
    const fl = 1 + Math.sin(t * 9) * 0.12 + Math.sin(t * 23) * 0.06;
    glow(c, cx, housingTop + 92, 90, 'rgba(255, 217, 138, A)', 0.8);
    ink(c, DUSK.lampHot);
    c.beginPath();
    c.moveTo(cx, housingTop + 66);
    c.quadraticCurveTo(cx + 12 * fl, housingTop + 92, cx, housingTop + 108);
    c.quadraticCurveTo(cx - 12 * fl, housingTop + 92, cx, housingTop + 66);
    c.fill();
    ink(c, '#ff9a3d');
    oval(c, cx, housingTop + 100, 6 * fl, 8 * fl);
  }
}

export function lampRoom(c, t, oiled, cleaned, wicked, prismed, lit, raised, angle, prog, cranked) {
  // The round room: a warm plaster wall, a domed ceiling, a plank floor.
  c.fillStyle = vGrad(c, 0, 0, STAGE_W, 440, [
    [0, '#3a2f28'],
    [1, '#54402c'],
  ]);
  c.fillRect(0, 0, STAGE_W, 440);
  ink(c, '#2c231c');
  c.beginPath();
  c.moveTo(0, 120);
  c.quadraticCurveTo(640, -60, 1280, 120);
  c.lineTo(1280, 0);
  c.lineTo(0, 0);
  c.closePath();
  c.fill();
  // Ribs running up the dome, like the inside of a lantern.
  edge(c, 'rgba(0, 0, 0, 0.3)', 3);
  for (const rx of [160, 420, 640, 860, 1120]) {
    c.beginPath();
    c.moveTo(rx, 96);
    c.quadraticCurveTo(rx + (640 - rx) * 0.2, 30, 640, 8);
    c.stroke();
  }
  // The floor, with a round rug under the lamp.
  ink(c, DUSK.floorWood);
  c.fillRect(0, 440, STAGE_W, 196);
  edge(c, DUSK.floorLine, 2);
  for (let x = 0; x < STAGE_W; x += 96) {
    c.beginPath();
    c.moveTo(x, 440);
    c.lineTo(x - 40, 636);
    c.stroke();
  }
  ink(c, '#5a3a3a');
  oval(c, 640, 540, 210, 36);
  ink(c, '#7a4a4a');
  oval(c, 640, 540, 168, 26);
  lampWindow(c, t, prog, 90, 120);
  lampWindow(c, t, prog, 1020, 120);
  // The cupboard, at the world's (326, 326, 138, 138): two doors, brass
  // knobs, and a cloth folded on top.
  ink(c, DUSK.woodDark);
  softRect(c, 326, 326, 138, 138, 6);
  ink(c, DUSK.wood);
  softRect(c, 334, 334, 122, 122, 4);
  edge(c, DUSK.woodDark, 2);
  c.beginPath();
  c.moveTo(395, 334);
  c.lineTo(395, 456);
  c.stroke();
  softRect(c, 342, 342, 44, 50, 3);
  c.stroke();
  softRect(c, 404, 342, 44, 50, 3);
  c.stroke();
  softRect(c, 342, 400, 44, 48, 3);
  c.stroke();
  softRect(c, 404, 400, 44, 48, 3);
  c.stroke();
  ink(c, DUSK.brass);
  disc(c, 388, 372, 4);
  disc(c, 402, 372, 4);
  lensCloth(c, 395, 316, 0.8);
  // The stairs back down, at the world's (56, 376, 210, 88).
  ink(c, DUSK.stoneDark);
  for (let i = 0; i < 3; i += 1) softRect(c, 56 + i * 10, 440 - i * 22, 210 - i * 10, 20, 3);
  ink(c, DUSK.stone);
  c.fillRect(56, 374, 210, 8);
  // The logbook, open on its lectern, at the world's (466, 388, 98, 36).
  ink(c, DUSK.woodDark);
  poly(c, [[486, 424], [544, 424], [556, 452], [474, 452]]);
  ink(c, DUSK.paper);
  poly(c, [[466, 392], [515, 388], [515, 420], [466, 424]]);
  poly(c, [[515, 388], [564, 392], [564, 424], [515, 420]]);
  edge(c, DUSK.paperInk, 1);
  for (let i = 0; i < 3; i += 1) {
    c.beginPath();
    c.moveTo(474, 398 + i * 7);
    c.lineTo(508, 396 + i * 7);
    c.stroke();
    c.beginPath();
    c.moveTo(522, 396 + i * 7);
    c.lineTo(556, 398 + i * 7);
    c.stroke();
  }
  // The winch, at the world's (1016, 396, 158, 68): a drum on a frame,
  // with the crank fitted once Wren has fixed it on.
  ink(c, DUSK.woodDark);
  c.fillRect(1024, 396, 12, 64);
  c.fillRect(1154, 396, 12, 64);
  ink(c, DUSK.wood);
  oval(c, 1095, 428, 66, 26);
  edge(c, DUSK.iron, 4);
  ovalRing(c, 1095, 428, 66, 26);
  ink(c, DUSK.iron);
  disc(c, 1095, 428, 10);
  edge(c, DUSK.rope, 3);
  c.beginPath();
  c.moveTo(1095, 428);
  c.lineTo(1095, 330);
  c.stroke();
  if (cranked) crankHandle(c, 1095, 428, 1.3);
  // A chain from the winch drum up to the lamp housing.
  edge(c, DUSK.iron, 2);
  c.beginPath();
  c.moveTo(1095, 402);
  c.lineTo(760, 220);
  c.stroke();
  greatLamp(c, t, oiled, cleaned, wicked, prismed, lit, raised);
  // The beam, when the lamp burns, thrown out through the windows.
  if (lit) {
    beamWedge(c, 640, 268, angle, 700, 90, true);
    beamWedge(c, 640, 268, angle + Math.PI, 500, 70, true);
  }
  // Hanging chains and a spare hook, for the shape of the room.
  edge(c, DUSK.iron, 2);
  c.beginPath();
  c.moveTo(240, 0);
  c.lineTo(240, 60);
  c.moveTo(1040, 0);
  c.lineTo(1040, 60);
  c.stroke();
  ink(c, DUSK.brass);
  disc(c, 240, 66, 5);
  disc(c, 1040, 66, 5);
}

// ---------------------------------------------------------------------------
// The dawn: the win screen's sunrise over a calm sea.
// ---------------------------------------------------------------------------

export function dawn(c, t) {
  // A sunrise wash: violet at the top, gold at the horizon.
  c.fillStyle = vGrad(c, 0, 0, STAGE_W, 420, [
    [0, '#2c2150'],
    [0.45, '#8a4a5a'],
    [0.8, '#e89a52'],
    [1, '#ffd98a'],
  ]);
  c.fillRect(0, 0, STAGE_W, 420);
  // The sun, rising, with long soft rays.
  const sunY = 330 - Math.min(1, t * 0.02) * 60;
  glow(c, 640, sunY, 220, 'rgba(255, 217, 138, A)', 0.9);
  ink(c, '#fff3c4');
  disc(c, 640, sunY, 52);
  edge(c, 'rgba(255, 243, 196, 0.7)', 3);
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * TAU + t * 0.02;
    c.beginPath();
    c.moveTo(640 + Math.cos(a) * 66, sunY + Math.sin(a) * 66);
    c.lineTo(640 + Math.cos(a) * 92, sunY + Math.sin(a) * 92);
    c.stroke();
  }
  // A calm sea with a road of gold leading to the sun.
  c.fillStyle = vGrad(c, 0, 420, STAGE_W, 220, [
    [0, '#c96f3f'],
    [1, '#16233f'],
  ]);
  c.fillRect(0, 420, STAGE_W, 220);
  ink(c, 'rgba(255, 217, 138, 0.5)');
  poly(c, [[560, 420], [720, 420], [860, 640], [420, 640]]);
  edge(c, 'rgba(255, 243, 196, 0.5)', 2);
  for (let i = 0; i < 8; i += 1) {
    const wy = 440 + i * 24;
    const ww = 60 + i * 22;
    c.beginPath();
    c.moveTo(640 - ww, wy);
    c.lineTo(640 + ww, wy);
    c.stroke();
  }
  // The lighthouse, dark against the light, its lamp out at last.
  ink(c, '#1b1624');
  poly(c, [[1060, 640], [1072, 300], [1128, 300], [1140, 640]]);
  c.fillRect(1052, 292, 96, 10);
  softRect(c, 1076, 250, 48, 44, 4);
  poly(c, [[1070, 250], [1130, 250], [1100, 226]]);
  // Gulls, heading home in the morning light.
  edge(c, '#2c2620', 2.5);
  for (let i = 0; i < 3; i += 1) {
    const gx = 300 + i * 130 + Math.sin(t * 0.4 + i) * 20;
    const gy = 180 + i * 36;
    const flap = Math.sin(t * 5 + i * 2) * 8;
    c.beginPath();
    c.moveTo(gx - 22, gy - flap * 0.3);
    c.quadraticCurveTo(gx - 8, gy - 10 - flap, gx, gy);
    c.quadraticCurveTo(gx + 8, gy - 10 - flap, gx + 22, gy - flap * 0.3);
    c.stroke();
  }
  // A soft wash over the bottom, so the win panel sits cleanly on top.
  c.fillStyle = 'rgba(10, 10, 24, 0.25)';
  c.fillRect(0, 480, STAGE_W, 240);
}
