const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Initialize SQLite database
const dbPath = path.join(__dirname, 'database.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Database connection error:', err.message);
  } else {
    console.log('Connected to SQLite database.');
    initDatabase();
  }
});

function initDatabase() {
  db.get("SELECT name FROM sqlite_master WHERE type='table' AND name='applications'", (err, row) => {
    if (!row) {
      const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
      db.exec(schema, (execErr) => {
        if (execErr) {
          console.error('Error initializing schema:', execErr.message);
        } else {
          console.log('Database initialized with sample data.');
        }
      });
    }
  });
}

// GET all applications (with optional status or search query)
app.get('/api/applications', (req, res) => {
  const { status, search } = req.query;
  let sql = 'SELECT * FROM applications WHERE 1=1';
  const params = [];

  if (status && status !== 'All') {
    sql += ' AND status = ?';
    params.push(status);
  }
  if (search) {
    sql += ' AND (LOWER(company) LIKE ? OR LOWER(role) LIKE ?)';
    const term = `%${search.toLowerCase()}%`;
    params.push(term, term);
  }

  sql += ' ORDER BY applied_date DESC, id DESC';

  db.all(sql, params, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// GET summary statistics using SQL aggregation
app.get('/api/stats', (req, res) => {
  const sql = `
    SELECT
      COUNT(*) AS total,
      SUM(CASE WHEN status = 'Applied' THEN 1 ELSE 0 END) AS applied,
      SUM(CASE WHEN status = 'Interview' THEN 1 ELSE 0 END) AS interview,
      SUM(CASE WHEN status = 'Offer' THEN 1 ELSE 0 END) AS offer,
      SUM(CASE WHEN status = 'Rejected' THEN 1 ELSE 0 END) AS rejected
    FROM applications
  `;
  db.get(sql, [], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(row || { total: 0, applied: 0, interview: 0, offer: 0, rejected: 0 });
  });
});

// POST create a new application
app.post('/api/applications', (req, res) => {
  const { company, role, location, status, applied_date, notes } = req.body;
  if (!company || !role || !applied_date) {
    return res.status(400).json({ error: 'Company, role, and applied_date are required.' });
  }

  const sql = `
    INSERT INTO applications (company, role, location, status, applied_date, notes)
    VALUES (?, ?, ?, ?, ?, ?)
  `;
  db.run(sql, [company, role, location || 'Remote', status || 'Applied', applied_date, notes || ''], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    db.get('SELECT * FROM applications WHERE id = ?', [this.lastID], (getErr, row) => {
      if (getErr) return res.status(500).json({ error: getErr.message });
      res.status(201).json(row);
    });
  });
});

// PUT update an application
app.put('/api/applications/:id', (req, res) => {
  const { id } = req.params;
  const { company, role, location, status, applied_date, notes } = req.body;

  const sql = `
    UPDATE applications
    SET company = ?, role = ?, location = ?, status = ?, applied_date = ?, notes = ?
    WHERE id = ?
  `;
  db.run(sql, [company, role, location, status, applied_date, notes, id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0) return res.status(404).json({ error: 'Application not found.' });
    db.get('SELECT * FROM applications WHERE id = ?', [id], (getErr, row) => {
      if (getErr) return res.status(500).json({ error: getErr.message });
      res.json(row);
    });
  });
});

// DELETE an application
app.delete('/api/applications/:id', (req, res) => {
  const { id } = req.params;
  db.run('DELETE FROM applications WHERE id = ?', [id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0) return res.status(404).json({ error: 'Application not found.' });
    res.json({ message: 'Application deleted successfully.' });
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
