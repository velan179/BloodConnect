import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { ACCOUNT_STATUS, USER_ROLES } from '../config/constants.js';

let ioInstance = null;

export function initSocketServer(httpServer, allowedOrigins = []) {
  ioInstance = new Server(httpServer, {
    cors: {
      origin: allowedOrigins.length ? allowedOrigins : '*',
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
      credentials: true,
    },
  });

  // Socket.IO JWT Authentication Middleware
  ioInstance.use(async (socket, next) => {
    try {
      const authToken =
        socket.handshake.auth?.token ||
        (socket.handshake.headers?.authorization?.startsWith('Bearer ')
          ? socket.handshake.headers.authorization.slice(7).trim()
          : null);

      if (!authToken) {
        return next(new Error('Unauthorized: Missing authentication token'));
      }

      const decoded = jwt.verify(authToken, process.env.JWT_SECRET);
      const user = await User.findById(decoded.sub);

      if (!user || user.accountStatus === ACCOUNT_STATUS.SUSPENDED) {
        return next(new Error('Unauthorized: Account unavailable'));
      }

      socket.user = {
        id: user._id.toString(),
        role: user.role,
        name: user.name,
      };
      return next();
    } catch (_error) {
      return next(new Error('Unauthorized: Invalid or expired token'));
    }
  });

  ioInstance.on('connection', (socket) => {
    const userRoom = `user:${socket.user.id}`;
    socket.join(userRoom);

    if (socket.user.role === USER_ROLES.ADMIN) {
      socket.join('role:admin');
    }

    socket.emit('socket:connected', {
      userId: socket.user.id,
      role: socket.user.role,
      room: userRoom,
    });

    // Explicitly block unauthorized attempts to join another user's private room
    socket.on('room:join', (requestedRoom, ack) => {
      const isOwnRoom = requestedRoom === userRoom;
      if (!isOwnRoom) {
        if (typeof ack === 'function') {
          ack({ ok: false, error: 'Forbidden: Cannot access private room of another user' });
        }
        socket.emit('socket:error', {
          message: 'Forbidden: Cannot access private room of another user',
        });
        return;
      }
      socket.join(userRoom);
      if (typeof ack === 'function') {
        ack({ ok: true, room: userRoom });
      }
    });
  });

  return ioInstance;
}

export function getSocketServer() {
  return ioInstance;
}

export function emitToUser(userId, eventName, payload) {
  if (!ioInstance || !userId) return;
  ioInstance.to(`user:${userId.toString()}`).emit(eventName, payload);
}

export function emitToAdmins(eventName, payload) {
  if (!ioInstance) return;
  ioInstance.to('role:admin').emit(eventName, payload);
}
