import { LocationData } from '../models/types.js';

export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export function validateUFPIEmail(email: string): boolean {
  return email.toLowerCase().endsWith('@ufpi.edu.br');
}

export function validateLocation(location: any): location is LocationData {
  return (
    typeof location === 'object' &&
    typeof location.latitude === 'number' &&
    typeof location.longitude === 'number' &&
    location.latitude >= -90 &&
    location.latitude <= 90 &&
    location.longitude >= -180 &&
    location.longitude <= 180
  );
}

export function validateSessionId(sessionId: string): boolean {
  return typeof sessionId === 'string' && sessionId.length > 0;
}

export function validateCoordinates(
  lat: number,
  lon: number
): boolean {
  return (
    typeof lat === 'number' &&
    typeof lon === 'number' &&
    lat >= -90 &&
    lat <= 90 &&
    lon >= -180 &&
    lon <= 180
  );
}

export function validateDistance(distanceMeters: number): boolean {
  return typeof distanceMeters === 'number' && distanceMeters >= 0;
}
