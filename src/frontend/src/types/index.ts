export interface User {
  uid: string;
  email: string;
  name: string;
  role: 'professor' | 'student';
  department?: string;
}

export interface Session {
  id: string;
  classId: string;
  professorId: string;
  startTime: Date;
  endTime?: Date;
  status: 'active' | 'finished';
  currentQRType: 'entrada' | 'saida';
}

export interface LocationData {
  latitude: number;
  longitude: number;
}

export interface QRPayload {
  sessionId: string;
  type: 'entrada' | 'saida';
  timestamp: number;
  signature: string;
}

export interface AttendanceRecord {
  studentId: string;
  type: 'entrada' | 'saida';
  timestamp: Date;
  location?: LocationData;
}

export interface SessionSummary {
  sessionId: string;
  total: number;
  entrada: number;
  saida: number;
  records: AttendanceRecord[];
}
