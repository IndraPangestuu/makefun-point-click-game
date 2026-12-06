// world.js: what the game remembers. Flags are named for what happened ("crate_open",
// "miren_asked"); the inventory holds item ids in the order they were picked up.

const World = (() => {
  const START_SCENE = 'pier';
  const state = { sceneId: START_SCENE, flags: {}, inventory: [] };

  function reset() {
    state.sceneId = START_SCENE;
    state.flags = {};
    state.inventory = [];
  }

  return {
    get sceneId() { return state.sceneId; },
    set sceneId(id) { state.sceneId = id; },
    get flags() { return state.flags; },
    get inventory() { return state.inventory; },
    set inventory(list) { state.inventory = list; },
    reset,
    flag(name) { return state.flags[name] === true; },
    setFlag(name) { state.flags[name] = true; },
    has(id) { return state.inventory.includes(id); },
    give(id) {
      if (!state.inventory.includes(id) && state.inventory.length < CONFIG.slotCount) state.inventory.push(id);
    },
    take(id) {
      state.inventory = state.inventory.filter((x) => x !== id);
    }
  };
})();
