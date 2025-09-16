let io;

function init(server) {
  const { Server } = require('socket.io');
  io = new Server(server, { cors: { origin: '*' } });

  io.on('connection', (socket) => {
    console.log('ws connected', socket.id);

    socket.on('joinPoll', (pollId) => socket.join(`poll:${pollId}`));
    socket.on('leavePoll', (pollId) => socket.leave(`poll:${pollId}`));
  });
}

function getIO() {
  if (!io) throw new Error('Socket.io not initialized!');
  return io;
}

module.exports = { init, getIO };
