import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

// Extend Express Request type to include student details
export interface AuthenticatedRequest extends Request {
  student?: {
    id: string;
    name: string;
    email: string;
    contactNumber: string;
    gender: string;
  };
}

export const authenticateToken = (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
  const authHeader = req.headers['authorization'];
  // Token is expected in format 'Bearer <token>'
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    res.status(401).json({ success: false, message: 'Access Denied: No Token Provided!' });
    return;
  }

  try {
    const secret = process.env.JWT_SECRET || 'super_secret_school_registration_key_2026';
    const decoded = jwt.verify(token, secret) as any;
    req.student = decoded;
    next();
  } catch (error) {
    res.status(403).json({ success: false, message: 'Invalid or Expired Security Token!' });
    return;
  }
};
