const { createGameState, addPlayer, removePlayer, getPlayerList, getAnimalById, ANIMALS } = require('./game');

test('addPlayer assigns a valid animal', () => {
  const state = createGameState();
  const animal = addPlayer(state, 'socket-1', 'Alice');
  expect(ANIMALS.map(a => a.id)).toContain(animal.id);
  expect(state.players['socket-1'].name).toBe('Alice');
});

test('addPlayer uses 匿名 when no name given', () => {
  const state = createGameState();
  addPlayer(state, 'socket-1', '');
  expect(state.players['socket-1'].name).toBe('匿名');
});

test('removePlayer deletes the player', () => {
  const state = createGameState();
  addPlayer(state, 'socket-1', 'Bob');
  removePlayer(state, 'socket-1');
  expect(state.players['socket-1']).toBeUndefined();
});

test('getPlayerList returns array of players', () => {
  const state = createGameState();
  addPlayer(state, 's1', 'Alice');
  addPlayer(state, 's2', 'Bob');
  const list = getPlayerList(state);
  expect(list).toHaveLength(2);
  expect(list[0]).toHaveProperty('name');
  expect(list[0]).toHaveProperty('animal');
});

test('getAnimalById returns correct animal', () => {
  expect(getAnimalById('cow').name).toBe('牛');
  expect(getAnimalById('unknown')).toBeNull();
});
