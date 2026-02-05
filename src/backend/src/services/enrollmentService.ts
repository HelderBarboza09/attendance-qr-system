import { db } from '../config/firebase.js';
import { CourseEnrollment } from '../models/types.js';
import admin from 'firebase-admin';

export class EnrollmentService {
  /**
   * Enroll a student in a course
   */
  static async enrollStudent(
    courseId: string,
    studentId: string,
    studentName: string,
    studentEmail: string
  ): Promise<CourseEnrollment> {
    try {
      // Check if student is already enrolled (avoid duplicates)
      const existing = await this.isStudentEnrolled(courseId, studentId);
      if (existing) {
        throw new Error('Student is already enrolled in this course');
      }

      const enrollmentData = {
        courseId,
        studentId,
        studentName,
        studentEmail,
        enrollmentDate: admin.firestore.FieldValue.serverTimestamp(),
        status: 'active',
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      };

      const docRef = await db.collection('enrollments').add(enrollmentData);
      const doc = await docRef.get();
      const data = doc.data();

      return {
        id: doc.id,
        courseId: data?.courseId,
        studentId: data?.studentId,
        studentName: data?.studentName,
        studentEmail: data?.studentEmail,
        enrollmentDate: data?.enrollmentDate?.toDate(),
        status: data?.status,
        createdAt: data?.createdAt?.toDate(),
      } as CourseEnrollment;
    } catch (error) {
      console.error('Error enrolling student:', error);
      throw new Error(`Failed to enroll student: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Bulk enroll multiple students
   */
  static async bulkEnrollStudents(
    courseId: string,
    students: Array<{ studentId?: string; name: string; email: string }>
  ): Promise<CourseEnrollment[]> {
    try {
      const enrollments: CourseEnrollment[] = [];
      console.log(`\n=== BULK ENROLL START ===`);
      console.log(`Course: ${courseId}, Students to process: ${students.length}`);

      for (const student of students) {
        // Use email as studentId if not provided
        const studentId = student.studentId || student.email.split('@')[0];

        console.log(`Processing: ${student.name} (${student.email}) - ID: ${studentId}`);

        // Check if student is already enrolled (avoid duplicates)
        const existing = await this.isStudentEnrolled(courseId, studentId);
        if (existing) {
          console.log(`  ❌ SKIP: Already enrolled`);
          continue;
        }
        console.log(`  ✅ NEW: Will enroll`);

        const enrollmentData = {
          courseId,
          studentId,
          studentName: student.name,
          studentEmail: student.email,
          enrollmentDate: admin.firestore.FieldValue.serverTimestamp(),
          status: 'active',
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
        };

        try {
          const docRef = await db.collection('enrollments').add(enrollmentData);
          const doc = await docRef.get();
          const data = doc.data();

          enrollments.push({
            id: doc.id,
            courseId: data?.courseId,
            studentId: data?.studentId,
            studentName: data?.studentName,
            studentEmail: data?.studentEmail,
            enrollmentDate: data?.enrollmentDate?.toDate(),
            status: data?.status,
            createdAt: data?.createdAt?.toDate(),
          } as CourseEnrollment);

          console.log(`  📝 ADDED: Document ${doc.id}`);
        } catch (err) {
          console.error(`  ❌ ERROR adding ${studentId}:`, err);
          throw err;
        }
      }

      console.log(`=== BULK ENROLL END: ${enrollments.length} students added ===\n`);
      return enrollments;
    } catch (error) {
      console.error('Error bulk enrolling students:', error);
      throw new Error(`Failed to bulk enroll students: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Check if student is enrolled in a course
   */
  static async isStudentEnrolled(courseId: string, studentId: string): Promise<boolean> {
    try {
      // Use only two filters to avoid composite index requirement
      const query = await db
        .collection('enrollments')
        .where('courseId', '==', courseId)
        .where('studentId', '==', studentId)
        .get();

      // Check status in memory
      return query.docs.some(doc => doc.data()?.status === 'active');
    } catch (error) {
      console.error('Error checking enrollment:', error);
      return false;
    }
  }

  /**
   * Check if student is enrolled in any of the courses
   */
  static async isStudentEnrolledInAnyCourse(courseIds: string[], studentId: string): Promise<boolean> {
    try {
      for (const courseId of courseIds) {
        const isEnrolled = await this.isStudentEnrolled(courseId, studentId);
        if (isEnrolled) return true;
      }
      return false;
    } catch (error) {
      console.error('Error checking enrollment in any course:', error);
      return false;
    }
  }

  /**
   * Get all enrolled students for a course
   */
  static async getEnrolledStudents(courseId: string): Promise<CourseEnrollment[]> {
    try {
      // Use single filter to avoid composite index requirement
      const query = await db
        .collection('enrollments')
        .where('courseId', '==', courseId)
        .get();

      // Filter active students and map to CourseEnrollment
      const students = query.docs
        .filter(doc => doc.data()?.status === 'active')
        .map((doc) => {
          const data = doc.data();
          return {
            id: doc.id,
            courseId: data?.courseId,
            studentId: data?.studentId,
            studentName: data?.studentName,
            studentEmail: data?.studentEmail,
            enrollmentDate: data?.enrollmentDate?.toDate(),
            status: data?.status,
            createdAt: data?.createdAt?.toDate(),
          } as CourseEnrollment;
        });

      // Sort in memory by studentName
      students.sort((a, b) => (a.studentName || '').localeCompare(b.studentName || ''));

      return students;
    } catch (error) {
      console.error('Error getting enrolled students:', error);
      return [];
    }
  }

  /**
   * Get courses for a student
   */
  static async getStudentCourses(studentId: string): Promise<CourseEnrollment[]> {
    try {
      // Use single filter to avoid composite index requirement
      const query = await db
        .collection('enrollments')
        .where('studentId', '==', studentId)
        .get();

      // Filter active and map
      const courses = query.docs
        .filter(doc => doc.data()?.status === 'active')
        .map((doc) => {
          const data = doc.data();
          return {
            id: doc.id,
            courseId: data?.courseId,
            studentId: data?.studentId,
            studentName: data?.studentName,
            studentEmail: data?.studentEmail,
            enrollmentDate: data?.enrollmentDate?.toDate(),
            status: data?.status,
            createdAt: data?.createdAt?.toDate(),
          } as CourseEnrollment;
        });

      // Sort in memory by enrollmentDate descending
      courses.sort((a, b) => {
        const dateA = a.enrollmentDate?.getTime() || 0;
        const dateB = b.enrollmentDate?.getTime() || 0;
        return dateB - dateA;
      });

      return courses;
    } catch (error) {
      console.error('Error getting student courses:', error);
      return [];
    }
  }

  /**
   * Unenroll student from course
   */
  static async unenrollStudent(courseId: string, studentId: string): Promise<void> {
    try {
      // Use two filters to avoid composite index requirement
      const query = await db
        .collection('enrollments')
        .where('courseId', '==', courseId)
        .where('studentId', '==', studentId)
        .get();

      // Filter active in memory and update
      for (const doc of query.docs) {
        if (doc.data()?.status === 'active') {
          await doc.ref.update({
            status: 'dropped',
          });
        }
      }
    } catch (error) {
      console.error('Error unenrolling student:', error);
      throw new Error(`Failed to unenroll student: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Remove all students from a course
   */
  static async removeAllStudents(courseId: string): Promise<{ removed: number }> {
    try {
      const query = await db
        .collection('enrollments')
        .where('courseId', '==', courseId)
        .get();

      let removed = 0;

      // Update all active enrollments to dropped
      for (const doc of query.docs) {
        if (doc.data()?.status === 'active') {
          await doc.ref.update({ status: 'dropped' });
          removed++;
        }
      }

      console.log(`Removed ${removed} students from course ${courseId}`);
      return { removed };
    } catch (error) {
      console.error('Error removing all students:', error);
      throw new Error(`Failed to remove students: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Remove duplicate enrollments for a course
   */
  static async removeDuplicateEnrollments(courseId: string): Promise<{ removed: number; kept: number }> {
    try {
      // Use single filter to avoid composite index requirement
      const query = await db
        .collection('enrollments')
        .where('courseId', '==', courseId)
        .get();

      const seenStudents = new Map<string, string>(); // studentId -> docId
      const toDelete: string[] = [];
      let kept = 0;

      // Find duplicates (only among active enrollments)
      for (const doc of query.docs) {
        const data = doc.data();
        if (data?.status !== 'active') continue; // Skip non-active

        const studentId = data?.studentId;

        if (seenStudents.has(studentId)) {
          // This is a duplicate, mark for deletion
          toDelete.push(doc.id);
        } else {
          // First occurrence, keep it
          seenStudents.set(studentId, doc.id);
          kept++;
        }
      }

      // Delete duplicates
      for (const docId of toDelete) {
        await db.collection('enrollments').doc(docId).delete();
      }

      console.log(`Removed ${toDelete.length} duplicate enrollments from course ${courseId}`);

      return {
        removed: toDelete.length,
        kept
      };
    } catch (error) {
      console.error('Error removing duplicate enrollments:', error);
      throw new Error(`Failed to remove duplicates: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}
