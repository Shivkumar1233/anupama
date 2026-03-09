import { Router, Request, Response } from 'express';
import { store } from '../db/store';
import { runBacktest } from '../modules/backtesting/engine';
import { BacktestConfig } from '../types';

export const backtestRouter = Router();

backtestRouter.get('/', (_req: Request, res: Response) => {
  res.json(store.getAllBacktests());
});

backtestRouter.get('/:id', (req: Request, res: Response) => {
  const b = store.getBacktest(req.params.id);
  if (!b) return res.status(404).json({ error: 'Backtest not found' });
  res.json(b);
});

backtestRouter.get('/strategy/:strategyId', (req: Request, res: Response) => {
  res.json(store.getBacktestsByStrategy(req.params.strategyId));
});

backtestRouter.post('/run', async (req: Request, res: Response) => {
  const config: BacktestConfig = req.body;

  if (!config.strategyId) return res.status(400).json({ error: 'strategyId is required' });

  const strategy = store.getStrategy(config.strategyId);
  if (!strategy) return res.status(404).json({ error: 'Strategy not found' });

  // Defaults
  config.slippageBps = config.slippageBps ?? 5;
  config.commissionBps = config.commissionBps ?? 10;
  config.initialCapital = config.initialCapital ?? 100000;
  config.walkForwardWindows = config.walkForwardWindows ?? 4;
  config.monteCarloRuns = config.monteCarloRuns ?? 100;
  config.symbol = config.symbol ?? 'SIM';
  config.startDate = config.startDate ?? '2020-01-01';
  config.endDate = config.endDate ?? '2024-12-31';

  try {
    const result = await runBacktest(config, strategy);
    store.saveBacktest(result);
    res.status(201).json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});
