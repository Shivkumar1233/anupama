import { Router, Request, Response } from 'express';
import { store } from '../db/store';
import { createStrategy, validateStrategy, PRESET_STRATEGIES } from '../modules/strategy/engine';
import { v4 as uuidv4 } from 'uuid';

export const strategyRouter = Router();

// Seed preset strategies on first load
let seeded = false;
function seedPresets() {
  if (seeded) return;
  seeded = true;
  PRESET_STRATEGIES.forEach(preset => {
    const s = createStrategy(preset);
    store.saveStrategy(s);
  });
}

strategyRouter.get('/', (_req: Request, res: Response) => {
  seedPresets();
  res.json(store.getAllStrategies());
});

strategyRouter.get('/:id', (req: Request, res: Response) => {
  const s = store.getStrategy(req.params.id);
  if (!s) return res.status(404).json({ error: 'Strategy not found' });
  res.json(s);
});

strategyRouter.post('/', (req: Request, res: Response) => {
  const errors = validateStrategy(req.body);
  if (errors.length > 0) return res.status(400).json({ errors });
  const strategy = createStrategy(req.body);
  store.saveStrategy(strategy);
  res.status(201).json(strategy);
});

strategyRouter.put('/:id', (req: Request, res: Response) => {
  const existing = store.getStrategy(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Strategy not found' });
  const errors = validateStrategy(req.body);
  if (errors.length > 0) return res.status(400).json({ errors });
  const updated = { ...existing, ...req.body, id: existing.id };
  store.saveStrategy(updated);
  res.json(updated);
});

strategyRouter.delete('/:id', (req: Request, res: Response) => {
  const deleted = store.deleteStrategy(req.params.id);
  if (!deleted) return res.status(404).json({ error: 'Strategy not found' });
  res.json({ success: true });
});
