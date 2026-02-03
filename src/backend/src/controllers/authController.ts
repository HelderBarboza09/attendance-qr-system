import { Request, Response } from 'express';
import { db, auth } from '../config/firebase.js';
import { validateUFPIEmail } from '../utils/validators.js';

export class AuthController {
  /**
   * Verify token and return user info
   */
  static async verifyToken(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Usuário não autenticado' });
        return;
      }

      const userDoc = await db.collection('users').doc(req.user.uid).get();

      if (!userDoc.exists) {
        res.status(404).json({ error: 'Usuário não encontrado' });
        return;
      }

      const userData = userDoc.data();

      res.json({
        uid: req.user.uid,
        email: req.user.email,
        name: userData?.name,
        role: userData?.role,
      });
    } catch (error: any) {
      console.error('Error verifying token:', error);
      res.status(500).json({ error: 'Erro ao verificar token' });
    }
  }

  /**
   * Register or update user after login
   */
  static async registerUser(
    req: Request,
    res: Response
  ): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Usuário não autenticado' });
        return;
      }

      const { email, name, role } = req.body;

      if (!email || !validateUFPIEmail(email)) {
        res.status(400).json({
          error: 'Email inválido. Use seu email UFPI (nome@ufpi.edu.br)',
        });
        return;
      }

      if (!['professor', 'student'].includes(role)) {
        res.status(400).json({ error: 'Role inválido. Use "professor" ou "student"' });
        return;
      }

      const userData = {
        email,
        name: name || email.split('@')[0],
        role,
        createdAt: new Date(),
        lastLogin: new Date(),
      };

      await db.collection('users').doc(req.user.uid).set(userData, { merge: true });

      res.json({
        uid: req.user.uid,
        ...userData,
      });
    } catch (error: any) {
      console.error('Error registering user:', error);
      res.status(500).json({ error: 'Erro ao registrar usuário' });
    }
  }

  /**
   * Logout user (invalidate token)
   */
  static async logout(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Usuário não autenticado' });
        return;
      }

      // Optionally revoke refresh tokens
      await auth.revokeRefreshTokens(req.user.uid);

      res.json({ message: 'Logout realizado com sucesso' });
    } catch (error: any) {
      console.error('Error during logout:', error);
      res.status(500).json({ error: 'Erro ao fazer logout' });
    }
  }
}
