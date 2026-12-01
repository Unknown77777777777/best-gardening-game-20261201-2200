// inventory.js — seed and harvest stacks. Pure counts, no drawing.

export function addSeeds(state, cropId, n) {
  state.seeds[cropId] = (state.seeds[cropId] || 0) + n;
}

export function takeSeed(state, cropId) {
  if ((state.seeds[cropId] || 0) <= 0) return false;
  state.seeds[cropId] -= 1;
  return true;
}

export function addHarvest(state, cropId, n) {
  state.harvest[cropId] = (state.harvest[cropId] || 0) + n;
}

export function takeHarvest(state, cropId, n) {
  const have = state.harvest[cropId] || 0;
  const take = Math.min(have, n);
  if (take <= 0) return 0;
  state.harvest[cropId] = have - take;
  if (state.harvest[cropId] === 0) delete state.harvest[cropId];
  return take;
}

export function harvestTotal(state) {
  return Object.values(state.harvest).reduce((a, b) => a + b, 0);
}
