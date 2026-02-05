import { Router } from 'express';
import multer from 'multer';
import { CourseController } from '../controllers/courseController.js';
import { verifyToken, requireRole } from '../middleware/auth.js';

const router = Router();

// Configure multer for file upload
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
});

// Create course
router.post(
  '/',
  verifyToken,
  requireRole('professor'),
  (req, res, next) => CourseController.createCourse(req as any, res)
);

// Get professor's courses
router.get(
  '/professor/list',
  verifyToken,
  requireRole('professor'),
  (req, res, next) => CourseController.getProfessorCourses(req as any, res)
);

// Get course by ID
router.get(
  '/:courseId',
  verifyToken,
  (req, res, next) => CourseController.getCourse(req as any, res)
);

// Update course
router.put(
  '/:courseId',
  verifyToken,
  requireRole('professor'),
  (req, res, next) => CourseController.updateCourse(req as any, res)
);

// Archive course
router.post(
  '/:courseId/archive',
  verifyToken,
  requireRole('professor'),
  (req, res, next) => CourseController.archiveCourse(req as any, res)
);

// Get enrolled students
router.get(
  '/:courseId/students',
  verifyToken,
  (req, res, next) => CourseController.getEnrolledStudents(req as any, res)
);

// Enroll single student
router.post(
  '/:courseId/enroll',
  verifyToken,
  requireRole('professor'),
  (req, res, next) => CourseController.enrollStudent(req as any, res)
);

// Bulk enroll from Excel
router.post(
  '/:courseId/enroll/bulk-excel',
  verifyToken,
  requireRole('professor'),
  upload.single('file'),
  (req, res, next) => CourseController.bulkEnrollFromExcel(req as any, res)
);

// Remove all students from course
router.delete(
  '/:courseId/students/all',
  verifyToken,
  requireRole('professor'),
  (req, res, next) => CourseController.removeAllStudents(req as any, res)
);

// Unenroll student
router.delete(
  '/:courseId/students/:studentId',
  verifyToken,
  requireRole('professor'),
  (req, res, next) => CourseController.unenrollStudent(req as any, res)
);

// Remove duplicate enrollments
router.post(
  '/:courseId/cleanup-duplicates',
  verifyToken,
  requireRole('professor'),
  (req, res, next) => CourseController.cleanupDuplicates(req as any, res)
);

export default router;
