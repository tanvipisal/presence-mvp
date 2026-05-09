const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const crypto = require('crypto');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] }
});

app.use(express.static(path.join(__dirname, 'public')));

// rooms: { roomId: [socketId, socketId?] }
const rooms = {};

function generateRoomId() {
  return crypto.randomBytes(3).toString('hex').toUpperCase();
}

io.on('connection', (socket) => {
  console.log(`[connect] ${socket.id}`);

  socket.on('create-room', () => {
    let roomId;
    do { roomId = generateRoomId(); } while (rooms[roomId]);
    rooms[roomId] = [socket.id];
    socket.join(roomId);
    socket.data.roomId = roomId;
    socket.data.role = 'caller';
    socket.emit('room-created', { roomId, role: 'caller' });
    console.log(`[room-created] ${roomId} by ${socket.id}`);
  });

  socket.on('join-room', ({ roomId }) => {
    const room = rooms[roomId];
    if (!room) {
      socket.emit('join-error', { message: 'Room not found.' });
      return;
    }
    if (room.length >= 2) {
      socket.emit('join-error', { message: 'Room is full.' });
      return;
    }
    room.push(socket.id);
    socket.join(roomId);
    socket.data.roomId = roomId;
    socket.data.role = 'receiver';
    socket.emit('room-joined', { roomId, role: 'receiver' });

    // notify caller that peer arrived
    const callerId = room[0];
    io.to(callerId).emit('peer-joined', { peerId: socket.id });
    console.log(`[peer-joined] ${socket.id} joined ${roomId}`);
  });

  // WebRTC signaling relay
  socket.on('offer', ({ offer, to }) => {
    io.to(to).emit('offer', { offer, from: socket.id });
  });

  socket.on('answer', ({ answer, to }) => {
    io.to(to).emit('answer', { answer, from: socket.id });
  });

  socket.on('ice-candidate', ({ candidate, to }) => {
    io.to(to).emit('ice-candidate', { candidate, from: socket.id });
  });

  socket.on('disconnect', () => {
    const roomId = socket.data.roomId;
    if (!roomId || !rooms[roomId]) return;
    rooms[roomId] = rooms[roomId].filter(id => id !== socket.id);
    socket.to(roomId).emit('peer-disconnected');
    if (rooms[roomId].length === 0) {
      delete rooms[roomId];
      console.log(`[room-closed] ${roomId}`);
    }
    console.log(`[disconnect] ${socket.id} left ${roomId}`);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Presence server running on http://localhost:${PORT}`);
});
