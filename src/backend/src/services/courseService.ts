import { db } from '../config/firebase.js';
import { Course } from '../models/types.js';
import admin from 'firebase-admin';

export class CourseService {
  /**
   * Create a new course
   */
  static async createCourse(
    professorId: string,
    name: string,
    code: string,
    semester: string,
    classRoomId?: string,
    description?: string
  ): Promise<Course> {
    try {
      const courseData = {
        name,
        code,
        semester,
        professorId,
        classRoomId: classRoomId || null,
        description: description || null,
        status: 'active',
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      };

      const docRef = await db.collection('courses').add(courseData);
      const doc = await docRef.get();
      const data = doc.data();

      return {
        id: doc.id,
        name: data?.name,
        code: data?.code,
        semester: data?.semester,
        professorId: data?.professorId,
        classRoomId: data?.classRoomId,
        description: data?.description,
        status: data?.status,
        createdAt: data?.createdAt?.toDate(),
        updatedAt: data?.updatedAt?.toDate(),
      } as Course;
    } catch (error) {
      console.error('Error creating course:', error);
      throw new Error(`Failed to create course: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get course by ID
   */
  static async getCourseById(courseId: string): Promise<Course | null> {
    try {
      const doc = await db.collection('courses').doc(courseId).get();
      if (!doc.exists) return null;

      const data = doc.data();
      return {
        id: doc.id,
        name: data?.name,
        code: data?.code,
        semester: data?.semester,
        professorId: data?.professorId,
        classRoomId: data?.classRoomId,
        description: data?.description,
        status: data?.status,
        createdAt: data?.createdAt?.toDate(),
        updatedAt: data?.updatedAt?.toDate(),
      } as Course;
    } catch (error) {
      console.error('Error getting course:', error);
      return null;
    }
  }

  /**
   * Get all courses for a professor
   */
  static async getCoursesByProfessor(
    professorId: string,
    status: 'active' | 'archived' | 'all' = 'active'
  ): Promise<Course[]> {
    try {
      let query = db.collection('courses').where('professorId', '==', professorId);

      if (status !== 'all') {
        query = query.where('status', '==', status);
      }

      const snapshot = await query.get();

      const courses = snapshot.docs.map((doc) => {
        const data = doc.data();
        return {
          id: doc.id,
          name: data?.name,
          code: data?.code,
          semester: data?.semester,
          professorId: data?.professorId,
          classRoomId: data?.classRoomId,
          description: data?.description,
          status: data?.status,
          createdAt: data?.createdAt?.toDate(),
          updatedAt: data?.updatedAt?.toDate(),
        } as Course;
      });

      // Sort in memory: semester descending, then name ascending
      courses.sort((a, b) => {
        if (a.semester !== b.semester) {
          return b.semester.localeCompare(a.semester); // Descending
        }
        return a.name.localeCompare(b.name); // Ascending
      });

      return courses;
    } catch (error) {
      console.error('Error getting professor courses:', error);
      return [];
    }
  }

  /**
   * Update course
   */
  static async updateCourse(
    courseId: string,
    updates: Partial<Course>
  ): Promise<Course | null> {
    try {
      const updateData = {
        ...updates,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      };

      await db.collection('courses').doc(courseId).update(updateData);
      return this.getCourseById(courseId);
    } catch (error) {
      console.error('Error updating course:', error);
      throw new Error(`Failed to update course: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Archive course (soft delete)
   */
  static async archiveCourse(courseId: string): Promise<void> {
    try {
      await db.collection('courses').doc(courseId).update({
        status: 'archived',
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
    } catch (error) {
      console.error('Error archiving course:', error);
      throw new Error(`Failed to archive course: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Verify professor owns course
   */
  static async isProfessorCourseOwner(courseId: string, professorId: string): Promise<boolean> {
    try {
      const course = await this.getCourseById(courseId);
      return course?.professorId === professorId;
    } catch (error) {
      console.error('Error verifying course ownership:', error);
      return false;
    }
  }

  /**
   * Verify professor owns all courses
   */
  static async isProfessorOwnerOfAllCourses(courseIds: string[], professorId: string): Promise<boolean> {
    try {
      for (const courseId of courseIds) {
        const isOwner = await this.isProfessorCourseOwner(courseId, professorId);
        if (!isOwner) return false;
      }
      return true;
    } catch (error) {
      console.error('Error verifying course ownership:', error);
      return false;
    }
  }
}
