# ============================================
# SCRIPT VERIFICA RAPIDA
# ============================================

# scripts/quick-test.sh
#!/bin/bash

echo "🧪 Quick Test Fitness Calendar"
echo "==============================="

# Test 1: Struttura file
echo "📁 Verifica struttura file..."
REQUIRED_FILES=(
    "backend/package.json"
    "backend/server.js" 
    "backend/scripts/init-db.js"
    "frontend/package.json"
    "frontend/src/App.js"
    "frontend/src/components/FitnessCalendar.js"
    "frontend/src/services/apiService.js"
    "scripts/dev.sh"
)

for file in "${REQUIRED_FILES[@]}"; do
    if [[ -f "$file" ]]; then
        echo "✅ $file"
    else
        echo "❌ $file - MANCANTE!"
    fi
done

# Test 2: Dipendenze
echo ""
echo "📦 Verifica dipendenze..."

cd backend
if npm list express sqlite3 cors >/dev/null 2>&1; then
    echo "✅ Backend dependencies OK"
else
    echo "❌ Backend dependencies mancanti"
    echo "   Esegui: cd backend && npm install"
fi

cd ../frontend
if npm list react lucide-react >/dev/null 2>&1; then
    echo "✅ Frontend dependencies OK"  
else
    echo "❌ Frontend dependencies mancanti"
    echo "   Esegui: cd frontend && npm install"
fi

cd ..

# Test 3: Database
echo ""
echo "🗄️ Verifica database..."
if [[ -f "backend/fitness.db" ]]; then
    echo "✅ Database file exists"
    
    # Test query
    cd backend
    if echo "SELECT COUNT(*) FROM routines;" | sqlite3 fitness.db >/dev/null 2>&1; then
        ROWS=$(echo "SELECT COUNT(*) FROM routines;" | sqlite3 fitness.db)
        echo "✅ Database query OK - $ROWS routine trovate"
    else
        echo "❌ Database corrotto"
        echo "   Esegui: npm run reset-db"
    fi
    cd ..
else
    echo "❌ Database non trovato"
    echo "   Esegui: cd backend && npm run init-db"
fi

echo ""
echo "🚀 Per avviare: ./scripts/dev.sh"