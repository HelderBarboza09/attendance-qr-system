import { getDistance } from 'geolib';
import { LocationData, ClassRoom } from '../models/types.js';
import { db } from '../config/firebase.js';
import { validateCoordinates } from '../utils/validators.js';

export class GeoService {
  /**
   * Calculate distance between two points in meters
   */
  static calculateDistance(
    location1: LocationData,
    location2: LocationData
  ): number {
    return getDistance(
      { latitude: location1.latitude, longitude: location1.longitude },
      { latitude: location2.latitude, longitude: location2.longitude }
    );
  }

  /**
   * Validate if student is within classroom radius
   */
  static validateProximity(
    classRoom: ClassRoom,
    studentLocation: LocationData
  ): boolean {
    if (
      !validateCoordinates(
        classRoom.location.latitude,
        classRoom.location.longitude
      ) ||
      !validateCoordinates(studentLocation.latitude, studentLocation.longitude)
    ) {
      return false;
    }

    const distance = this.calculateDistance(
      classRoom.location,
      studentLocation
    );

    return distance <= classRoom.radiusMeters;
  }

  /**
   * Get classroom by ID
   */
  static async getClassRoomById(classId: string): Promise<ClassRoom | null> {
    try {
      const doc = await db.collection('classRooms').doc(classId).get();
      if (!doc.exists) return null;
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        createdAt: data?.createdAt?.toDate(),
      } as ClassRoom;
    } catch (error) {
      console.error('Error getting classroom:', error);
      return null;
    }
  }

  /**
   * Get distance details for debugging
   */
  static getDistanceDetails(
    classRoom: ClassRoom,
    studentLocation: LocationData
  ): {
    distanceMeters: number;
    radiusMeters: number;
    isWithinRadius: boolean;
  } {
    const distance = this.calculateDistance(
      classRoom.location,
      studentLocation
    );

    return {
      distanceMeters: distance,
      radiusMeters: classRoom.radiusMeters,
      isWithinRadius: distance <= classRoom.radiusMeters,
    };
  }
}
