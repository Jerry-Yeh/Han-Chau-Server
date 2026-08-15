import { Request, Response, NextFunction } from 'express';
import { getAuth } from 'firebase-admin/auth';
import '../lib/firebase';

export const verifyToken = async (req: Request, res: Response, next: NextFunction) => {
  const token = req.headers.authorization?.split('Bearer ')[1];
  if (!token) {
    res.status(401).json({ message: 'Unauthorized' });
    return;
  }

  try {
    const decoded = await getAuth().verifyIdToken(token);
    req.user = { id: decoded.uid };
    next();
  } catch {
    res.status(401).json({ message: 'Invalid token' });
  }
};
