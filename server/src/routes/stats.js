import { Router } from 'express';
import { getDb } from '../config/db.js';
import { STATUSES } from '../constants.js';

const router = Router();

function countBy(items, field) {
  const counts = {};
  for (const item of items) {
    counts[item[field]] = (counts[item[field]] || 0) + 1;
  }
  return Object.entries(counts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

router.get('/', async (req, res) => {
  const projection = { title: 1, coverUrl: 1, genre: 1, platform: 1, status: 1, rating: 1, createdAt: 1 };
  const allGames = await getDb()
    .collection('games')
    .find({ userId: req.userId }, { projection })
    .toArray();

  const byStatus = {};
  for (const status of STATUSES) byStatus[status] = 0;
  for (const game of allGames) byStatus[game.status] += 1;

  const ratedGames = allGames.filter((game) => game.rating !== null && game.rating !== undefined);
  const totalRating = ratedGames.reduce((sum, game) => sum + game.rating, 0);
  const averageRating = ratedGames.length > 0 ? Math.round((totalRating / ratedGames.length) * 10) / 10 : null;

  const byGenre = countBy(allGames, 'genre');
  const byPlatform = countBy(allGames, 'platform');

  const topRated = [...ratedGames]
    .sort((a, b) => b.rating - a.rating || a.title.localeCompare(b.title))
    .slice(0, 5);

  const recentlyAdded = [...allGames]
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 5);

  res.json({
    totalGames: allGames.length,
    byStatus,
    ratedCount: ratedGames.length,
    averageRating,
    favoriteGenre: byGenre.length > 0 ? byGenre[0].name : null,
    byGenre,
    byPlatform,
    topRated,
    recentlyAdded,
  });
});

export default router;
