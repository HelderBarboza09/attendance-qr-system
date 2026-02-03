import { Request, Response } from 'express';
import { QRService } from '../services/qrService.js';
import { GeoService } from '../services/geoService.js';
import { AttendanceService } from '../services/attendanceService.js';
import { ExcelService } from '../services/excelService.js';
import { validateLocation } from '../utils/validators.js';

export class AttendanceController {
  /**
   * Scan QR code and record attendance
   */
  static async scanQRCode(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Usuário não autenticado' });
        return;
      }

      const { qrData, location } = req.body;
      const studentId = req.user.uid;

      if (!qrData) {
        res.status(400).json({ error: 'QR Code é obrigatório' });
        return;
      }

      if (!validateLocation(location)) {
        res.status(400).json({
          error: 'Localização inválida. Ative sua localização.',
        });
        return;
      }

      // 1. Validate QR Code
      const validation = QRService.validateQR(qrData, studentId);
      if (!validation.valid) {
        res.status(400).json({ error: validation.error });
        return;
      }

      const { payload } = validation;
      if (!payload) {
        res.status(400).json({ error: 'Payload do QR Code inválido' });
        return;
      }

      // 2. Get session information
      const session = await QRService.getSessionById(payload.sessionId);
      if (!session) {
        res.status(404).json({ error: 'Sessão não encontrada' });
        return;
      }

      if (session.status !== 'active') {
        res.status(400).json({ error: 'Sessão não está ativa' });
        return;
      }

      // 3. Get classroom information
      const classRoom = await GeoService.getClassRoomById(session.classId);
      if (!classRoom) {
        res.status(404).json({ error: 'Sala de aula não encontrada' });
        return;
      }

      // 4. Validate geolocation
      const isNearby = GeoService.validateProximity(classRoom, location);
      if (!isNearby) {
        const details = GeoService.getDistanceDetails(classRoom, location);
        res.status(403).json({
          error: 'Você precisa estar na sala de aula para marcar presença',
          debug: {
            distanceMeters: details.distanceMeters,
            radiusMeters: details.radiusMeters,
            message: `Distância: ${Math.round(details.distanceMeters)}m, Raio permitido: ${details.radiusMeters}m`,
          },
        });
        return;
      }

      // 5. Check if student already entered (only for entrada type)
      if (payload.type === 'entrada') {
        const alreadyEntered = await AttendanceService.hasStudentEnteredSession(
          payload.sessionId,
          studentId
        );
        if (alreadyEntered) {
          res.status(400).json({
            error: 'Você já marcou entrada nesta aula',
          });
          return;
        }
      }

      // 6. Record attendance
      await AttendanceService.recordAttendance(
        payload.sessionId,
        studentId,
        payload.type,
        location
      );

      res.json({
        success: true,
        message: `Presença registrada! Tipo: ${payload.type}`,
        type: payload.type,
        timestamp: new Date(),
      });
    } catch (error: any) {
      console.error('Error scanning QR code:', error);
      res.status(500).json({ error: 'Erro ao processar QR Code' });
    }
  }

  /**
   * Get session attendance summary
   */
  static async getSessionAttendance(req: Request, res: Response): Promise<void> {
    try {
      const { sessionId } = req.params;

      const session = await QRService.getSessionById(sessionId);
      if (!session) {
        res.status(404).json({ error: 'Sessão não encontrada' });
        return;
      }

      // Check authorization
      if (req.user?.uid !== session.professorId) {
        res.status(403).json({
          error: 'Apenas o professor pode visualizar a presença',
        });
        return;
      }

      const records = await AttendanceService.getSessionAttendance(sessionId);
      const summary = await AttendanceService.getSessionSummary(sessionId);

      res.json({
        sessionId,
        total: records.length,
        entrada: summary.entrada.size,
        saida: summary.saida.size,
        records: records.map((r) => ({
          studentId: r.studentId,
          type: r.type,
          timestamp: r.timestamp,
          location: r.location,
        })),
      });
    } catch (error: any) {
      console.error('Error getting session attendance:', error);
      res.status(500).json({ error: 'Erro ao obter presença' });
    }
  }

  /**
   * Get student's attendance history
   */
  static async getStudentHistory(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Usuário não autenticado' });
        return;
      }

      const { studentId } = req.params;

      // Students can only view their own history
      if (req.user.uid !== studentId) {
        res.status(403).json({ error: 'Acesso negado' });
        return;
      }

      const history = await AttendanceService.getStudentHistory(studentId);

      res.json({
        studentId,
        count: history.length,
        records: history.map((r) => ({
          sessionId: r.sessionId,
          type: r.type,
          timestamp: r.timestamp,
        })),
      });
    } catch (error: any) {
      console.error('Error getting student history:', error);
      res.status(500).json({ error: 'Erro ao obter histórico' });
    }
  }

  /**
   * Export session attendance as Excel
   */
  static async exportSessionAttendance(
    req: Request,
    res: Response
  ): Promise<void> {
    try {
      const { sessionId } = req.params;

      // Verify session exists
      const session = await QRService.getSessionById(sessionId);
      if (!session) {
        res.status(404).json({ error: 'Sessão não encontrada' });
        return;
      }

      // Check authorization - only professor can export
      if (req.user?.uid !== session.professorId) {
        res.status(403).json({
          error: 'Apenas o professor pode exportar a presença',
        });
        return;
      }

      // Generate Excel file
      const buffer = await ExcelService.generateAttendanceReport(sessionId);

      // Set response headers
      const filename = `attendance-${sessionId}-${new Date().toISOString().split('T')[0]}.xlsx`;
      res.setHeader(
        'Content-Type',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      );
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.setHeader('Content-Length', buffer.length);

      // Send file
      res.send(buffer);
    } catch (error: any) {
      console.error('Error exporting attendance:', error);
      res.status(500).json({ error: 'Erro ao exportar presença' });
    }
  }
}
