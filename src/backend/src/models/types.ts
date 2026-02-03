export interface User {
  uid: string;
  email: string;
  name: string;
  role: 'professor' | 'student';
  department?: string;
  createdAt: Date;
}

export interface ClassRoom {
  id: string;
  name: string;
  location: {
    latitude: number;
    longitude: number;
  };
  radiusMeters: number;
  department: string;
  createdAt: Date;
}

export interface Session {
  id: string;
  classId: string;
  professorId: string;
  startTime: Date;
  endTime?: Date;
  status: 'active' | 'finished';
  currentQRType: 'entrada' | 'saida';
  createdAt: Date;
}

export interface Attendance {
  id: string;
  sessionId: string;
  studentId: string;
  type: 'entrada' | 'saida';
  timestamp: Date;
  location: {
    latitude: number;
    longitude: number;
  };
  verified: boolean;
}

export interface QRPayload {
  sessionId: string;
  type: 'entrada' | 'saida';
  timestamp: number;
  signature: string;
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
  payload?: QRPayload;
}

export interface LocationData {
  latitude: number;
  longitude: number;
}
