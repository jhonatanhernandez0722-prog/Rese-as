const { Pool } = require('pg');
const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL no está definida. Crea un archivo .env con DATABASE_URL.');
}

const pool = new Pool({
  connectionString,
  ssl: {
    rejectUnauthorized: false
  }
});

async function initDB() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS reviews (
      id SERIAL PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      review TEXT NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS portfolio_likes (
      id SMALLINT PRIMARY KEY DEFAULT 1,
      total_likes INT NOT NULL DEFAULT 0,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);

  const result = await pool.query('SELECT id FROM portfolio_likes WHERE id = 1');
  if (result.rowCount === 0) {
    await pool.query('INSERT INTO portfolio_likes (id, total_likes) VALUES (1, 0)');
  }
}

module.exports = { pool, initDB };
