import { Router } from 'express';
import { ObjectId } from 'mongodb';
import { getDb } from '../config/db.js';
import { GENRES, PLATFORMS, STATUSES } from '../constants.js';
import { httpError } from '../utils/httpError.js';
import { validateGame } from '../utils/validators.js';

const router = Router();

const SORT_OPTIONS = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  title_asc: { title: 1 },
  title_desc: { title: -1 },
  rating_desc: { rating: -1 },
  year_desc: { releaseYear: -1 },
  year_asc: { releaseYear: 1 },
};

function games() {
  return getDb().collection('games');
}

function parseId(id) {
  if (!/^[a-f\d]{24}$/i.test(id)) {
    throw httpError(404, 'Game not found');
  }
  return new ObjectId(id);
}

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function pickFromList(value, list) {
  return typeof value === 'string' && list.includes(value) ? value : null;
}

router.get('/', async (req, res) => {
  const filter = { userId: req.userId };

  if (typeof req.query.search === 'string' && req.query.search.trim()) {
    filter.title = { $regex: escapeRegex(req.query.search.trim()), $options: 'i' };
  }

  const genre = pickFromList(req.query.genre, GENRES);
  const platform = pickFromList(req.query.platform, PLATFORMS);
  const status = pickFromList(req.query.status, STATUSES);
  if (genre) filter.genre = genre;
  if (platform) filter.platform = platform;
  if (status) filter.status = status;

  const sortName = pickFromList(req.query.sort, Object.keys(SORT_OPTIONS)) || 'newest';
  const sort = SORT_OPTIONS[sortName];

  const result = await games()
    .find(filter, { projection: { userId: 0 } })
    .collation({ locale: 'en' })
    .sort({ ...sort, _id: -1 })
    .toArray();

  res.json(result);
});

router.get('/:id', async (req, res) => {
  const game = await games().findOne(
    { _id: parseId(req.params.id), userId: req.userId },
    { projection: { userId: 0 } }
  );
  if (!game) throw httpError(404, 'Game not found');

  res.json(game);
});

router.post('/', async (req, res) => {
  const { errors, value } = validateGame(req.body);
  if (errors) throw httpError(400, 'Validation failed', errors);

  const now = new Date();
  const insertResult = await games().insertOne({
    ...value,
    userId: req.userId,
    createdAt: now,
    updatedAt: now,
  });

  res.status(201).json({ _id: insertResult.insertedId, ...value, createdAt: now, updatedAt: now });
});

router.put('/:id', async (req, res) => {
  const id = parseId(req.params.id);

  const { errors, value } = validateGame(req.body);
  if (errors) throw httpError(400, 'Validation failed', errors);

  const updatedGame = await games().findOneAndUpdate(
    { _id: id, userId: req.userId },
    { $set: { ...value, updatedAt: new Date() } },
    { returnDocument: 'after', projection: { userId: 0 } }
  );
  if (!updatedGame) throw httpError(404, 'Game not found');

  res.json(updatedGame);
});

router.delete('/:id', async (req, res) => {
  const deleteResult = await games().deleteOne({ _id: parseId(req.params.id), userId: req.userId });
  if (deleteResult.deletedCount === 0) throw httpError(404, 'Game not found');

  res.json({ message: 'Game deleted' });
});

export default router;
