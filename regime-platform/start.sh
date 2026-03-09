#!/bin/bash
# ─── Regime Platform Startup Script ─────────────────────────────
echo ""
echo "╔═══════════════════════════════════════════════════╗"
echo "║   Regime-Aware Strategy Intelligence Platform    ║"
echo "╚═══════════════════════════════════════════════════╝"
echo ""

# Install backend deps
echo "📦 Installing backend dependencies..."
cd backend && npm install --silent
cd ..

# Install frontend deps
echo "📦 Installing frontend dependencies..."
cd frontend && npm install --silent
cd ..

echo ""
echo "🚀 Starting servers..."
echo "   Backend  → http://localhost:4000"
echo "   Frontend → http://localhost:3000"
echo ""

# Start both in parallel
(cd backend && npm run dev) &
(cd frontend && npm run dev) &

wait
