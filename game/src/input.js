// Pointer and keyboard input, translated into game coordinates.
// One job: hover a hotspot and the cursor says what will answer; click and
// Wren walks there and does it; right-click looks. Nothing here draws.
import { VIEW, GROUND_Y } from './config.js';
import { hotspotsForScene, walkThenDo, useItemOn, advanceDialogue, say, combineItems } from './world.js';
import { ITEM_DEFS } from './world.js';
import { slotAtPoint, toggleSelectedItem } from './inventory.js';
import { currentHint } from './world.js';

export const VERB_WORDS = {
  talk: 'Talk to',
  take: 'Take',
  open: 'Open',
  go: 'Go to',
  look: 'Look at',
  use: 'Use',
};

// Where a point in the window sits in the game's 1280x720 view.
export function toGamePoint(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * VIEW.width,
    y: ((clientY - rect.top) / rect.height) * VIEW.height,
  };
}

export function hotspotAtPoint(world, x, y) {
  const spots = hotspotsForScene(world);
  for (let i = spots.length - 1; i >= 0; i -= 1) {
    const spot = spots[i];
    if (x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h) return spot;
  }
  return null;
}

// The label the cursor shows: what this click would do.
export function hoverLabel(world, spot) {
  if (!spot) return null;
  if (world.selectedItem) return `Use ${itemName(world)} on ${spot.label}`;
  return `${VERB_WORDS[spot.verb] ?? 'Use'} ${spot.label}`;
}

function itemName(world) {
  if (!world.selectedItem) return '';
  return ITEM_DEFS[world.selectedItem].name;
}

// A click on a hotspot: walk there first, then do the thing. A click on the
// bare ground: just walk. A click on an inventory slot: pick the item up.
export function clickAt(world, x, y, button) {
  if (world.screen !== 'play') return 'screen';
  if (world.dialogue) {
    advanceDialogue(world);
    return 'dialogue';
  }
  const slot = slotAtPoint(world, x, y);
  if (slot) {
    if (world.selectedItem && world.selectedItem !== slot.itemId) {
      combineItems(world, world.selectedItem, slot.itemId);
      return 'combine';
    }
    toggleSelectedItem(world, slot.itemId);
    return 'inventory';
  }
  const spot = hotspotAtPoint(world, x, y);
  if (spot) {
    if (button === 2) {
      // Right-click looks, without walking anywhere.
      say(world, [{ speaker: '', text: spot.look }]);
      return 'look';
    }
    if (world.selectedItem) {
      const itemId = world.selectedItem;
      walkThenDo(world, spot.walkTo, () => useItemOn(world, itemId, spot));
    } else {
      walkThenDo(world, spot.walkTo, spot.action);
    }
    return 'hotspot';
  }
  // Bare ground: walk to it, and put the item away.
  world.selectedItem = null;
  walkThenDo(world, x, () => {});
  return 'walk';
}

// The hint button and the mute button live in the top-right corner.
export function buttonAtPoint(x, y) {
  if (x >= 1080 && x <= 1170 && y >= 14 && y <= 44) return 'hint';
  if (x >= 1180 && x <= 1240 && y >= 14 && y <= 44) return 'mute';
  return null;
}

export function pressButton(world, button, onMute) {
  if (button === 'hint') {
    say(world, [{ speaker: 'Old Tam', text: currentHint(world) }]);
    return 'hint';
  }
  if (button === 'mute') {
    onMute();
    return 'mute';
  }
  return null;
}

// Keyboard: walk with arrows, Tab cycles hotspots, Enter uses the hovered one,
// L looks at it, Esc puts the item away, M mutes.
export function keyDown(world, key, onMute) {
  if (world.screen !== 'play') return null;
  if (world.dialogue) {
    if (key === 'Enter' || key === ' ') {
      advanceDialogue(world);
      return 'dialogue';
    }
    return null;
  }
  const wren = world.wren;
  if (key === 'ArrowLeft' || key === 'a') {
    wren.targetX = Math.max(60, wren.x - 90);
    wren.pendingAction = null;
    return 'walk';
  }
  if (key === 'ArrowRight' || key === 'd') {
    wren.targetX = Math.min(1220, wren.x + 90);
    wren.pendingAction = null;
    return 'walk';
  }
  if (key === 'Tab') {
    const spots = hotspotsForScene(world);
    if (spots.length === 0) return null;
    const current = spots.findIndex((spot) => spot === world.hover);
    const next = spots[(current + 1) % spots.length];
    world.hover = next;
    return 'cycle';
  }
  if (key === 'Enter' || key === ' ') {
    const spot = world.hover ?? hotspotAtPoint(world, wren.x, GROUND_Y);
    if (!spot) return null;
    if (world.selectedItem) {
      const itemId = world.selectedItem;
      walkThenDo(world, spot.walkTo, () => useItemOn(world, itemId, spot));
    } else {
      walkThenDo(world, spot.walkTo, spot.action);
    }
    return 'hotspot';
  }
  if (key === 'l' || key === 'L') {
    const spot = world.hover;
    if (spot) say(world, [{ speaker: '', text: spot.look }]);
    return 'look';
  }
  if (key === 'Escape') {
    world.selectedItem = null;
    return 'deselect';
  }
  if (key === 'm' || key === 'M') {
    onMute();
    return 'mute';
  }
  return null;
}
