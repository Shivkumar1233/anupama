import { Router, Request, Response } from 'express';
import { store } from '../db/store';
import { detectRegimes } from '../modules/regime/detector';
import { generatePriceSeries } from '../utils/marketData';

export const regimeRouter = Router();

regimeRouter.get('/detect', (req: Request, res: Response) => {
  const { symbol = 'SIM', startDate = '2022-01-01', endDate = '2024-12-31' } = req.query as any;
  const seed = symbol.split('').reduce((a: number, c: string) => a + c.charCodeAt(0), 0);
  const data = generatePriceSeries(symbol, startDate, endDate, seed);
  const segments = detectRegimes(data, 20);
  // Downsample price for chart
  const priceChart = data.filter((_, i) => i % 3 === 0).map(d => ({ date: d.date, close: d.close }));
  res.json({ segments, priceChart, totalBars: data.length });
});
