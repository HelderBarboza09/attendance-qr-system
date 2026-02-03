import { Request, Response } from 'express';
import { SessionService } from '../services/sessionService.js';
import { QRService } from '../services/qrService.js';

export class SessionController {
  /**
   * Create a new attendance session
   */
  static async createSession(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Usuário não autenticado' });
        return;
      }

      const { classId } = req.body;

      if (!classId) {
        res.status(400).json({ error: 'classId é obrigatório' });
        return;
      }

      const session = await SessionService.createSession(classId, req.user.uid);

      res.status(201).json({
        sessionId: session.id,
        classId: session.classId,
        startTime: session.startTime,
        status: session.status,
      });
    } catch (error: any) {
      console.error('Error creating session:', error);
      res.status(500).json({ error: 'Erro ao criar sessão' });
    }
  }

  /**
   * Get session details
   */
  static async getSession(req: Request, res: Response): Promise<void> {
    try {
      const { sessionId } = req.params;

      const session = await SessionService.getSessionById(sessionId);

      if (!session) {
        res.status(404).json({ error: 'Sessão não encontrada' });
        return;
      }

      res.json({
        id: session.id,
        classId: session.classId,
        professorId: session.professorId,
        startTime: session.startTime,
        endTime: session.endTime,
        status: session.status,
        currentQRType: session.currentQRType,
      });
    } catch (error: any) {
      console.error('Error getting session:', error);
      res.status(500).json({ error: 'Erro ao obter sessão' });
    }
  }

  /**
   * Get QR code for current session
   */
  static async getQRCode(req: Request, res: Response): Promise<void> {
    try {
      const { sessionId } = req.params;

      const session = await SessionService.getSessionById(sessionId);

      if (!session) {
        res.status(404).json({ error: 'Sessão não encontrada' });
        return;
      }

      if (session.status !== 'active') {
        res.status(400).json({ error: 'Sessão não está ativa' });
        return;
      }

      const qrCode = QRService.generateQR(sessionId, session.currentQRType);

      res.json({
        sessionId,
        qrCode,
        type: session.currentQRType,
        expiresIn: 60000, // 1 minute in milliseconds
      });
    } catch (error: any) {
      console.error('Error getting QR code:', error);
      res.status(500).json({ error: 'Erro ao gerar código QR' });
    }
  }

  /**
   * Switch QR type (entrada -> saida)
   */
  static async switchQRType(req: Request, res: Response): Promise<void> {
    try {
      const { sessionId } = req.params;
      const { type } = req.body;

      if (!['entrada', 'saida'].includes(type)) {
        res.status(400).json({ error: 'Tipo inválido. Use "entrada" ou "saida"' });
        return;
      }

      const session = await SessionService.getSessionById(sessionId);

      if (!session) {
        res.status(404).json({ error: 'Sessão não encontrada' });
        return;
      }

      if (req.user?.uid !== session.professorId) {
        res.status(403).json({ error: 'Apenas o professor pode alterar o tipo de QR' });
        return;
      }

      await SessionService.updateQRType(sessionId, type);

      res.json({
        message: `Tipo de QR alterado para ${type}`,
        type,
      });
    } catch (error: any) {
      console.error('Error switching QR type:', error);
      res.status(500).json({ error: 'Erro ao alternar tipo de QR' });
    }
  }

  /**
   * Finalize session
   */
  static async finalizeSession(req: Request, res: Response): Promise<void> {
    try {
      const { sessionId } = req.params;

      const session = await SessionService.getSessionById(sessionId);

      if (!session) {
        res.status(404).json({ error: 'Sessão não encontrada' });
        return;
      }

      if (req.user?.uid !== session.professorId) {
        res.status(403).json({ error: 'Apenas o professor pode finalizar a sessão' });
        return;
      }

      await SessionService.finalizeSession(sessionId);

      res.json({
        message: 'Sessão finalizada',
        sessionId,
      });
    } catch (error: any) {
      console.error('Error finalizing session:', error);
      res.status(500).json({ error: 'Erro ao finalizar sessão' });
    }
  }

  /**
   * Get sessions by professor
   */
  static async getProfessorSessions(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Usuário não autenticado' });
        return;
      }

      const sessions = await SessionService.getSessionsByProfessor(req.user.uid);

      res.json({
        count: sessions.length,
        sessions: sessions.map((s) => ({
          id: s.id,
          classId: s.classId,
          startTime: s.startTime,
          endTime: s.endTime,
          status: s.status,
        })),
      });
    } catch (error: any) {
      console.error('Error getting professor sessions:', error);
      res.status(500).json({ error: 'Erro ao obter sessões' });
    }
  }
}
