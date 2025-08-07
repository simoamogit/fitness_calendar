#!/bin/bash
# scripts/setup.sh - Script completo di setup

echo "🚀 SETUP FITNESS CALENDAR - FEDORA WORKSTATION"
echo "================================================"

# Colori per output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Funzione per stampare con colori
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Controlla se il comando esiste
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Verifica prerequisiti
print_status "Verificando prerequisiti..."

if ! command_exists node; then
    print_error "Node.js non trovato. Installazione in corso..."
    sudo dnf install -y nodejs npm
fi

if ! command_exists sqlite3; then
    print_error "SQLite3 non trovato. Installazione in corso..."
    sudo dnf install -y sqlite
fi

if ! command_exists git; then
    print_error "Git non trovato. Installazione in corso..."
    sudo dnf install -y git
fi

print_success "Prerequisiti verificati!"

# Versioni
NODE_VERSION=$(node --version)
NPM_VERSION=$(npm --version)
print_status "Node.js: $NODE_VERSION"
print_status "NPM: $NPM_VERSION"

# Crea struttura progetto
print_status "Creando struttura del progetto..."

# Se siamo già nella cartella fitness-calendar, non la ricreiamo
if [[ ! "$(basename "$PWD")" == "fitness-calendar" ]]; then
    mkdir -p fitness-calendar
    cd fitness-calendar
fi

mkdir -p backend/scripts
mkdir -p frontend
mkdir -p scripts

print_success "Struttura creata!"

# Setup Backend
print_status "Configurando backend..."
cd backend

# Crea package.json se non esiste
if [[ ! -f package.json ]]; then
    cat > package.json << 'EOF'
{
  "name": "fitness-calendar-backend",
  "version": "1.0.0",
  "description": "Backend API per il Calendario Fitness",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js",
    "init-db": "node scripts/init-db.js",
    "reset-db": "rm -f fitness.db && node scripts/init-db.js",
    "test": "echo \"No tests yet\" && exit 0"
  },
  "keywords": ["fitness", "calendar", "workout", "sqlite", "express"],
  "author": "Your Name",
  "license": "MIT",
  "dependencies": {
    "express": "^4.18.2",
    "sqlite3": "^5.1.6",
    "cors": "^2.8.5",
    "dotenv": "^16.3.1"
  },
  "devDependencies": {
    "nodemon": "^3.0.1"
  },
  "engines": {
    "node": ">=16.0.0",
    "npm": ">=8.0.0"
  }
}
EOF
    print_success "package.json backend creato"
fi

# Crea .env se non esiste
if [[ ! -f .env ]]; then
    cat > .env << 'EOF'
PORT=5000
NODE_ENV=development
DB_PATH=./fitness.db
CORS_ORIGIN=http://localhost:3000
EOF
    print_success ".env backend creato"
fi

# Installa dipendenze backend
print_status "Installando dipendenze backend..."
npm install
print_success "Dipendenze backend installate!"

cd ..

# Setup Frontend (solo se non esiste già)
if [[ ! -d "frontend/src" ]]; then
    print_status "Creando app React..."
    npx create-react-app frontend
fi

cd frontend

# Installa dipendenze aggiuntive
print_status "Installando dipendenze frontend..."
npm install lucide-react
npm install -D tailwindcss postcss autoprefixer
print_success "Dipendenze frontend installate!"

# Configura Tailwind se non esiste
if [[ ! -f tailwind.config.js ]]; then
    npx tailwindcss init -p
    
    # Sovrascrivi configurazione Tailwind
    cat > tailwind.config.js << 'EOF'
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eff6ff',
          500: '#3b82f6',
          600: '#2563eb',
        }
      }
    },
  },
  plugins: [],
}
EOF
    print_success "Tailwind configurato!"
fi

# Crea .env frontend se non esiste
if [[ ! -f .env ]]; then
    cat > .env << 'EOF'
REACT_APP_API_URL=http://localhost:5000/api
GENERATE_SOURCEMAP=false
BROWSER=none
EOF
    print_success ".env frontend creato"
fi

# Aggiorna src/index.css
cat > src/index.css << 'EOF'
@tailwind base;
@tailwind components;
@tailwind utilities;

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
    'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
    sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

::-webkit-scrollbar {
  width: 8px;
}

::-webkit-scrollbar-track {
  background: #f1f5f9;
}

::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-fadeIn {
  animation: fadeIn 0.3s ease-out;
}
EOF
print_success "CSS configurato!"

# Crea cartelle per servizi e hooks
mkdir -p src/components src/services src/hooks src/utils

cd ..

# Inizializza database
print_status "Inizializzando database..."
cd backend
npm run init-db
print_success "Database inizializzato con dati di esempio!"

cd ..

# Crea script di sviluppo
print_status "Creando script di sviluppo..."

cat > scripts/dev.sh << 'EOF'
#!/bin/bash
# Script per avviare l'ambiente di sviluppo

echo "🚀 Avviando Fitness Calendar in modalità sviluppo..."

# Funzione per gestire la chiusura
cleanup() {
    echo ""
    echo "🔄 Chiudendo servizi..."
    kill $BACKEND_PID $FRONTEND_PID 2>/dev/null
    exit 0
}

# Gestisce CTRL+C
trap cleanup SIGINT

# Avvia backend in background
echo "🔧 Avviando backend..."
cd backend
npm run dev &
BACKEND_PID=$!

# Aspetta che il backend si avvii
sleep 3

# Avvia frontend in background
echo "🎨 Avviando frontend..."
cd ../frontend
npm start &
FRONTEND_PID=$!

echo ""
echo "✅ Servizi avviati!"
echo "🔗 Backend: http://localhost:5000"
echo "🌐 Frontend: http://localhost:3000"
echo "📊 Health check: http://localhost:5000/api/health"
echo ""
echo "Premi CTRL+C per fermare tutti i servizi"

# Mantieni lo script in esecuzione
wait $BACKEND_PID $FRONTEND_PID
EOF

chmod +x scripts/dev.sh
print_success "Script di sviluppo creato!"

# Crea script di build
cat > scripts/build.sh << 'EOF'
#!/bin/bash
# Script per il build di produzione

echo "🏗️ Build di produzione..."

# Build frontend
echo "📦 Building frontend..."
cd frontend
npm run build
echo "✅ Frontend buildato!"

# Copia build nella cartella backend per servire file statici
echo "📋 Copiando file statici nel backend..."
cp -r build ../backend/public
echo "✅ File copiati!"

cd ..
echo "🎉 Build completato!"
echo "Per avviare in produzione: cd backend && npm start"
EOF

chmod +x scripts/build.sh
print_success "Script di build creato!"

# Crea README.md principale
cat > README.md << 'EOF'
# 🏋️ Fitness Calendar

Applicazione web per tracciare e gestire le routine di allenamento con calendario interattivo.

## ✨ Caratteristiche

- 📅 Calendario mensile interattivo
- 💪 Routine di allenamento complete (cardio, forza, flessibilità, sport)
- 📊 Tracciamento progressi con statistiche
- 🗄️ Database SQLite per persistenza dati
- 🎨 UI moderna e responsiva con Tailwind CSS
- 🚀 API REST con Express.js

## 🛠️ Tecnologie

- **Frontend**: React, Tailwind CSS, Lucide Icons
- **Backend**: Node.js, Express.js, SQLite3
- **Database**: SQLite
- **Sviluppo**: Nodemon, Create React App

## 🚀 Avvio Rapido

### Prerequisiti
```bash
# Su Fedora Workstation
sudo dnf install nodejs npm sqlite git
```

### Installazione
```bash
# Clona o crea il progetto
mkdir fitness-calendar && cd fitness-calendar

# Esegui setup automatico
./scripts/setup.sh

# Avvia in modalità sviluppo
./scripts/dev.sh
```

### Accesso
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **Health Check**: http://localhost:5000/api/health

## 📁 Struttura Progetto

```
fitness-calendar/
├── backend/                 # API Express.js
│   ├── server.js           # Server principale
│   ├── scripts/init-db.js  # Inizializzazione DB
│   ├── fitness.db          # Database SQLite
│   └── package.json
├── frontend/               # App React
│   ├── src/
│   │   ├── components/     # Componenti React
│   │   ├── services/       # API calls
│   │   ├── hooks/          # Custom hooks
│   │   └── utils/          # Utilità
│   └── package.json
└── scripts/               # Script di automazione
    ├── setup.sh          # Setup completo
    ├── dev.sh           # Avvio sviluppo
    └── build.sh         # Build produzione
```

## 🗄️ Database

Il database SQLite contiene:

- **routines**: Routine di allenamento complete
- **user_stats**: Statistiche utente (futuro)

### Campi Routine
- Titolo, Descrizione, Tipo allenamento
- Durata, Intensità, Serie, Ripetizioni
- Peso, Distanza, Calorie
- Note, Stato completamento

## 🔧 Comandi Utili

```bash
# Sviluppo
./scripts/dev.sh              # Avvia dev server

# Database
cd backend
npm run init-db              # Inizializza DB
npm run reset-db             # Reset completo DB

# Build
./scripts/build.sh           # Build produzione

# Backend standalone
cd backend
npm run dev                  # Solo backend
npm start                   # Produzione

# Frontend standalone  
cd frontend
npm start                   # Solo frontend
npm run build              # Build frontend
```

## 📡 API Endpoints

- `GET /api/health` - Health check
- `GET /api/routines/:year/:month` - Routine mensili
- `POST /api/routines` - Crea routine
- `PATCH /api/routines/:id/toggle` - Toggle completamento
- `DELETE /api/routines/:id` - Elimina routine
- `GET /api/stats/:year/:month` - Statistiche mensili

## 🎯 Sviluppo Futuro

- [ ] Statistiche avanzate e grafici
- [ ] Esportazione PDF
- [ ] Sincronizzazione cloud
- [ ] App mobile (React Native)
- [ ] Template routine predefinite
- [ ] Sistema notifiche
- [ ] Dark mode

## 📝 Licenza

MIT License - vedi LICENSE file

---

Creato con ❤️ per il fitness e la tecnologia
EOF

print_success "README.md creato!"

# Crea .gitignore principale
cat > .gitignore << 'EOF'
# Dependencies
node_modules/
*/node_modules/

# Database
backend/fitness.db
backend/*.db
*.sqlite
*.sqlite3

# Environment files
.env
.env.local
.env.development.local
.env.test.local
.env.production.local

# Build outputs
backend/public/
frontend/build/
dist/

# Logs
npm-debug.log*
yarn-debug.log*
yarn-error.log*
lerna-debug.log*

# OS generated files
.DS_Store
.DS_Store?
._*
.Spotlight-V100
.Trashes
ehthumbs.db
Thumbs.db

# IDE
.vscode/
.idea/
*.swp
*.swo
*~

# Temporary files
*.tmp
*.temp

# Coverage
coverage/

# Runtime data
pids
*.pid
*.seed
*.pid.lock

# Optional npm cache directory
.npm

# Optional REPL history
.node_repl_history
EOF

print_success ".gitignore creato!"

# Summary
echo ""
echo "🎉 SETUP COMPLETATO CON SUCCESSO!"
echo "=================================="
echo ""
print_success "✅ Backend configurato con database SQLite"
print_success "✅ Frontend React con Tailwind CSS"
print_success "✅ Script di automazione pronti"
print_success "✅ Database inizializzato con dati di esempio"
echo ""
print_status "📋 PROSSIMI PASSI:"
echo "1. Copia i file dei componenti dagli artifacts forniti"
echo "2. Avvia l'ambiente di sviluppo: ./scripts/dev.sh"
echo "3. Apri http://localhost:3000 nel browser"
echo ""
print_status "🔧 COMANDI UTILI:"
echo "• ./scripts/dev.sh        - Avvia sviluppo"
echo "• ./scripts/build.sh      - Build produzione"
echo "• backend/npm run reset-db - Reset database"
echo ""
print_warning "⚠️  Ricorda di copiare i file dei componenti React dagli artifacts!"

# ================================