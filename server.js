const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const { createGameState, addPlayer, removePlayer, getPlayerList, getAnimalById } = require('./game');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  transports: ['polling', 'websocket'],
});

app.use(express.static(path.join(__dirname, 'public')));

const state = createGameState();
let gameInProgress = false;

io.on('connection', (socket) => {
  // 新連線時推送當前玩家列表（供 room.html 初始化）
  socket.emit('player-list', getPlayerList(state));

  // 玩家加入
  socket.on('join', (payload) => {
    const name = (payload && typeof payload === 'object' && typeof payload.name === 'string')
      ? payload.name
      : '';
    const animal = addPlayer(state, socket.id, name);
    socket.emit('assigned', animal);
    io.emit('player-list', getPlayerList(state));
  });

  // 主持人開始倒數
  socket.on('start', () => {
    if (gameInProgress) return;
    gameInProgress = true;
    let count = 3;
    const timer = setInterval(() => {
      io.emit('countdown', count);
      count--;
      if (count < 0) {
        clearInterval(timer);
        io.emit('play');
        gameInProgress = false;
      }
    }, 1000);
  });

  // 主持人手動觸發動物
  socket.on('manual-trigger', ({ animalId }) => {
    const animal = getAnimalById(animalId);
    if (animal) io.emit('trigger', animal);
  });

  // 主持人重置遊戲狀態（緊急用）
  socket.on('reset-game', () => {
    gameInProgress = false;
    io.emit('player-list', getPlayerList(state));
  });

  // 主持人廣播當前歌詞進度
  socket.on('lyric-sync', ({ index }) => {
    socket.broadcast.emit('lyric-update', { index });
  });

  // 玩家離開
  socket.on('disconnect', () => {
    removePlayer(state, socket.id);
    io.emit('player-list', getPlayerList(state));
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Vibe KTV: http://localhost:${PORT}`));

module.exports = { app, server, io };
