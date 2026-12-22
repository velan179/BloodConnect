import http from 'http';
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { Server } from 'socket.io';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 5007;
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

app.use(cors({ origin: CLIENT_URL }));
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ success: true, service: 'exp07-socketio-chat', port: PORT });
});

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

const connectedUsers = new Map();
const messageHistory = [];

io.on('connection', (socket) => {
  console.log(`[Socket.IO] Client connected: ${socket.id}`);

  // Send recent message history to newly connected client
  socket.emit('chat:history', messageHistory);
  io.emit('users:count', io.engine.clientsCount);

  socket.on('chat:join', (username) => {
    const cleanName = String(username || 'Anonymous').trim() || 'Anonymous';
    connectedUsers.set(socket.id, cleanName);

    const systemMsg = {
      id: Date.now() + Math.random(),
      sender: 'System',
      text: `${cleanName} joined the BloodConnect Emergency Coordination Room.`,
      timestamp: new Date().toISOString(),
      type: 'system',
    };
    messageHistory.push(systemMsg);
    if (messageHistory.length > 50) messageHistory.shift();

    io.emit('chat:message', systemMsg);
    io.emit('users:list', Array.from(connectedUsers.values()));
    io.emit('users:count', io.engine.clientsCount);
  });

  socket.on('chat:message', (payload) => {
    const sender = connectedUsers.get(socket.id) || payload?.sender || 'Guest';
    const text = String(payload?.text || '').trim();
    if (!text) return;

    const msg = {
      id: Date.now() + Math.random(),
      sender,
      text,
      timestamp: new Date().toISOString(),
      type: 'user',
    };
    messageHistory.push(msg);
    if (messageHistory.length > 50) messageHistory.shift();

    io.emit('chat:message', msg);
  });

  socket.on('disconnect', () => {
    const name = connectedUsers.get(socket.id);
    connectedUsers.delete(socket.id);
    if (name) {
      const leaveMsg = {
        id: Date.now() + Math.random(),
        sender: 'System',
        text: `${name} left the chat room.`,
        timestamp: new Date().toISOString(),
        type: 'system',
      };
      messageHistory.push(leaveMsg);
      io.emit('chat:message', leaveMsg);
    }
    io.emit('users:list', Array.from(connectedUsers.values()));
    io.emit('users:count', io.engine.clientsCount);
    console.log(`[Socket.IO] Client disconnected: ${socket.id}`);
  });
});

server.listen(PORT, () => {
  console.log(`[Express + Socket.IO] Chat server running at http://localhost:${PORT}`);
});
