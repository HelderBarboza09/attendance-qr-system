import { Server as HTTPServer } from 'http';
import { Server as SocketIOServer, Socket } from 'socket.io';
import { QRService } from '../services/qrService.js';

export function setupSocketIO(httpServer: HTTPServer) {
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: process.env.FRONTEND_URL || 'http://localhost:5173',
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  // Store active QR refresh intervals
  const qrIntervals = new Map<string, NodeJS.Timeout>();

  io.on('connection', (socket: Socket) => {
    console.log(`Client connected: ${socket.id}`);

    /**
     * Join a session for real-time QR updates
     */
    socket.on('join-session', async (sessionId: string) => {
      try {
        console.log(`Client ${socket.id} joined session ${sessionId}`);
        socket.join(`session-${sessionId}`);

        // Verify session exists
        const session = await QRService.getSessionById(sessionId);
        if (!session) {
          socket.emit('error', { message: 'Sessão não encontrada' });
          return;
        }

        // Send initial QR code
        const initialQR = QRService.generateQR(sessionId, session.currentQRType);
        socket.emit('qr-updated', {
          qrCode: initialQR,
          type: session.currentQRType,
          timestamp: Date.now(),
        });

        // Start automatic QR renewal every 20 seconds
        if (!qrIntervals.has(sessionId)) {
          const interval = setInterval(async () => {
            const currentSession = await QRService.getSessionById(sessionId);

            if (!currentSession) {
              clearInterval(interval);
              qrIntervals.delete(sessionId);
              return;
            }

            if (currentSession.status !== 'active') {
              clearInterval(interval);
              qrIntervals.delete(sessionId);
              io.to(`session-${sessionId}`).emit('session-ended', {
                message: 'Aula finalizada',
              });
              return;
            }

            // Generate new QR code
            const newQR = QRService.generateQR(sessionId, currentSession.currentQRType);
            io.to(`session-${sessionId}`).emit('qr-updated', {
              qrCode: newQR,
              type: currentSession.currentQRType,
              timestamp: Date.now(),
            });
          }, 20 * 1000); // 20 seconds

          qrIntervals.set(sessionId, interval);
        }
      } catch (error) {
        console.error('Error joining session:', error);
        socket.emit('error', { message: 'Erro ao conectar à sessão' });
      }
    });

    /**
     * Leave session
     */
    socket.on('leave-session', (sessionId: string) => {
      console.log(`Client ${socket.id} left session ${sessionId}`);
      socket.leave(`session-${sessionId}`);

      // Check if any other clients are still in this session
      const roomClients = io.sockets.adapter.rooms.get(`session-${sessionId}`);
      if (!roomClients || roomClients.size === 0) {
        const interval = qrIntervals.get(sessionId);
        if (interval) {
          clearInterval(interval);
          qrIntervals.delete(sessionId);
          console.log(`Stopped QR renewal for session ${sessionId}`);
        }
      }
    });

    /**
     * Manual QR refresh (professor request)
     */
    socket.on('refresh-qr', async (sessionId: string) => {
      try {
        const session = await QRService.getSessionById(sessionId);
        if (!session || session.status !== 'active') {
          socket.emit('error', { message: 'Sessão não está ativa' });
          return;
        }

        const newQR = QRService.generateQR(sessionId, session.currentQRType);
        io.to(`session-${sessionId}`).emit('qr-updated', {
          qrCode: newQR,
          type: session.currentQRType,
          timestamp: Date.now(),
          manual: true,
        });
      } catch (error) {
        console.error('Error refreshing QR:', error);
        socket.emit('error', { message: 'Erro ao renovar QR Code' });
      }
    });

    /**
     * Notify about new attendance
     */
    socket.on('attendance-recorded', (data) => {
      const { sessionId, studentId, type } = data;
      io.to(`session-${sessionId}`).emit('attendance-registered', {
        studentId,
        type,
        timestamp: Date.now(),
      });
    });

    /**
     * Handle disconnect
     */
    socket.on('disconnect', () => {
      console.log(`Client disconnected: ${socket.id}`);

      // Cleanup intervals if needed
      for (const [sessionId, interval] of qrIntervals.entries()) {
        const roomClients = io.sockets.adapter.rooms.get(`session-${sessionId}`);
        if (!roomClients || roomClients.size === 0) {
          clearInterval(interval);
          qrIntervals.delete(sessionId);
        }
      }
    });
  });

  return io;
}

export type SocketIOInstance = ReturnType<typeof setupSocketIO>;
