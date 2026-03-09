import { Router, Request, Response } from 'express';
import { store } from '../db/store';

export const statisticsRouter = Router();

statisticsRouter.get('/backtest/:id', (req: Request, res: Response) => {
  const b = store.getBacktest(req.params.id);
  if (!b) return res.status(404).json({ error: 'Backtest not found' });
  res.json(b.stats);
});

statisticsRouter.get('/summary', (_req: Request, res: Response) => {
  const backtests = store.getAllBacktests();
  if (backtests.length === 0) return res.json({ message: 'No backtests found', summary: [] });

  const summary = backtests.map(b => ({
    backtestId: b.id,
    strategyId: b.strategyId,
    symbol: b.config.symbol,
    period: `${b.config.startDate} → ${b.config.endDate}`,
    sharpeRatio: b.stats.sharpeRatio,
    sortinoRatio: b.stats.sortinoRatio,
    calmarRatio: b.stats.calmarRatio,
    maxDrawdown: b.stats.maxDrawdown,
    winRate: b.stats.winRate,
    expectancy: b.stats.expectancy,
    totalTrades: b.stats.totalTrades,
    profitFactor: b.stats.profitFactor,
    deflatedSharpe: b.stats.deflatedSharpe,
    probabilityOfOverfitting: b.stats.probabilityOfOverfitting,
    runAt: b.runAt,
  }));

  res.json({ count: summary.length, summary });
});

statisticsRouter.get('/backtest/:id/monthly', (req: Request, res: Response) => {
  const b = store.getBacktest(req.params.id);
  if (!b) return res.status(404).json({ error: 'Backtest not found' });
  res.json(b.stats.monthlyReturns);
});

statisticsRouter.get('/backtest/:id/rolling-sharpe', (req: Request, res: Response) => {
  const b = store.getBacktest(req.params.id);
  if (!b) return res.status(404).json({ error: 'Backtest not found' });
  res.json(b.stats.rollingSharpe);
});

statisticsRouter.get('/backtest/:id/confidence-intervals', (req: Request, res: Response) => {
  const b = store.getBacktest(req.params.id);
  if (!b) return res.status(404).json({ error: 'Backtest not found' });
  res.json(b.stats.confidenceInterval);
});