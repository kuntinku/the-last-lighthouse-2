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

// The shared staging for a mid-game shot: Tam met, matches in hand.
function stageMidGame(world, scene, shipElapsed, inventory, wrenX) {
  world.scene = scene;
  world.shipElapsed = shipElapsed;
  world.flags.metTam = true;
  world.flags.hasMatches = true;
  world.inventory = inventory;
  world.wren.x = wrenX;
  world.wren.facing = 1;
}

export function stageShot(name, world) {
  world.screen = 'play';
  world.frozen = true;
  world.time = 5.0; // a moment when the "click to continue" blink is bright
  if (name === 'cottage') {
    stageMidGame(world, 'cottage', 110, ['matches', 'oilcan', 'key'], 470);
    world.flags.hasOil = true;
    world.flags.hasKey = true;
    stageDialogue(world, [
      { speaker: 'Wren', text: 'Marmalade is sitting on the crank handle, guarding it like treasure. Of course she is.' },
    ]);
    stageHover(world, 'workbench', 640, 388);
    return;
  }
  if (name === 'jetty') {
    stageMidGame(world, 'jetty', 180, ['matches', 'oilcan', 'key', 'crank'], 470);
    world.flags.hasOil = true;
    world.flags.hasKey = true;
    world.flags.hasCrank = true;
    world.flags.catOnBench = false;
    stageDialogue(world, [
      { speaker: 'Wren', text: 'A spare wick, white as new rope. The lamp is waiting for it.' },
    ]);
    stageHover(world, 'tacklebox', 620, 426);
    return;
  }
  if (name === 'lamproom') {
    stageMidGame(world, 'lamp', 260, ['matches', 'cloth'], 520);
    world.flags.hasOil = true;
    world.flags.hasKey = true;
    world.flags.hasCrank = true;
    world.flags.hasCloth = true;
    world.flags.hasWick = true;
    world.flags.doorUnlocked = true;
    world.flags.lampOiled = true;
    world.flags.lampCleaned = true;
    world.flags.wickFitted = true;
    world.flags.prismFitted = true;
    world.flags.lampLit = true;
    world.flags.catOnBench = false;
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
  stageMidGame(world, 'cliff', 65, ['matches', 'oilcan'], 560);
  world.flags.hasOil = true;
  stageDialogue(world, [
    { speaker: 'Old Tam', text: 'There’s the oil. Now the lamp room door — the key’s under the cottage mat, where it always is. Don’t tell the gulls.' },
  ]);
  stageHover(world, 'tam', 755, 390);
}
