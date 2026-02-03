import { io, Socket } from 'socket.io-client';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

let socket: Socket | null = null;

export function connectSocket(): Socket {
  if (socket && socket.connected) {
    return socket;
  }

  socket = io(API_URL, {
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    reconnectionAttempts: 5,
    transports: ['websocket', 'polling'],
  });

  socket.on('connect', () => {
    console.log('✅ Socket.IO connected:', socket?.id);
  });

  socket.on('disconnect', () => {
    console.log('❌ Socket.IO disconnected');
  });

  socket.on('error', (error) => {
    console.error('Socket.IO error:', error);
  });

  return socket;
}

export function disconnectSocket(): void {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}

export function getSocket(): Socket | null {
  return socket;
}

export function joinSession(sessionId: string): void {
  if (!socket) {
    console.warn('Socket not connected');
    return;
  }
  socket.emit('join-session', sessionId);
}

export function leaveSession(sessionId: string): void {
  if (!socket) return;
  socket.emit('leave-session', sessionId);
}

export function refreshQR(sessionId: string): void {
  if (!socket) return;
  socket.emit('refresh-qr', sessionId);
}

export function onQRUpdated(
  callback: (data: {
    qrCode: string;
    type: 'entrada' | 'saida';
    timestamp: number;
    manual?: boolean;
  }) => void
): void {
  if (!socket) return;
  socket.on('qr-updated', callback);
}

export function onAttendanceRegistered(
  callback: (data: {
    studentId: string;
    type: 'entrada' | 'saida';
    timestamp: number;
  }) => void
): void {
  if (!socket) return;
  socket.on('attendance-registered', callback);
}

export function onSessionEnded(
  callback: (data: { message: string }) => void
): void {
  if (!socket) return;
  socket.on('session-ended', callback);
}

export function offQRUpdated(): void {
  if (socket) {
    socket.off('qr-updated');
  }
}

export function offAttendanceRegistered(): void {
  if (socket) {
    socket.off('attendance-registered');
  }
}

export function offSessionEnded(): void {
  if (socket) {
    socket.off('session-ended');
  }
}
