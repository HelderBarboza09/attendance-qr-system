import { Request, Response } from 'express';
import { CourseService } from '../services/courseService.js';
import { EnrollmentService } from '../services/enrollmentService.js';
import { ExcelImportService } from '../services/excelImportService.js';

interface AuthRequest extends Request {
  user?: { uid: string; email: string };
}

export class CourseController {
  /**
   * POST /api/courses - Create a new course
   */
  static async createCourse(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { name, code, semester, classRoomId, description } = req.body;

      if (!name || !code || !semester) {
        res.status(400).json({
          error: 'Name, code, and semester are required',
        });
        return;
      }

      if (!req.user?.uid) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const course = await CourseService.createCourse(
        req.user.uid,
        name,
        code,
        semester,
        classRoomId,
        description
      );

      res.status(201).json(course);
    } catch (error) {
      console.error('Error in createCourse:', error);
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Failed to create course',
      });
    }
  }

  /**
   * GET /api/courses/professor/list - Get professor's courses
   */
  static async getProfessorCourses(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user?.uid) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const status = (req.query.status as string) || 'active';
      const courses = await CourseService.getCoursesByProfessor(
        req.user.uid,
        status as 'active' | 'archived' | 'all'
      );

      res.json(courses);
    } catch (error) {
      console.error('Error in getProfessorCourses:', error);
      res.status(500).json({
        error: 'Failed to fetch courses',
      });
    }
  }

  /**
   * GET /api/courses/:courseId - Get course by ID
   */
  static async getCourse(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { courseId } = req.params;

      const course = await CourseService.getCourseById(courseId);
      if (!course) {
        res.status(404).json({ error: 'Course not found' });
        return;
      }

      res.json(course);
    } catch (error) {
      console.error('Error in getCourse:', error);
      res.status(500).json({
        error: 'Failed to fetch course',
      });
    }
  }

  /**
   * PUT /api/courses/:courseId - Update course
   */
  static async updateCourse(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { courseId } = req.params;

      if (!req.user?.uid) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      // Verify ownership
      const isOwner = await CourseService.isProfessorCourseOwner(courseId, req.user.uid);
      if (!isOwner) {
        res.status(403).json({ error: 'You do not have permission to update this course' });
        return;
      }

      const course = await CourseService.updateCourse(courseId, req.body);

      res.json(course);
    } catch (error) {
      console.error('Error in updateCourse:', error);
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Failed to update course',
      });
    }
  }

  /**
   * POST /api/courses/:courseId/archive - Archive course
   */
  static async archiveCourse(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { courseId } = req.params;

      if (!req.user?.uid) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      // Verify ownership
      const isOwner = await CourseService.isProfessorCourseOwner(courseId, req.user.uid);
      if (!isOwner) {
        res.status(403).json({ error: 'You do not have permission to archive this course' });
        return;
      }

      await CourseService.archiveCourse(courseId);

      res.json({ message: 'Course archived successfully' });
    } catch (error) {
      console.error('Error in archiveCourse:', error);
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Failed to archive course',
      });
    }
  }

  /**
   * GET /api/courses/:courseId/students - Get enrolled students
   */
  static async getEnrolledStudents(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { courseId } = req.params;

      const students = await EnrollmentService.getEnrolledStudents(courseId);

      res.json(students);
    } catch (error) {
      console.error('Error in getEnrolledStudents:', error);
      res.status(500).json({
        error: 'Failed to fetch enrolled students',
      });
    }
  }

  /**
   * POST /api/courses/:courseId/enroll - Enroll a single student
   */
  static async enrollStudent(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { courseId } = req.params;
      const { studentId, name, email } = req.body;

      if (!studentId || !name || !email) {
        res.status(400).json({
          error: 'studentId, name, and email are required',
        });
        return;
      }

      if (!req.user?.uid) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      // Verify course ownership
      const isOwner = await CourseService.isProfessorCourseOwner(courseId, req.user.uid);
      if (!isOwner) {
        res.status(403).json({ error: 'You do not have permission to enroll students in this course' });
        return;
      }

      const enrollment = await EnrollmentService.enrollStudent(courseId, studentId, name, email);

      res.status(201).json(enrollment);
    } catch (error) {
      console.error('Error in enrollStudent:', error);
      res.status(400).json({
        error: error instanceof Error ? error.message : 'Failed to enroll student',
      });
    }
  }

  /**
   * POST /api/courses/:courseId/enroll/bulk-excel - Bulk enroll from Excel
   */
  static async bulkEnrollFromExcel(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { courseId } = req.params;

      if (!req.user?.uid) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      if (!req.file) {
        res.status(400).json({ error: 'No file provided' });
        return;
      }

      // Verify course ownership
      const isOwner = await CourseService.isProfessorCourseOwner(courseId, req.user.uid);
      if (!isOwner) {
        res.status(403).json({ error: 'You do not have permission to enroll students in this course' });
        return;
      }

      // Validate Excel format
      const isValid = await ExcelImportService.validateExcelFormat(req.file.buffer);
      if (!isValid) {
        res.status(400).json({ error: 'Invalid Excel file format' });
        return;
      }

      // Parse Excel
      const students = await ExcelImportService.parseStudentExcel(req.file.buffer);
      console.log(`Parsed ${students.length} students from Excel for course ${courseId}`);

      // Get current enrollments before bulk enroll
      const beforeEnrollments = await EnrollmentService.getEnrolledStudents(courseId);
      const beforeCount = beforeEnrollments.length;

      // Bulk enroll
      const enrollments = await EnrollmentService.bulkEnrollStudents(courseId, students);
      console.log(`Added ${enrollments.length} new students to course ${courseId}`);

      // Get updated enrollments
      const afterEnrollments = await EnrollmentService.getEnrolledStudents(courseId);
      const afterCount = afterEnrollments.length;

      res.status(201).json({
        message: `${enrollments.length} new students enrolled`,
        enrollmentCount: enrollments.length,
        totalBefore: beforeCount,
        totalAfter: afterCount,
        totalNew: afterCount - beforeCount,
        enrollments,
      });
    } catch (error) {
      console.error('Error in bulkEnrollFromExcel:', error);
      res.status(400).json({
        error: error instanceof Error ? error.message : 'Failed to bulk enroll students',
      });
    }
  }

  /**
   * DELETE /api/courses/:courseId/students - Remove all students from course
   */
  static async removeAllStudents(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { courseId } = req.params;

      if (!req.user?.uid) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      // Verify course ownership
      const isOwner = await CourseService.isProfessorCourseOwner(courseId, req.user.uid);
      if (!isOwner) {
        res.status(403).json({ error: 'You do not have permission to manage this course' });
        return;
      }

      const result = await EnrollmentService.removeAllStudents(courseId);

      res.json({
        message: 'All students removed successfully',
        removed: result.removed
      });
    } catch (error) {
      console.error('Error in removeAllStudents:', error);
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Failed to remove students',
      });
    }
  }

  /**
   * DELETE /api/courses/:courseId/students/:studentId - Unenroll student
   */
  static async unenrollStudent(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { courseId, studentId } = req.params;

      if (!req.user?.uid) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      // Verify course ownership
      const isOwner = await CourseService.isProfessorCourseOwner(courseId, req.user.uid);
      if (!isOwner) {
        res.status(403).json({ error: 'You do not have permission to unenroll students from this course' });
        return;
      }

      await EnrollmentService.unenrollStudent(courseId, studentId);

      res.json({ message: 'Student unenrolled successfully' });
    } catch (error) {
      console.error('Error in unenrollStudent:', error);
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Failed to unenroll student',
      });
    }
  }

  /**
   * POST /api/courses/:courseId/cleanup-duplicates - Remove duplicate enrollments
   */
  static async cleanupDuplicates(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { courseId } = req.params;

      if (!req.user?.uid) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      // Verify course ownership
      const isOwner = await CourseService.isProfessorCourseOwner(courseId, req.user.uid);
      if (!isOwner) {
        res.status(403).json({ error: 'You do not have permission to manage this course' });
        return;
      }

      const result = await EnrollmentService.removeDuplicateEnrollments(courseId);

      res.json({
        message: 'Duplicates removed successfully',
        removed: result.removed,
        kept: result.kept
      });
    } catch (error) {
      console.error('Error in cleanupDuplicates:', error);
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Failed to cleanup duplicates',
      });
    }
  }
}
