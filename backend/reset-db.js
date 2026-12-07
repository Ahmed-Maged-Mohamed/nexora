// Deletes the database file so the next `npm start` creates a fresh one (with demo data).
// Usage: npm run reset-db   (stop the server first)
const fs = require('node:fs');
const path = require('node:path');

const DB_PATH = process.env.DB_PATH || path.join(__dirname, '..', 'database', 'nexora.db');
for (const f of [DB_PATH, DB_PATH + '-wal', DB_PATH + '-shm']) {
  if (fs.existsSync(f)) { fs.rmSync(f); console.log('Removed', f); }
}
console.log('Done. Start the server again to create a fresh database.');
