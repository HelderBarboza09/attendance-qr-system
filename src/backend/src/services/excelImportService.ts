import ExcelJS from 'exceljs';

interface StudentData {
  name: string;
  email: string;
  studentId?: string;
}

export class ExcelImportService {
  /**
   * Parse student data from Excel file
   * Supports columns: Name | Email or Email | Name
   * Also detects and skips header rows automatically
   */
  static async parseStudentExcel(buffer: Buffer): Promise<StudentData[]> {
    try {
      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.load(buffer as any);

      const worksheet = workbook.worksheets[0];
      if (!worksheet) {
        throw new Error('No worksheet found in Excel file');
      }

      const students: StudentData[] = [];
      let headerRowIndex = 0;
      let nameColumnIndex = -1;
      let emailColumnIndex = -1;

      // Find header row and column positions
      worksheet.eachRow((row, rowNumber) => {
        if (headerRowIndex > 0) return; // Already found header

        const cell1 = row.getCell(1).value?.toString().toLowerCase().trim() || '';
        const cell2 = row.getCell(2).value?.toString().toLowerCase().trim() || '';
        const cell3 = row.getCell(3).value?.toString().toLowerCase().trim() || '';

        // Check if this looks like a header row
        if (
          (cell1.includes('nome') || cell1.includes('name')) ||
          (cell2.includes('email')) ||
          (cell1.includes('email') || cell2.includes('nome') || cell2.includes('name'))
        ) {
          headerRowIndex = rowNumber;

          // Determine column positions
          if (cell1.includes('nome') || cell1.includes('name')) {
            nameColumnIndex = 1;
            emailColumnIndex = cell2.includes('email') ? 2 : 3;
          } else if (cell1.includes('email')) {
            emailColumnIndex = 1;
            nameColumnIndex = cell2.includes('nome') || cell2.includes('name') ? 2 : 3;
          } else {
            nameColumnIndex = 1;
            emailColumnIndex = 2;
          }
        }
      });

      // If no header found, assume columns 1 and 2
      if (headerRowIndex === 0) {
        nameColumnIndex = 1;
        emailColumnIndex = 2;
        headerRowIndex = 1; // Skip first row anyway
      }

      console.log(`Detected header at row ${headerRowIndex}, Name col: ${nameColumnIndex}, Email col: ${emailColumnIndex}`);

      // Parse student rows
      worksheet.eachRow((row, rowNumber) => {
        // Skip header row and empty rows
        if (rowNumber <= headerRowIndex) return;

        const nameCell = row.getCell(nameColumnIndex).value;
        const emailCell = row.getCell(emailColumnIndex).value;

        const name = this.extractCellValue(nameCell);
        const email = this.extractCellValue(emailCell);

        // Validate email format
        if (name && email && this.isValidEmail(email)) {
          students.push({
            name,
            email,
            studentId: email.split('@')[0], // Use email prefix as studentId
          });
        } else if (name || email) {
          console.warn(`Skipping row ${rowNumber}: name="${name}", email="${email}" (invalid email format)`);
        }
      });

      if (students.length === 0) {
        throw new Error(`No valid student records found in Excel file. Make sure columns contain "Nome/Name" and "Email"`);
      }

      console.log(`Successfully parsed ${students.length} students from Excel`);
      return students;
    } catch (error) {
      console.error('Error parsing Excel file:', error);
      throw new Error(`Failed to parse Excel file: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Extract text value from ExcelJS cell (handles hyperlinks, rich text, etc.)
   */
  private static extractCellValue(cellValue: ExcelJS.CellValue): string {
    if (cellValue === null || cellValue === undefined) {
      return '';
    }

    // Simple string or number
    if (typeof cellValue === 'string' || typeof cellValue === 'number') {
      return String(cellValue).trim();
    }

    // Boolean
    if (typeof cellValue === 'boolean') {
      return String(cellValue);
    }

    // Date
    if (cellValue instanceof Date) {
      return cellValue.toISOString();
    }

    // Object types (hyperlink, rich text, etc.)
    if (typeof cellValue === 'object') {
      // Hyperlink: { text: string, hyperlink: string }
      if ('text' in cellValue && typeof cellValue.text === 'string') {
        return cellValue.text.trim();
      }

      // Rich text: { richText: Array<{ text: string }> }
      if ('richText' in cellValue && Array.isArray(cellValue.richText)) {
        return cellValue.richText
          .map((rt: any) => rt.text || '')
          .join('')
          .trim();
      }

      // Formula result: { result: string | number }
      if ('result' in cellValue) {
        return String(cellValue.result || '').trim();
      }

      // Shared string or other object - try to get string representation
      if ('toString' in cellValue) {
        const str = cellValue.toString();
        // Avoid [object Object]
        if (str !== '[object Object]') {
          return str.trim();
        }
      }
    }

    return '';
  }

  /**
   * Validate email format
   */
  private static isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Validate Excel file format
   */
  static async validateExcelFormat(buffer: Buffer): Promise<boolean> {
    try {
      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.load(buffer as any);

      if (workbook.worksheets.length === 0) {
        return false;
      }

      const worksheet = workbook.worksheets[0];
      if (!worksheet || worksheet.rowCount === 0) {
        return false;
      }

      return true;
    } catch (error) {
      console.error('Error validating Excel format:', error);
      return false;
    }
  }
}
