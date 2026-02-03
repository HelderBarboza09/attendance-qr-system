import express, { Express } from 'express';
import cors from 'cors';
import { createServer } from 'http';
import 'dotenv/config';

import { setupSocketIO } from './config/socket.js';
import { apiLimiter, loginLimiter } from './middleware/rateLimiter.js';
import { QRService } from './services/qrService.js';

import authRoutes from './routes/auth.routes.js';
import sessionRoutes from './routes/session.routes.js';
import attendanceRoutes from './routes/attendance.routes.js';
import { db } from './config/firebase.js';

const app: Express = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate limiting
app.use('/api/', apiLimiter);
app.use('/api/auth/register', loginLimiter);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date() });
});

// Firestore diagnostic endpoint
app.get('/api/diagnose', async (req, res) => {
  try {
    const results: any = {
      firebase: {},
      firestore: {},
      timestamp: new Date().toISOString()
    };

    // Test 1: Check if admin is initialized
    try {
      const projectId = process.env.FIREBASE_PROJECT_ID;
      results.firebase.projectId = projectId;
      results.firebase.status = 'initialized';
    } catch (e: any) {
      results.firebase.status = 'error';
      results.firebase.message = e.message;
    }

    // Test 2: Test Firestore connection - try to read a collection
    try {
      const usersCollection = await db.collection('users').limit(1).get();
      results.firestore.canRead = true;
      results.firestore.message = 'Firestore connection successful';
    } catch (e: any) {
      results.firestore.canRead = false;
      results.firestore.error = e.message;
      results.firestore.code = e.code;
    }

    // Test 3: Test write access - create a temporary document
    try {
      const testRef = db.collection('_tests').doc('connection_test');
      await testRef.set({ timestamp: new Date(), test: true });
      results.firestore.canWrite = true;
      await testRef.delete();
    } catch (e: any) {
      results.firestore.canWrite = false;
      results.firestore.writeError = e.message;
      results.firestore.writeCode = e.code;
    }

    // Test 4: Check required collections
    try {
      const collections = ['users', 'sessions', 'attendance'];
      results.firestore.requiredCollections = {};

      for (const col of collections) {
        try {
          const snapshot = await db.collection(col).limit(1).get();
          results.firestore.requiredCollections[col] = 'accessible';
        } catch (e: any) {
          results.firestore.requiredCollections[col] = 'error: ' + e.code;
        }
      }
    } catch (e: any) {
      results.firestore.collectionsError = e.message;
    }

    res.json(results);
  } catch (error: any) {
    res.status(500).json({
      status: 'ERROR',
      message: error.message,
      code: error.code,
      hint: 'Verifique se o Firestore Database está habilitado no Firebase Console'
    });
  }
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/attendance', attendanceRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Rota não encontrada' });
});

// Error handler
app.use((err: any, req: any, res: any, next: any) => {
  console.error('Server error:', err);
  res.status(500).json({
    error: 'Erro interno do servidor',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined,
  });
});

// Create HTTP server with Socket.IO
const httpServer = createServer(app);
const io = setupSocketIO(httpServer);

// Start QR code cleanup interval
QRService.startPeriodicCleanup();

// Start server
httpServer.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
  console.log(`📦 WebSocket ready for real-time updates`);
  console.log(`🔒 Frontend URL: ${process.env.FRONTEND_URL || 'http://localhost:5173'}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully...');
  httpServer.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

export { app, io };
