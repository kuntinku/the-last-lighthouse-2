// The screenshot scenes behind ?shot=cliff|cottage|jetty|lamproom|dawn.
// Each one is a state real play reaches — the same flags, inventory and
// dialogue a player would have at that moment — staged at a fixed time so
// the frame is the same every run, then frozen for the screenshot.
import { hotspotsForScene } from './world.js';

function findSpot(world, id) {
  return hotspotsForScene(world).find((spot) => spot.id === id) ?? null;
}

// Put the dialogue box on screen, fully typed, the way a player sees it.
function stageDialogue(world, lines) {
  world.dialogue = { lines, index: 0, charsShown: lines[0].text.length };
}

function stageHover(world, spotId, mouseX, mouseY) {
  world.hover = findSpot(world, spotId);
  world.mouse = { x: mouseX, y: mouseY };
}

export function stageShot(name, world) {
  world.screen = 'play';
  world.frozen = true;
  world.time = 5.0; // a moment when the "click to continue" blink is bright
  if (name === 'cottage') {
    world.scene = 'cottage';
    world.shipElapsed = 110;
    world.flags.metTam = true;
    world.flags.hasMatches = true;
    world.flags.hasOil = true;
    world.flags.hasKey = true;
    world.inventory = ['matches', 'oilcan', 'key'];
    world.wren.x = 470;
    world.wren.facing = 1;
    stageDialogue(world, [
      { speaker: 'Wren', text: 'Marmalade is sitting on the crank handle, guarding it like treasure. Of course she is.' },
    ]);
    stageHover(world, 'workbench', 640, 388);
    return;
  }
  if (name === 'jetty') {
    world.scene = 'jetty';
    world.shipElapsed = 180;
    world.flags.metTam = true;
    world.flags.hasMatches = true;
    world.flags.hasOil = true;
    world.flags.hasKey = true;
    world.flags.hasCrank = true;
    world.flags.catOnBench = false;
    world.inventory = ['matches', 'oilcan', 'key', 'crank'];
    world.wren.x = 470;
    world.wren.facing = 1;
    stageDialogue(world, [
      { speaker: 'Wren', text: 'A spare wick, white as new rope. The lamp is waiting for it.' },
    ]);
    stageHover(world, 'tacklebox', 620, 426);
    return;
  }
  if (name === 'lamproom') {
    world.scene = 'lamp';
    world.shipElapsed = 260;
    world.flags.metTam = true;
    world.flags.hasMatches = true;
    world.flags.hasOil = true;
    world.flags.hasKey = true;
    world.flags.hasCrank = true;
    world.flags.hasCloth = true;
    world.flags.hasWick = true;
    world.flags.doorUnlocked = true;
    world.flags.lampOiled = true;
    world.flags.lampCleaned = true;
    world.flags.wickFitted = true;
    world.flags.lampLit = true;
    world.flags.catOnBench = false;
    world.inventory = ['matches', 'cloth'];
    world.wren.x = 520;
    world.wren.facing = 1;
    stageDialogue(world, [
      { speaker: '', text: 'The match flares — and the wick catches. The great lamp burns again, gold as sunrise.' },
    ]);
    stageHover(world, 'lamp', 640, 330);
    return;
  }
  if (name === 'dawn') {
    world.screen = 'win';
    world.winElapsed = 240;
    world.hintsUsed = 0;
    return;
  }
  // The cover: the cliff at dusk, Tam talking, oil in hand.
  world.scene = 'cliff';
  world.shipElapsed = 65;
  world.flags.metTam = true;
  world.flags.hasMatches = true;
  world.flags.hasOil = true;
  world.inventory = ['matches', 'oilcan'];
  world.wren.x = 560;
  world.wren.facing = 1;
  stageDialogue(world, [
    { speaker: 'Old Tam', text: 'There’s the oil. Now the lamp room door — the key’s under the cottage mat, where it always is. Don’t tell the gulls.' },
  ]);
  stageHover(world, 'tam', 755, 390);
}
