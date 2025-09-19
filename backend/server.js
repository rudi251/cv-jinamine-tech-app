import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import multer from 'multer';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { body, validationResult } from 'express-validator';

dotenv.config();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 4000;
const JWT_SECRET = process.env.JWT_SECRET || 'devsecret';
const TECH_WHATSAPP = process.env.TECH_WHATSAPP || '6285603739313';
const ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:5173';

app.use(cors({ origin: ORIGIN, credentials: true }));
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// DB setup
sqlite3.verbose();
const db = new sqlite3.Database(path.join(__dirname, 'app.db'));
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE,
    phone TEXT UNIQUE,
    password_hash TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);
  db.run(`CREATE TABLE IF NOT EXISTS repair_requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    machine_name TEXT NOT NULL,
    description TEXT,
    status TEXT DEFAULT 'Sedang diperiksa',
    started_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id)
  )`);
  db.run(`CREATE TRIGGER IF NOT EXISTS repair_updated_at AFTER UPDATE ON repair_requests
    BEGIN
      UPDATE repair_requests SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
    END;`);
  db.run(`CREATE TABLE IF NOT EXISTS notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    message TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id)
  )`);
  db.run(`CREATE TABLE IF NOT EXISTS work_reports (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    request_id INTEGER NOT NULL,
    filename TEXT NOT NULL,
    filepath TEXT NOT NULL,
    uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(request_id) REFERENCES repair_requests(id)
  )`);
});

// Multer for uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, 'uploads'));
  },
  filename: function (req, file, cb) {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, unique + ext);
  }
});
const upload = multer({ storage });

// Helpers
function handleValidation(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
}

// Auth middleware
function auth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: 'Missing token' });
  const token = authHeader.split(' ')[1];
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch (e) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

// Routes
app.get('/', (req, res) => {
  res.json({ ok: true, service: 'CV.JINAMINE.TECH Backend', whatsApp: TECH_WHATSAPP });
});

// Register
app.post('/api/auth/register',
  body('name').notEmpty(),
  body('password').isLength({ min: 6 }),
  body().custom(value => {
    if (!value.email && !value.phone) throw new Error('Email atau phone diperlukan');
    return true;
  }),
  async (req, res) => {
    const err = handleValidation(req, res); if (err) return;
    const { name, email, phone, password } = req.body;
    const password_hash = await bcrypt.hash(password, 10);
    db.run(`INSERT INTO users(name, email, phone, password_hash) VALUES (?, ?, ?, ?)`,
      [name, email || null, phone || null, password_hash],
      function (error) {
        if (error) {
          return res.status(400).json({ error: error.message });
        }
        const user = { id: this.lastID, name, email, phone };
        const token = jwt.sign(user, JWT_SECRET, { expiresIn: '7d' });
        res.json({ user, token });
      });
  }
);

// Login
app.post('/api/auth/login',
  body('identifier').notEmpty(), // email or phone
  body('password').notEmpty(),
  async (req, res) => {
    const err = handleValidation(req, res); if (err) return;
    const { identifier, password } = req.body;
    db.get(`SELECT * FROM users WHERE email = ? OR phone = ?`, [identifier, identifier], async (error, row) => {
      if (error) return res.status(500).json({ error: error.message });
      if (!row) return res.status(401).json({ error: 'User tidak ditemukan' });
      const ok = await bcrypt.compare(password, row.password_hash);
      if (!ok) return res.status(401).json({ error: 'Password salah' });
      const user = { id: row.id, name: row.name, email: row.email, phone: row.phone };
      const token = jwt.sign(user, JWT_SECRET, { expiresIn: '7d' });
      res.json({ user, token });
    });
  }
);

// Create repair request
app.post('/api/repairs', auth,
  body('machine_name').notEmpty(),
  body('description').optional(),
  (req, res) => {
    const err = handleValidation(req, res); if (err) return;
    const { machine_name, description } = req.body;
    db.run(`INSERT INTO repair_requests(user_id, machine_name, description, status) VALUES (?, ?, ?, 'Sedang diperiksa')`,
      [req.user.id, machine_name, description || null],
      function (error) {
        if (error) return res.status(500).json({ error: error.message });
        const requestId = this.lastID;
        db.run(`INSERT INTO notifications(user_id, message) VALUES (?, ?)`, [req.user.id, `Permintaan perbaikan untuk "${machine_name}" telah dibuat.`]);
        res.json({ id: requestId, machine_name, description, status: 'Sedang diperiksa' });
      });
  }
);

// List my repair requests
app.get('/api/repairs', auth, (req, res) => {
  db.all(`SELECT *, CAST((JULIANDAY(CURRENT_TIMESTAMP) - JULIANDAY(started_at)) AS INTEGER) AS duration_days
          FROM repair_requests WHERE user_id = ? ORDER BY updated_at DESC`, [req.user.id], (error, rows) => {
    if (error) return res.status(500).json({ error: error.message });
    res.json(rows);
  });
});

// Get a repair request
app.get('/api/repairs/:id', auth, (req, res) => {
  db.get(`SELECT *, CAST((JULIANDAY(CURRENT_TIMESTAMP) - JULIANDAY(started_at)) AS INTEGER) AS duration_days
          FROM repair_requests WHERE id = ? AND user_id = ?`, [req.params.id, req.user.id], (error, row) => {
    if (error) return res.status(500).json({ error: error.message });
    if (!row) return res.status(404).json({ error: 'Tidak ditemukan' });
    db.all(`SELECT * FROM work_reports WHERE request_id = ? ORDER BY uploaded_at DESC`, [row.id], (err2, reports) => {
      if (err2) return res.status(500).json({ error: err2.message });
      res.json({ ...row, reports });
    });
  });
});

// Update status (could be used by technician/admin; for demo allow owner)
app.patch('/api/repairs/:id/status', auth,
  body('status').notEmpty(),
  (req, res) => {
    const err = handleValidation(req, res); if (err) return;
    const { status } = req.body;
    db.run(`UPDATE repair_requests SET status = ? WHERE id = ? AND user_id = ?`,
      [status, req.params.id, req.user.id],
      function (error) {
        if (error) return res.status(500).json({ error: error.message });
        if (this.changes === 0) return res.status(404).json({ error: 'Tidak ditemukan / tidak berhak' });
        db.run(`INSERT INTO notifications(user_id, message) VALUES (?, ?)`, [req.user.id, `Status permintaan #${req.params.id} diperbarui menjadi "${status}".`]);
        res.json({ ok: true });
      });
  }
);

// Upload work report/evidence
app.post('/api/repairs/:id/report', auth, upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'File diperlukan' });
  db.get(`SELECT * FROM repair_requests WHERE id = ? AND user_id = ?`, [req.params.id, req.user.id], (error, row) => {
    if (error) return res.status(500).json({ error: error.message });
    if (!row) return res.status(404).json({ error: 'Tidak ditemukan / tidak berhak' });
    db.run(`INSERT INTO work_reports(request_id, filename, filepath) VALUES (?, ?, ?)`,
      [row.id, req.file.originalname, `/uploads/${req.file.filename}`],
      function (err2) {
        if (err2) return res.status(500).json({ error: err2.message });
        res.json({ id: this.lastID, filename: req.file.originalname, url: `/uploads/${req.file.filename}` });
      });
  });
});

// Notifications
app.get('/api/notifications', auth, (req, res) => {
  db.all(`SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC`, [req.user.id], (error, rows) => {
    if (error) return res.status(500).json({ error: error.message });
    res.json(rows);
  });
});

// WhatsApp contact (returns wa.me link)
app.get('/api/whatsapp', (req, res) => {
  const message = encodeURIComponent('Halo Teknisi, saya butuh bantuan perbaikan.');
  res.json({ link: `https://wa.me/${TECH_WHATSAPP}?text=${message}` });
});

app.listen(PORT, () => {
  console.log(`Backend listening on http://localhost:${PORT}`);
});
