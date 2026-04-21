#!/bin/bash
# run_frontend.sh — Sets up and starts the React frontend

set -e
echo "🎮 GameRecs Frontend Setup"
echo "=========================="

cd "$(dirname "$0")/frontend"

# Install node modules
echo "📥 Installing npm dependencies..."
npm install

# Install Tailwind if not already present
if ! npx tailwindcss --version &>/dev/null 2>&1; then
  echo "📦 Installing Tailwind CSS..."
  npm install -D tailwindcss postcss autoprefixer
  npx tailwindcss init -p
fi

# Start dev server
echo ""
echo "✅ Starting React on http://localhost:3000"
echo ""
npm start
