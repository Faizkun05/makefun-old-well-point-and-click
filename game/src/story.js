// story.js — the tale itself: items, rooms, hotspots and every spoken line.
// "Sumur Tua: Bisikan Ember" (The Old Well: Whispers of the Bucket), an original
// light horror-comedy. Jang hears whispering from the family well and meets
// Nyi Ember, a friendly ghost whose head is stuck inside a wooden bucket.

export const GAME_TITLE = 'The Old Well';
export const GAME_SUBTITLE = 'Whispers of the Bucket · Sumur Tua: Bisikan Ember';

export const ITEMS = {
  flashlight: { name: 'Flashlight', hint: 'Trusty, bright, slightly haunted batteries.' },
  crackers:   { name: 'Crackers', hint: 'Mom\'s shrimp crackers. Cat-grade currency.' },
  banana:     { name: 'Banana', hint: 'Fresh from the tree. Still warm from the moon.' },
  oil:        { name: 'Cooking Oil', hint: 'Slippery enough to free a ghost, probably.' },
  bucket:     { name: 'Wooden Bucket', hint: 'Nyi Ember\'s former hat. Excellent drum.' },
  key:        { name: 'Brass Key', hint: 'It was taped inside the bucket all along.' },
  photoLeft:  { name: 'Torn Photo (Left)', hint: 'Half a family, smiling at someone missing.' },
  photoRight: { name: 'Torn Photo (Right)', hint: 'The other half. Dad used it as a bookmark.' },
  photo:      { name: 'Family Photo', hint: 'Whole again. Someone is wearing a bucket.' },
};

// Hotspot shapes are ellipses (cx, cy, rx, ry). `walk` is where Jang stands to
// use one; `verb` picks the cursor; `when` names a flag that must be truthy.
export const ROOMS = {
  well: {
    name: 'The Old Well Yard',
    floor: { minY: 470, maxY: 618 },
    hotspots: [
      { id: 'nyi', label: 'Nyi Ember, the Bucket Ghost', verb: 'talk', cx: 640, cy: 252, rx: 105, ry: 150, walk: [505, 575] },
      { id: 'well', label: 'Old Well', verb: 'look', cx: 640, cy: 478, rx: 195, ry: 92, walk: [640, 600] },
      { id: 'bananaTree', label: 'Banana Tree', verb: 'take', cx: 168, cy: 330, rx: 118, ry: 215, walk: [255, 575] },
      { id: 'lantern', label: 'Stone Lantern', verb: 'use', cx: 1006, cy: 468, rx: 58, ry: 105, walk: [945, 585] },
      { id: 'kitchenDoor', label: 'Kitchen Door →', verb: 'go', cx: 1172, cy: 395, rx: 82, ry: 175, walk: [1120, 580] },
      { id: 'carving', label: 'Carved Initials', verb: 'look', cx: 512, cy: 512, rx: 52, ry: 42, walk: [545, 595] },
    ],
  },
  kitchen: {
    name: 'Mom\'s Kitchen',
    floor: { minY: 485, maxY: 618 },
    hotspots: [
      { id: 'wellDoor', label: '← Well Yard', verb: 'go', cx: 72, cy: 395, rx: 66, ry: 175, walk: [150, 580] },
      { id: 'stove', label: 'Wood Stove', verb: 'look', cx: 268, cy: 455, rx: 105, ry: 115, walk: [300, 590] },
      { id: 'shelf', label: 'High Shelf (Cooking Oil)', verb: 'take', cx: 545, cy: 212, rx: 150, ry: 72, walk: [545, 575] },
      { id: 'cat', label: 'Momo the Cat', verb: 'talk', cx: 628, cy: 462, rx: 92, ry: 78, walk: [560, 590] },
      { id: 'mom', label: 'Mom', verb: 'talk', cx: 888, cy: 392, rx: 82, ry: 165, walk: [800, 585] },
      { id: 'hallwayDoor', label: 'Dark Hallway →', verb: 'go', cx: 1196, cy: 395, rx: 72, ry: 175, walk: [1135, 580] },
    ],
  },
  hallway: {
    name: 'The Dark Hallway',
    floor: { minY: 490, maxY: 618 },
    hotspots: [
      { id: 'kitchenBack', label: '← Kitchen', verb: 'go', cx: 72, cy: 395, rx: 66, ry: 175, walk: [150, 580] },
      { id: 'portrait', label: 'Faded Portrait', verb: 'look', cx: 262, cy: 258, rx: 92, ry: 122, walk: [285, 580] },
      { id: 'cabinet', label: 'Locked Cabinet', verb: 'use', cx: 520, cy: 395, rx: 105, ry: 175, walk: [520, 595] },
      { id: 'dad', label: 'Dad (Fast Asleep)', verb: 'talk', cx: 845, cy: 440, rx: 118, ry: 135, walk: [745, 590] },
      { id: 'window', label: 'Moonlit Window', verb: 'look', cx: 1112, cy: 262, rx: 105, ry: 150, walk: [1065, 585] },
    ],
  },
};

export function hotspotById(roomId, hotspotId) {
  return ROOMS[roomId].hotspots.find((h) => h.id === hotspotId) || null;
}

export function hotspotAt(roomId, x, y) {
  // Later hotspots win ties, so small things drawn over big ones stay clickable.
  const list = ROOMS[roomId].hotspots;
  for (let i = list.length - 1; i >= 0; i -= 1) {
    const h = list[i];
    const dx = (x - h.cx) / h.rx;
    const dy = (y - h.cy) / h.ry;
    if (dx * dx + dy * dy <= 1) return h;
  }
  return null;
}
