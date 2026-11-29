import 'dotenv/config';
import bcrypt from 'bcrypt';
import { connectToDatabase, getDb } from './config/db.js';

const DEMO_EMAIL = 'demo@gamelibrary.dev';
const DEMO_PASSWORD = 'Demo1234';

const cover = (appId) => `https://cdn.cloudflare.steamstatic.com/steam/apps/${appId}/library_600x900.jpg`;

const demoGames = [
  { title: 'Elden Ring', coverUrl: cover(1245620), genre: 'RPG', platform: 'PlayStation 5', releaseYear: 2022, status: 'Playing', rating: 10 },
  { title: 'Cyberpunk 2077', coverUrl: cover(1091500), genre: 'RPG', platform: 'PC', releaseYear: 2020, status: 'Completed', rating: 9 },
  { title: "Baldur's Gate 3", coverUrl: cover(1086940), genre: 'RPG', platform: 'PC', releaseYear: 2023, status: 'Playing', rating: 10 },
  { title: 'The Witcher 3: Wild Hunt', coverUrl: cover(292030), genre: 'RPG', platform: 'PC', releaseYear: 2015, status: 'Completed', rating: 10 },
  { title: 'Hades', coverUrl: cover(1145360), genre: 'Action', platform: 'Nintendo Switch', releaseYear: 2020, status: 'Completed', rating: 9 },
  { title: 'Hollow Knight', coverUrl: cover(367520), genre: 'Platformer', platform: 'Nintendo Switch', releaseYear: 2017, status: 'Completed', rating: 9 },
  { title: 'Celeste', coverUrl: cover(504230), genre: 'Platformer', platform: 'Nintendo Switch', releaseYear: 2018, status: 'Completed', rating: 8 },
  { title: 'Stardew Valley', coverUrl: cover(413150), genre: 'Simulation', platform: 'PC', releaseYear: 2016, status: 'Playing', rating: 9 },
  { title: 'Red Dead Redemption 2', coverUrl: cover(1174180), genre: 'Adventure', platform: 'PlayStation 4', releaseYear: 2018, status: 'Dropped', rating: 7 },
  { title: 'Portal 2', coverUrl: cover(620), genre: 'Puzzle', platform: 'PC', releaseYear: 2011, status: 'Completed', rating: 10 },
  { title: 'DOOM Eternal', coverUrl: cover(782330), genre: 'Shooter', platform: 'Xbox Series X/S', releaseYear: 2020, status: 'Planned', rating: null },
  { title: 'Resident Evil 4', coverUrl: cover(2050650), genre: 'Horror', platform: 'PlayStation 5', releaseYear: 2023, status: 'Planned', rating: null },
  { title: 'Sekiro: Shadows Die Twice', coverUrl: cover(814380), genre: 'Action', platform: 'PlayStation 4', releaseYear: 2019, status: 'Dropped', rating: 6 },
  { title: 'Forza Horizon 5', coverUrl: cover(1551360), genre: 'Racing', platform: 'Xbox Series X/S', releaseYear: 2021, status: 'Planned', rating: null },
  { title: 'Sid Meier\'s Civilization VI', coverUrl: cover(289070), genre: 'Strategy', platform: 'PC', releaseYear: 2016, status: 'Playing', rating: 8 },
  { title: 'Disco Elysium', coverUrl: cover(632470), genre: 'RPG', platform: 'PC', releaseYear: 2019, status: 'Planned', rating: null },
];

try {
  await connectToDatabase();
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
const db = getDb();

const oldUser = await db.collection('users').findOne({ email: DEMO_EMAIL });
if (oldUser) {
  await db.collection('games').deleteMany({ userId: oldUser._id });
  await db.collection('users').deleteOne({ _id: oldUser._id });
}

const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
const { insertedId: userId } = await db.collection('users').insertOne({
  name: 'Demo Player',
  email: DEMO_EMAIL,
  passwordHash,
  createdAt: new Date(),
});

const now = Date.now();
const gamesToInsert = demoGames.map((game, index) => ({
  ...game,
  userId,
  createdAt: new Date(now - (demoGames.length - index) * 60 * 1000),
  updatedAt: new Date(),
}));
await db.collection('games').insertMany(gamesToInsert);

console.log(`Demo data created: ${gamesToInsert.length} games`);
console.log(`Login with ${DEMO_EMAIL} / ${DEMO_PASSWORD}`);
process.exit(0);
