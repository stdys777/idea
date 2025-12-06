// client.js
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const socket = new WebSocket('ws://localhost:8080');

let playerId, color;
let players = {};

socket.onmessage = (msg) => {
  const data = JSON.parse(msg.data);
  if (data.type === 'init') {
    playerId = data.id;
    color = data.color;
  } else if (data.type === 'update') {
    players = data.players;
    drawPlayers();
    drawScoreboard();
  }
};

function drawPlayers() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (let id in players) {
    const p = players[id];
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x, p.y, 20, 20);
  }
}

document.addEventListener('keydown', (e) => {
  const move = { x: 0, y: 0 };
  if (e.key === 'ArrowUp') move.y = -5;
  if (e.key === 'ArrowDown') move.y = 5;
  if (e.key === 'ArrowLeft') move.x = -5;
  if (e.key === 'ArrowRight') move.x = 5;

  if (playerId && players[playerId]) {
    players[playerId].x += move.x;
    players[playerId].y += move.y;
    socket.send(JSON.stringify(players[playerId]));
  }
});

function detectCollision() {
  const ids = Object.keys(gameState);
  for (let i = 0; i < ids.length; i++) {
    for (let j = i + 1; j < ids.length; j++) {
      const p1 = gameState[ids[i]];
      const p2 = gameState[ids[j]];
      if (
        Math.abs(p1.x - p2.x) < 20 &&
        Math.abs(p1.y - p2.y) < 20
      ) {
        gameState[ids[i]].score = (gameState[ids[i]].score || 0) + 1;
        delete gameState[ids[j]]; // simple logic: one gets eliminated
      }
    }
  }
}
setInterval(() => {
  detectCollision();
  // broadcasting logic...
}, 100);


function drawScoreboard() {
  let scoreBoard = document.getElementById('score');
  scoreBoard.innerHTML = '';
  for (let id in players) {
    let scoreItem = document.createElement('div');
    scoreItem.textContent = `${id} - ${players[id].score || 0}`;
    scoreBoard.appendChild(scoreItem);
  }
}
