# scripts/health-check.sh - Verifica stato servizi
#!/bin/bash

echo "🔍 Health Check Fitness Calendar"
echo "================================"

# Test Backend
if curl -s http://localhost:5000/api/health | grep -q "OK"; then
    echo "✅ Backend: Attivo"
    # Mostra statistiche
    curl -s http://localhost:5000/api/health | python3 -m json.tool
else
    echo "❌ Backend: Non raggiungibile"
fi

echo ""

# Test Frontend
if curl -s http://localhost:3000 > /dev/null; then
    echo "✅ Frontend: Attivo"
else
    echo "❌ Frontend: Non raggiungibile"  
fi

# Test Database
echo ""
echo "🗄️ Database Status:"
cd backend 2>/dev/null && node -e "
const sqlite3 = require('sqlite3');
const db = new sqlite3.Database('fitness.db');
db.get('SELECT COUNT(*) as count FROM routines', (err, row) => {
  if (err) { 
    console.log('❌ Database Error:', err.message);
  } else {
    console.log('✅ Database OK -', row.count, 'routine stored');
  }
  db.close();
});
" || echo "❌ Impossibile accedere al database"