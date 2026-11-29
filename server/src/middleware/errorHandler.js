import { httpError } from '../utils/httpError.js';

export function notFound(req, res, next) {
  next(httpError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

export function errorHandler(err, req, res, next) {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Request body is not valid JSON' });
  }

  if (err.code === 11000) {
    return res.status(409).json({ message: 'This value already exists' });
  }

  const status = err.status || 500;

  if (status >= 500) {
    console.error(err);
    return res.status(500).json({ message: 'Internal server error' });
  }

  res.status(status).json({ message: err.message, errors: err.errors });
}
