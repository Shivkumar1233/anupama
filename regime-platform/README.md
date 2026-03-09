# Regime-Aware Strategy Simulation & Pattern Intelligence Platform

A modular, research-grade financial strategy simulation and pattern intelligence platform.

---

## Project Structure

```
regime-platform/
├── backend/          # Node.js + Express + TypeScript API
│   └── src/
│       ├── modules/  # Core engines (strategy, backtest, regime, patterns, stats, monitoring)
│       ├── routes/   # REST API endpoints
│       ├── db/       # In-memory data store (production: PostgreSQL)
│       ├── types/    # Shared TypeScript types
│       └── utils/    # Market data generation, indicators
├── frontend/         # React + Vite + TypeScript UI
│   └── src/
│       ├── pages/    # Dashboard, Strategy, Backtest, Regime, Patterns, Monitoring
│       └── api/      # Axios API client
└── ml/               # Python ML service (optional)
    ├── ml_service.py # Pattern clustering, similarity, regime classification
    └── requirements.txt
```

---

## Prerequisites

- **Node.js** v18+
- **npm** v9+
- **Python 3.9+** (optional, for ML service)

---

## Quick Start

### 1. Backend

```bash
cd backend
npm install
npm run dev
# Runs on http://localhost:4000
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
# Runs on http://localhost:3000
```

### 3. ML Service (Optional)

```bash
cd ml
pip install -r requirements.txt
python ml_service.py
# Runs on http://localhost:5001
```

---

## Usage Guide

### Step 1 — Build a Strategy
- Go to **Strategy Builder**
- Choose from 3 preset strategies or create your own
- Define entry/exit rules using indicators: SMA20, SMA50, RSI14, BB bands, Price
- Set risk configuration: stop loss, take profit, position size

### Step 2 — Run a Backtest
- Go to **Backtesting Engine**
- Select your strategy, symbol, date range
- Configure slippage and commission
- Click **Run Backtest**
- Review: equity curve, drawdown, regime breakdown, statistical metrics

### Step 3 — Detect Regimes
- Go to **Regime Detector**
- Select a symbol and date range
- Click **Detect Regimes**
- View regime segments overlaid on price chart

### Step 4 — Explore Patterns
- After running backtests, go to **Pattern Library**
- Patterns are auto-extracted from trades per regime
- View edge states: Emerging → Validated → Weakening → Retired
- Click any pattern to see feature profile and similar patterns

### Step 5 — Monitor Alerts
- Go to **Monitoring**
- Click **Generate Alerts** to scan all patterns
- Review: pattern matches, regime changes, edge decays
- Acknowledge processed alerts

---

## Core Modules

| Module | Description |
|--------|-------------|
| Strategy Engine | DSL-based rule builder, complexity scoring |
| Backtesting Engine | Walk-forward simulation, slippage/commission, stop loss/take profit |
| Statistical Layer | Sharpe, Sortino, Calmar, Deflated Sharpe, PBO, confidence intervals |
| Regime Detector | Volatility clustering, trend/MR classification, structural break detection |
| Pattern Extractor | Trade-level feature extraction, regime tagging, edge state lifecycle |
| Pattern Library | Queryable persistent store, cosine similarity search |
| Monitoring | Alert generation, regime compatibility checks, edge decay tracking |
| ML Service (Python) | K-means clustering, pattern ranking, vector similarity |

---

## API Endpoints

```
GET  /api/health
GET  /api/strategy          — List all strategies
POST /api/strategy          — Create strategy
GET  /api/backtest          — List all backtests
POST /api/backtest/run      — Run backtest
GET  /api/regime/detect     — Detect regimes for symbol
GET  /api/pattern           — List patterns (filterable)
GET  /api/pattern/:id/similar — Find similar patterns
GET  /api/monitoring/alerts — Get alerts
POST /api/monitoring/generate — Scan and generate alerts
PATCH /api/monitoring/alerts/:id/acknowledge
```

---

## Architecture Notes

- **No database required** for MVP: all data stored in-memory
- Synthetic price data generated deterministically per symbol + seed
- ML service is fully optional — backend handles similarity without it
- Designed for extension: swap in-memory store for PostgreSQL, add real data feeds

---

## Future Extensions
- Real market data ingestion (Alpha Vantage, Polygon.io)
- PostgreSQL + pgvector persistence
- Reinforcement learning agents
- Portfolio-level regime optimization
- Walk-forward optimization with parameter sweeps
