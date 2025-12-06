const WebSocket = require('ws');
const server = new WebSocket.Server({ port: 8080 });

let clients = {};
let gameState = {};

server.on('connection', (ws) => {
  const id = Date.now();
  const color = getRandomColor();
  clients[id] = ws;
  gameState[id] = { x: 50, y: 50, color };

  ws.send(JSON.stringify({ type: 'init', id, color, score: 0 }));

  ws.on('message', (msg) => {
    const { x, y } = JSON.parse(msg);
    gameState[id].x = x;
    gameState[id].y = y;
  });

  ws.on('close', () => {
    delete clients[id];
    delete gameState[id];
  });
});

setInterval(() => {
  const payload = JSON.stringify({ type: 'update', players: gameState });
  for (let client of Object.values(clients)) client.send(payload);
}, 100);

function getRandomColor() {
  return '#' + Math.floor(Math.random() * 0xffffff).toString(16);
}
