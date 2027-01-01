import express from 'express';
import { pool } from './db.js';

const app = express();
app.use(express.json());

app.get('/time', async (req, res) => {
    const result = await pool.query('SELECT now()');
    res.json(result.rows);
});

app.get('/notes', async (req, res) => {
    const result = await pool.query('SELECT * FROM notes ORDER BY updated_at DESC');
    res.json(result.rows);
});

app.post('/notes', async (req, res) => {
  const { title, content = '' } = req.body ?? {};
  if (!title) return res.status(400).json({ error: 'title is required' });

  const result = await pool.query(
    'INSERT INTO notes (title, content) VALUES ($1, $2) RETURNING *',
    [title, content]
  );

  res.status(201).json(result.rows[0]);
});

app.listen(3000, () => console.log('Working on port 3000'));
