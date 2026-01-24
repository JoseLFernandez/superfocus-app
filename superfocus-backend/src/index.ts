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

  // Notification settings table
  db.run(`
    CREATE TABLE IF NOT EXISTS notification_settings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER DEFAULT 1,
      break_reminders_enabled BOOLEAN DEFAULT TRUE,
      break_reminders_sound BOOLEAN DEFAULT TRUE,
      break_reminders_desktop BOOLEAN DEFAULT TRUE,
      session_complete_enabled BOOLEAN DEFAULT TRUE,
      session_complete_sound BOOLEAN DEFAULT TRUE,
      session_complete_desktop BOOLEAN DEFAULT TRUE,
      motivational_enabled BOOLEAN DEFAULT TRUE,
      motivational_sound BOOLEAN DEFAULT FALSE,
      motivational_desktop BOOLEAN DEFAULT TRUE,
      interruption_warnings_enabled BOOLEAN DEFAULT TRUE,
      interruption_warnings_sound BOOLEAN DEFAULT TRUE,
      interruption_warnings_desktop BOOLEAN DEFAULT TRUE,
      reminder_interval INTEGER DEFAULT 25,
      quiet_hours_enabled BOOLEAN DEFAULT FALSE,
      quiet_hours_start TEXT DEFAULT '22:00',
      quiet_hours_end TEXT DEFAULT '08:00',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Reminders table for scheduled notifications
  db.run(`
    CREATE TABLE IF NOT EXISTS reminders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id INTEGER,
      reminder_type TEXT NOT NULL,
      scheduled_time DATETIME NOT NULL,
      message TEXT,
      sent BOOLEAN DEFAULT FALSE,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (session_id) REFERENCES focus_sessions (id)
    )
  `);

  // Insert default notification settings if none exist
  db.run(`
    INSERT OR IGNORE INTO notification_settings (user_id) VALUES (1)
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

// Notification settings routes
app.get('/api/notifications/settings', (req, res) => {
  db.get('SELECT * FROM notification_settings WHERE user_id = 1', (err, row) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(row);
  });
});

app.put('/api/notifications/settings', (req, res) => {
  const {
    break_reminders_enabled,
    break_reminders_sound,
    break_reminders_desktop,
    session_complete_enabled,
    session_complete_sound,
    session_complete_desktop,
    motivational_enabled,
    motivational_sound,
    motivational_desktop,
    interruption_warnings_enabled,
    interruption_warnings_sound,
    interruption_warnings_desktop,
    reminder_interval,
    quiet_hours_enabled,
    quiet_hours_start,
    quiet_hours_end
  } = req.body;

  const query = `
    UPDATE notification_settings SET
      break_reminders_enabled = ?,
      break_reminders_sound = ?,
      break_reminders_desktop = ?,
      session_complete_enabled = ?,
      session_complete_sound = ?,
      session_complete_desktop = ?,
      motivational_enabled = ?,
      motivational_sound = ?,
      motivational_desktop = ?,
      interruption_warnings_enabled = ?,
      interruption_warnings_sound = ?,
      interruption_warnings_desktop = ?,
      reminder_interval = ?,
      quiet_hours_enabled = ?,
      quiet_hours_start = ?,
      quiet_hours_end = ?,
      updated_at = CURRENT_TIMESTAMP
    WHERE user_id = 1
  `;

  db.run(query, [
    break_reminders_enabled,
    break_reminders_sound,
    break_reminders_desktop,
    session_complete_enabled,
    session_complete_sound,
    session_complete_desktop,
    motivational_enabled,
    motivational_sound,
    motivational_desktop,
    interruption_warnings_enabled,
    interruption_warnings_sound,
    interruption_warnings_desktop,
    reminder_interval,
    quiet_hours_enabled,
    quiet_hours_start,
    quiet_hours_end
  ], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ message: 'Notification settings updated successfully' });
  });
});

// Reminders routes
app.post('/api/reminders', (req, res) => {
  const { session_id, reminder_type, scheduled_time, message } = req.body;
  
  db.run(
    'INSERT INTO reminders (session_id, reminder_type, scheduled_time, message) VALUES (?, ?, ?, ?)',
    [session_id, reminder_type, scheduled_time, message],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({ id: this.lastID, message: 'Reminder created successfully' });
    }
  );
});

app.get('/api/reminders/pending', (req, res) => {
  const query = `
    SELECT * FROM reminders 
    WHERE sent = FALSE AND scheduled_time <= CURRENT_TIMESTAMP 
    ORDER BY scheduled_time ASC
  `;
  
  db.all(query, (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

app.put('/api/reminders/:id/sent', (req, res) => {
  const { id } = req.params;
  
  db.run('UPDATE reminders SET sent = TRUE WHERE id = ?', [id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ message: 'Reminder marked as sent' });
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🧠 Superfocus API server running on port ${PORT}`);
});