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
