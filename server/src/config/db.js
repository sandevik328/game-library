import { MongoClient } from 'mongodb';

let db;

export async function connectToDatabase() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is missing. Copy .env.example to .env and fill it in.');
  }

  let client;
  try {
    client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });
    await client.connect();
    await client.db().command({ ping: 1 });
  } catch (error) {
    throw new Error(
      `Cannot connect to MongoDB: ${error.message}\n` +
        'Is MongoDB running? Check MONGODB_URI in server/.env. ' +
        'In an Atlas password, special characters like @ : / must be URL-encoded (for example @ = %40).'
    );
  }

  const nameInUri = uri.match(/^mongodb(?:\+srv)?:\/\/[^/]+\/([^?]+)/)?.[1];
  db = client.db(nameInUri || 'game_library');

  await db.collection('users').createIndex({ email: 1 }, { unique: true });
  await db.collection('games').createIndex({ userId: 1 });

  console.log(`Connected to MongoDB database "${db.databaseName}"`);
  return client;
}

export function getDb() {
  if (!db) {
    throw new Error('Database is not connected yet');
  }
  return db;
}
