#!/bin/bash
# run_backend.sh — Sets up and starts the FastAPI backend

set -e
echo "🎮 GameRecs Backend Setup"
echo "========================="

cd "$(dirname "$0")/backend"

# Create venv if it doesn't exist
if [ ! -d "venv" ]; then
  echo "📦 Creating virtual environment..."
  python3 -m venv venv
fi

# Activate venv
source venv/bin/activate

# Install dependencies
echo "📥 Installing dependencies..."
pip install -r requirements.txt -q

# Start server
echo ""
echo "✅ Starting FastAPI on http://localhost:8000"
echo "📚 API docs: http://localhost:8000/docs"
echo ""
uvicorn main:app --reload --port 8000
