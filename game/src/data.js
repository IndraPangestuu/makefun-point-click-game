// data.js: the content of The Tin Lantern of Vell Harbor. Two scenes, four items, one puzzle chain.
//
//   Crate on the pier   -> oil can and a rusty key
//   Miren asks for her spectacles (choice: help her or not)
//   Tide board nail     -> the spectacles, once Miren asked
//   Miren, with the spectacles -> Grandfather's lens cloth
//   Lighthouse door (rusty key) -> the lamp room
//   Lamp: oil can, then lens cloth (in either order) -> the light, and the ending
//
// Each hotspot gives: look(G) for a right click, act(G) for a left click with nothing picked up,
// and use[itemId](G) for a picked-up item clicked on it. G is the game's small API (game.js).

const ITEMS = {
  oil_can: {
    name: 'oil can',
    look: 'A dented oil can. Someone scratched PELL into the handle, long ago.'
  },
  rusty_key: {
    name: 'rusty key',
    look: 'Heavy and orange with rust, tied to a loop of wire. It looks like it has waited a long time for a lock.'
  },
  spectacles: {
    name: "Miren's spectacles",
    look: 'Round wire spectacles, one arm bent back. Miren will want these.'
  },
  lens_cloth: {
    name: "Grandfather's lens cloth",
    look: 'Soft grey flannel folded in four. It smells of paraffin and old wool.'
  }
};

const TIDE_CHALK = 'Chalk on the board: HIGH TIDE AT MIDNIGHT. LIGHT THE LAMP BEFORE THE BELL.';
const LOG_ENTRY = 'The last entry, in a shaky hand: "Storm, third night. The lens is salt-crusted again. Only Grandfather\'s flannel cleans it without scratching. Oil before dusk, or the boats are lost."';

// Lighting the lamp needs both the oil and a clean lens. Whichever comes second lights it.
function ignite(G) {
  if (!G.flag('oiled') || !G.flag('clean') || G.flag('lit')) return;
  G.setFlag('lit');
  G.say('You strike the flint. The wick catches, the lens gathers the flame, and the Tin Lantern throws its beam out over the fog.', '');
  G.say('Out on the water, a boat bell answers. Then another.', '');
  G.then(() => G.finish());
}

function lampLook(G) {
  if (G.flag('lit')) {
    return G.say('The Tin Lantern burns gold. Its beam sweeps across the fog like a hand brushing a window.', '');
  }
  if (!G.flag('oiled') && !G.flag('clean')) {
    return G.say('Dry brass and a salt-crusted lens. The lamp needs oil, and the glass needs cleaning.', '');
  }
  if (!G.flag('oiled')) {
    return G.say('The glass is clean now. The reservoir is still empty.', '');
  }
  return G.say('The reservoir is full. The glass is still hazy with salt.', '');
}

// Miren remembers what you did: the choice you made when she first asked, and whether you came back.
function mirenAct(G) {
  if (G.flag('miren_done')) {
    return G.say('"Go on, light that lamp. The fog is listening."', 'Miren');
  }
  if (G.has('spectacles')) {
    G.take('spectacles');
    G.setFlag('miren_done');
    G.say('"Oh! My spectacles. You found them." She settles them on her nose and looks at you properly for the first time.', 'Miren');
    if (G.flag('helped')) {
      G.say('"You remembered what I asked. Here, take my grandfather\'s cloth. It cleans salt off glass without a scratch."', 'Miren');
    } else if (G.flag('rude')) {
      G.say('"You could have said yes the first time. Still, here: my grandfather\'s cloth. Mind the lens with it."', 'Miren');
    } else {
      G.say('"Here, take my grandfather\'s cloth. It cleans salt off glass without a scratch."', 'Miren');
    }
    G.give('lens_cloth');
    return;
  }
  if (!G.flag('miren_asked')) {
    G.setFlag('miren_asked');
    G.say('"Pell! My eyes are no good today. I dropped my spectacles somewhere on this pier. Will you look for them?"', 'Miren');
    G.choose([
      {
        label: '"I\'ll look for them."',
        run: () => {
          G.setFlag('helped');
          G.say('"Bless you. Check the tide board. I hung them on a nail to dry."', 'Miren');
        }
      },
      {
        label: '"Ask someone else."',
        run: () => {
          G.setFlag('rude');
          G.say('"Hm. Then I will squint at my own lamp, thank you."', 'Miren');
        }
      }
    ]);
    return;
  }
  if (G.flag('helped')) {
    return G.say('"Still looking? The tide board, Pell. The nail."', 'Miren');
  }
  G.say('"Still no spectacles, and still no help. I will manage."', 'Miren');
}

function endingLines(F) {
  const lines = ['The beam swept across the fog, and the water below lit up in long gold stripes.'];
  if (F.helped) lines.push('On the pier, Miren held her spectacles up to the light and laughed out loud.');
  else if (F.rude) lines.push('On the pier, Miren squinted at the beam and grudgingly admitted it was a good light.');
  lines.push('Out on the water, a small boat turned for home.');
  return lines;
}

const SCENES = {
  pier: {
    name: 'Vell Harbor pier',
    bounds: { minX: 40, maxX: 920 },
    paint: () => Art.backdrop('pier'),
    props: (g, t, F) => Art.pierProps(g, t, F),
    actors: [
      (g, t, F) => Art.drawMiren(g, 628, 428, t, F.miren_done === true)
    ],
    hotspots: [
      {
        id: 'crate',
        name: 'the wooden crate',
        kind: 'object',
        rect: { x: 140, y: 392, w: 130, h: 74 },
        stand: 294,
        verb: 'Open',
        look: (G) => G.say('Stencilled on the side: VELL SALT CO. The lid rattles every time the wind pushes the pier.', ''),
        act: (G) => {
          if (G.flag('crate_open')) {
            return G.say('Empty now, except straw and a smell of herring.', '');
          }
          G.setFlag('crate_open');
          G.give('oil_can');
          G.give('rusty_key');
          G.say('You pry the lid. Under a tarp: a dented oil can, and a rusty key on a loop of wire.', '');
        }
      },
      {
        id: 'board',
        name: 'the tide board',
        kind: 'object',
        rect: { x: 392, y: 214, w: 100, h: 112 },
        stand: 452,
        verb: 'Read',
        look: (G) => G.say(TIDE_CHALK, ''),
        act: (G) => {
          if (G.flag('miren_asked') && !G.flag('spectacles_found')) {
            G.setFlag('spectacles_found');
            G.give('spectacles');
            return G.say('A nail sticks out under the chalk. Hooked on it: a pair of round wire spectacles, one arm bent back.', '');
          }
          G.say(TIDE_CHALK, '');
        }
      },
      {
        id: 'miren',
        name: 'Miren',
        kind: 'person',
        rect: { x: 572, y: 300, w: 116, h: 170 },
        stand: 546,
        verb: 'Talk to',
        look: (G) => G.say('An old net-mender in a grey shawl, squinting at the water as if it owed her money.', ''),
        act: (G) => mirenAct(G),
        use: {
          spectacles: (G) => mirenAct(G)
        }
      },
      {
        id: 'door',
        name: 'the lighthouse door',
        kind: 'exit',
        rect: { x: 792, y: 318, w: 72, h: 102 },
        stand: 830,
        verb: 'Open',
        look: (G) => G.say(G.flag('door_unlocked')
          ? 'The lighthouse door stands open onto cold stone steps.'
          : 'A tall door with a rusty padlock. The keeper has been gone a long time.', ''),
        act: (G) => {
          if (!G.flag('door_unlocked')) {
            if (!G.has('rusty_key')) {
              return G.say('The padlock is shut. It would need a key.', '');
            }
            G.setFlag('door_unlocked');
            G.say('The rusty key turns with a groan. The padlock drops open in your hand.', '');
          }
          G.goto('lamp', 120);
        },
        use: {
          rusty_key: (G) => {
            if (!G.flag('door_unlocked')) {
              G.setFlag('door_unlocked');
              G.say('The key fits. It turns with a groan, and the door swings inward.', '');
            }
            G.goto('lamp', 120);
          }
        }
      }
    ]
  },

  lamp: {
    name: 'Lighthouse lamp room',
    bounds: { minX: 100, maxX: 900 },
    paint: () => Art.backdrop('lamp'),
    props: (g, t, F) => Art.lampProps(g, t, F),
    actors: [],
    hotspots: [
      {
        id: 'lamp',
        name: 'the lamp',
        kind: 'object',
        rect: { x: 404, y: 170, w: 152, h: 266 },
        stand: 480,
        verb: 'Check',
        look: lampLook,
        act: lampLook,
        use: {
          oil_can: (G) => {
            if (G.flag('oiled')) return G.say('It is already full. More would only drip down the brass.', '');
            G.setFlag('oiled');
            G.take('oil_can');
            G.say('You fill the reservoir. The wick drinks the oil with a soft hiss.', '');
            ignite(G);
          },
          lens_cloth: (G) => {
            if (G.flag('clean')) return G.say('The glass shines already.', '');
            G.setFlag('clean');
            G.say('The salt comes away in grey smears. The lens clears like a window after rain.', '');
            ignite(G);
          }
        }
      },
      {
        id: 'log',
        name: "the keeper's logbook",
        kind: 'object',
        rect: { x: 116, y: 296, w: 150, h: 116 },
        stand: 190,
        verb: 'Read',
        look: (G) => G.say(LOG_ENTRY, ''),
        act: (G) => G.say(LOG_ENTRY, ''),
        use: {
          lens_cloth: (G) => G.say('Grandfather\'s cloth is exactly what the log asks for. Try it on the lamp.', '')
        }
      },
      {
        id: 'window',
        name: 'the fog window',
        kind: 'object',
        rect: { x: 700, y: 70, w: 190, h: 215 },
        stand: 760,
        verb: 'Look at',
        look: (G) => G.say('Fog like wet wool, pressed against the glass. Somewhere out there, a boat bell rings and stops.', ''),
        act: (G) => G.say('Fog like wet wool, pressed against the glass. Somewhere out there, a boat bell rings and stops.', '')
      },
      {
        id: 'steps',
        name: 'the harbor steps',
        kind: 'exit',
        rect: { x: 0, y: 296, w: 60, h: 174 },
        stand: 92,
        verb: 'Walk to',
        look: (G) => G.say('Stone steps down to the pier and the wind.', ''),
        act: (G) => G.goto('pier', 780)
      }
    ]
  }
};
