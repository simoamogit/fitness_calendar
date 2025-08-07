// backend/scripts/init-db.js
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, '..', 'fitness.db');
const db = new sqlite3.Database(dbPath);

console.log('🗄️  Inizializzazione database SQLite...');
console.log(`📍 Path: ${dbPath}`);

db.serialize(() => {
  // Crea tabella routines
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
      console.error('❌ Errore creazione tabella routines:', err);
    } else {
      console.log('✅ Tabella routines creata/verificata');
    }
  });

  // Crea tabella statistiche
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
      console.error('❌ Errore creazione tabella user_stats:', err);
    } else {
      console.log('✅ Tabella user_stats creata/verificata');
    }
  });

  // Verifica se esistono già dati
  db.get('SELECT COUNT(*) as count FROM routines', (err, row) => {
    if (err) {
      console.error('❌ Errore controllo dati:', err);
      return;
    }

    if (row.count === 0) {
      console.log('📝 Inserimento dati di esempio...');

      const now = new Date();
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, '0');

      const sampleData = [
        {
          date: `${year}-${month}-15`,
          title: 'Corsa Mattutina',
          description: 'Corsa leggera nel parco con stretching finale',
          type: 'cardio',
          duration: 45,
          intensity: 'medium',
          distance: 6.5,
          calories: 380,
          notes: 'Tempo perfetto, mi sono sentito energico',
          completed: 1
        },
        {
          date: `${year}-${month}-15`,
          title: 'Allenamento Petto',
          description: 'Panca piana 4x8, Croci manubri 3x12, Dips 3x10',
          type: 'strength',
          duration: 60,
          intensity: 'high',
          sets: 4,
          reps: '8-12',
          weight: 70,
          calories: 220,
          notes: 'Aumentato peso sulla panca, buone sensazioni',
          completed: 0
        },
        {
          date: `${year}-${month}-16`,
          title: 'Yoga Flow',
          description: 'Sequenza completa di saluti al sole e posizioni di equilibrio',
          type: 'flexibility',
          duration: 30,
          intensity: 'low',
          calories: 100,
          notes: 'Rilassante, ottimo per il recupero',
          completed: 1
        },
        {
          date: `${year}-${month}-17`,
          title: 'Calcetto',
          description: 'Partita con amici al campo sportivo',
          type: 'sport',
          duration: 90,
          intensity: 'high',
          distance: 8,
          calories: 650,
          notes: 'Divertente ma faticoso, abbiamo vinto 3-2!',
          completed: 1
        }
      ];

      const insertSQL = `
        INSERT INTO routines (
          date, title, description, type, duration, intensity,
          sets, reps, weight, distance, calories, notes, completed
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

      let insertedCount = 0;

      sampleData.forEach((data, index) => {
        const values = [
          data.date, data.title, data.description, data.type,
          data.duration, data.intensity, data.sets || null,
          data.reps || null, data.weight || null, data.distance || null,
          data.calories, data.notes, data.completed
        ];

        db.run(insertSQL, values, function(err) {
          if (err) {
            console.error('❌ Errore inserimento dati esempio:', err);
          } else {
            console.log(`✅ ${index + 1}/${sampleData.length} - Inserito: ${data.title}`);
          }

          insertedCount++;

          if (insertedCount === sampleData.length) {
            // Crea indici dopo gli insert
            db.run('CREATE INDEX IF NOT EXISTS idx_routines_date ON routines(date)', (err) => {
              if (!err) console.log('📈 Indice su date creato');
            });

            db.run('CREATE INDEX IF NOT EXISTS idx_routines_type ON routines(type)', (err) => {
              if (!err) console.log('📈 Indice su type creato');
            });

            // Chiudi il DB
            db.close((err) => {
              if (err) {
                console.error('❌ Errore chiusura database:', err);
              } else {
                console.log('✅ Database inizializzato e chiuso correttamente');
                console.log('🎉 Setup database completato!');
              }
            });
          }
        });
      });
    } else {
      console.log(`📊 Database già popolato con ${row.count} routine`);

      // Chiudi il DB subito se già popolato
      db.close((err) => {
        if (err) {
          console.error('❌ Errore chiusura database:', err);
        } else {
          console.log('✅ Database inizializzato e chiuso correttamente');
          console.log('🎉 Setup database completato!');
        }
      });
    }
  });
});
