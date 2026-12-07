// state.js — one plain object holds the whole game; every module reads it.

export function createState() {
  return {
    screen: 'title', // title | play | ending
    room: 'well',
    time: 0,
    player: { x: 318, y: 578, tx: 318, ty: 578, facing: 1, walking: false, phase: 0, hurry: false },
    inventory: ['flashlight', 'crackers'],
    selected: null,
    flags: {
      metNyi: false, nyiTalks: 0, askedName: false, askedHelp: false, complimentedBucket: false,
      wellLit: false, lanternOn: true, bananaTaken: false,
      metMom: false, momTalks: 0, catFed: false, oilTaken: false,
      bucketOff: false, keyTaken: false, enteredHallway: false,
      cabinetOpen: false, photoLeft: false, dadAwake: false, dadPokes: 0,
      photoRight: false, photoWhole: false, endingSeen: false,
    },
    dialogue: null, // { queue: [{speaker, text}], chars, choices, onDone }
    hover: null,
    mouse: { x: 640, y: 360, inside: false },
    hintUntil: 0,
    showHelp: false,
    muted: false,
    toast: null, // { text, until }
    pendingHotspot: null,
    clickMarker: null, // { x, y, born }
    endingAt: 0,
  };
}

export function hasItem(state, item) {
  return state.inventory.includes(item);
}

export function giveItem(state, item) {
  if (!hasItem(state, item)) state.inventory.push(item);
}

export function takeItem(state, item) {
  state.inventory = state.inventory.filter((i) => i !== item);
  if (state.selected === item) state.selected = null;
}

export function say(state, queue, onDone = null, choices = null) {
  state.dialogue = { queue: [...queue], chars: 0, choices, onDone };
}

export function toast(state, text) {
  state.toast = { text, until: state.time + 2.6 };
}
