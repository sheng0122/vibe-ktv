const ANIMALS = [
  { id: 'cow',     emoji: '🐄', name: '牛', color: '#FF8C00', sound: '哞哞' },
  { id: 'pig',     emoji: '🐷', name: '豬', color: '#FF69B4', sound: '噗噗' },
  { id: 'chicken', emoji: '🐔', name: '雞', color: '#FFD700', sound: '咕咕' },
  { id: 'sheep',   emoji: '🐑', name: '羊', color: '#DDA0DD', sound: '咩咩' },
  { id: 'duck',    emoji: '🦆', name: '鴨', color: '#00CED1', sound: '呱呱' },
  { id: 'horse',   emoji: '🐴', name: '馬', color: '#9370DB', sound: '嘶嘶' },
];

function createGameState() {
  return { players: {} };
}

function assignAnimal() {
  return ANIMALS[Math.floor(Math.random() * ANIMALS.length)];
}

function addPlayer(state, socketId, name) {
  const animal = assignAnimal();
  state.players[socketId] = { name: name || '匿名', animal };
  return animal;
}

function removePlayer(state, socketId) {
  delete state.players[socketId];
}

function getPlayerList(state) {
  return Object.entries(state.players).map(([id, p]) => ({
    id,
    name: p.name,
    animal: p.animal,
  }));
}

function getAnimalById(id) {
  return ANIMALS.find(a => a.id === id) || null;
}

module.exports = { ANIMALS, createGameState, addPlayer, removePlayer, getPlayerList, getAnimalById };
