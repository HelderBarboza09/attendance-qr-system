import { db } from '../config/firebase.js';
import { Session } from '../models/types.js';
import admin from 'firebase-admin';

export class SessionService {
  /**
   * Create a new attendance session
   */
  static async createSession(
    classId: string,
    professorId: string
  ): Promise<Session> {
    const sessionData = {
      classId,
      professorId,
      startTime: admin.firestore.FieldValue.serverTimestamp(),
      status: 'active',
      currentQRType: 'entrada',
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    const docRef = await db.collection('sessions').add(sessionData);
    const doc = await docRef.get();
    const data = doc.data();

    return {
      id: doc.id,
      ...data,
      startTime: data?.startTime?.toDate(),
      createdAt: data?.createdAt?.toDate(),
    } as Session;
  }

  /**
   * Get session by ID
   */
  static async getSessionById(sessionId: string): Promise<Session | null> {
    try {
      const doc = await db.collection('sessions').doc(sessionId).get();
      if (!doc.exists) return null;

      const data = doc.data();
      return {
        id: doc.id,
        classId: data?.classId,
        professorId: data?.professorId,
        startTime: data?.startTime?.toDate(),
        endTime: data?.endTime?.toDate(),
        status: data?.status,
        currentQRType: data?.currentQRType,
        createdAt: data?.createdAt?.toDate(),
      } as Session;
    } catch (error) {
      console.error('Error getting session:', error);
      return null;
    }
  }

  /**
   * Update QR type (entrada -> saida)
   */
  static async updateQRType(
    sessionId: string,
    type: 'entrada' | 'saida'
  ): Promise<void> {
    await db.collection('sessions').doc(sessionId).update({
      currentQRType: type,
    });
  }

  /**
   * Finalize session
   */
  static async finalizeSession(sessionId: string): Promise<void> {
    await db.collection('sessions').doc(sessionId).update({
      status: 'finished',
      endTime: admin.firestore.FieldValue.serverTimestamp(),
    });
  }

  /**
   * Get active sessions for a class
   */
  static async getActiveSessionsByClass(classId: string): Promise<Session[]> {
    try {
      const query = await db
        .collection('sessions')
        .where('classId', '==', classId)
        .where('status', '==', 'active')
        .get();

      return query.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        startTime: doc.data().startTime?.toDate(),
        createdAt: doc.data().createdAt?.toDate(),
      } as Session));
    } catch (error) {
      console.error('Error getting active sessions:', error);
      return [];
    }
  }

  /**
   * Get sessions by professor
   */
  static async getSessionsByProfessor(
    professorId: string,
    limit: number = 10
  ): Promise<Session[]> {
    try {
      const query = await db
        .collection('sessions')
        .where('professorId', '==', professorId)
        .orderBy('startTime', 'desc')
        .limit(limit)
        .get();

      return query.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        startTime: doc.data().startTime?.toDate(),
        endTime: doc.data().endTime?.toDate(),
        createdAt: doc.data().createdAt?.toDate(),
      } as Session));
    } catch (error) {
      console.error('Error getting sessions by professor:', error);
      return [];
    }
  }
}
