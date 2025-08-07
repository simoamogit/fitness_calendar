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
