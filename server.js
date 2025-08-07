// backend/server.js
require('dotenv').config();
const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Inizializzazione database
const dbPath = path.join(__dirname, 'fitness.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Errore connessione database:', err.message);
  } else {
    console.log('✅ Connesso al database SQLite');
  }
});

// Creazione tabelle
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS routines (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      type TEXT NOT NULL DEFAULT 'cardio',
      duration INTEGER,
      intensity TEXT DEFAULT 'medium',
      sets INTEGER,
      reps TEXT,
      weight REAL,
      distance REAL,
      calories INTEGER,
      notes TEXT,
      completed BOOLEAN DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) {
      console.error('❌ Errore creazione tabella routines:', err.message);
    } else {
      console.log('✅ Tabella routines verificata');
    }
  });

  db.run(`
    CREATE TABLE IF NOT EXISTS user_stats (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL,
      total_routines INTEGER DEFAULT 0,
      completed_routines INTEGER DEFAULT 0,
      total_duration INTEGER DEFAULT 0,
      total_calories INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) {
      console.error('❌ Errore creazione tabella user_stats:', err.message);
    } else {
      console.log('✅ Tabella user_stats verificata');
    }
  });
});

// ================================
// ROUTES API
// ================================

// GET - Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    database: 'Connected',
    message: 'Fitness Calendar API is running' 
  });
});

// GET - Ottieni routine per mese
app.get('/api/routines/:year/:month', (req, res) => {
  const { year, month } = req.params;
  const startDate = `${year}-${month.padStart(2, '0')}-01`;
  const endDate = `${year}-${month.padStart(2, '0')}-31`;

  const sql = `
    SELECT * FROM routines 
    WHERE date >= ? AND date <= ? 
    ORDER BY date ASC, created_at ASC
  `;

  db.all(sql, [startDate, endDate], (err, rows) => {
    if (err) {
      console.error('❌ Errore nel recupero routine:', err);
      return res.status(500).json({ error: 'Errore del server' });
    }

    // Raggruppa per data
    const routinesByDate = {};
    rows.forEach(row => {
      if (!routinesByDate[row.date]) {
        routinesByDate[row.date] = [];
      }
      routinesByDate[row.date].push({
        ...row,
        completed: Boolean(row.completed)
      });
    });

    console.log(`📅 Inviate ${rows.length} routine per ${year}-${month}`);
    res.json(routinesByDate);
  });
});

// POST - Crea nuova routine
app.post('/api/routines', (req, res) => {
  const {
    date, title, description, type, duration, intensity,
    sets, reps, weight, distance, calories, notes
  } = req.body;

  // Validazione
  if (!date || !title) {
    return res.status(400).json({ 
      error: 'Data e titolo sono obbligatori' 
    });
  }

  const sql = `
    INSERT INTO routines (
      date, title, description, type, duration, intensity,
      sets, reps, weight, distance, calories, notes
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  const values = [
    date, title, description || '', type || 'cardio', 
    duration || null, intensity || 'medium',
    sets || null, reps || '', weight || null, 
    distance || null, calories || null, notes || ''
  ];

  db.run(sql, values, function(err) {
    if (err) {
      console.error('❌ Errore nella creazione routine:', err);
      return res.status(500).json({ error: 'Errore del server' });
    }

    // Ritorna la routine creata
    db.get('SELECT * FROM routines WHERE id = ?', [this.lastID], (err, row) => {
      if (err) {
        return res.status(500).json({ error: 'Errore nel recupero routine' });
      }
      console.log(`✅ Routine creata: ${title}`);
      res.status(201).json({
        ...row,
        completed: Boolean(row.completed)
      });
    });
  });
});

// PATCH - Toggle completamento routine
app.patch('/api/routines/:id/toggle', (req, res) => {
  const { id } = req.params;

  const sql = `
    UPDATE routines 
    SET completed = NOT completed, updated_at = CURRENT_TIMESTAMP 
    WHERE id = ?
  `;

  db.run(sql, [id], function(err) {
    if (err) {
      console.error('❌ Errore nel toggle routine:', err);
      return res.status(500).json({ error: 'Errore del server' });
    }

    if (this.changes === 0) {
      return res.status(404).json({ error: 'Routine non trovata' });
    }

    // Ritorna routine aggiornata
    db.get('SELECT * FROM routines WHERE id = ?', [id], (err, row) => {
      if (err) {
        return res.status(500).json({ error: 'Errore nel recupero routine' });
      }
      console.log(`🔄 Toggle routine ID: ${id}`);
      res.json({
        ...row,
        completed: Boolean(row.completed)
      });
    });
  });
});

// DELETE - Elimina routine
app.delete('/api/routines/:id', (req, res) => {
  const { id } = req.params;

  const sql = 'DELETE FROM routines WHERE id = ?';

  db.run(sql, [id], function(err) {
    if (err) {
      console.error('❌ Errore nell\'eliminazione routine:', err);
      return res.status(500).json({ error: 'Errore del server' });
    }

    if (this.changes === 0) {
      return res.status(404).json({ error: 'Routine non trovata' });
    }

    console.log(`🗑️ Routine eliminata ID: ${id}`);
    res.json({ message: 'Routine eliminata con successo' });
  });
});

// GET - Statistiche mensili
app.get('/api/stats/:year/:month', (req, res) => {
  const { year, month } = req.params;
  const startDate = `${year}-${month.padStart(2, '0')}-01`;
  const endDate = `${year}-${month.padStart(2, '0')}-31`;

  const sql = `
    SELECT 
      COUNT(*) as total_routines,
      SUM(CASE WHEN completed = 1 THEN 1 ELSE 0 END) as completed_routines,
      SUM(duration) as total_duration,
      SUM(calories) as total_calories,
      AVG(CASE WHEN completed = 1 THEN 1.0 ELSE 0.0 END) * 100 as completion_rate
    FROM routines 
    WHERE date >= ? AND date <= ?
  `;

  db.get(sql, [startDate, endDate], (err, row) => {
    if (err) {
      console.error('❌ Errore nel calcolo statistiche:', err);
      return res.status(500).json({ error: 'Errore del server' });
    }

    const stats = {
      total_routines: row.total_routines || 0,
      completed_routines: row.completed_routines || 0,
      total_duration: row.total_duration || 0,
      total_calories: row.total_calories || 0,
      completion_rate: parseFloat((row.completion_rate || 0).toFixed(1))
    };

    console.log(`📊 Statistiche ${year}-${month}:`, stats);
    res.json(stats);
  });
});

// Gestione errori 404
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Endpoint non trovato' });
});

// Gestione errori globali
app.use((err, req, res, next) => {
  console.error('💥 Errore server:', err);
  res.status(500).json({ error: 'Errore interno del server' });
});

// Avvio server
app.listen(PORT, () => {
  console.log(`🚀 Server in esecuzione su porta ${PORT}`);
  console.log(`🔗 Health check: http://localhost:${PORT}/api/health`);
  console.log(`📡 API Base: http://localhost:${PORT}/api`);
});

// Gestione chiusura graceful
process.on('SIGINT', () => {
  console.log('\n🔄 Chiusura server...');
  db.close((err) => {
    if (err) {
      console.error('❌ Errore chiusura database:', err);
    } else {
      console.log('✅ Database chiuso correttamente');
    }
    process.exit(0);
  });
});