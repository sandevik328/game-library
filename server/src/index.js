import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectToDatabase } from './config/db.js';
import { requireAuth } from './middleware/auth.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import authRoutes from './routes/auth.js';
import gamesRoutes from './routes/games.js';
import statsRoutes from './routes/stats.js';

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET is missing. Copy .env.example to .env and set a secret.');
  process.exit(1);
}
if (process.env.JWT_SECRET.length < 32 || process.env.JWT_SECRET.startsWith('change_this')) {
  console.warn('Warning: JWT_SECRET is weak. Put a long random string in server/.env (see README).');
}

const app = express();
const port = process.env.PORT || 5050;

app.disable('x-powered-by');
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5180' }));
app.use(express.json({ limit: '10kb' }));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use('/api/games', requireAuth, gamesRoutes);
app.use('/api/stats', requireAuth, statsRoutes);

app.use(notFound);
app.use(errorHandler);

try {
  await connectToDatabase();
  app.listen(port, (error) => {
    if (error) {
      console.error(`Could not start the server on port ${port}: ${error.message}`);
      console.error('Is the API already running in another window? Close it or change PORT in server/.env.');
      process.exit(1);
    }
    console.log(`API is running on http://localhost:${port}`);
  });
} catch (error) {
  console.error('Could not start the server:', error.message);
  process.exit(1);
}
