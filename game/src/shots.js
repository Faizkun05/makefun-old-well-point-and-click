// shots.js — screenshot scenes behind ?shot=cover|kitchen|hallway|ending.
// Each one stages a real moment of play (same state, same renderer) so the
// cover shows the game exactly as a player meets it: painted scene, hero,
// labelled hotspots, a dialogue line and the inventory strip.

import { giveItem, say } from './state.js';

export function stageShot(state, name) {
  state.time = 12.4;
  state.mouse.inside = true;
  if (name === 'kitchen') {
    state.screen = 'play';
    state.room = 'kitchen';
    state.flags.metNyi = true;
    state.flags.metMom = true;
    state.flags.bananaTaken = true;
    giveItem(state, 'banana');
    state.player.x = 470;
    state.player.y = 592;
    state.player.facing = 1;
    state.hintUntil = state.time + 60;
    state.mouse.x = 628;
    state.mouse.y = 430;
    say(state, [{ speaker: 'Mom', text: 'Momo guards that oil like it owes her money. Crackers, Jang. Bribe the cat.' }]);
    state.dialogue.chars = 999;
    return true;
  }
  if (name === 'hallway') {
    state.screen = 'play';
    state.room = 'hallway';
    state.flags.metNyi = true;
    state.flags.bucketOff = true;
    state.flags.keyTaken = true;
    state.flags.enteredHallway = true;
    giveItem(state, 'bucket');
    giveItem(state, 'key');
    state.player.x = 392;
    state.player.y = 592;
    state.player.facing = 1;
    state.hintUntil = state.time + 60;
    state.mouse.x = 520;
    state.mouse.y = 360;
    say(state, [{ speaker: 'Jang', text: 'Locked cabinet, sleeping dad, one brass key. Flashlight, do your thing.' }]);
    state.dialogue.chars = 999;
    return true;
  }
  if (name === 'ending') {
    state.screen = 'ending';
    state.room = 'well';
    state.flags.bucketOff = true;
    state.flags.photoWhole = true;
    state.flags.endingSeen = true;
    state.endingAt = state.time - 3;
    giveItem(state, 'bucket');
    giveItem(state, 'photo');
    state.mouse.x = 640;
    state.mouse.y = 644;
    return true;
  }
  if (name === 'cover' || name === 'play') {
    state.screen = 'play';
    state.room = 'well';
    state.flags.metNyi = true;
    state.player.x = 352;
    state.player.y = 588;
    state.player.facing = 1;
    state.hintUntil = state.time + 60;
    state.mouse.x = 640;
    state.mouse.y = 300;
    say(state, [{
      speaker: 'Nyi Ember',
      text: 'I am Nyi Ember, guardian of this well — and currently stuck in my own bucket. Fetch me some cooking oil, dear!',
    }]);
    state.dialogue.chars = 999;
    return true;
  }
  return false;
}
