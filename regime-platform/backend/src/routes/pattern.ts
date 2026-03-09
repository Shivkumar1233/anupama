import { Router, Request, Response } from 'express';
import { store } from '../db/store';
import { computeSimilarity } from '../modules/patterns/extractor';

export const patternRouter = Router();

patternRouter.get('/', (req: Request, res: Response) => {
  const { regime, edgeState } = req.query as any;
  let patterns = store.getAllPatterns();
  if (regime) patterns = patterns.filter(p => p.regime === regime);
  if (edgeState) patterns = patterns.filter(p => p.edgeState === edgeState);
  res.json(patterns);
});

patternRouter.get('/:id', (req: Request, res: Response) => {
  const p = store.getPattern(req.params.id);
  if (!p) return res.status(404).json({ error: 'Pattern not found' });
  res.json(p);
});

patternRouter.get('/:id/similar', (req: Request, res: Response) => {
  const query = store.getPattern(req.params.id);
  if (!query) return res.status(404).json({ error: 'Pattern not found' });
  const all = store.getAllPatterns();
  const similar = all
    .filter(p => p.id !== query.id)
    .map(p => ({ patternId: p.id, similarity: computeSimilarity(query.vector, p.vector), pattern: p }))
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, 5);
  res.json(similar);
});
