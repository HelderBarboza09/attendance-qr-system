import { Request, Response, NextFunction } from 'express';
import { auth, db } from '../config/firebase.js';

declare global {
  namespace Express {
    interface Request {
      user?: any;
    }
  }
}

export async function verifyToken(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const token = req.headers.authorization?.split('Bearer ')[1];

    if (!token) {
      res.status(401).json({ error: 'Token não fornecido' });
      return;
    }

    const decodedToken = await auth.verifyIdToken(token);
    const email = decodedToken.email;

    console.log('Token verified successfully. Email:', email);

    // CRÍTICO: Validar domínio @ufpi.edu.br
    if (!email || !email.endsWith(process.env.ALLOWED_DOMAIN || '@ufpi.edu.br')) {
      console.error('Invalid email domain:', email);
      res.status(403).json({
        error: 'Use seu email UFPI (nome@ufpi.edu.br)'
      });
      return;
    }

    req.user = decodedToken;
    next();
  } catch (error: any) {
    console.error('Token verification error:', {
      code: error.code,
      message: error.message,
      name: error.name
    });
    res.status(401).json({
      error: 'Token inválido ou expirado',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}

export function requireRole(role: 'professor' | 'student') {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Não autenticado' });
        return;
      }

      console.log('requireRole: Checking user', req.user.uid, 'for role', role);

      // Get user role from Firestore
      const userDoc = await db
        .collection('users')
        .doc(req.user.uid)
        .get();

      console.log('requireRole: Document exists?', userDoc.exists);

      const userData = userDoc.data();
      console.log('requireRole: User data:', userData);

      if (!userData) {
        console.log('requireRole: User not found in Firestore');
        res.status(404).json({ error: 'Usuário não encontrado no banco de dados. Faça logout e login novamente.' });
        return;
      }

      if (userData.role !== role) {
        console.log('requireRole: Role mismatch. Expected:', role, 'Got:', userData.role);
        res.status(403).json({ error: `Acesso negado. Requer role: ${role}. Seu role atual: ${userData.role}` });
        return;
      }

      console.log('requireRole: Access granted');
      next();
    } catch (error: any) {
      console.error('Role check error:', {
        message: error.message,
        code: error.code,
        stack: error.stack,
        uid: req.user?.uid
      });
      res.status(500).json({
        error: 'Erro ao verificar permissões',
        details: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  };
}
