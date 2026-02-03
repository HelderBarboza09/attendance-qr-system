import { db } from '../config/firebase.js';
import { Attendance, LocationData } from '../models/types.js';
import admin from 'firebase-admin';

export class AttendanceService {
  /**
   * Record attendance
   */
  static async recordAttendance(
    sessionId: string,
    studentId: string,
    type: 'entrada' | 'saida',
    location: LocationData
  ): Promise<Attendance> {
    const attendanceData = {
      sessionId,
      studentId,
      type,
      timestamp: admin.firestore.FieldValue.serverTimestamp(),
      location,
      verified: true,
    };

    const docRef = await db.collection('attendance').add(attendanceData);
    const doc = await docRef.get();
    const data = doc.data();

    return {
      id: doc.id,
      ...data,
      timestamp: data?.timestamp?.toDate(),
    } as Attendance;
  }

  /**
   * Get attendance records for a session
   */
  static async getSessionAttendance(sessionId: string): Promise<Attendance[]> {
    try {
      const query = await db
        .collection('attendance')
        .where('sessionId', '==', sessionId)
        .orderBy('timestamp', 'desc')
        .get();

      return query.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        timestamp: doc.data().timestamp?.toDate(),
      } as Attendance));
    } catch (error) {
      console.error('Error getting session attendance:', error);
      return [];
    }
  }

  /**
   * Get attendance summary for session
   */
  static async getSessionSummary(
    sessionId: string
  ): Promise<{ entrada: Set<string>; saida: Set<string> }> {
    const records = await this.getSessionAttendance(sessionId);

    const entrada = new Set<string>();
    const saida = new Set<string>();

    for (const record of records) {
      if (record.type === 'entrada') {
        entrada.add(record.studentId);
      } else {
        saida.add(record.studentId);
      }
    }

    return { entrada, saida };
  }

  /**
   * Get student's attendance history
   */
  static async getStudentHistory(
    studentId: string,
    limit: number = 20
  ): Promise<Attendance[]> {
    try {
      const query = await db
        .collection('attendance')
        .where('studentId', '==', studentId)
        .orderBy('timestamp', 'desc')
        .limit(limit)
        .get();

      return query.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        timestamp: doc.data().timestamp?.toDate(),
      } as Attendance));
    } catch (error) {
      console.error('Error getting student history:', error);
      return [];
    }
  }

  /**
   * Check if student already attended session (entrada)
   */
  static async hasStudentEnteredSession(
    sessionId: string,
    studentId: string
  ): Promise<boolean> {
    try {
      const query = await db
        .collection('attendance')
        .where('sessionId', '==', sessionId)
        .where('studentId', '==', studentId)
        .where('type', '==', 'entrada')
        .limit(1)
        .get();

      return !query.empty;
    } catch (error) {
      console.error('Error checking student entry:', error);
      return false;
    }
  }
}
