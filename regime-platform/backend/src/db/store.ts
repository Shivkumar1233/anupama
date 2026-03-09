import { Strategy, BacktestResult, ExtractedPattern, MonitoringAlert } from '../types';

// ─── In-Memory Store ──────────────────────────────────────────────
// In production this would be PostgreSQL + vector DB
class DataStore {
  private strategies: Map<string, Strategy> = new Map();
  private backtests: Map<string, BacktestResult> = new Map();
  private patterns: Map<string, ExtractedPattern> = new Map();
  private alerts: Map<string, MonitoringAlert> = new Map();

  // Strategies
  saveStrategy(s: Strategy): Strategy {
    this.strategies.set(s.id, s);
    return s;
  }
  getStrategy(id: string): Strategy | undefined { return this.strategies.get(id); }
  getAllStrategies(): Strategy[] { return Array.from(this.strategies.values()); }
  deleteStrategy(id: string): boolean { return this.strategies.delete(id); }

  // Backtests
  saveBacktest(b: BacktestResult): BacktestResult {
    this.backtests.set(b.id, b);
    // Auto-extract patterns
    b.patterns.forEach(p => this.patterns.set(p.id, p));
    return b;
  }
  getBacktest(id: string): BacktestResult | undefined { return this.backtests.get(id); }
  getBacktestsByStrategy(strategyId: string): BacktestResult[] {
    return Array.from(this.backtests.values()).filter(b => b.strategyId === strategyId);
  }
  getAllBacktests(): BacktestResult[] { return Array.from(this.backtests.values()); }

  // Patterns
  savePattern(p: ExtractedPattern): ExtractedPattern {
    this.patterns.set(p.id, p);
    return p;
  }
  getPattern(id: string): ExtractedPattern | undefined { return this.patterns.get(id); }
  getAllPatterns(): ExtractedPattern[] { return Array.from(this.patterns.values()); }
  getPatternsByRegime(regime: string): ExtractedPattern[] {
    return Array.from(this.patterns.values()).filter(p => p.regime === regime);
  }
  getPatternsByEdgeState(state: string): ExtractedPattern[] {
    return Array.from(this.patterns.values()).filter(p => p.edgeState === state);
  }

  // Alerts
  saveAlert(a: MonitoringAlert): MonitoringAlert {
    this.alerts.set(a.id, a);
    return a;
  }
  getAlert(id: string): MonitoringAlert | undefined { return this.alerts.get(id); }
  getAllAlerts(): MonitoringAlert[] {
    return Array.from(this.alerts.values()).sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
  }
  acknowledgeAlert(id: string): boolean {
    const alert = this.alerts.get(id);
    if (!alert) return false;
    alert.acknowledged = true;
    return true;
  }
}

export const store = new DataStore();
