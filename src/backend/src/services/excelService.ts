import ExcelJS from 'exceljs';
import { db } from '../config/firebase.js';
import { Attendance } from '../models/types.js';
import { AttendanceService } from './attendanceService.js';

interface StudentData {
  name: string;
  email: string;
}

export class ExcelService {
  /**
   * Generate attendance report in Excel format
   */
  static async generateAttendanceReport(sessionId: string): Promise<Buffer> {
    // Fetch attendance records
    const records = await AttendanceService.getSessionAttendance(sessionId);

    // Get unique student IDs
    const studentIds = Array.from(new Set(records.map((r) => r.studentId)));

    // Fetch student data (names and emails)
    const studentDataMap = await this.fetchStudentData(studentIds);

    // Create workbook
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Presença');

    // Define columns
    worksheet.columns = [
      { header: 'ID do Aluno', key: 'studentId', width: 20 },
      { header: 'Nome', key: 'name', width: 25 },
      { header: 'Email', key: 'email', width: 30 },
      { header: 'Tipo', key: 'type', width: 10 },
      { header: 'Data/Hora', key: 'timestamp', width: 20 },
      { header: 'Latitude', key: 'latitude', width: 15 },
      { header: 'Longitude', key: 'longitude', width: 15 },
    ];

    // Style header row
    worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF0066CC' },
    };
    worksheet.getRow(1).alignment = { horizontal: 'center', vertical: 'middle' };

    // Add data rows
    for (const record of records) {
      const studentData = studentDataMap.get(record.studentId);
      const typeDisplay = record.type === 'entrada' ? 'Entrada' : 'Saída';
      const timestamp = record.timestamp
        ? new Date(record.timestamp).toLocaleString('pt-BR')
        : '-';

      worksheet.addRow({
        studentId: record.studentId,
        name: studentData?.name || 'Desconhecido',
        email: studentData?.email || 'N/A',
        type: typeDisplay,
        timestamp,
        latitude: record.location?.latitude || '-',
        longitude: record.location?.longitude || '-',
      });
    }

    // Format data rows
    worksheet.eachRow((row, rowNumber) => {
      if (rowNumber > 1) {
        row.alignment = { horizontal: 'left', vertical: 'middle' };
      }
    });

    // Convert to buffer
    const buffer = await workbook.xlsx.writeBuffer();
    return Buffer.from(buffer);
  }

  /**
   * Fetch student data (name and email) from Firestore
   * Batches queries in groups of 10 (Firestore in() limit)
   */
  private static async fetchStudentData(
    studentIds: string[]
  ): Promise<Map<string, StudentData>> {
    const studentDataMap = new Map<string, StudentData>();

    if (studentIds.length === 0) {
      return studentDataMap;
    }

    try {
      // Batch queries in groups of 10
      const batchSize = 10;
      for (let i = 0; i < studentIds.length; i += batchSize) {
        const batch = studentIds.slice(i, i + batchSize);

        const query = await db
          .collection('users')
          .where('__name__', 'in', batch)
          .get();

        query.docs.forEach((doc) => {
          const data = doc.data();
          studentDataMap.set(doc.id, {
            name: data.name || 'Desconhecido',
            email: data.email || 'N/A',
          });
        });
      }
    } catch (error) {
      console.error('Error fetching student data:', error);
      // Return empty map on error, data will be filled with defaults in main method
    }

    return studentDataMap;
  }
}
