import express from 'express';
import { createServer as createViteServer } from 'vite';
import Database from 'better-sqlite3';
import { nanoid } from 'nanoid';
import path from 'path';
import { fileURLToPath } from 'url';
import { getInitialData } from './src/constants.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database('timetable.db');

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS timetables (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    data TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get('/api/timetable/:id', (req, res) => {
    const { id } = req.params;
    const row = db.prepare('SELECT * FROM timetables WHERE id = ?').get(id);
    if (!row) {
      return res.status(404).json({ error: 'Timetable not found' });
    }
    res.json({
      ...row,
      data: JSON.parse(row.data as string)
    });
  });

  app.post('/api/timetable', (req, res) => {
    const { name, isClass } = req.body;
    const id = nanoid(10);
    const initialData = getInitialData();
    db.prepare('INSERT INTO timetables (id, name, data) VALUES (?, ?, ?)').run(
      id,
      name || (isClass ? 'Class Schedule' : 'My Timetable'),
      JSON.stringify(initialData)
    );
    res.json({ id });
  });

  app.put('/api/timetable/:id', (req, res) => {
    const { id } = req.params;
    const { name, data } = req.body;
    const result = db.prepare('UPDATE timetables SET name = ?, data = ? WHERE id = ?').run(
      name,
      JSON.stringify(data),
      id
    );
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Timetable not found' });
    }
    res.json({ success: true });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
