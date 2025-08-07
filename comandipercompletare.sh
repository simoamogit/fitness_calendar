# ============================================
# COMANDI FINALI PER COMPLETARE IL SETUP
# ============================================

# Esegui questi comandi DOPO aver completato il setup base

echo "📋 COPIARE I FILE MANCANTI"
echo "=========================="

# 1. Copia server.js nel backend
echo "Copia il contenuto dell'artifact 'Backend Completo - server.js' in:"
echo "→ backend/server.js"

# 2. Copia script inizializzazione database
echo "Copia il contenuto dell'artifact 'Script Inizializzazione Database' in:"
echo "→ backend/scripts/init-db.js"

# 3. Copia i servizi API
echo "Crea le cartelle e copia i contenuti:"
echo "→ frontend/src/services/apiService.js"
echo "→ frontend/src/hooks/useRoutines.js" 
echo "→ frontend/src/hooks/useStats.js"
echo "→ frontend/src/utils/dateUtils.js"

# 4. Copia il componente principale
echo "Copia il contenuto dell'artifact 'FitnessCalendar - Versione con API Backend' in:"
echo "→ frontend/src/components/FitnessCalendar.js"

# 5. Aggiorna App.js
echo "Copia il contenuto dell'artifact 'App.js e configurazione frontend completa' in:"
echo "→ frontend/src/App.js"

echo ""
echo "🔧 COMANDI PER CREARE I FILE MANCANTI"
echo "===================================="

# Esegui dalla root del progetto fitness-calendar

# Backend files
cat << 'EOF' > backend/server.js
// Copia qui il contenuto di 'Backend Completo - server.js'
EOF

cat << 'EOF' > backend/scripts/init-db.js
// Copia qui il contenuto di 'Script Inizializzazione Database'  
EOF

# Frontend directories
mkdir -p frontend/src/{components,services,hooks,utils}

cat << 'EOF' > frontend/src/services/apiService.js
// Copia qui la parte apiService.js dall'artifact 'Servizi API e Hooks React'
EOF

cat << 'EOF' > frontend/src/hooks/useRoutines.js
// Copia qui la parte useRoutines.js dall'artifact 'Servizi API e Hooks React'
EOF

cat << 'EOF' > frontend/src/hooks/useStats.js
// Copia qui la parte useStats.js dall'artifact 'Servizi API e Hooks React'
EOF

cat << 'EOF' > frontend/src/utils/dateUtils.js
// Copia qui la parte dateUtils.js dall'artifact 'Servizi API e Hooks React'
EOF

cat << 'EOF' > frontend/src/components/FitnessCalendar.js
// Copia qui il contenuto di 'FitnessCalendar - Versione con API Backend'
EOF

cat << 'EOF' > frontend/src/App.js
// Copia qui la parte App.js dall'artifact 'App.js e configurazione frontend completa'
EOF

echo "✅ File template creati!"

echo ""
echo "🏃‍♂️ AVVIO SVILUPPO"
echo "=================="

# Dalla root del progetto fitness-calendar:

# 1. Inizializza database
cd backend
npm run init-db

# 2. Testa backend
npm run dev &
BACKEND_PID=$!
sleep 3

# Test API
curl http://localhost:5000/api/health
kill $BACKEND_PID

# 3. Testa frontend (in altra finestra terminale)
cd ../frontend  
npm start

# 4. O usa lo script automatico
cd ..
chmod +x scripts/dev.sh
./scripts/dev.sh

echo ""
echo "🎯 CHECKLIST FINALE"
echo "=================="
echo "□ Node.js >= 16.x installato"
echo "□ SQLite3 installato"
echo "□ Tutti i file copiati dagli artifacts"
echo "□ Database inizializzato (backend/fitness.db esiste)"
echo "□ Backend risponde su localhost:5000/api/health"
echo "□ Frontend si carica su localhost:3000"
echo "□ Calendario mostra dati di esempio"
echo "□ Modal routine si apre e chiude correttamente"
echo "□ Creazione, modifica, eliminazione routine funzionano"

echo ""
echo "🐛 TROUBLESHOOTING"
echo "=================="
echo ""
echo "❌ Errore 'sqlite3 not found':"
echo "   sudo dnf install sqlite sqlite-devel"
echo "   cd backend && npm rebuild sqlite3"
echo ""
echo "❌ Errore CORS:"
echo "   Verifica che backend/.env abbia CORS_ORIGIN=http://localhost:3000"
echo ""
echo "❌ Database vuoto:"
echo "   cd backend && npm run reset-db"
echo ""
echo "❌ Frontend non si connette:"
echo "   Verifica che frontend/.env abbia REACT_APP_API_URL=http://localhost:5000/api"
echo ""
echo "❌ Errore Tailwind:"
echo "   cd frontend && npm install -D tailwindcss postcss autoprefixer"
echo "   npx tailwindcss init -p"
echo ""
echo "❌ Port già in uso:"
echo "   killall node"
echo "   pkill -f 'react-scripts start'"

echo ""
echo "📚 COMANDI UTILI"
echo "==============="
echo ""
echo "# Sviluppo completo"
echo "./scripts/dev.sh"
echo ""
echo "# Solo backend"  
echo "cd backend && npm run dev"
echo ""
echo "# Solo frontend"
echo "cd frontend && npm start"
echo ""
echo "# Reset database"
echo "cd backend && npm run reset-db"
echo ""
echo "# Build produzione"
echo "./scripts/build.sh"
echo ""
echo "# Health check"
echo "curl http://localhost:5000/api/health"
echo ""
echo "# Logs realtime"
echo "tail -f logs/backend.log"
echo "tail -f logs/frontend.log"
echo ""
echo "# Lista routine via API"
echo "curl http://localhost:5000/api/routines/2025/1"

echo ""
echo "🎉 SETUP COMPLETATO!"
echo "==================="
echo ""
echo "Il tuo Fitness Calendar è pronto!"
echo "Apri http://localhost:3000 per iniziare!"