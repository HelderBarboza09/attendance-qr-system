import crypto from 'crypto';
import { QRPayload, ValidationResult } from '../models/types.js';

const QR_SECRET = process.env.QR_SECRET || 'default-secret-key';
const QR_EXPIRATION_MS = 60 * 1000; // 1 minute
const USED_QR_CACHE_TTL = 5 * 60 * 1000; // 5 minutes

// In-memory cache for used QR codes (in production, use Redis)
const usedQRCache = new Map<string, { timestamp: number; studentId: string }>();

export function generateQRCode(sessionId: string, type: 'entrada' | 'saida'): string {
  const timestamp = Date.now();
  const data = `${sessionId}|${type}|${timestamp}`;

  // Sign with HMAC-SHA256 to prevent forgery
  const signature = crypto
    .createHmac('sha256', QR_SECRET)
    .update(data)
    .digest('hex');

  const payload: QRPayload = { sessionId, type, timestamp, signature };
  return JSON.stringify(payload);
}

export function validateQRCode(qrData: string, studentId: string): ValidationResult {
  try {
    const payload: QRPayload = JSON.parse(qrData);

    // 1. Verify signature
    const data = `${payload.sessionId}|${payload.type}|${payload.timestamp}`;
    const expectedSignature = crypto
      .createHmac('sha256', QR_SECRET)
      .update(data)
      .digest('hex');

    if (payload.signature !== expectedSignature) {
      return { valid: false, error: 'QR Code inválido ou falsificado' };
    }

    // 2. Check expiration (1 minute)
    const age = Date.now() - payload.timestamp;
    if (age > QR_EXPIRATION_MS) {
      return { valid: false, error: 'QR Code expirado. Solicite um novo código.' };
    }

    // 3. Check for replay attacks
    const cacheKey = `${payload.timestamp}-${studentId}`;
    if (usedQRCache.has(cacheKey)) {
      return { valid: false, error: 'Este QR Code já foi utilizado' };
    }

    // Mark as used
    usedQRCache.set(cacheKey, { timestamp: Date.now(), studentId });

    // Cleanup old entries
    cleanupUsedQRCache();

    return { valid: true, payload };
  } catch (error) {
    return { valid: false, error: 'Formato de QR Code inválido' };
  }
}

function cleanupUsedQRCache(): void {
  const now = Date.now();
  for (const [key, value] of usedQRCache.entries()) {
    if (now - value.timestamp > USED_QR_CACHE_TTL) {
      usedQRCache.delete(key);
    }
  }
}

// Utility to clear old QR codes from cache
export function clearExpiredQRCodes(): void {
  cleanupUsedQRCache();
}

// For testing/debug purposes
export function getQRCacheStats() {
  return {
    size: usedQRCache.size,
    entries: Array.from(usedQRCache.entries()),
  };
}
