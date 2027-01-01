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

app.get('/notes/:id', async (req, res) => {
  const id = req.params.id;
  if (!/^\d+$/.test(id)) return res.status(400).json({ error: 'invalid id' });

  const result = await pool.query('SELECT * FROM notes WHERE id = $1', [id]);
  if (result.rows.length === 0) return res.status(404).json({ error: 'note not found' });

  res.json(result.rows[0]);
});

app.delete('/notes/:id', async (req, res) => {
  const id = req.params.id;
  if (!/^\d+$/.test(id)) return res.status(400).json({ error: 'invalid id' });

  const result = await pool.query('DELETE FROM notes WHERE id = $1 RETURNING id', [id]);
  if (result.rows.length === 0) return res.status(404).json({ error: 'note not found' });

  res.status(204).end();
});

app.put('/notes/:id', async (req, res) => {
  const id = req.params.id;
  if (!/^\d+$/.test(id)) return res.status(400).json({ error: 'invalid id' });

  const { title, content } = req.body ?? {};
  if (!title || content === undefined) {
    return res.status(400).json({ error: 'title and content are required' });
  }

  const result = await pool.query(
    'UPDATE notes SET title = $1, content = $2, updated_at = now() WHERE id = $3 RETURNING *;',
    [title, content, id]
  );
  if (result.rows.length === 0) return res.status(404).json({ error: 'note not found' });

  res.status(200).json(result.rows[0]);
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
