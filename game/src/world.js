// The world: scenes, hotspots, items and the puzzle chain.
// One job: what is where, what happens when Wren uses it, and which flags
// remember it. Rendering lives in render.js, drawing lives in art.js.
import { GROUND_Y, WALK_SPEED } from './config.js';
import { LOOK_LINES, TAM_DIALOGUE, ACTION_LINES, HINT_LINES } from './dialogue.js';

export const ITEM_DEFS = {
  matches: { name: 'Matches', blurb: 'A box of matches. Strike away from your coat.' },
  key: { name: 'Brass Key', blurb: 'Warm from the house. It fits the lamp room door.' },
  oilcan: { name: 'Oil Can', blurb: 'Full to the brim. It sloshes like the sea.' },
  crank: { name: 'Crank Handle', blurb: 'Heavy, brass, and exactly what the winch is missing.' },
  cloth: { name: 'Lens Cloth', blurb: 'Soft as a cloud. It takes soot right off the glass.' },
  wick: { name: 'Spare Wick', blurb: 'White as new rope. The lamp is waiting for it.' },
};

// The four places Wren can stand: the cliff, the cottage, the lamp room, the jetty.
export const SCENES = ['cliff', 'cottage', 'lamp', 'jetty'];

export function createWorld() {
  return {
    scene: 'cliff',
    screen: 'title', // title | play | win | fail
    time: 0,
    shipElapsed: 0,
    shipWarned: false,
    hintsUsed: 0,
    flags: {
      metTam: false,
      hasMatches: false,
      hasOil: false,
      hasKey: false,
      hasCrank: false,
      hasCloth: false,
      hasWick: false,
      doorUnlocked: false,
      lampOiled: false,
      lampCleaned: false,
      wickFitted: false,
      lampLit: false,
      crankAttached: false,
      lampRaised: false,
      catOnBench: true,
    },
    inventory: [],
    selectedItem: null,
    wren: { x: 420, facing: 1, walking: false, walkPhase: 0, targetX: null, pendingAction: null },
    sceneX: { cliff: 420, cottage: 130, lamp: 220, jetty: 300 },
    dialogue: null,
    hover: null,
    beamAngle: -0.6,
    winElapsed: 0,
    titleShown: false,
  };
}

// Say a line (or several) in the dialogue box. Returns nothing; render reads it.
export function say(world, lines) {
  world.dialogue = { lines, index: 0, charsShown: 0 };
}

// Advance the dialogue: finish the line, or move to the next, or close it.
export function advanceDialogue(world) {
  const dialogue = world.dialogue;
  if (!dialogue) return false;
  const line = dialogue.lines[dialogue.index];
  if (dialogue.charsShown < line.text.length) {
    dialogue.charsShown = line.text.length;
    return true;
  }
  dialogue.index += 1;
  dialogue.charsShown = 0;
  if (dialogue.index >= dialogue.lines.length) world.dialogue = null;
  return true;
}

function giveItem(world, itemId) {
  if (!world.inventory.includes(itemId)) world.inventory.push(itemId);
}

function takeItem(world, itemId) {
  world.inventory = world.inventory.filter((item) => item !== itemId);
  if (world.selectedItem === itemId) world.selectedItem = null;
}

// Walk Wren to x, then run the action when she arrives.
export function walkThenDo(world, x, action) {
  const wren = world.wren;
  wren.targetX = Math.max(60, Math.min(1220, x));
  wren.pendingAction = action;
  if (Math.abs(wren.x - wren.targetX) < 6) {
    wren.targetX = null;
    wren.pendingAction = null;
    action();
  }
}

export function updateWren(world, dt) {
  const wren = world.wren;
  if (wren.targetX === null) {
    wren.walking = false;
    return;
  }
  const distance = wren.targetX - wren.x;
  const step = WALK_SPEED * dt;
  wren.facing = distance >= 0 ? 1 : -1;
  if (Math.abs(distance) <= step) {
    wren.x = wren.targetX;
    wren.targetX = null;
    wren.walking = false;
    const action = wren.pendingAction;
    wren.pendingAction = null;
    if (action) action();
  } else {
    wren.x += Math.sign(distance) * step;
    wren.walking = true;
    wren.walkPhase += dt * 9;
  }
}

// ---- Hotspots ----
// A hotspot is { id, x, y, w, h, verb, label, look, walkTo, action }.
// verb is what the cursor says; action runs after Wren walks to walkTo.
function hotspot(id, x, y, w, h, verb, label, look, walkTo, action) {
  return { id, x, y, w, h, verb, label, look, walkTo, action };
}

export function hotspotsForScene(world) {
  const flags = world.flags;
  if (world.scene === 'cliff') {
    const shipX = 1080 - Math.min(1, world.shipElapsed / 540) * 460;
    return [
      hotspot('tam', 700, 310, 110, 150, 'talk', 'Old Tam', LOOK_LINES.tam, 700, () => talkToTam(world)),
      hotspot('lighthouse-door', 920, 378, 64, 82, flags.doorUnlocked ? 'go' : 'open', flags.doorUnlocked ? 'the lamp room' : 'the lamp room door', LOOK_LINES.door, 950, () => useLighthouseDoor(world)),
      hotspot('cottage-door', 236, 330, 74, 130, 'go', 'the cottage', LOOK_LINES.cottage, 280, () => changeScene(world, 'cottage', 130)),
      hotspot('jetty-steps', 60, 430, 130, 90, 'go', 'the jetty', LOOK_LINES.jettySteps, 120, () => changeScene(world, 'jetty', 300)),
      hotspot('lighthouse', 896, 170, 110, 200, 'look', 'the lighthouse', LOOK_LINES.lighthouse, 950, () => say(world, [{ speaker: '', text: LOOK_LINES.lighthouse }])),
      hotspot('sea', 330, 346, 350, 110, 'look', 'the sea', LOOK_LINES.sea, world.wren.x, () => say(world, [{ speaker: '', text: LOOK_LINES.sea }])),
      hotspot('ship', shipX - 45, 320, 90, 30, 'look', 'the Meridian', LOOK_LINES.ship, world.wren.x, () => say(world, [{ speaker: '', text: LOOK_LINES.ship }])),
      hotspot('gull', 640 + Math.sin(world.time * 0.25) * 420 - 45, 150 + Math.sin(world.time * 0.7) * 40 - 30, 90, 60, 'look', 'the gull', LOOK_LINES.gull, world.wren.x, () => say(world, [{ speaker: '', text: ACTION_LINES.gullScare }])),
    ];
  }
  if (world.scene === 'cottage') {
    return [
      hotspot('oilcan', 316, 196, 40, 56, 'take', 'the oil can', LOOK_LINES.shelf, 340, () => takeOilCan(world)),
      hotspot('workbench', 600, 368, 90, 34, flags.catOnBench ? 'look' : 'take', flags.catOnBench ? 'the workbench' : 'the crank handle', LOOK_LINES.workbench, 640, () => takeCrankHandle(world)),
      hotspot('cat', 596, flags.catOnBench ? 352 : 410, 90, flags.catOnBench ? 50 : 40, 'talk', 'Marmalade', LOOK_LINES.cat, 640, () => petCat(world)),
      hotspot('mat', 52, 438, 138, 26, 'take', 'the doormat', LOOK_LINES.mat, 120, () => liftMat(world)),
      hotspot('door', 56, 256, 118, 180, 'go', 'the cliff', LOOK_LINES.cottage, 120, () => changeScene(world, 'cliff', 280)),
      hotspot('window', 946, 106, 250, 220, 'look', 'the window', LOOK_LINES.sea, world.wren.x, () => say(world, [{ speaker: '', text: LOOK_LINES.sea }])),
      hotspot('kettle', 1076, 346, 140, 114, 'look', 'the kettle', LOOK_LINES.kettle, 1100, () => say(world, [{ speaker: '', text: LOOK_LINES.kettle }])),
      hotspot('chart', 496, 146, 158, 118, 'look', 'the chart', LOOK_LINES.chart, 580, () => say(world, [{ speaker: '', text: LOOK_LINES.chart }])),
    ];
  }
  if (world.scene === 'jetty') {
    const shipX = 1080 - Math.min(1, world.shipElapsed / 540) * 460;
    return [
      hotspot('tacklebox', 560, 394, 120, 64, flags.hasWick ? 'look' : 'take', flags.hasWick ? 'the tackle box' : 'the spare wick', LOOK_LINES.tacklebox, 620, () => takeWick(world)),
      hotspot('telescope', 980, 250, 130, 140, 'look', 'the telescope', LOOK_LINES.telescope, 1040, () => lookThroughTelescope(world)),
      hotspot('rowboat', 700, 400, 200, 60, 'look', 'the rowboat', LOOK_LINES.rowboat, 800, () => say(world, [{ speaker: '', text: ACTION_LINES.rowboatLook.text }])),
      hotspot('rope', 300, 400, 90, 60, 'look', 'the rope', LOOK_LINES.rope, 345, () => say(world, [{ speaker: '', text: LOOK_LINES.rope }])),
      hotspot('gullpost', 1120, 300, 80, 90, 'look', 'the gull', LOOK_LINES.gullpost, 1150, () => say(world, [{ speaker: '', text: ACTION_LINES.gullScare }])),
      hotspot('cliff-path', 60, 380, 130, 90, 'go', 'the cliff', LOOK_LINES.jetty, 120, () => changeScene(world, 'cliff', 130)),
      hotspot('ship', shipX - 45, 320, 90, 30, 'look', 'the Meridian', LOOK_LINES.ship, world.wren.x, () => say(world, [{ speaker: '', text: LOOK_LINES.ship }])),
    ];
  }
  // Lamp room.
  return [
    hotspot('lamp', 548, 200, 184, 300, 'use', 'the great lamp', flags.lampOiled && flags.lampCleaned && flags.wickFitted ? LOOK_LINES.lampWicked : flags.lampOiled && !flags.lampCleaned ? LOOK_LINES.lampOiled : flags.lampCleaned ? LOOK_LINES.lampCleaned : LOOK_LINES.lampDark, 640, () => lookAtLamp(world)),
    hotspot('cupboard', 326, 326, 138, 138, 'open', 'the cupboard', LOOK_LINES.cupboard, 400, () => openCupboard(world)),
    hotspot('winch', 1016, 396, 158, 68, 'use', 'the winch', LOOK_LINES.winch, 1095, () => turnWinch(world)),
    hotspot('stairs', 56, 376, 210, 88, 'go', 'the stairs', LOOK_LINES.stairs, 180, () => changeScene(world, 'cliff', 950)),
    hotspot('logbook', 466, 388, 98, 36, 'look', 'the logbook', LOOK_LINES.logbook, 520, () => say(world, [{ speaker: '', text: ACTION_LINES.logbookRead }])),
    hotspot('lamp-window', 90, 120, 170, 220, 'look', 'the sea', LOOK_LINES.ship, world.wren.x, () => say(world, [{ speaker: '', text: LOOK_LINES.ship }])),
  ];
}

export function changeScene(world, scene, entryX) {
  world.sceneX[world.scene] = world.wren.x;
  world.scene = scene;
  world.wren.x = entryX;
  world.wren.targetX = null;
  world.wren.pendingAction = null;
  world.selectedItem = null;
  world.hover = null;
}

// ---- The puzzle chain, one function per step ----

export function talkToTam(world) {
  const flags = world.flags;
  const branch = TAM_DIALOGUE.find((entry) => entry.when(flags));
  say(world, branch.lines);
  if (!flags.metTam) {
    flags.metTam = true;
    flags.hasMatches = true;
    giveItem(world, 'matches');
  }
}

function useLighthouseDoor(world) {
  const flags = world.flags;
  if (!flags.doorUnlocked) {
    say(world, [{ speaker: 'Wren', text: ACTION_LINES.doorLocked.text }]);
    return;
  }
  changeScene(world, 'lamp', 220);
}

function takeOilCan(world) {
  if (world.flags.hasOil) return;
  world.flags.hasOil = true;
  giveItem(world, 'oilcan');
  say(world, [{ speaker: 'Wren', text: ACTION_LINES.takeOil.text }]);
}

function takeCrankHandle(world) {
  const flags = world.flags;
  if (flags.catOnBench) {
    say(world, [{ speaker: 'Wren', text: ACTION_LINES.catAsleep.text }]);
    return;
  }
  if (flags.hasCrank) return;
  flags.hasCrank = true;
  giveItem(world, 'crank');
  say(world, [{ speaker: 'Wren', text: ACTION_LINES.takeCrank.text }]);
}

function petCat(world) {
  const flags = world.flags;
  if (flags.catOnBench) {
    flags.catOnBench = false;
    say(world, [{ speaker: '', text: ACTION_LINES.catMoves.text }]);
  } else {
    say(world, [{ speaker: '', text: ACTION_LINES.catPurr.text }]);
  }
}

function liftMat(world) {
  const flags = world.flags;
  if (flags.hasKey) {
    say(world, [{ speaker: 'Wren', text: LOOK_LINES.mat }]);
    return;
  }
  flags.hasKey = true;
  giveItem(world, 'key');
  say(world, [{ speaker: 'Wren', text: ACTION_LINES.takeKey.text }]);
}

function openCupboard(world) {
  const flags = world.flags;
  if (flags.hasCloth) {
    say(world, [{ speaker: 'Wren', text: LOOK_LINES.cupboard }]);
    return;
  }
  flags.hasCloth = true;
  giveItem(world, 'cloth');
  say(world, [{ speaker: 'Wren', text: ACTION_LINES.takeCloth.text }]);
}

function takeWick(world) {
  const flags = world.flags;
  if (flags.hasWick) {
    say(world, [{ speaker: 'Wren', text: LOOK_LINES.tacklebox }]);
    return;
  }
  flags.hasWick = true;
  giveItem(world, 'wick');
  say(world, [{ speaker: 'Wren', text: ACTION_LINES.takeWick.text }]);
}

function lookThroughTelescope(world) {
  say(world, [{ speaker: '', text: ACTION_LINES.telescopeLook.text }]);
}

function lookAtLamp(world) {
  const flags = world.flags;
  if (flags.lampLit) {
    say(world, [{ speaker: 'Wren', text: 'The lamp burns, gold and steady. Now raise her into the lens — the winch is waiting.' }]);
  } else if (flags.wickFitted) {
    say(world, [{ speaker: 'Wren', text: LOOK_LINES.lampWicked }]);
  } else if (flags.lampCleaned) {
    say(world, [{ speaker: 'Wren', text: LOOK_LINES.lampCleaned }]);
  } else if (flags.lampOiled) {
    say(world, [{ speaker: 'Wren', text: LOOK_LINES.lampOiled }]);
  } else {
    say(world, [{ speaker: 'Wren', text: LOOK_LINES.lampDark }]);
  }
}

function turnWinch(world) {
  const flags = world.flags;
  if (!flags.crankAttached) {
    say(world, [{ speaker: 'Wren', text: 'The winch has an empty socket where its crank handle should be. It won’t turn by hand — it’s older than Tam.' }]);
    return;
  }
  if (!flags.lampLit) {
    say(world, [{ speaker: 'Wren', text: 'No point raising a dark lamp. Light her first, then haul her up.' }]);
    return;
  }
  if (flags.lampRaised) return;
  flags.lampRaised = true;
  say(world, [{ speaker: '', text: ACTION_LINES.winchTurned.text }]);
}

// ---- Using an inventory item on a hotspot ----
export function useItemOn(world, itemId, spot) {
  const flags = world.flags;
  world.selectedItem = null;
  if (spot.id === 'lighthouse-door' && itemId === 'key') {
    if (!flags.doorUnlocked) {
      flags.doorUnlocked = true;
      say(world, [{ speaker: '', text: ACTION_LINES.doorUnlocked.text }]);
    }
    return;
  }
  if (spot.id === 'lamp' && itemId === 'oilcan') {
    if (!flags.lampOiled) {
      flags.lampOiled = true;
      takeItem(world, 'oilcan');
      say(world, [{ speaker: '', text: ACTION_LINES.oilPoured.text }]);
    } else {
      say(world, [{ speaker: 'Wren', text: 'The lamp is full already. No sense in drowning her.' }]);
    }
    return;
  }
  if (spot.id === 'lamp' && itemId === 'cloth') {
    if (!flags.lampOiled) {
      say(world, [{ speaker: 'Wren', text: 'Nothing to clean yet — the lamp is still dry. Oil first.' }]);
    } else if (!flags.lampCleaned) {
      flags.lampCleaned = true;
      say(world, [{ speaker: '', text: ACTION_LINES.lampCleanedLine.text }]);
    } else {
      say(world, [{ speaker: 'Wren', text: 'The glass already shines. It’s the spark she needs now.' }]);
    }
    return;
  }
  if (spot.id === 'lamp' && itemId === 'wick') {
    if (!flags.lampOiled) {
      say(world, [{ speaker: 'Wren', text: ACTION_LINES.wickBeforeOil.text }]);
    } else if (!flags.lampCleaned) {
      say(world, [{ speaker: 'Wren', text: ACTION_LINES.wickBeforeClean.text }]);
    } else if (!flags.wickFitted) {
      flags.wickFitted = true;
      takeItem(world, 'wick');
      say(world, [{ speaker: '', text: ACTION_LINES.wickFittedLine.text }]);
    }
    return;
  }
  if (spot.id === 'lamp' && itemId === 'matches') {
    if (!flags.lampOiled) {
      say(world, [{ speaker: 'Wren', text: ACTION_LINES.lightBeforeOil.text }]);
    } else if (!flags.lampCleaned) {
      say(world, [{ speaker: 'Wren', text: ACTION_LINES.lightBeforeClean.text }]);
    } else if (!flags.wickFitted) {
      say(world, [{ speaker: 'Wren', text: ACTION_LINES.lightBeforeWick.text }]);
    } else if (!flags.lampLit) {
      flags.lampLit = true;
      say(world, [{ speaker: '', text: ACTION_LINES.lampLitLine.text }]);
    }
    return;
  }
  if (spot.id === 'winch' && itemId === 'crank') {
    if (!flags.crankAttached) {
      flags.crankAttached = true;
      takeItem(world, 'crank');
      say(world, [{ speaker: '', text: ACTION_LINES.crankAttached.text }]);
    }
    return;
  }
  if (spot.id === 'tam' && itemId === 'matches') {
    say(world, [{ speaker: 'Old Tam', text: 'Keep them, Wren. You’ll need them more than I will — my hands shake too much to strike one tonight.' }]);
    return;
  }
  say(world, [{ speaker: 'Wren', text: ACTION_LINES.wrongUse.text }]);
}

// Two inventory items used on each other: mostly a gentle refusal, except
// the one pair a player might reasonably try first.
export function combineItems(world, firstId, secondId) {
  world.selectedItem = null;
  if ((firstId === 'wick' && secondId === 'matches') || (firstId === 'matches' && secondId === 'wick')) {
    say(world, [{ speaker: 'Wren', text: ACTION_LINES.combineWickMatches.text }]);
    return;
  }
  say(world, [{ speaker: 'Wren', text: ACTION_LINES.combineNo.text }]);
  void firstId;
  void secondId;
}

// The hint button: what to do next, from where the player stands.
export function currentHint(world) {
  const flags = world.flags;
  world.hintsUsed += 1;
  if (!flags.metTam) return HINT_LINES.start;
  if (!flags.hasOil) return HINT_LINES.oil;
  if (!flags.hasKey) return HINT_LINES.key;
  if (!flags.hasCrank) return HINT_LINES.crank;
  if (!flags.hasWick) return HINT_LINES.wick;
  if (!flags.lampOiled) return HINT_LINES.oilLamp;
  if (!flags.lampCleaned) return HINT_LINES.cloth;
  if (!flags.wickFitted) return HINT_LINES.wickFit;
  if (!flags.lampLit) return HINT_LINES.light;
  if (!flags.lampRaised) return HINT_LINES.raise;
  return 'The light is lit. Well done, keeper.';
}

// The objective line at the top of the screen.
export function currentObjective(world) {
  const flags = world.flags;
  if (flags.lampRaised) return 'The light is lit — the Meridian is safe.';
  if (flags.lampLit) return 'Raise the burning lamp into the lens with the winch.';
  if (flags.wickFitted) return 'Light the lamp with the matches.';
  if (flags.lampCleaned) return 'Fit the spare wick into the lamp.';
  if (flags.lampOiled) return 'Clean the sooty glass with the lens cloth.';
  if (flags.doorUnlocked) return 'Fill the lamp with oil, then clean its glass.';
  if (flags.hasWick) return 'Unlock the lamp room door with the brass key.';
  if (flags.hasKey) return 'Fetch the spare wick from the tackle box on the jetty.';
  if (flags.hasOil) return 'Find the lamp room key — Tam says it is under the cottage mat.';
  if (flags.metTam) return 'Fetch the oil can from the cottage shelf.';
  return 'Talk to Old Tam by the lighthouse door.';
}

// How far through the night's work Wren is, as a share from 0 to 1: the
// win screen and the hint button both read it.
export function puzzleProgress(world) {
  const flags = world.flags;
  const steps = [
    flags.metTam,
    flags.hasOil,
    flags.hasKey,
    flags.hasCrank,
    flags.hasWick,
    flags.doorUnlocked,
    flags.lampOiled,
    flags.lampCleaned,
    flags.wickFitted,
    flags.lampLit,
    flags.crankAttached,
    flags.lampRaised,
  ];
  const done = steps.filter(Boolean).length;
  return done / steps.length;
}
