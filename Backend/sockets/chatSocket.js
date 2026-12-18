const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const Consultation = require('../models/Consultation');
const Message = require('../models/Message');

function extractSocketToken(socket) {
  const authToken = socket.handshake.auth?.token;
  if (typeof authToken === 'string' && authToken.trim()) {
    return authToken.replace(/^Bearer\s+/i, '').trim();
  }
  const headerAuth = socket.handshake.headers?.authorization;
  if (typeof headerAuth === 'string' && headerAuth.startsWith('Bearer ')) {
    return headerAuth.slice(7).trim();
  }
  return null;
}

async function isConsultationParticipant(consultationId, user) {
  if (!mongoose.Types.ObjectId.isValid(consultationId) || !user) return false;
  const consultation = await Consultation.findById(consultationId).select('userId doctorId');
  if (!consultation) return false;
  if (user.role === 'user') return consultation.userId?.toString() === user.id;
  if (user.role === 'doctor') return consultation.doctorId?.toString() === user.id;
  return false;
}

module.exports = (io) => {
  io.use((socket, next) => {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return next(new Error('Server authentication configuration error'));
    }

    const token = extractSocketToken(socket);
    if (!token) {
      return next(new Error('Authentication required'));
    }

    try {
      const decoded = jwt.verify(token, secret);
      if (!decoded.id || (decoded.role !== 'user' && decoded.role !== 'doctor')) {
        return next(new Error('Invalid token claims'));
      }
      socket.user = { id: decoded.id, role: decoded.role };
      return next();
    } catch (_err) {
      return next(new Error('Invalid or expired token'));
    }
  });

  io.on('connection', (socket) => {
    socket.on('joinRoom', async (payload) => {
      const consultationId =
        typeof payload === 'string' ? payload : payload?.consultationId;
      if (!consultationId) return;

      const allowed = await isConsultationParticipant(consultationId, socket.user);
      if (!allowed) {
        socket.emit('chatError', { message: 'Forbidden: cannot join this consultation' });
        return;
      }

      socket.join(consultationId);
    });

    socket.on('leaveRoom', (payload) => {
      const consultationId =
        typeof payload === 'string' ? payload : payload?.consultationId;
      if (consultationId) {
        socket.leave(consultationId);
      }
    });

    socket.on('sendMessage', async (payload) => {
      const consultationId = payload?.consultationId;
      const rawContent = payload?.content ?? payload?.text ?? '';
      const content = typeof rawContent === 'string' ? rawContent.trim() : '';

      if (!consultationId || !content || content.length > 2000) return;

      const allowed = await isConsultationParticipant(consultationId, socket.user);
      if (!allowed) {
        socket.emit('chatError', { message: 'Forbidden: cannot send to this consultation' });
        return;
      }

      try {
        const message = await Message.create({
          consultation: consultationId,
          senderType: socket.user.role,
          senderId: socket.user.id,
          content,
        });

        io.to(consultationId).emit('receiveMessage', {
          _id: message._id,
          consultation: consultationId,
          senderType: message.senderType,
          content: message.content,
          timestamp: message.timestamp,
        });
      } catch (err) {
        console.error('Socket message save error:', err.message);
        socket.emit('chatError', { message: 'Failed to send message' });
      }
    });
  });
};
