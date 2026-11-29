import jwt from 'jsonwebtoken';
import { ObjectId } from 'mongodb';
import { httpError } from '../utils/httpError.js';

export function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const [type, token] = header.split(' ');

  if (type !== 'Bearer' || !token) {
    return next(httpError(401, 'Authentication required'));
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
    req.userId = new ObjectId(payload.userId);
    next();
  } catch {
    next(httpError(401, 'Invalid or expired token'));
  }
}
