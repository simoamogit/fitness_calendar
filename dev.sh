# scripts/dev.sh - Script di sviluppo con logs colorati
#!/bin/bash

echo "🚀 Avviando Fitness Calendar..."

# Colori
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m'

cleanup() {
    echo ""
    echo -e "${YELLOW}🔄 Chiudendo servizi...${NC}"
    kill $BACKEND_PID $FRONTEND_PID 2>/dev/null
    exit 0
}

trap cleanup SIGINT

# Verifica che siamo nella directory corretta
if [[ ! -d "backend" ]] || [[ ! -d "frontend" ]]; then
    echo "❌ Errore: eseguire dalla root del progetto fitness-calendar"
    exit 1
fi

# Test connessione database
echo -e "${BLUE}🗄️  Testando database...${NC}"
cd backend
if node -e "
const sqlite3 = require('sqlite3');
const db = new sqlite3.Database('fitness.db');
db.get('SELECT COUNT(*) as count FROM routines', (err, row) => {
  if (err) { console.error('❌ Errore DB:', err.message); process.exit(1); }
  console.log('✅ Database OK -', row.count, 'routine trovate');
  db.close();
});
"; then
    echo -e "${GREEN}✅ Database funzionante${NC}"
else
    echo "⚠️  Inizializzo database..."
    npm run init-db
fi

# Avvia backend
echo -e "${BLUE}🔧 Avviando backend su porta 5000...${NC}"
npm run dev > ../logs/backend.log 2>&1 &
BACKEND_PID=$!

# Aspetta backend
sleep 4

# Test API
if curl -s http://localhost:5000/api/health > /dev/null; then
    echo -e "${GREEN}✅ Backend attivo${NC}"
else
    echo "❌ Backend non risponde"
    exit 1
fi

# Avvia frontend  
echo -e "${BLUE}🎨 Avviando frontend su porta 3000...${NC}"
cd ../frontend
BROWSER=none npm start > ../logs/frontend.log 2>&1 &
FRONTEND_PID=$!

# Crea directory logs se non esiste
mkdir -p ../logs

echo ""
echo -e "${GREEN}✅ SERVIZI ATTIVI!${NC}"
echo "===================="
echo -e "🔗 Backend:     ${BLUE}http://localhost:5000${NC}"
echo -e "🌐 Frontend:    ${BLUE}http://localhost:3000${NC}"
echo -e "📊 Health API:  ${BLUE}http://localhost:5000/api/health${NC}"
echo -e "📝 Logs:        ${YELLOW}logs/backend.log | logs/frontend.log${NC}"
echo ""
echo -e "${YELLOW}Premi CTRL+C per fermare tutti i servizi${NC}"

# Mantieni in esecuzione
wait $BACKEND_PID $FRONTEND_PID

# ================================