import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import Database from 'better-sqlite3';
import cors from 'cors';

const db = new Database('data.db');
console.log('Database initialized from data.db');

// Initialize Database
try {
  db.exec(`
    CREATE TABLE IF NOT EXISTS config (
      key TEXT PRIMARY KEY,
      value TEXT
    );

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      nisn TEXT,
      displayName TEXT,
      role TEXT,
      password TEXT,
      isValidated INTEGER DEFAULT 1,
      birthDate TEXT,
      parentName TEXT,
      createdAt TEXT
    );

    CREATE TABLE IF NOT EXISTS graduations (
      nisn TEXT PRIMARY KEY,
      name TEXT,
      status TEXT,
      driveLink TEXT,
      birthDate TEXT,
      parentName TEXT,
      note TEXT,
      updatedAt TEXT
    );
  `);
  console.log('Tables checked/created');
} catch (err) {
  console.error('Database initialization error:', err);
}

// Add columns if they don't exist
try { db.exec("ALTER TABLE users ADD COLUMN birthDate TEXT"); } catch (e) {}
try { db.exec("ALTER TABLE users ADD COLUMN parentName TEXT"); } catch (e) {}
try { db.exec("ALTER TABLE graduations ADD COLUMN birthDate TEXT"); } catch (e) {}
try { db.exec("ALTER TABLE graduations ADD COLUMN parentName TEXT"); } catch (e) {}
try { db.exec("ALTER TABLE graduations ADD COLUMN note TEXT"); } catch (e) {}

// Seed default config if empty
const configCheck = db.prepare('SELECT count(*) as count FROM config').get() as { count: number };
if (configCheck.count === 0) {
  db.prepare('INSERT INTO config (key, value) VALUES (?, ?)').run('general', JSON.stringify({
    countdownDate: '',
    announcementTitle: 'PENGUMUMAN KELULUSAN',
    statusActive: true,
    customMessage: '',
    successMessage: ''
  }));
}

async function startServer() {
  const app = express();
  const PORT = process.env.PORT || 3000;

  app.use(cors());
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // API ROUTES
  app.get('/api/config', (req, res) => {
    const row = db.prepare('SELECT value FROM config WHERE key = ?').get('general') as { value: string };
    res.json(JSON.parse(row.value));
  });

  app.post('/api/config', (req, res) => {
    db.prepare('UPDATE config SET value = ? WHERE key = ?').run(JSON.stringify(req.body), 'general');
    res.json({ success: true });
  });

  app.get('/api/graduations/:nisn', (req, res) => {
    const row = db.prepare('SELECT * FROM graduations WHERE nisn = ?').get(req.params.nisn);
    res.json(row || null);
  });

  app.post('/api/upload', (req, res) => {
    const { data } = req.body;
    const insertGrad = db.prepare('INSERT OR REPLACE INTO graduations (nisn, name, status, driveLink, birthDate, parentName, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?)');
    const insertUser = db.prepare('INSERT OR IGNORE INTO users (id, nisn, displayName, role, password, birthDate, parentName, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');

    const transaction = db.transaction((items) => {
      for (const row of items) {
        const nisn = String(row.nisn || '').trim();
        if (!nisn) continue;

        insertGrad.run(nisn, row.name, row.status, row.driveLink, row.birthDate || '', row.parentName || '', new Date().toISOString());
        insertUser.run(`student_${nisn}`, nisn, row.name, 'student', nisn, row.birthDate || '', row.parentName || '', new Date().toISOString());
      }
    });

    transaction(data);
    res.json({ success: true, count: data.length });
  });

  app.get('/api/students', (req, res) => {
    const rows = db.prepare(`
      SELECT u.*, g.status, g.note 
      FROM users u 
      LEFT JOIN graduations g ON u.nisn = g.nisn 
      WHERE u.role = 'student'
    `).all();
    res.json(rows);
  });

  app.patch('/api/graduations/:nisn/note', (req, res) => {
    const { note } = req.body;
    db.prepare('UPDATE graduations SET note = ? WHERE nisn = ?').run(note, req.params.nisn);
    res.json({ success: true });
  });

  app.patch('/api/students/:id', (req, res) => {
    const { password } = req.body;
    db.prepare('UPDATE users SET password = ? WHERE id = ?').run(password, req.params.id);
    res.json({ success: true });
  });

  app.post('/api/login', (req, res) => {
    const { nisn } = req.body;
    const user = db.prepare("SELECT * FROM users WHERE nisn = ? AND role = 'student'").get(nisn);
    if (user) {
      res.json({ success: true, user });
    } else {
      res.status(401).json({ success: false, message: 'NISN tidak ditemukan' });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
