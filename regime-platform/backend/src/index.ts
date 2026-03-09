import express from 'express';
import cors from 'cors';
import { strategyRouter } from './routes/strategy';
import { backtestRouter } from './routes/backtest';
import { regimeRouter } from './routes/regime';
import { patternRouter } from './routes/pattern';
import { monitoringRouter } from './routes/monitoring';
import { statisticsRouter } from './routes/statistics';

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/strategy', strategyRouter);
app.use('/api/backtest', backtestRouter);
app.use('/api/regime', regimeRouter);
app.use('/api/pattern', patternRouter);
app.use('/api/monitoring', monitoringRouter);
app.use('/api/statistics', statisticsRouter);

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`🚀 Regime Platform Backend running on port ${PORT}`);
});

export default app;
