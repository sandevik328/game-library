import { Router } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { getDb } from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';
import { httpError } from '../utils/httpError.js';
import { validateLogin, validateRegister } from '../utils/validators.js';

const router = Router();

const SALT_ROUNDS = 10;

function createToken(userId) {
  return jwt.sign({ userId: userId.toString() }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

function publicUser(user) {
  return { id: user._id, name: user.name, email: user.email };
}

router.post('/register', async (req, res) => {
  const { errors, value } = validateRegister(req.body);
  if (errors) throw httpError(400, 'Validation failed', errors);

  const users = getDb().collection('users');

  const existingUser = await users.findOne({ email: value.email });
  if (existingUser) {
    throw httpError(409, 'This email is already registered', {
      email: 'This email is already registered',
    });
  }

  const passwordHash = await bcrypt.hash(value.password, SALT_ROUNDS);

  const newUser = {
    name: value.name,
    email: value.email,
    passwordHash,
    createdAt: new Date(),
  };
  const insertResult = await users.insertOne(newUser);
  newUser._id = insertResult.insertedId;

  res.status(201).json({ token: createToken(newUser._id), user: publicUser(newUser) });
});

router.post('/login', async (req, res) => {
  const { errors, value } = validateLogin(req.body);
  if (errors) throw httpError(400, 'Validation failed', errors);

  const user = await getDb().collection('users').findOne({ email: value.email });

  const passwordIsCorrect = user && (await bcrypt.compare(value.password, user.passwordHash));
  if (!passwordIsCorrect) {
    throw httpError(401, 'Invalid email or password');
  }

  res.json({ token: createToken(user._id), user: publicUser(user) });
});

router.get('/me', requireAuth, async (req, res) => {
  const user = await getDb().collection('users').findOne({ _id: req.userId });
  if (!user) throw httpError(401, 'User no longer exists');

  res.json({ user: publicUser(user) });
});

export default router;
