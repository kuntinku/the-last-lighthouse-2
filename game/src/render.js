// The frame: scene, actors, and every piece of interface, drawn each tick.
// One job: turn the world into a picture. Game rules live in world.js.
import { VIEW, PALETTE, GROUND_Y, shipProgress, starsForWin, DIALOGUE_CHARS_PER_SECOND } from './config.js';
import { paintCliff, paintCottage, paintCellar, paintLampRoom, paintJetty, paintDawn, drawWren, drawTam, drawItemIcon } from './art.js';
import { currentObjective, puzzleProgress } from './world.js';
import { inventorySlots } from './inventory.js';
import { spotLabel } from './input.js';

const TOTAL_STEPS = 16;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrap(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function clock(seconds) {
  const minutes = Math.floor(seconds / 60);
  const rest = Math.floor(seconds % 60);
  return `${minutes}:${String(rest).padStart(2, '0')}`;
}

function topBar(ctx, world) {
  // Objective, top left, with a row of dots for the night's work so far.
  ctx.fillStyle = 'rgba(12, 12, 26, 0.72)';
  rr(ctx, 16, 12, 560, 46, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.dialogueBorder;
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('YOUR TASK', 30, 29);
  ctx.fillStyle = PALETTE.textLight;
  ctx.font = '15px Georgia, serif';
  ctx.fillText(currentObjective(world), 30, 48);
  const done = Math.round(puzzleProgress(world) * TOTAL_STEPS);
  for (let i = 0; i < TOTAL_STEPS; i += 1) {
    ctx.fillStyle = i < done ? '#f2c230' : 'rgba(245, 234, 210, 0.25)';
    ctx.beginPath();
    ctx.arc(548 - (TOTAL_STEPS - 1 - i) * 11, 26, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // The Meridian's approach, top centre: the clock the player races.
  const progress = shipProgress(world.shipElapsed);
  ctx.fillStyle = 'rgba(12, 12, 26, 0.72)';
  rr(ctx, 592, 12, 280, 46, 8);
  ctx.fill();
  ctx.fillStyle = progress > 0.75 ? '#e86a5a' : PALETTE.textLight;
  ctx.font = 'bold 12px Georgia, serif';
  ctx.fillText('THE MERIDIAN', 604, 29);
  ctx.fillStyle = '#2c4a6e';
  rr(ctx, 604, 34, 256, 8, 4);
  ctx.fill();
  ctx.fillStyle = progress > 0.75 ? '#e86a5a' : '#f2a65a';
  if (progress > 0) {
    rr(ctx, 604, 34, 256 * progress, 8, 4);
    ctx.fill();
  }
  // Hint and sound buttons, top right.
  ctx.fillStyle = 'rgba(12, 12, 26, 0.72)';
  rr(ctx, 1080, 12, 90, 46, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.textLight;
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('?  Hint', 1125, 41);
  ctx.fillStyle = 'rgba(12, 12, 26, 0.72)';
  rr(ctx, 1180, 12, 60, 46, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.textLight;
  ctx.fillText(world.muted ? 'Muted' : 'Sound', 1210, 41);
  ctx.textAlign = 'left';
}

function packStrip(ctx, world) {
  ctx.fillStyle = PALETTE.inventoryBg;
  rr(ctx, 16, 636, 1248, 84, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(242, 194, 48, 0.35)';
  ctx.lineWidth = 1;
  rr(ctx, 16, 636, 1248, 84, 10);
  ctx.stroke();
  ctx.fillStyle = PALETTE.dialogueBorder;
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('WREN’S PACK', 28, 678);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = 'italic 13px Georgia, serif';
  ctx.fillText('Click an object to pick it up — then click a thing in the world to use it.', 520, 678);
  for (const slot of inventorySlots(world)) {
    ctx.fillStyle = slot.selected ? 'rgba(242, 194, 48, 0.3)' : 'rgba(255, 255, 255, 0.07)';
    rr(ctx, slot.x, slot.y, slot.size, slot.size, 8);
    ctx.fill();
    ctx.strokeStyle = slot.selected ? PALETTE.dialogueBorder : 'rgba(245, 234, 210, 0.35)';
    ctx.lineWidth = slot.selected ? 3 : 1;
    rr(ctx, slot.x, slot.y, slot.size, slot.size, 8);
    ctx.stroke();
    drawItemIcon(ctx, slot.itemId, slot.x + slot.size / 2, slot.y + slot.size / 2 + 4, 1);
    ctx.fillStyle = PALETTE.textLight;
    ctx.font = '11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(slot.name, slot.x + slot.size / 2, slot.y + slot.size + 13);
    ctx.textAlign = 'left';
  }
  if (world.inventory.length === 0) {
    ctx.fillStyle = PALETTE.textDim;
    ctx.font = 'italic 14px Georgia, serif';
    ctx.fillText('Nothing yet — go and talk to Old Tam.', 520, 678);
  }
}

function talkBox(ctx, world) {
  const dialogue = world.dialogue;
  if (!dialogue) return;
  const line = dialogue.lines[dialogue.index];
  const shown = line.text.slice(0, Math.floor(dialogue.charsShown));
  ctx.fillStyle = PALETTE.dialogueBg;
  rr(ctx, 40, 478, 1200, 138, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.dialogueBorder;
  ctx.lineWidth = 2;
  rr(ctx, 40, 478, 1200, 138, 12);
  ctx.stroke();
  if (line.speaker) {
    ctx.fillStyle = PALETTE.dialogueBorder;
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(line.speaker.toUpperCase(), 64, 508);
  }
  ctx.fillStyle = PALETTE.textLight;
  ctx.font = '19px Georgia, serif';
  const wrapped = wrap(ctx, shown, 1152);
  wrapped.forEach((textLine, i) => {
    ctx.fillText(textLine, 64, 540 + i * 26);
  });
  if (dialogue.charsShown >= line.text.length) {
    const blink = Math.sin(world.time * 4) > 0 ? 1 : 0.25;
    ctx.globalAlpha = blink;
    ctx.fillStyle = PALETTE.dialogueBorder;
    ctx.font = 'bold 14px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(dialogue.index < dialogue.lines.length - 1 ? 'click to continue  ▸' : 'click to close  ▸', 1216, 600);
    ctx.globalAlpha = 1;
    ctx.textAlign = 'left';
  }
}

function hoverRing(ctx, world) {
  const spot = world.hover;
  if (!spot) return;
  // The ring stays even while a dialogue is open: it shows what you are
  // talking to, and the label says what a click would do next.
  const pulse = 0.6 + 0.4 * Math.sin(world.time * 5);
  ctx.save();
  ctx.globalAlpha = pulse;
  ctx.strokeStyle = PALETTE.hotspotRing;
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 6]);
  rr(ctx, spot.x - 4, spot.y - 4, spot.w + 8, spot.h + 8, 12);
  ctx.stroke();
  ctx.restore();
  // The cursor's word: what this click would do.
  const label = spotLabel(world, spot);
  if (label && world.mouse) {
    ctx.font = 'bold 15px Georgia, serif';
    const width = ctx.measureText(label).width + 24;
    const x = Math.min(VIEW.width - width - 8, world.mouse.x + 18);
    const y = Math.max(8, world.mouse.y - 34);
    ctx.fillStyle = 'rgba(12, 12, 26, 0.9)';
    rr(ctx, x, y, width, 28, 14);
    ctx.fill();
    ctx.strokeStyle = PALETTE.dialogueBorder;
    ctx.lineWidth = 1;
    rr(ctx, x, y, width, 28, 14);
    ctx.stroke();
    ctx.fillStyle = PALETTE.textLight;
    ctx.textAlign = 'left';
    ctx.fillText(label, x + 12, y + 19);
  }
}

function cursorDot(ctx, world) {
  if (!world.mouse || world.screen !== 'play') return;
  ctx.save();
  ctx.strokeStyle = '#f5ead2';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(world.mouse.x, world.mouse.y, 7, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#f2c230';
  ctx.beginPath();
  ctx.arc(world.mouse.x, world.mouse.y, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function scene(ctx, world) {
  const done = world.flags;
  const progress = shipProgress(world.shipElapsed);
  if (world.scene === 'cliff') {
    paintCliff(ctx, world.time, progress, done.lampLit, world.beamAngle);
    drawTam(ctx, 752, GROUND_Y, world.time);
  } else if (world.scene === 'cottage') {
    paintCottage(ctx, world.time, done.catOnBench, done.lampLit, done.hasCrank, done.hasOil);
  } else if (world.scene === 'cellar') {
    paintCellar(ctx, world.time, done.chestOpen, done.hasPrism, done.hasRustyKey);
  } else if (world.scene === 'jetty') {
    paintJetty(ctx, world.time, progress, done.lampLit, done.hasWick, world.beamAngle, done.flagsAnswered);
  } else {
    paintLampRoom(ctx, world.time, done.lampOiled, done.lampCleaned, done.wickFitted, done.prismFitted, done.lampLit, done.lampRaised, world.beamAngle, progress, done.crankAttached);
  }
  // Wren's shadow, then Wren herself.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.beginPath();
  ctx.ellipse(world.wren.x, GROUND_Y + 2, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  const carrying = world.selectedItem === 'oilcan' ? 'oilcan' : world.selectedItem === 'crank' ? 'crank' : world.selectedItem === 'wick' ? 'wick' : world.selectedItem === 'prism' ? 'prism' : null;
  drawWren(ctx, world.wren.x, GROUND_Y, world.wren.facing, world.wren.walking, world.wren.walkPhase, carrying);
  // Lightning, right after thunder: a white sheet over the open-air scenes.
  if (world.flash > 0 && (world.scene === 'cliff' || world.scene === 'jetty')) {
    ctx.fillStyle = `rgba(230, 235, 255, ${world.flash * 0.35})`;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  }
}

function titleScreen(ctx, world) {
  paintCliff(ctx, world.time, 0.12, false, -0.6);
  ctx.fillStyle = 'rgba(10, 10, 24, 0.45)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText('THE LAST LIGHTHOUSE', VIEW.width / 2, 220);
  ctx.fillStyle = '#f5ead2';
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText('A point-and-click adventure on the worst night of the year', VIEW.width / 2, 268);
  ctx.font = '18px Georgia, serif';
  ctx.fillStyle = '#b9ac93';
  ctx.fillText('The lamp has gone out. The Meridian is coming in blind.', VIEW.width / 2, 310);
  ctx.fillText('Help Wren relight it before the ship reaches the rocks.', VIEW.width / 2, 338);
  const pulse = 0.65 + 0.35 * Math.sin(world.time * 3);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#f2c230';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('— Click to begin —', VIEW.width / 2, 430);
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#f5ead2';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('Click a person or a thing to walk to it and use it  •  Right-click to look  •  Arrows walk  •  M mutes', VIEW.width / 2, 500);
  ctx.textAlign = 'left';
}

function winScreen(ctx, world) {
  paintDawn(ctx, world.time);
  ctx.fillStyle = 'rgba(10, 10, 24, 0.5)';
  rr(ctx, 290, 70, 700, 350, 16);
  ctx.fill();
  ctx.strokeStyle = PALETTE.dialogueBorder;
  ctx.lineWidth = 2;
  rr(ctx, 290, 70, 700, 350, 16);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.fillText('THE LIGHT IS LIT!', VIEW.width / 2, 150);
  ctx.fillStyle = '#f5ead2';
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillText('The Meridian turns away from the rocks, safe.', VIEW.width / 2, 194);
  ctx.fillText('Wren is a lighthouse keeper now — in full.', VIEW.width / 2, 224);
  const stars = starsForWin(world.winElapsed, world.hintsUsed);
  ctx.font = '44px Georgia, serif';
  ctx.fillStyle = '#f2c230';
  let starText = '';
  for (let i = 0; i < 3; i += 1) starText += i < stars ? '★' : '☆';
  ctx.fillText(starText, VIEW.width / 2, 290);
  ctx.font = '18px Georgia, serif';
  ctx.fillStyle = '#f5ead2';
  ctx.fillText(`Finished in ${clock(world.winElapsed)}  •  Hints used: ${world.hintsUsed}`, VIEW.width / 2, 334);
  ctx.fillStyle = '#f2c230';
  ctx.font = 'bold 22px Georgia, serif';
  const pulse = 0.65 + 0.35 * Math.sin(world.time * 3);
  ctx.globalAlpha = pulse;
  ctx.fillText('— Click to play again —', VIEW.width / 2, 384);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

function failScreen(ctx, world) {
  ctx.fillStyle = 'rgba(8, 8, 18, 0.82)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#e86a5a';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.fillText('THE SHIP STRUCK THE ROCKS', VIEW.width / 2, 280);
  ctx.fillStyle = '#f5ead2';
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillText('The crew made it to shore in the lifeboats — but the Meridian is lost.', VIEW.width / 2, 326);
  ctx.fillText('Wren knows the way now. Faster this time.', VIEW.width / 2, 356);
  const pulse = 0.65 + 0.35 * Math.sin(world.time * 3);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#f2c230';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('— Click to try again —', VIEW.width / 2, 440);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

export function render(ctx, world) {
  if (world.screen === 'title') {
    titleScreen(ctx, world);
    return;
  }
  if (world.screen === 'win') {
    winScreen(ctx, world);
    talkBox(ctx, world);
    return;
  }
  if (world.screen === 'fail') {
    scene(ctx, world);
    failScreen(ctx, world);
    talkBox(ctx, world);
    return;
  }
  scene(ctx, world);
  topBar(ctx, world);
  packStrip(ctx, world);
  talkBox(ctx, world);
  hoverRing(ctx, world);
  cursorDot(ctx, world);
}

// Advance the typewriter while a dialogue line is showing.
export function updateDialogue(world, dt) {
  const dialogue = world.dialogue;
  if (!dialogue) return;
  const line = dialogue.lines[dialogue.index];
  dialogue.charsShown = Math.min(line.text.length, dialogue.charsShown + dt * DIALOGUE_CHARS_PER_SECOND);
}
