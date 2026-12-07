// logic.js — the puzzle chain and every conversation. Puzzles come from the
// story: a stuck bucket needs oil, the oil is guarded by a cat, the cat wants
// crackers, the bucket hides a key, the key opens a cabinet, and a sleeping
// dad is holding the other half of the family photo.

import { ITEMS } from './story.js';
import { giveItem, hasItem, say, takeItem, toast } from './state.js';

const line = (speaker, text) => ({ speaker, text });

export function objective(state) {
  const f = state.flags;
  if (state.screen === 'ending') return 'The family is whole again.';
  if (!f.metNyi) return 'Objective: Find out who is whispering in the well.';
  if (!f.bucketOff) {
    if (hasItem(state, 'oil')) return 'Objective: Use the cooking oil on Nyi Ember\'s bucket.';
    if (f.catFed) return 'Objective: Take the cooking oil from the high shelf.';
    return 'Objective: Get cooking oil from Mom\'s kitchen. Mind the cat.';
  }
  if (f.photoWhole) return 'Objective: Show the family photo to Nyi Ember.';
  if (!f.photoLeft && !f.photoRight) return 'Objective: Open the hallway cabinet with the brass key.';
  if (!f.photoLeft) return 'Objective: Open the hallway cabinet with the brass key.';
  if (!f.photoRight) return 'Objective: Wake Dad. The bucket makes a fine drum.';
  return 'Objective: Put the torn photo back together.';
}

export function contextualHint(state) {
  const f = state.flags;
  if (!f.metNyi) return 'The whispering is coming from the well. Click the ghost and talk to her.';
  if (!f.bucketOff && !hasItem(state, 'oil')) {
    if (f.catFed) return 'Momo is busy with crackers. The high shelf is yours now.';
    return 'Mom keeps cooking oil on the high shelf, but Momo the cat guards the stool. Cats love crackers.';
  }
  if (!f.bucketOff) return 'Select the cooking oil in your inventory, then click Nyi Ember\'s bucket.';
  if (!f.photoLeft) return 'The brass key from the bucket should open the cabinet in the dark hallway, past the kitchen.';
  if (!f.photoRight) return 'Dad is asleep in the hallway with the other photo half. Select the wooden bucket and click Dad. Gently. Or not.';
  if (f.photoWhole) return 'Take the whole family photo back to Nyi Ember at the well.';
  return 'Something is about to click into place.';
}

function maybeCombinePhoto(state, sound) {
  const f = state.flags;
  if (f.photoLeft && f.photoRight && !f.photoWhole) {
    f.photoWhole = true;
    takeItem(state, 'photoLeft');
    takeItem(state, 'photoRight');
    giveItem(state, 'photo');
    sound.jingle();
    toast(state, 'Got: Family Photo (whole again!)');
    return true;
  }
  return false;
}

function goToRoom(state, room, x, y, sound) {
  state.room = room;
  state.player.x = x;
  state.player.y = y;
  state.player.tx = x;
  state.player.ty = y;
  state.player.walking = false;
  sound.creak();
  if (room === 'hallway' && !state.flags.enteredHallway) {
    state.flags.enteredHallway = true;
    say(state, [
      line('Jang', 'Okay. Dark hallway, sleeping dad, locked cabinet. Flashlight, do your thing.'),
      line('Dad', 'Zzz… five more minutes… the bucket can wait… Zzz…'),
      line('Jang', 'Wait. Did Dad just say "bucket" in his sleep?'),
    ]);
  }
}

function talkToNyi(state, sound) {
  const f = state.flags;
  f.nyiTalks += 1;
  sound.ghostHum();
  if (!f.metNyi) {
    f.metNyi = true;
    say(state, [
      line('???', 'Psst. Jang. Jang! Down here. Well, up here. It is complicated.'),
      line('Jang', 'Whoa! A ghost! With a… bucket on her head?'),
      line('Nyi Ember', 'I am Nyi Ember, guardian of this well, terror of the night, and currently stuck in my own bucket.'),
      line('Jang', 'How long have you been stuck?'),
      line('Nyi Ember', 'Since 1962, give or take a rainy season. The bucket dried tight. I need something slippery to slide it off.'),
    ], null, [
      {
        label: '"Who are you, really?"',
        run: (s, snd) => {
          s.flags.askedName = true;
          say(s, [
            line('Nyi Ember', 'Family, dear. Your great-aunt Ember. I fell asleep by the well with the bucket as a hat, and woke up… like this.'),
            line('Jang', 'Great-aunt? But Mom said you moved to the city!'),
            line('Nyi Ember', 'I moved to the well. Much shorter commute.'),
          ]);
          snd.ghostHum();
        },
      },
      {
        label: '"How can I help?"',
        run: (s) => {
          s.flags.askedHelp = true;
          say(s, [
            line('Nyi Ember', 'Cooking oil, dear. Your mother keeps a bottle on the high kitchen shelf. A little around the rim and POP, freedom.'),
            line('Jang', 'One bottle of ghost-release oil, coming up.'),
            line('Nyi Ember', 'Mind Momo the cat. She guards that shelf like it owes her money.'),
          ]);
        },
      },
      {
        label: '"Nice bucket."',
        run: (s) => {
          s.flags.complimentedBucket = true;
          say(s, [
            line('Nyi Ember', 'Thank you! Teak wood, brass bands, very 1962. I have worn it longer than you have been alive.'),
            line('Jang', 'It really brings out your… floating.'),
            line('Nyi Ember', 'Flatterer. Now, about that cooking oil in your mother\'s kitchen…'),
          ]);
        },
      },
    ]);
    return;
  }
  if (!f.bucketOff) {
    if (hasItem(state, 'oil')) {
      say(state, [
        line('Nyi Ember', 'Is that cooking oil I smell? Select it in your bag and click my bucket, dear.'),
        line('Jang', 'Hold still. This might tickle.'),
        line('Nyi Ember', 'I am a ghost. Tickling is the least of my problems.'),
      ]);
    } else if (f.catFed) {
      say(state, [
        line('Nyi Ember', 'You fed Momo? Clever boy. The shelf is unguarded now. Oil, dear, oil!'),
      ]);
    } else if (f.askedName) {
      say(state, [
        line('Nyi Ember', 'Still stuck, great-nephew. The kitchen shelf, remember? Momo, crackers, oil. In that order.'),
      ]);
    } else {
      say(state, [
        line('Nyi Ember', 'The oil, dear. High shelf in the kitchen. And bring crackers for the cat, or she will never move.'),
      ]);
    }
    return;
  }
  if (f.photoWhole) {
    say(state, [
      line('Nyi Ember', 'Is that…? Jang, is that the photo? Show me, show me! Select it and click me!'),
    ]);
  } else if (f.photoLeft && !f.photoRight) {
    say(state, [
      line('Nyi Ember', 'You found half the photo! Your father kept the other half as a bookmark, the sentimental old goat. Wake him up.'),
      line('Jang', 'With what, an alarm clock?'),
      line('Nyi Ember', 'You have a bucket now, dear. Buckets are nature\'s alarm clocks.'),
    ]);
  } else {
    say(state, [
      line('Nyi Ember', 'Free at last! Now, the cabinet in the dark hallway. The brass key was taped inside my bucket. Inside it is our family photo.'),
      line('Jang', 'Why is the photo so important?'),
      line('Nyi Ember', 'Because in it, I am not a whisper in a well. I am family. Bring it to me whole, dear.'),
    ]);
  }
}

function talkToMom(state, sound) {
  const f = state.flags;
  f.momTalks += 1;
  if (!f.metMom) {
    f.metMom = true;
    say(state, [
      line('Mom', 'Jang? It is past midnight. Why do you smell like well water and adventure?'),
      line('Jang', 'Mom… is there a ghost in our well? With a bucket on her head?'),
      line('Mom', 'Ah. Aunt Ember. So she finally introduced herself. She has been whispering since I was your age.'),
      line('Jang', 'She needs cooking oil to get the bucket off.'),
      line('Mom', 'Top shelf, dear. But Momo is asleep on the stool under it, and that cat moves for exactly one thing.'),
      line('Jang', 'Crackers. I knew these would be important.'),
    ]);
    return;
  }
  if (f.bucketOff && !f.photoWhole) {
    say(state, [
      line('Mom', 'You freed Aunt Ember? Then she will want the family photo. Cabinet in the hallway, and your father has the other half.'),
      line('Jang', 'Dad is asleep in the hallway.'),
      line('Mom', 'Then wake him the family way. Loudly, with a bucket.'),
    ]);
  } else if (f.catFed && !f.oilTaken) {
    say(state, [
      line('Mom', 'Momo is in cracker heaven. Take the oil before she remembers she is a guard cat.'),
    ]);
  } else if (hasItem(state, 'banana')) {
    say(state, [
      line('Mom', 'A banana? For me? You sweet boy. I will fry it tomorrow. Now go, Aunt Ember is waiting.'),
    ]);
    sound.pickup();
  } else {
    say(state, [
      line('Mom', 'Oil on the high shelf, crackers for Momo, freedom for Aunt Ember. You have got this, Jang.'),
    ]);
  }
}

function useOilOnNyi(state, sound) {
  const f = state.flags;
  takeItem(state, 'oil');
  f.bucketOff = true;
  f.keyTaken = true;
  giveItem(state, 'bucket');
  giveItem(state, 'key');
  sound.pop();
  setTimeout(() => sound.jingle(), 350);
  say(state, [
    line('Jang', 'Okay, oil around the rim… wiggle… wiggle…'),
    line('Nyi Ember', 'Oh! Oh, it is moving! Sixty years of bucket, and it is—'),
    line('Nyi Ember', 'POP! FREEDOM! Oh, the night air on my hair! I have hair! I had forgotten!'),
    line('Jang', 'Wait, something was taped inside the bucket. A brass key?'),
    line('Nyi Ember', 'The hallway cabinet key. I hid it there the night I… stayed. Inside the cabinet is our family photo, torn in two.'),
    line('Nyi Ember', 'Your father kept the other half. Bring me the photo whole, dear, and I can finally join the family properly.'),
  ], () => toast(state, 'Got: Wooden Bucket + Brass Key'));
}

function endingSequence(state, sound) {
  say(state, [
    line('Jang', 'Nyi Ember… look. The whole family. And there you are, right in the middle.'),
    line('Nyi Ember', 'That is me. Young, alive, and wearing the bucket on purpose. Oh, Jang.'),
    line('Mom', 'Aunt Ember? Is that you, floating by my well at midnight?'),
    line('Dad', 'Ember! You still owe me a game of chess from 1962!'),
    line('Nyi Ember', 'Family… I was never haunting the well. I was just waiting to be invited back into the picture.'),
    line('Jang', 'Then let\'s take a new one. Everyone say "bucket"!'),
  ], () => {
    state.screen = 'ending';
    state.flags.endingSeen = true;
    state.endingAt = state.time;
    sound.endingChord();
  });
}

const WRONG_ITEM_LINES = {
  flashlight: 'Shining the flashlight there just makes it look more mysterious.',
  crackers: 'I am saving the crackers for someone who truly appreciates them. Probably a cat.',
  banana: 'The banana has no opinion on this.',
  oil: 'Better save the oil for the bucket. Ghost first, salad later.',
  bucket: 'Banging the bucket here would just announce me to the whole village.',
  key: 'The key does not fit there. It has one job and it knows it.',
  photoLeft: 'Half a photo is only half a memory. I need the other half.',
  photoRight: 'Dad\'s half. It still smells like old books and good intentions.',
  photo: 'Not yet. The right person needs to see this first.',
};

export function examineItem(state, item) {
  say(state, [line('Jang', `${ITEMS[item].name}. ${ITEMS[item].hint}`)]);
}

export function interact(state, hotspotId, sound) {
  const f = state.flags;
  const item = state.selected;

  // --- Using a selected inventory item on a hotspot ---
  if (item) {
    if (item === 'oil' && (hotspotId === 'nyi' || hotspotId === 'well') && !f.bucketOff) {
      state.selected = null;
      useOilOnNyi(state, sound);
      return;
    }
    if (item === 'crackers' && hotspotId === 'cat' && !f.catFed) {
      state.selected = null;
      takeItem(state, 'crackers');
      f.catFed = true;
      sound.meow();
      setTimeout(() => sound.purr(), 450);
      say(state, [
        line('Jang', 'Momo. Guardian of the shelf. I offer you… shrimp crackers.'),
        line('Momo', 'Mrrp!'),
        line('Mom', 'She accepted the bribe. The high shelf is yours, Jang.'),
        line('Jang', 'Diplomacy wins again.'),
      ], () => toast(state, 'Momo is fed. The shelf is unguarded!'));
      return;
    }
    if (item === 'crackers' && hotspotId === 'nyi') {
      say(state, [
        line('Nyi Ember', 'Crackers? Dear, my head is in a bucket. Where exactly would I put them?'),
        line('Jang', 'Fair point. Saving them for the cat.'),
      ]);
      return;
    }
    if (item === 'flashlight' && hotspotId === 'well') {
      state.selected = null;
      f.wellLit = true;
      sound.drip();
      say(state, [
        line('Jang', 'Flashlight down the well… water, stones, and… initials carved in the wall. "E ♥ J, 1962."'),
        line('Nyi Ember', 'Ember and Jaya. Your grandfather carved that the summer we met. The well remembers everything.'),
      ]);
      return;
    }
    if (item === 'key' && hotspotId === 'cabinet' && !f.cabinetOpen) {
      state.selected = null;
      f.cabinetOpen = true;
      f.photoLeft = true;
      takeItem(state, 'key'); // the key stays in the cabinet lock
      giveItem(state, 'photoLeft');
      sound.unlock();
      setTimeout(() => sound.pickup(), 250);
      say(state, [
        line('Jang', 'The brass key turns like it was oiled yesterday. Inside: letters, a teapot, and… half a photograph.'),
        line('Jang', 'Mom, Dad, little me… and someone torn away. I need the other half.'),
      ], () => toast(state, 'Got: Torn Photo (Left)'));
      return;
    }
    if (item === 'bucket' && hotspotId === 'dad' && !f.dadAwake) {
      state.selected = null;
      f.dadAwake = true;
      f.photoRight = true;
      giveItem(state, 'photoRight');
      sound.clang();
      say(state, [
        line('Jang', 'Sorry, Dad. Family emergency. CLANG!'),
        line('Dad', 'Wha—?! Who is ringing the well?! Jang? Is Aunt Ember finally out of that bucket?'),
        line('Jang', 'She is! And she wants the family photo whole. You kept half of it, didn\'t you?'),
        line('Dad', 'As a bookmark, for thirty years. Here, son. Some pages you never really finish reading.'),
      ], () => {
        toast(state, 'Got: Torn Photo (Right)');
        if (maybeCombinePhoto(state, sound)) {
          say(state, [
            line('Jang', 'The two halves fit. There she is, in the middle, wearing the bucket like a crown.'),
            line('Dad', 'Take it to her, Jang. It is time she came home.'),
          ]);
        }
      });
      return;
    }
    if (item === 'photo' && hotspotId === 'nyi' && f.photoWhole) {
      state.selected = null;
      endingSequence(state, sound);
      return;
    }
    if (item === 'banana' && hotspotId === 'mom') {
      say(state, [line('Mom', 'A midnight banana. I will fry it tomorrow, dear. Now, Aunt Ember!')]);
      return;
    }
    if (item === 'banana' && hotspotId === 'cat') {
      say(state, [
        line('Momo', 'Mrrp?'),
        line('Jang', 'No, Momo does not want the banana. Momo wants crackers, and we both know it.'),
      ]);
      return;
    }
    say(state, [line('Jang', WRONG_ITEM_LINES[item] || 'That does not work here.')]);
    return;
  }

  // --- Plain clicks ---
  switch (hotspotId) {
    case 'nyi':
      talkToNyi(state, sound);
      break;
    case 'well':
      sound.drip();
      if (!f.metNyi) {
        say(state, [
          line('Jang', 'The old well. Mom says never to lean over it at night, because it whispers back.'),
          line('???', 'Psst. Jang…'),
          line('Jang', '…It is whispering back.'),
        ]);
      } else if (f.bucketOff) {
        say(state, [
          line('Jang', 'Just water and moonlight now. The whispering has moved out and joined the family.'),
        ]);
      } else {
        say(state, [
          line('Jang', 'Cold water, old stones, and one very patient ghost. Oil first, Jang. Oil first.'),
        ]);
      }
      break;
    case 'carving':
      say(state, [
        line('Jang', '"E ♥ J, 1962." Carved deep, like someone meant it forever.'),
        line('Nyi Ember', 'He did, dear. He really did.'),
      ]);
      break;
    case 'bananaTree':
      if (!f.bananaTaken) {
        f.bananaTaken = true;
        giveItem(state, 'banana');
        sound.pickup();
        say(state, [
          line('Jang', 'One banana, shaken loose. Adventure fuel, or a gift for Mom.'),
        ], () => toast(state, 'Got: Banana'));
      } else {
        say(state, [line('Jang', 'The tree has given enough tonight. The purple flower is judging me anyway.')]);
      }
      break;
    case 'lantern':
      f.lanternOn = !f.lanternOn;
      sound.click();
      say(state, [
        line('Jang', f.lanternOn
          ? 'Stone lantern lit. The fireflies approve of the competition.'
          : 'Lantern out. The moon and one glowing ghost are light enough.'),
      ]);
      break;
    case 'kitchenDoor':
      goToRoom(state, 'kitchen', 190, 585, sound);
      break;
    case 'wellDoor':
      goToRoom(state, 'well', 1060, 585, sound);
      break;
    case 'hallwayDoor':
      goToRoom(state, 'hallway', 190, 585, sound);
      break;
    case 'kitchenBack':
      goToRoom(state, 'kitchen', 1080, 585, sound);
      break;
    case 'mom':
      talkToMom(state, sound);
      break;
    case 'cat':
      if (f.catFed) {
        sound.purr();
        say(state, [
          line('Momo', 'Purrrr.'),
          line('Jang', 'Guard duty retired. Cracker heaven achieved.'),
        ]);
      } else {
        sound.meow();
        say(state, [
          line('Momo', 'Mrrrow.'),
          line('Jang', 'Momo is guarding the stool under the oil shelf. She is not moving for free. Crackers, maybe?'),
        ]);
      }
      break;
    case 'shelf':
      if (f.oilTaken) {
        say(state, [line('Jang', 'Jars, plates, and an oil-shaped empty space. Mission accomplished up here.')]);
      } else if (!f.catFed) {
        sound.meow();
        say(state, [
          line('Jang', 'The cooking oil is right there, but Momo is asleep on the stool and her claws are… present.'),
          line('Mom', 'Do not climb over that cat, Jang. Bribe her like everyone else.'),
        ]);
      } else {
        f.oilTaken = true;
        giveItem(state, 'oil');
        sound.pickup();
        say(state, [
          line('Jang', 'Got it! One bottle of cooking oil, ghost-release grade.'),
          line('Mom', 'Careful with that. And Jang… tell Aunt Ember we kept her chair at the table.'),
        ], () => toast(state, 'Got: Cooking Oil'));
      }
      break;
    case 'stove':
      say(state, [
        line('Jang', 'Mom\'s wood stove, still warm. Something with ginger is dreaming in that pot.'),
        line('Mom', 'Touch that lid and you are washing dishes until you are thirty.'),
      ]);
      break;
    case 'portrait':
      say(state, [
        line('Jang', '"Aunt Ember, 1962." Young, grinning, holding a bucket like a trophy.'),
        line('Jang', 'She really loved that bucket.'),
      ]);
      break;
    case 'cabinet':
      if (f.cabinetOpen) {
        say(state, [
          line('Jang', 'Letters, a teapot, a tiny bucket. This family keeps its heart in a cabinet.'),
        ]);
      } else if (hasItem(state, 'key')) {
        say(state, [
          line('Jang', 'Locked tight. Select the brass key in my bag, then click the cabinet.'),
        ]);
      } else {
        sound.creak();
        say(state, [
          line('Jang', 'Locked. Whatever is inside, someone wanted it kept safe and secret.'),
        ]);
      }
      break;
    case 'dad':
      if (f.dadAwake) {
        say(state, [
          line('Dad', f.photoWhole
            ? 'Take that photo to Ember, son. She has waited long enough.'
            : 'The cabinet half is still missing, Jang. Brass key, hallway cabinet.'),
        ]);
      } else {
        f.dadPokes += 1;
        sound.snore();
        if (f.dadPokes === 1) {
          say(state, [
            line('Jang', 'Dad? Dad. Daaad.'),
            line('Dad', 'Zzz… tell Ember the bucket suits her… Zzz…'),
            line('Jang', 'Poking is not going to work. I need something loud. Something… bucket-shaped.'),
          ]);
        } else {
          say(state, [
            line('Dad', 'Zzz… five more minutes… Zzz…'),
            line('Jang', 'Still asleep. A bucket drum solo might do it. Select the bucket, click Dad.'),
          ]);
        }
      }
      break;
    case 'window':
      say(state, [
        line('Jang', 'The moon over the banana trees. Somewhere out there, a ghost is waiting to come home.'),
      ]);
      break;
    default:
      break;
  }
}
