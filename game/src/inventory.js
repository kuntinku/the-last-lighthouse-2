// The inventory strip at the bottom of the screen.
// One job: what Wren carries, which item is selected, and where each slot sits.
import { ITEM_DEFS } from './world.js';

export const INVENTORY_SLOT_SIZE = 60;
export const INVENTORY_SLOT_GAP = 10;
export const INVENTORY_START_X = 140;
export const INVENTORY_Y = 644;

export function inventorySlots(world) {
  const slots = [];
  world.inventory.forEach((itemId, index) => {
    slots.push({
      itemId,
      name: ITEM_DEFS[itemId].name,
      x: INVENTORY_START_X + index * (INVENTORY_SLOT_SIZE + INVENTORY_SLOT_GAP),
      y: INVENTORY_Y,
      size: INVENTORY_SLOT_SIZE,
      selected: world.selectedItem === itemId,
    });
  });
  return slots;
}

export function slotAtPoint(world, x, y) {
  return inventorySlots(world).find(
    (slot) => x >= slot.x && x <= slot.x + slot.size && y >= slot.y && y <= slot.y + slot.size,
  ) ?? null;
}

// Clicking a slot selects the item; clicking it again puts it away.
export function toggleSelectedItem(world, itemId) {
  world.selectedItem = world.selectedItem === itemId ? null : itemId;
  return world.selectedItem;
}

export function selectedItemName(world) {
  if (!world.selectedItem) return null;
  return ITEM_DEFS[world.selectedItem].name;
}

// How many of the puzzle's objects Wren already carries: the strip's caption
// uses it to say how much of the night's work is done.
export function carriedCount(world) {
  return world.inventory.length;
}

// True when Wren carries something the lamp still needs: the strip's caption
// can nudge her toward the lamp room instead of wandering.
export function carriesLampPiece(world) {
  return world.inventory.some((itemId) => itemId === 'oilcan' || itemId === 'cloth' || itemId === 'wick' || itemId === 'prism' || itemId === 'matches');
}
