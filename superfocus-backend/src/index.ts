import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { Database } from 'sqlite3';
import path from 'path';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Database setup
const dbPath = path.join(__dirname, '../data/superfocus.db');
const db = new Database(dbPath);

// Initialize database tables
db.serialize(() => {
  // Focus identities table
  db.run(`
    CREATE TABLE IF NOT EXISTS focus_identities (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      color TEXT,
      playlist_id TEXT,
      blocked_apps TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Focus sessions table
  db.run(`
    CREATE TABLE IF NOT EXISTS focus_sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      identity_id INTEGER,
      duration_minutes INTEGER,
      timer_type TEXT,
      started_at DATETIME,
      ended_at DATETIME,
      completed BOOLEAN DEFAULT FALSE,
      interruptions INTEGER DEFAULT 0,
      FOREIGN KEY (identity_id) REFERENCES focus_identities (id)
    )
  `);

  // Motivational messages table
  db.run(`
    CREATE TABLE IF NOT EXISTS motivational_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      identity_id INTEGER,
      message TEXT NOT NULL,
      image_url TEXT,
      trigger_type TEXT,
      FOREIGN KEY (identity_id) REFERENCES focus_identities (id)
    )
  `);
});

// Routes
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Superfocus API is running' });
});

// Focus identities routes
app.get('/api/identities', (req, res) => {
  db.all('SELECT * FROM focus_identities ORDER BY created_at DESC', (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

app.post('/api/identities', (req, res) => {
  const { name, description, color, playlist_id, blocked_apps } = req.body;
  
  db.run(
    'INSERT INTO focus_identities (name, description, color, playlist_id, blocked_apps) VALUES (?, ?, ?, ?, ?)',
    [name, description, color, playlist_id, JSON.stringify(blocked_apps)],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({ id: this.lastID, message: 'Identity created successfully' });
    }
  );
});

// Focus sessions routes
app.post('/api/sessions', (req, res) => {
  const { identity_id, duration_minutes, timer_type } = req.body;
  
  db.run(
    'INSERT INTO focus_sessions (identity_id, duration_minutes, timer_type, started_at) VALUES (?, ?, ?, ?)',
    [identity_id, duration_minutes, timer_type, new Date().toISOString()],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({ id: this.lastID, message: 'Session started successfully' });
    }
  );
});

app.get('/api/sessions/stats', (req, res) => {
  const query = `
    SELECT 
      fi.name as identity_name,
      COUNT(fs.id) as total_sessions,
      SUM(fs.duration_minutes) as total_minutes,
      AVG(fs.duration_minutes) as avg_duration,
      SUM(CASE WHEN fs.completed = 1 THEN 1 ELSE 0 END) as completed_sessions
    FROM focus_sessions fs
    JOIN focus_identities fi ON fs.identity_id = fi.id
    GROUP BY fs.identity_id, fi.name
  `;
  
  db.all(query, (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🧠 Superfocus API server running on port ${PORT}`);
});