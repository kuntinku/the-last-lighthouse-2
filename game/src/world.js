// The world: scenes, hotspots, items and the puzzle chain.
// One job: what is where, what happens when Wren uses it, and which flags
// remember it. Rendering lives in render.js, drawing lives in art.js.
import { GROUND_Y, WALK_SPEED } from './config.js';
import { LOOK_LINES, TAM_DIALOGUE, TAM_TALES, ACTION_LINES, HINT_LINES } from './dialogue.js';

export const ITEM_DEFS = {
  matches: { name: 'Matches', blurb: 'A box of matches. Strike away from your coat.' },
  key: { name: 'Brass Key', blurb: 'Warm from the house. It fits the lamp room door.' },
  oilcan: { name: 'Oil Can', blurb: 'Full to the brim. It sloshes like the sea.' },
  crank: { name: 'Crank Handle', blurb: 'Heavy, brass, and exactly what the winch is missing.' },
  cloth: { name: 'Lens Cloth', blurb: 'Soft as a cloud. It takes soot right off the glass.' },
  wick: { name: 'Spare Wick', blurb: 'White as new rope. The lamp is waiting for it.' },
  prism: { name: 'Spare Prism', blurb: 'Cut glass that catches even the dark and throws it back.' },
  rustykey: { name: 'Rusty Key', blurb: 'Small, rusted, and almost certainly the chest’s.' },
};

// The five places Wren can stand: cliff, cottage, cellar, lamp room, jetty.
export const SCENES = ['cliff', 'cottage', 'cellar', 'lamp', 'jetty'];

export function createWorld() {
  return {
    scene: 'cliff',
    screen: 'title', // title | play | win | fail
    time: 0,
    shipElapsed: 0,
    shipWarned: false,
    hintsUsed: 0,
    tamTalkCount: 0,
    flash: 0, // lightning flash, 1 just after thunder, fading to 0
    nextThunder: 26,
    flags: {
      metTam: false,
      hasMatches: false,
      hasOil: false,
      hasKey: false,
      hasCrank: false,
      hasCloth: false,
      hasWick: false,
      hasPrism: false,
      hasRustyKey: false,
      chestOpen: false,
      doorUnlocked: false,
      lampOiled: false,
      lampCleaned: false,
      wickFitted: false,
      prismFitted: false,
      lampLit: false,
      crankAttached: false,
      lampRaised: false,
      catOnBench: true,
      seenFlags: false,
      flagsAnswered: false,
    },
    inventory: [],
    selectedItem: null,
    wren: { x: 420, facing: 1, walking: false, walkPhase: 0, targetX: null, pendingAction: null },
    sceneX: { cliff: 420, cottage: 130, cellar: 300, lamp: 220, jetty: 300 },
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

function grant(world, itemId) {
  if (!world.inventory.includes(itemId)) world.inventory.push(itemId);
}

function remove(world, itemId) {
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
  const done = world.flags;
  if (world.scene === 'cliff') {
    const shipX = 1080 - Math.min(1, world.shipElapsed / 540) * 460;
    return [
      hotspot('tam', 700, 310, 110, 150, 'talk', 'Old Tam', LOOK_LINES.tam, 700, () => talkToTam(world)),
      hotspot('lighthouse-door', 920, 378, 64, 82, done.doorUnlocked ? 'go' : 'open', done.doorUnlocked ? 'the lamp room' : 'the lamp room door', LOOK_LINES.door, 950, () => useLighthouseDoor(world)),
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
      hotspot('workbench', 600, 368, 90, 34, done.catOnBench ? 'look' : 'take', done.catOnBench ? 'the workbench' : 'the crank handle', LOOK_LINES.workbench, 640, () => takeCrankHandle(world)),
      hotspot('cat', 596, done.catOnBench ? 352 : 410, 90, done.catOnBench ? 50 : 40, 'talk', 'Marmalade', LOOK_LINES.cat, 640, () => petCat(world)),
      hotspot('mat', 52, 438, 138, 26, 'take', 'the doormat', LOOK_LINES.mat, 120, () => liftMat(world)),
      hotspot('trapdoor', 420, 430, 130, 30, 'go', 'the cellar', LOOK_LINES.trapdoor, 480, () => changeScene(world, 'cellar', 300)),
      hotspot('door', 56, 256, 118, 180, 'go', 'the cliff', LOOK_LINES.cottage, 120, () => changeScene(world, 'cliff', 280)),
      hotspot('window', 946, 106, 250, 220, 'look', 'the window', LOOK_LINES.sea, world.wren.x, () => say(world, [{ speaker: '', text: LOOK_LINES.sea }])),
      hotspot('kettle', 1076, 346, 140, 114, 'look', 'the kettle', LOOK_LINES.kettle, 1100, () => say(world, [{ speaker: '', text: LOOK_LINES.kettle }])),
      hotspot('chart', 496, 146, 158, 118, 'look', 'the chart', LOOK_LINES.chart, 580, () => say(world, [{ speaker: '', text: LOOK_LINES.chart }])),
    ];
  }
  if (world.scene === 'cellar') {
    const spots = [
      hotspot('barrel', 180, 330, 110, 130, done.hasRustyKey ? 'look' : 'take', done.hasRustyKey ? 'the barrels' : 'the rusty key', LOOK_LINES.barrel, 235, () => searchBarrel(world)),
      hotspot('chest', 560, 330, 150, 100, done.chestOpen ? 'look' : 'open', done.chestOpen ? 'the open chest' : 'the sea chest', done.chestOpen ? LOOK_LINES.chestOpen : LOOK_LINES.chest, 635, () => openChest(world)),
      hotspot('cobweb', 1020, 120, 130, 110, 'look', 'the cobwebs', LOOK_LINES.cobweb, 1080, () => say(world, [{ speaker: '', text: LOOK_LINES.cobweb }])),
      hotspot('drip', 880, 380, 90, 80, 'look', 'the dripping water', LOOK_LINES.drip, 920, () => say(world, [{ speaker: '', text: LOOK_LINES.drip }])),
      hotspot('stairs', 60, 380, 130, 90, 'go', 'the cottage', LOOK_LINES.trapdoor, 120, () => changeScene(world, 'cottage', 480)),
    ];
    if (done.chestOpen && !done.hasPrism) {
      spots.push(hotspot('prism', 600, 330, 70, 60, 'take', 'the spare prism', LOOK_LINES.prism, 635, () => takePrism(world)));
    }
    return spots;
  }
  if (world.scene === 'jetty') {
    const shipX = 1080 - Math.min(1, world.shipElapsed / 540) * 460;
    return [
      hotspot('tacklebox', 560, 394, 120, 64, done.hasWick ? 'look' : 'take', done.hasWick ? 'the tackle box' : 'the spare wick', LOOK_LINES.tacklebox, 620, () => takeWick(world)),
      hotspot('telescope', 980, 250, 130, 140, 'look', 'the telescope', LOOK_LINES.telescope, 1040, () => lookThroughTelescope(world)),
      hotspot('flagpole', 1180, 180, 60, 220, 'use', 'the signal flagpole', LOOK_LINES.flagpole, 1150, () => hoistFlag(world)),
      hotspot('rowboat', 700, 400, 200, 60, 'look', 'the rowboat', LOOK_LINES.rowboat, 800, () => say(world, [{ speaker: '', text: ACTION_LINES.rowboatLook.text }])),
      hotspot('rope', 300, 400, 90, 60, 'look', 'the rope', LOOK_LINES.rope, 345, () => say(world, [{ speaker: '', text: LOOK_LINES.rope }])),
      hotspot('gullpost', 1120, 300, 80, 90, 'look', 'the gull', LOOK_LINES.gullpost, 1150, () => say(world, [{ speaker: '', text: ACTION_LINES.gullScare }])),
      hotspot('cliff-path', 60, 380, 130, 90, 'go', 'the cliff', LOOK_LINES.jetty, 120, () => changeScene(world, 'cliff', 130)),
      hotspot('ship', shipX - 45, 320, 90, 30, 'look', 'the Meridian', LOOK_LINES.ship, world.wren.x, () => say(world, [{ speaker: '', text: LOOK_LINES.ship }])),
    ];
  }
  // Lamp room.
  return [
    hotspot('lamp', 548, 200, 184, 300, 'use', 'the great lamp', done.prismFitted ? LOOK_LINES.lampPrism : done.lampOiled && done.lampCleaned && done.wickFitted ? LOOK_LINES.lampWicked : done.lampOiled && !done.lampCleaned ? LOOK_LINES.lampOiled : done.lampCleaned ? LOOK_LINES.lampCleaned : LOOK_LINES.lampDark, 640, () => lookAtLamp(world)),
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
  const done = world.flags;
  world.tamTalkCount += 1;
  // Every third chat, when nothing new has happened, Tam tells a story instead.
  if (done.metTam && !done.hasOil && world.tamTalkCount % 3 === 0) {
    const tale = TAM_TALES[(world.tamTalkCount / 3 - 1) % TAM_TALES.length];
    say(world, [tale]);
    return;
  }
  const branch = TAM_DIALOGUE.find((entry) => entry.when(done));
  say(world, branch.lines);
  if (!done.metTam) {
    done.metTam = true;
    done.hasMatches = true;
    grant(world, 'matches');
  }
}

function useLighthouseDoor(world) {
  const done = world.flags;
  if (!done.doorUnlocked) {
    say(world, [{ speaker: 'Wren', text: ACTION_LINES.doorLocked.text }]);
    return;
  }
  changeScene(world, 'lamp', 220);
}

function takeOilCan(world) {
  if (world.flags.hasOil) return;
  world.flags.hasOil = true;
  grant(world, 'oilcan');
  say(world, [{ speaker: 'Wren', text: ACTION_LINES.takeOil.text }]);
}

function takeCrankHandle(world) {
  const done = world.flags;
  if (done.catOnBench) {
    say(world, [{ speaker: 'Wren', text: ACTION_LINES.catAsleep.text }]);
    return;
  }
  if (done.hasCrank) return;
  done.hasCrank = true;
  grant(world, 'crank');
  say(world, [{ speaker: 'Wren', text: ACTION_LINES.takeCrank.text }]);
}

function petCat(world) {
  const done = world.flags;
  if (done.catOnBench) {
    done.catOnBench = false;
    say(world, [{ speaker: '', text: ACTION_LINES.catMoves.text }]);
  } else {
    say(world, [{ speaker: '', text: ACTION_LINES.catPurr.text }]);
  }
}

function liftMat(world) {
  const done = world.flags;
  if (done.hasKey) {
    say(world, [{ speaker: 'Wren', text: LOOK_LINES.mat }]);
    return;
  }
  done.hasKey = true;
  grant(world, 'key');
  say(world, [{ speaker: 'Wren', text: ACTION_LINES.takeKey.text }]);
}

function openCupboard(world) {
  const done = world.flags;
  if (done.hasCloth) {
    say(world, [{ speaker: 'Wren', text: LOOK_LINES.cupboard }]);
    return;
  }
  done.hasCloth = true;
  grant(world, 'cloth');
  say(world, [{ speaker: 'Wren', text: ACTION_LINES.takeCloth.text }]);
}

function takeWick(world) {
  const done = world.flags;
  if (done.hasWick) {
    say(world, [{ speaker: 'Wren', text: LOOK_LINES.tacklebox }]);
    return;
  }
  done.hasWick = true;
  grant(world, 'wick');
  say(world, [{ speaker: 'Wren', text: ACTION_LINES.takeWick.text }]);
}

function searchBarrel(world) {
  const done = world.flags;
  if (done.hasRustyKey) {
    say(world, [{ speaker: 'Wren', text: LOOK_LINES.barrel }]);
    return;
  }
  done.hasRustyKey = true;
  grant(world, 'rustykey');
  say(world, [{ speaker: 'Wren', text: ACTION_LINES.takeRustyKey.text }]);
}

function openChest(world) {
  const done = world.flags;
  if (done.chestOpen) {
    say(world, [{ speaker: 'Wren', text: LOOK_LINES.chestOpen }]);
    return;
  }
  if (!done.hasRustyKey) {
    say(world, [{ speaker: 'Wren', text: ACTION_LINES.chestLocked.text }]);
    return;
  }
  done.chestOpen = true;
  say(world, [{ speaker: '', text: ACTION_LINES.chestOpened.text }]);
}

function takePrism(world) {
  const done = world.flags;
  if (done.hasPrism) return;
  done.hasPrism = true;
  grant(world, 'prism');
  say(world, [{ speaker: 'Wren', text: ACTION_LINES.takePrism.text }]);
}

function lookThroughTelescope(world) {
  const done = world.flags;
  if (!done.seenFlags) {
    done.seenFlags = true;
    say(world, [{ speaker: '', text: ACTION_LINES.telescopeLook.text }]);
  } else {
    say(world, [{ speaker: '', text: ACTION_LINES.telescopeFlags.text }]);
  }
}

function hoistFlag(world) {
  const done = world.flags;
  if (done.flagsAnswered) {
    say(world, [{ speaker: 'Wren', text: ACTION_LINES.flagAlready.text }]);
    return;
  }
  if (!done.lampLit) {
    say(world, [{ speaker: 'Wren', text: ACTION_LINES.flagTooSoon.text }]);
    return;
  }
  done.flagsAnswered = true;
  say(world, [{ speaker: '', text: ACTION_LINES.flagHoisted.text }]);
}

function lookAtLamp(world) {
  const done = world.flags;
  if (done.lampLit) {
    say(world, [{ speaker: 'Wren', text: 'The lamp burns, gold and steady. Now raise her into the lens — the winch is waiting.' }]);
  } else if (done.prismFitted) {
    say(world, [{ speaker: 'Wren', text: LOOK_LINES.lampPrism }]);
  } else if (done.wickFitted) {
    say(world, [{ speaker: 'Wren', text: LOOK_LINES.lampWicked }]);
  } else if (done.lampCleaned) {
    say(world, [{ speaker: 'Wren', text: LOOK_LINES.lampCleaned }]);
  } else if (done.lampOiled) {
    say(world, [{ speaker: 'Wren', text: LOOK_LINES.lampOiled }]);
  } else {
    say(world, [{ speaker: 'Wren', text: LOOK_LINES.lampDark }]);
  }
}

function turnWinch(world) {
  const done = world.flags;
  if (!done.crankAttached) {
    say(world, [{ speaker: 'Wren', text: 'The winch has an empty socket where its crank handle should be. It won’t turn by hand — it’s older than Tam.' }]);
    return;
  }
  if (!done.lampLit) {
    say(world, [{ speaker: 'Wren', text: 'No point raising a dark lamp. Light her first, then haul her up.' }]);
    return;
  }
  if (done.lampRaised) return;
  done.lampRaised = true;
  say(world, [{ speaker: '', text: ACTION_LINES.winchTurned.text }]);
}

// ---- Using an inventory item on a hotspot ----
export function useItemOn(world, itemId, spot) {
  const done = world.flags;
  world.selectedItem = null;
  if (spot.id === 'lighthouse-door' && itemId === 'key') {
    if (!done.doorUnlocked) {
      done.doorUnlocked = true;
      say(world, [{ speaker: '', text: ACTION_LINES.doorUnlocked.text }]);
    }
    return;
  }
  if (spot.id === 'chest' && itemId === 'rustykey') {
    if (!done.chestOpen) {
      done.chestOpen = true;
      say(world, [{ speaker: '', text: ACTION_LINES.chestOpened.text }]);
    }
    return;
  }
  if (spot.id === 'lamp' && itemId === 'oilcan') {
    if (!done.lampOiled) {
      done.lampOiled = true;
      remove(world, 'oilcan');
      say(world, [{ speaker: '', text: ACTION_LINES.oilPoured.text }]);
    } else {
      say(world, [{ speaker: 'Wren', text: 'The lamp is full already. No sense in drowning her.' }]);
    }
    return;
  }
  if (spot.id === 'lamp' && itemId === 'cloth') {
    if (!done.lampOiled) {
      say(world, [{ speaker: 'Wren', text: 'Nothing to clean yet — the lamp is still dry. Oil first.' }]);
    } else if (!done.lampCleaned) {
      done.lampCleaned = true;
      say(world, [{ speaker: '', text: ACTION_LINES.lampCleanedLine.text }]);
    } else {
      say(world, [{ speaker: 'Wren', text: 'The glass already shines. It’s the spark she needs now.' }]);
    }
    return;
  }
  if (spot.id === 'lamp' && itemId === 'wick') {
    if (!done.lampOiled) {
      say(world, [{ speaker: 'Wren', text: ACTION_LINES.wickBeforeOil.text }]);
    } else if (!done.lampCleaned) {
      say(world, [{ speaker: 'Wren', text: ACTION_LINES.wickBeforeClean.text }]);
    } else if (!done.wickFitted) {
      done.wickFitted = true;
      remove(world, 'wick');
      say(world, [{ speaker: '', text: ACTION_LINES.wickFittedLine.text }]);
    }
    return;
  }
  if (spot.id === 'lamp' && itemId === 'prism') {
    if (!done.lampOiled) {
      say(world, [{ speaker: 'Wren', text: ACTION_LINES.prismBeforeOil.text }]);
    } else if (!done.lampCleaned) {
      say(world, [{ speaker: 'Wren', text: ACTION_LINES.prismBeforeClean.text }]);
    } else if (!done.wickFitted) {
      say(world, [{ speaker: 'Wren', text: ACTION_LINES.prismBeforeWick.text }]);
    } else if (!done.prismFitted) {
      done.prismFitted = true;
      remove(world, 'prism');
      say(world, [{ speaker: '', text: ACTION_LINES.prismFittedLine.text }]);
    }
    return;
  }
  if (spot.id === 'lamp' && itemId === 'matches') {
    if (!done.lampOiled) {
      say(world, [{ speaker: 'Wren', text: ACTION_LINES.lightBeforeOil.text }]);
    } else if (!done.lampCleaned) {
      say(world, [{ speaker: 'Wren', text: ACTION_LINES.lightBeforeClean.text }]);
    } else if (!done.wickFitted) {
      say(world, [{ speaker: 'Wren', text: ACTION_LINES.lightBeforeWick.text }]);
    } else if (!done.prismFitted) {
      say(world, [{ speaker: 'Wren', text: ACTION_LINES.lightBeforePrism.text }]);
    } else if (!done.lampLit) {
      done.lampLit = true;
      say(world, [{ speaker: '', text: ACTION_LINES.lampLitLine.text }]);
    }
    return;
  }
  if (spot.id === 'winch' && itemId === 'crank') {
    if (!done.crankAttached) {
      done.crankAttached = true;
      remove(world, 'crank');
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
  const done = world.flags;
  world.hintsUsed += 1;
  if (!done.metTam) return HINT_LINES.start;
  if (!done.hasOil) return HINT_LINES.oil;
  if (!done.hasKey) return HINT_LINES.key;
  if (!done.hasCrank) return HINT_LINES.crank;
  if (!done.hasWick) return HINT_LINES.wick;
  if (!done.hasRustyKey) return HINT_LINES.rustykey;
  if (!done.hasPrism) return HINT_LINES.prism;
  if (!done.lampOiled) return HINT_LINES.oilLamp;
  if (!done.lampCleaned) return HINT_LINES.cloth;
  if (!done.wickFitted) return HINT_LINES.wickFit;
  if (!done.prismFitted) return HINT_LINES.prismFit;
  if (!done.lampLit) return HINT_LINES.light;
  if (!done.lampRaised) return HINT_LINES.raise;
  return 'The light is lit. Well done, keeper.';
}

// The objective line at the top of the screen.
export function currentObjective(world) {
  const done = world.flags;
  if (done.lampRaised) return 'The light is lit — the Meridian is safe.';
  if (done.lampLit) return 'Raise the burning lamp into the lens with the winch.';
  if (done.prismFitted) return 'Light the lamp with the matches.';
  if (done.wickFitted) return 'Fit the spare prism into the lamp.';
  if (done.lampCleaned) return 'Fit the spare wick into the lamp.';
  if (done.lampOiled) return 'Clean the sooty glass with the lens cloth.';
  if (done.doorUnlocked) return 'Fill the lamp with oil, then clean its glass.';
  if (done.hasPrism) return 'Unlock the lamp room door with the brass key.';
  if (done.hasRustyKey) return 'Open the sea chest in the cellar and take the spare prism.';
  if (done.hasWick) return 'Find the rusty key behind the cellar barrels.';
  if (done.hasKey) return 'Fetch the spare wick from the tackle box on the jetty.';
  if (done.hasOil) return 'Find the lamp room key — Tam says it is under the cottage mat.';
  if (done.metTam) return 'Fetch the oil can from the cottage shelf.';
  return 'Talk to Old Tam by the lighthouse door.';
}

// How far through the night's work Wren is, as a share from 0 to 1: the
// win screen and the hint button both read it.
export function puzzleProgress(world) {
  const done = world.flags;
  const steps = [
    done.metTam,
    done.hasOil,
    done.hasKey,
    done.hasCrank,
    done.hasWick,
    done.hasRustyKey,
    done.chestOpen,
    done.hasPrism,
    done.doorUnlocked,
    done.lampOiled,
    done.lampCleaned,
    done.wickFitted,
    done.prismFitted,
    done.lampLit,
    done.crankAttached,
    done.lampRaised,
  ];
  const doneCount = steps.filter(Boolean).length;
  return doneCount / steps.length;
}
