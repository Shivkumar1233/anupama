import { Router, Request, Response } from 'express';
import { store } from '../db/store';
import { generateAlerts } from '../modules/monitoring/alerts';
import { detectRegimes } from '../modules/regime/detector';
import { generatePriceSeries } from '../utils/marketData';

export const statisticsRouter = Router();

statisticsRouter.get('/backtest/:id', (req: Request, res: Response) => {
  const b = store.getBacktest(req.params.id);
  if (!b) return res.status(404).json({ error: 'Backtest not found' });
  res.json(b.stats);
});

// ─── Monitoring ───────────────────────────────────────────────────
export const monitoringRouter = Router();

monitoringRouter.get('/alerts', (req: Request, res: Response) => {
  res.json(store.getAllAlerts());
});

monitoringRouter.post('/generate', (_req: Request, res: Response) => {
  const patterns = store.getAllPatterns();
  // Detect current regime from latest data
  const data = generatePriceSeries('SIM', '2023-01-01', '2024-12-31', 42);
  const segments = detectRegimes(data, 20);
  const currentRegime = segments.length > 0 ? segments[segments.length - 1].label : 'consolidation';

  const alerts = generateAlerts(patterns, currentRegime);
  alerts.forEach(a => store.saveAlert(a));
  res.json({ generated: alerts.length, currentRegime, alerts });
});

monitoringRouter.patch('/alerts/:id/acknowledge', (req: Request, res: Response) => {
  const ok = store.acknowledgeAlert(req.params.id);
  if (!ok) return res.status(404).json({ error: 'Alert not found' });
  res.json({ success: true });
});
