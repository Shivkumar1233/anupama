import { v4 as uuidv4 } from 'uuid';
import { BacktestConfig, BacktestResult, Trade, Strategy } from '../../types';
import { generatePriceSeries, computeSMA, computeEMA, computeRSI, computeATR, computeBollingerBands, OHLCV } from '../../utils/marketData';
import { detectRegimes, getRegimeForDate } from '../regime/detector';
import { computeStatistics } from '../statistics/calculator';
import { extractPatterns } from '../patterns/extractor';

function generateSignals(data: OHLCV[], strategy: Strategy): ('buy' | 'sell' | 'none')[] {
  const closes = data.map(d => d.close);
  const sma20 = computeSMA(closes, 20);
  const sma50 = computeSMA(closes, 50);
  const rsi = computeRSI(closes, 14);
  const bb = computeBollingerBands(closes, 20, 2);

  return data.map((bar, i) => {
    if (i < 50) return 'none';

    // Evaluate entry rules
    let entrySignal = true;
    for (const rule of strategy.entryRules) {
      const val = getIndicatorValue(rule.indicator, i, { sma20, sma50, rsi, bb, closes });
      const target = typeof rule.value === 'string'
        ? getIndicatorValue(rule.value, i, { sma20, sma50, rsi, bb, closes })
        : rule.value;

      if (val === null || target === null) { entrySignal = false; break; }

      if (!evaluateCondition(val, rule.condition, target, i, { sma20, sma50, rsi, bb, closes }, rule.indicator, rule.value as string)) {
        entrySignal = false; break;
      }
    }

    if (entrySignal) return 'buy';

    // Evaluate exit rules
    let exitSignal = true;
    for (const rule of strategy.exitRules) {
      const val = getIndicatorValue(rule.indicator, i, { sma20, sma50, rsi, bb, closes });
      const target = typeof rule.value === 'string'
        ? getIndicatorValue(rule.value, i, { sma20, sma50, rsi, bb, closes })
        : rule.value;

      if (val === null || target === null) { exitSignal = false; break; }

      if (!evaluateCondition(val, rule.condition, target, i, { sma20, sma50, rsi, bb, closes }, rule.indicator, rule.value as string)) {
        exitSignal = false; break;
      }
    }

    if (exitSignal) return 'sell';

    return 'none';
  });
}

function getIndicatorValue(
  indicator: string,
  i: number,
  ctx: { sma20: (number | null)[]; sma50: (number | null)[]; rsi: (number | null)[]; bb: { upper: (number | null)[]; middle: (number | null)[]; lower: (number | null)[] }; closes: number[] }
): number | null {
  switch (indicator.toUpperCase()) {
    case 'SMA20': return ctx.sma20[i];
    case 'SMA50': return ctx.sma50[i];
    case 'RSI14': case 'RSI': return ctx.rsi[i];
    case 'BB_UPPER': return ctx.bb.upper[i];
    case 'BB_MIDDLE': return ctx.bb.middle[i];
    case 'BB_LOWER': return ctx.bb.lower[i];
    case 'PRICE': return ctx.closes[i];
    default: return ctx.closes[i];
  }
}

function evaluateCondition(
  val: number,
  condition: string,
  target: number,
  i: number,
  ctx: any,
  indicator: string,
  targetIndicator: string
): boolean {
  switch (condition) {
    case 'above': return val > target;
    case 'below': return val < target;
    case 'equals': return Math.abs(val - target) < 0.01;
    case 'crossover': {
      if (i === 0) return false;
      const prevVal = getIndicatorValue(indicator, i - 1, ctx);
      const prevTarget = getIndicatorValue(targetIndicator, i - 1, ctx);
      if (prevVal === null || prevTarget === null) return false;
      return prevVal <= prevTarget && val > target;
    }
    case 'crossunder': {
      if (i === 0) return false;
      const prevVal = getIndicatorValue(indicator, i - 1, ctx);
      const prevTarget = getIndicatorValue(targetIndicator, i - 1, ctx);
      if (prevVal === null || prevTarget === null) return false;
      return prevVal >= prevTarget && val < target;
    }
    default: return false;
  }
}

export async function runBacktest(config: BacktestConfig, strategy: Strategy): Promise<BacktestResult> {
  const seed = strategy.name.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  const data = generatePriceSeries(config.symbol, config.startDate, config.endDate, seed);
  const regimeSegments = detectRegimes(data, 20);
  const signals = generateSignals(data, strategy);

  // Simulate trades with slippage + commission
  const trades: Trade[] = [];
  let inPosition = false;
  let entryIndex = 0;
  let capital = config.initialCapital;
  const equityCurve: { date: string; equity: number; drawdown: number }[] = [];
  let peak = capital;

  const slippage = config.slippageBps / 10000;
  const commission = config.commissionBps / 10000;
  const positionFraction = strategy.riskConfig.maxPositionSize / 100;

  for (let i = 0; i < data.length; i++) {
    const bar = data[i];
    const signal = signals[i];

    if (!inPosition && signal === 'buy') {
      inPosition = true;
      entryIndex = i;
    } else if (inPosition && (signal === 'sell' || i === data.length - 1)) {
      // Close position
      const entryBar = data[entryIndex];
      const entryPrice = entryBar.close * (1 + slippage);
      const exitPrice = bar.close * (1 - slippage);
      const shares = Math.floor((capital * positionFraction) / entryPrice);
      const cost = shares * entryPrice * (1 + commission);
      const proceeds = shares * exitPrice * (1 - commission);
      const pnl = proceeds - cost;
      const regime = getRegimeForDate(entryBar.date, regimeSegments);

      // Risk management: stop loss / take profit
      const stopLoss = entryPrice * (1 - strategy.riskConfig.stopLossPercent / 100);
      const takeProfit = entryPrice * (1 + strategy.riskConfig.takeProfitPercent / 100);

      let adjustedExitPrice = exitPrice;
      if (bar.low < stopLoss) adjustedExitPrice = stopLoss;
      if (bar.high > takeProfit) adjustedExitPrice = takeProfit;

      const adjustedPnl = shares * (adjustedExitPrice - entryPrice) * (1 + commission);
      capital += adjustedPnl;

      trades.push({
        id: uuidv4(),
        entryDate: entryBar.date,
        exitDate: bar.date,
        entryPrice: parseFloat(entryPrice.toFixed(2)),
        exitPrice: parseFloat(adjustedExitPrice.toFixed(2)),
        direction: 'long',
        size: shares,
        pnl: parseFloat(adjustedPnl.toFixed(2)),
        pnlPercent: parseFloat(((adjustedPnl / (cost || 1)) * 100).toFixed(2)),
        regime,
        duration: i - entryIndex
      });

      inPosition = false;
    }

    peak = Math.max(peak, capital);
    const drawdown = peak > 0 ? ((peak - capital) / peak) * 100 : 0;
    equityCurve.push({
      date: bar.date,
      equity: parseFloat(capital.toFixed(2)),
      drawdown: parseFloat(drawdown.toFixed(2))
    });
  }

  const stats = computeStatistics(trades, equityCurve, config.initialCapital);
  const patterns = extractPatterns(trades, data, regimeSegments, config.symbol, strategy.name);

  // Regime performance breakdown
  const regimeMap = new Map<string, Trade[]>();
  trades.forEach(t => {
    if (!regimeMap.has(t.regime)) regimeMap.set(t.regime, []);
    regimeMap.get(t.regime)!.push(t);
  });

  const regimeBreakdown = Array.from(regimeMap.entries()).map(([regime, rTrades]) => ({
    regime: regime as any,
    sharpe: rTrades.length > 2 ? +(rTrades.reduce((a, t) => a + t.pnlPercent, 0) / rTrades.length / Math.max(1, Math.sqrt(rTrades.reduce((a, t) => a + Math.pow(t.pnlPercent, 2), 0) / rTrades.length))).toFixed(2) : 0,
    winRate: parseFloat((rTrades.filter(t => t.pnl > 0).length / rTrades.length * 100).toFixed(1)),
    avgReturn: parseFloat((rTrades.reduce((a, t) => a + t.pnlPercent, 0) / rTrades.length).toFixed(2)),
    tradeCount: rTrades.length,
    totalPnl: parseFloat(rTrades.reduce((a, t) => a + t.pnl, 0).toFixed(2))
  }));

  return {
    id: uuidv4(),
    strategyId: config.strategyId,
    config,
    trades,
    equityCurve,
    stats,
    regimeBreakdown,
    patterns,
    runAt: new Date().toISOString()
  };
}
