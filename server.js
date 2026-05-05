require('dotenv').config();
const express = require('express');
const path = require('path');
const cors = require('cors');
const { pool, initDB } = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

app.get('/api/likes', async (req, res) => {
  try {
    const result = await pool.query('SELECT total_likes FROM portfolio_likes WHERE id = 1');
    res.json({ total_likes: result.rows[0]?.total_likes ?? 0 });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al obtener los likes' });
  }
});

app.post('/api/likes', async (req, res) => {
  try {
    const result = await pool.query(
      'UPDATE portfolio_likes SET total_likes = total_likes + 1, updated_at = CURRENT_TIMESTAMP WHERE id = 1 RETURNING total_likes'
    );
    res.json({ total_likes: result.rows[0].total_likes });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al sumar un like' });
  }
});

app.get('/api/reviews', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, name, review, created_at FROM reviews ORDER BY created_at DESC'
    );
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al obtener las reseñas' });
  }
});

app.post('/api/reviews', async (req, res) => {
  const { name, review } = req.body;
  if (!name || !review) {
    return res.status(400).json({ error: 'Faltan datos de reseña' });
  }

  try {
    const result = await pool.query(
      'INSERT INTO reviews (name, review) VALUES ($1, $2) RETURNING id, name, review, created_at',
      [name, review]
    );
    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al guardar la reseña' });
  }
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

initDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Servidor iniciado en http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error('Error inicializando la base de datos:', error);
    process.exit(1);
  });
