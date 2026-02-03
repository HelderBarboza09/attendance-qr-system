import { generateQRCode, validateQRCode, clearExpiredQRCodes } from '../utils/crypto.js';
import { QRPayload, ValidationResult, Session } from '../models/types.js';
import { db } from '../config/firebase.js';

export class QRService {
  static generateQR(sessionId: string, type: 'entrada' | 'saida'): string {
    return generateQRCode(sessionId, type);
  }

  static validateQR(qrData: string, studentId: string): ValidationResult {
    return validateQRCode(qrData, studentId);
  }

  static async getSessionById(sessionId: string): Promise<Session | null> {
    try {
      const doc = await db.collection('sessions').doc(sessionId).get();
      if (!doc.exists) return null;
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        startTime: data?.startTime?.toDate(),
        endTime: data?.endTime?.toDate(),
        createdAt: data?.createdAt?.toDate(),
      } as Session;
    } catch (error) {
      console.error('Error getting session:', error);
      return null;
    }
  }

  static async validateSessionActive(sessionId: string): Promise<boolean> {
    const session = await this.getSessionById(sessionId);
    return session?.status === 'active' || false;
  }

  static startPeriodicCleanup(): NodeJS.Timeout {
    // Clear expired QR codes every minute
    return setInterval(() => {
      clearExpiredQRCodes();
    }, 60 * 1000);
  }
}
