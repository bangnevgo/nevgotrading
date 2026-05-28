import { useState, useCallback } from "react";
import {
  ComposedChart, AreaChart, Area, BarChart, Bar, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, ReferenceLine,
} from "recharts";
import {
  Play, RotateCcw, AlertTriangle, CheckCircle, Clock,
  Filter, ChevronDown, ChevronUp, Cpu, BookOpen, Info,
  Wifi, WifiOff,
} from "lucide-react";

// ══════════════════════════════════════════════════════════════
//  CONFIG — sesuaikan jika port backend berbeda
// ══════════════════════════════════════════════════════════════
const API = "http://localhost:8000";

// ══════════════════════════════════════════════════════════════
//  TECHNICAL INDICATORS (identik dengan App.jsx)
// ══════════════════════════════════════════════════════════════
function calcEMA(data, p) {
  const k = 2 / (p + 1);
  const r = [];
  let ema = null;
  for (let i = 0; i < data.length; i++) {
    if (i < p - 1) { r.push(null); continue; }
    if (i === p - 1) ema = data.slice(0, p).reduce((s, v) => s + v, 0) / p;
    else ema = data[i] * k + ema * (1 - k);
    r.push(parseFloat(ema.toFixed(4)));
  }
  return r;
}

function calcRSI(closes, p = 14) {
  const r = Array(p).fill(null);
  let aG = 0, aL = 0;
  for (let i = 1; i <= p; i++) {
    const d = closes[i] - closes[i - 1];
    if (d > 0) aG += d; else aL -= d;
  }
  aG /= p; aL /= p;
  r.push(aL === 0 ? 100 : parseFloat((100 - 100 / (1 + aG / aL)).toFixed(2)));
  for (let i = p + 1; i < closes.length; i++) {
    const d = closes[i] - closes[i - 1];
    aG = (aG * (p - 1) + Math.max(d, 0)) / p;
    aL = (aL * (p - 1) + Math.max(-d, 0)) / p;
    r.push(aL === 0 ? 100 : parseFloat((100 - 100 / (1 + aG / aL)).toFixed(2)));
  }
  return r;
}

function calcMACD(closes) {
  const ef = calcEMA(closes, 12), es = calcEMA(closes, 26);
  const macdLine = closes.map((_, i) =>
    ef[i] != null && es[i] != null ? parseFloat((ef[i] - es[i]).toFixed(4)) : null
  );
  const signalLine = Array(closes.length).fill(null);
  const k = 2 / 10;
  let sigEma = null, count = 0, seedSum = 0;
  for (let i = 0; i < macdLine.length; i++) {
    if (macdLine[i] == null) continue;
    count++;
    if (count < 9) { seedSum += macdLine[i]; continue; }
    if (count === 9) { seedSum += macdLine[i]; sigEma = seedSum / 9; }
    else sigEma = macdLine[i] * k + sigEma * (1 - k);
    signalLine[i] = parseFloat(sigEma.toFixed(4));
  }
  return { macd: macdLine, signal: signalLine };
}

function calcATR(highs, lows, closes, p = 14) {
  const n = closes.length;
  if (n < p + 1) return Array(n).fill(null);
  const result = Array(n).fill(null);
  let atr = 0;
  for (let i = 1; i <= p; i++)
    atr += Math.max(highs[i] - lows[i], Math.abs(highs[i] - closes[i-1]), Math.abs(lows[i] - closes[i-1]));
  atr /= p;
  result[p] = atr;
  for (let i = p + 1; i < n; i++) {
    const tr = Math.max(highs[i] - lows[i], Math.abs(highs[i] - closes[i-1]), Math.abs(lows[i] - closes[i-1]));
    atr = (atr * (p - 1) + tr) / p;
    result[i] = atr;
  }
  return result;
}

// ══════════════════════════════════════════════════════════════
//  MARKET REGIME DETECTION (dari App.jsx)
// ══════════════════════════════════════════════════════════════
function detectMarketRegime(closes, highs, lows) {
  const n = closes.length - 1;
  const s = n - 1;
  if (s < 50) return { regime: "UNKNOWN", score: 0 };

  const ma50  = calcEMA(closes, 50);
  const ma200 = calcEMA(closes, 200);
  const atr   = calcATR(highs, lows, closes, 14);
  const rsi   = calcRSI(closes, 14);

  const c    = closes[s];
  const m50  = ma50[s]  ?? c;
  const m200 = ma200[s] ?? c;
  const atrV = atr[s]   ?? 0;
  const rsiV = rsi[s]   ?? 50;
  const atrPct = (atrV / c) * 100;

  let score = 0;
  if (m50 > m200) score += 2; else score -= 2;
  if (c > m50)    score += 1; else score -= 1;
  if (c > m200)   score += 1; else score -= 1;
  if (rsiV > 50)  score += 1; else score -= 1;

  const recentHighs = highs.slice(s - 20, s + 1);
  const firstHalf   = Math.max(...recentHighs.slice(0, 10));
  const secondHalf  = Math.max(...recentHighs.slice(10));
  if (secondHalf > firstHalf) score += 1; else score -= 1;

  let regime;
  if (score >= 3)        regime = "BULL";
  else if (score <= -3)  regime = "BEAR";
  else if (atrPct < 1.2) regime = "SIDEWAYS";
  else                   regime = "CHOPPY";

  return { regime, score, atrPct: parseFloat(atrPct.toFixed(2)) };
}

// ── Dynamic Factor Weights per Regime ──
function getFactorWeights(regime) {
  const weights = {
    BULL:     { tech: 0.40, fund: 0.25, sentiment: 0.20, flow: 0.15 },
    BEAR:     { tech: 0.20, fund: 0.40, sentiment: 0.20, flow: 0.20 },
    SIDEWAYS: { tech: 0.30, fund: 0.20, sentiment: 0.25, flow: 0.25 },
    CHOPPY:   { tech: 0.25, fund: 0.30, sentiment: 0.25, flow: 0.20 },
    UNKNOWN:  { tech: 0.30, fund: 0.30, sentiment: 0.25, flow: 0.15 },
  };
  return weights[regime] ?? weights.UNKNOWN;
}

// ── Regime Gate — setup apa yang boleh di regime tertentu ──
function getRegimeAllowedSetups(regime) {
  const allowed = {
    BULL:     ["PULLBACK", "BREAKOUT"],
    BEAR:     ["BOTTOM_FISHING"],   // di bear, hanya bottom fishing
    SIDEWAYS: ["BREAKOUT"],
    CHOPPY:   ["PULLBACK", "BREAKOUT"],
    UNKNOWN:  ["PULLBACK", "BREAKOUT", "BOTTOM_FISHING"],
  };
  return allowed[regime] ?? allowed.UNKNOWN;
}

// ── Detect simple setup type dari candles ──
function detectSimpleSetup(closes, highs, lows, ma20, ma50, rsi, macd, n) {
  const c   = closes[n];
  const r   = rsi[n] ?? 50;
  const mv  = macd.macd[n];
  const ms  = macd.signal[n];
  const m20 = ma20[n];
  const m50 = ma50[n];

  // BOTTOM_FISHING: RSI oversold + MACD mulai balik
  if (r < 35 && mv != null && ms != null &&
      macd.macd[n-1] != null && mv > macd.macd[n-1]) return "BOTTOM_FISHING";

  // BREAKOUT: harga break above MA20, volume spike tidak dicek di sini
  if (m20 != null && c > m20 * 1.005 && mv != null && ms != null && mv > ms) return "BREAKOUT";

  // PULLBACK: harga di sekitar MA20, RSI sehat
  if (m20 != null && c >= m20 * 0.97 && c <= m20 * 1.03 && r >= 40 && r <= 65) return "PULLBACK";

  return null;
}

// ══════════════════════════════════════════════════════════════
//  COMPOSITE SCORE — Regime-Aware (perbaikan utama)
// ══════════════════════════════════════════════════════════════
function calcCompositeScore(candles, stock) {
  if (candles.length < 55) return null;
  const closes = candles.map(c => c.close);
  const highs  = candles.map(c => c.high);
  const lows   = candles.map(c => c.low);
  const n = candles.length - 1;

  const rsi  = calcRSI(closes);
  const macd = calcMACD(closes);
  const ma20 = calcEMA(closes, 20);
  const ma50 = calcEMA(closes, 50);
  const atr  = calcATR(highs, lows, closes);

  // 1. Deteksi regime
  const { regime } = detectMarketRegime(closes, highs, lows);
  const weights = getFactorWeights(regime);

  // 2. Technical Score (0–100)
  const r = rsi[n], mv = macd.macd[n], ms = macd.signal[n];
  let ts = 0;
  if (r != null) {
    if (r >= 50 && r <= 70)       ts += 30;
    else if (r >= 40 && r < 50)   ts += 20;
    else if (r >= 30 && r < 40)   ts += 10; // oversold — beri sedikit poin
    else                           ts += 5;
  }
  if (mv != null && ms != null && mv > ms) ts += 25;
  if (ma20[n] != null && closes[n] > ma20[n]) ts += 25;
  if (ma50[n] != null && closes[n] > ma50[n]) ts += 20;
  ts = Math.min(100, ts);

  // 3. Fundamental Score (0–100)
  let fs = 0;
  if (stock.roe > 15)              fs += 25; else if (stock.roe > 8)  fs += 15;
  if (stock.der < 1)               fs += 25; else if (stock.der < 2)  fs += 15;
  if (stock.npm > 10)              fs += 25; else if (stock.npm > 5)  fs += 15;
  if (stock.per > 0 && stock.per < 20) fs += 15;
  if (stock.divYield > 2)          fs += 10;
  fs = Math.min(100, fs);

  // 4. Composite Score dengan dynamic weights per regime
  const rawScore =
    ts                          * weights.tech +
    fs                          * weights.fund +
    (stock.sentimentScore ?? 60) * weights.sentiment +
    (stock.moneyflowScore  ?? 60) * weights.flow;

  // 5. Regime Gate — cek apakah setup cocok dengan regime
  const setupType = detectSimpleSetup(closes, highs, lows, ma20, ma50, rsi, macd, n);
  const allowedSetups = getRegimeAllowedSetups(regime);
  let penaltyPct = 0;

  if (setupType && !allowedSetups.includes(setupType)) {
    // Setup tidak cocok dengan regime — penalty besar
    penaltyPct = 35;
  } else if (regime === "BEAR" && setupType !== "BOTTOM_FISHING") {
    // Di bear market tanpa setup yang cocok — skip
    penaltyPct = 50;
  } else if (regime === "CHOPPY") {
    // Choppy — penalty ringan
    penaltyPct = 15;
  }

  const finalScore = parseFloat((rawScore * (1 - penaltyPct / 100)).toFixed(1));

  return {
    score:   finalScore,
    rawScore: parseFloat(rawScore.toFixed(1)),
    atrVal:  atr[n],
    regime,
    setupType,
    penaltyPct,
  };
}

// ══════════════════════════════════════════════════════════════
//  BACKTEST CORE — pakai candles real dari backend
// ══════════════════════════════════════════════════════════════
function runBacktest(candles, stock, params) {
  const { scoreThreshold, holdDays, atrSlMult, atrTpMult } = params;
  if (candles.length < 60) return { trades: [], stats: null, equityCurve: [] };

  const trades = [], equityCurve = [{ bar: 0, date: candles[0]?.date ?? "", equity: 100, drawdown: 0 }];
  let equity = 100, peak = 100, inTrade = false;
  let entryBar = 0, entryPrice = 0, sl = 0, tp = 0, tradeId = 0;

  for (let i = 50; i < candles.length; i++) {
    const sig = calcCompositeScore(candles.slice(0, i + 1), stock);
    if (!sig) continue;
    if (!inTrade) {
      const regimeBlocked = (sig.penaltyPct ?? 0) >= 50;
      if (sig.score >= scoreThreshold && !regimeBlocked) {
        const atr = sig.atrVal ?? (candles[i].close * 0.02);
        entryPrice = candles[i].close;
        const slMult = sig.regime === "BULL" ? atrSlMult :
                       sig.regime === "SIDEWAYS" ? atrSlMult * 0.8 :
                       sig.regime === "CHOPPY"   ? atrSlMult * 0.9 : atrSlMult;
        const tpMult = sig.regime === "BULL" ? atrTpMult * 1.2 :
                       sig.regime === "SIDEWAYS" ? atrTpMult * 0.9 : atrTpMult;
        sl = entryPrice - atr * slMult;
        tp = entryPrice + atr * tpMult;
        entryBar = i; inTrade = true; tradeId++;
      }
    } else {
      const c = candles[i];
      let exitPrice = null, exitReason = null;
      if (c.low <= sl)                   { exitPrice = sl;       exitReason = "SL"; }
      else if (c.high >= tp)             { exitPrice = tp;       exitReason = "TP"; }
      else if (i - entryBar >= holdDays) { exitPrice = c.close;  exitReason = "TIME"; }
      if (exitPrice != null) {
        const plPct = (exitPrice - entryPrice) / entryPrice * 100;
        equity *= (1 + plPct / 100);
        peak = Math.max(peak, equity);
        trades.push({
          id: tradeId, entryBar, exitBar: i,
          entryDate: candles[entryBar]?.date ?? "",
          exitDate:  c.date ?? "",
          entryPrice: Math.round(entryPrice),
          exitPrice:  Math.round(exitPrice),
          plPct: parseFloat(plPct.toFixed(2)),
          exitReason, score: sig.score,
          duration: i - entryBar,
          regime: sig.regime ?? "UNKNOWN",
          setupType: sig.setupType ?? null,
        });
        equityCurve.push({
          bar: i, date: c.date ?? i,
          equity:   parseFloat(equity.toFixed(2)),
          drawdown: parseFloat(((peak - equity) / peak * 100).toFixed(2)),
        });
        inTrade = false;
      }
    }
  }

  if (!trades.length) return { trades: [], stats: null, equityCurve };

  const wins   = trades.filter(t => t.plPct > 0);
  const losses = trades.filter(t => t.plPct <= 0);
  const winRate = wins.length / trades.length * 100;
  const avgWin  = wins.length   ? wins.reduce((s, t) => s + t.plPct, 0) / wins.length   : 0;
  const avgLoss = losses.length ? Math.abs(losses.reduce((s, t) => s + t.plPct, 0) / losses.length) : 0;
  const pf      = avgLoss === 0 ? (avgWin > 0 ? 99 : 1) : (avgWin * wins.length) / (avgLoss * losses.length);
  const ev      = (winRate / 100) * avgWin - (1 - winRate / 100) * avgLoss;
  let runPeak = 100, maxDD = 0;
  for (const pt of equityCurve) { runPeak = Math.max(runPeak, pt.equity); maxDD = Math.max(maxDD, (runPeak - pt.equity) / runPeak * 100); }
  const returns  = trades.map(t => t.plPct / 100);
  const meanR    = returns.reduce((s, v) => s + v, 0) / returns.length;
  const stdR     = Math.sqrt(returns.reduce((s, v) => s + (v - meanR) ** 2, 0) / Math.max(returns.length - 1, 1));
  const avgHold  = trades.reduce((s, t) => s + t.duration, 0) / trades.length;
  const sharpe   = stdR === 0 ? 0 : parseFloat(((meanR / stdR) * Math.sqrt(252 / Math.max(avgHold, 1))).toFixed(2));
  const tStat    = stdR === 0 ? 0 : meanR / (stdR / Math.sqrt(returns.length));
  const pValue   = Math.abs(tStat) > 2.576 ? "< 0.01" : Math.abs(tStat) > 1.96 ? "< 0.05" : Math.abs(tStat) > 1.645 ? "< 0.10" : "> 0.10";

  // Regime breakdown
  const regimeCounts = {};
  trades.forEach(t => { regimeCounts[t.regime] = (regimeCounts[t.regime] ?? 0) + 1; });
  const regimeSummary = Object.entries(regimeCounts).map(([r, c]) => `${r}:${c}`).join(", ");

  return {
    trades, equityCurve,
    stats: {
      totalTrades:  trades.length,
      winRate:      parseFloat(winRate.toFixed(1)),
      avgWin:       parseFloat(avgWin.toFixed(2)),
      avgLoss:      parseFloat(avgLoss.toFixed(2)),
      profitFactor: parseFloat(pf.toFixed(2)),
      ev:           parseFloat(ev.toFixed(2)),
      totalReturn:  parseFloat((equity - 100).toFixed(2)),
      maxDD:        parseFloat(maxDD.toFixed(2)),
      sharpe, avgDuration: parseFloat(avgHold.toFixed(1)),
      slHits: trades.filter(t => t.exitReason === "SL").length,
      tpHits: trades.filter(t => t.exitReason === "TP").length,
      pValue, isSignificant: Math.abs(tStat) > 1.96,
      tStat: parseFloat(tStat.toFixed(3)),
      dataPoints: candles.length,
      regimeSummary,
    },
  };
}

// ══════════════════════════════════════════════════════════════
//  MONTE CARLO
// ══════════════════════════════════════════════════════════════
function runMonteCarlo(trades, simCount = 1000) {
  if (!trades.length) return null;
  const returns = trades.map(t => t.plPct);
  const results = [];
  for (let s = 0; s < simCount; s++) {
    let seed = s * 9301 + 49297;
    const rng = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    let eq = 100, peak = 100, maxDD = 0;
    for (let i = 0; i < returns.length; i++) {
      eq *= (1 + returns[Math.floor(rng() * returns.length)] / 100);
      peak = Math.max(peak, eq);
      maxDD = Math.max(maxDD, (peak - eq) / peak * 100);
    }
    results.push({ finalEq: parseFloat(eq.toFixed(2)), maxDD: parseFloat(maxDD.toFixed(2)) });
  }
  results.sort((a, b) => a.finalEq - b.finalEq);
  const g = p => results[Math.floor(simCount * p)].finalEq;
  const ddSorted = [...results.map(r => r.maxDD)].sort((a, b) => a - b);
  const min = results[0].finalEq, max = results[simCount - 1].finalEq, bins = 16;
  const binSize = Math.max((max - min) / bins, 0.01);
  const hist = Array(bins).fill(0).map((_, i) => ({ range: `${(min + i * binSize).toFixed(0)}`, count: 0 }));
  results.forEach(r => { const bin = Math.min(Math.floor((r.finalEq - min) / binSize), bins - 1); hist[bin].count++; });
  return {
    p5: g(0.05), p25: g(0.25), p50: g(0.50), p75: g(0.75), p95: g(0.95),
    medDD: ddSorted[Math.floor(simCount / 2)],
    profitable: parseFloat((results.filter(r => r.finalEq > 100).length / simCount * 100).toFixed(1)),
    hist,
  };
}

// ══════════════════════════════════════════════════════════════
//  WALK-FORWARD — bagi candles real menjadi blok train/test
// ══════════════════════════════════════════════════════════════
function runWalkForward(candles, stock) {
  if (candles.length < 200) return [];
  const thresholds = [55, 60, 65, 70, 75], holdOptions = [5, 10, 15, 20];
  const blockSize = Math.floor(candles.length / 5), blocks = [];
  for (let b = 0; b < 4; b++) {
    const trainEnd = (b + 2) * blockSize;
    const testEnd  = Math.min(trainEnd + blockSize, candles.length);
    if (testEnd >= candles.length) break;
    let bestPF = -Infinity, bestParams = null;
    for (const thr of thresholds) for (const hd of holdOptions) {
      const r = runBacktest(candles.slice(0, trainEnd), stock, { scoreThreshold: thr, holdDays: hd, atrSlMult: 2, atrTpMult: 3 });
      if (r.stats && r.stats.profitFactor > bestPF) { bestPF = r.stats.profitFactor; bestParams = { thr, hd }; }
    }
    if (bestParams) {
      const testRes = runBacktest(candles.slice(0, testEnd), stock, { scoreThreshold: bestParams.thr, holdDays: bestParams.hd, atrSlMult: 2, atrTpMult: 3 });
      blocks.push({
        block: b + 1,
        trainPeriod: `${candles[0]?.date} – ${candles[trainEnd - 1]?.date}`,
        testPeriod:  `${candles[trainEnd]?.date} – ${candles[testEnd - 1]?.date}`,
        bestThr: bestParams.thr, bestHold: bestParams.hd,
        trainPF: bestPF,
        testReturn: testRes.stats?.totalReturn ?? 0,
        testWR:     testRes.stats?.winRate ?? 0,
      });
    }
  }
  return blocks;
}

// ══════════════════════════════════════════════════════════════
//  UNIVERSE — data fundamental (harga dari backend real-time)
// ══════════════════════════════════════════════════════════════
const UNIVERSE = [
  { ticker: "BBCA", name: "Bank Central Asia",     sector: "Banking",    roe: 18.2, der: 0.9, npm: 32.1, per: 18.5, divYield: 2.5, sentimentScore: 88, moneyflowScore: 90 },
  { ticker: "BBRI", name: "Bank Rakyat Indonesia", sector: "Banking",    roe: 17.5, der: 1.1, npm: 28.4, per: 12.8, divYield: 4.2, sentimentScore: 85, moneyflowScore: 88 },
  { ticker: "BMRI", name: "Bank Mandiri",          sector: "Banking",    roe: 15.8, der: 1.2, npm: 26.7, per: 11.2, divYield: 3.8, sentimentScore: 80, moneyflowScore: 82 },
  { ticker: "ASII", name: "Astra International",   sector: "Automotive", roe: 14.8, der: 1.0, npm: 8.9,  per: 12.8, divYield: 3.5, sentimentScore: 82, moneyflowScore: 84 },
  { ticker: "TLKM", name: "Telkom Indonesia",      sector: "Telecom",    roe: 18.5, der: 1.1, npm: 20.4, per: 14.8, divYield: 5.1, sentimentScore: 74, moneyflowScore: 76 },
  { ticker: "KLBF", name: "Kalbe Farma",           sector: "Healthcare", roe: 17.2, der: 0.4, npm: 12.8, per: 21.5, divYield: 2.1, sentimentScore: 74, moneyflowScore: 76 },
  { ticker: "PTBA", name: "Bukit Asam",            sector: "Mining",     roe: 28.4, der: 0.5, npm: 22.1, per: 7.8,  divYield: 8.5, sentimentScore: 80, moneyflowScore: 82 },
  { ticker: "ADRO", name: "Alamtri Resources",     sector: "Mining",     roe: 22.8, der: 0.8, npm: 18.4, per: 6.5,  divYield: 7.2, sentimentScore: 76, moneyflowScore: 78 },
  { ticker: "ICBP", name: "Indofood CBP",          sector: "Consumer",   roe: 16.8, der: 0.9, npm: 11.5, per: 16.2, divYield: 2.8, sentimentScore: 72, moneyflowScore: 74 },
  { ticker: "BREN", name: "Barito Renewables",     sector: "Energy",     roe: 22.1, der: 0.6, npm: 35.8, per: 28.4, divYield: 1.2, sentimentScore: 82, moneyflowScore: 84 },
  { ticker: "SIDO", name: "Sido Muncul",           sector: "Healthcare", roe: 28.5, der: 0.1, npm: 18.2, per: 18.5, divYield: 5.2, sentimentScore: 74, moneyflowScore: 76 },
  { ticker: "ITMG", name: "Indo Tambangraya",      sector: "Mining",     roe: 32.5, der: 0.3, npm: 24.8, per: 6.2,  divYield: 12.5,sentimentScore: 78, moneyflowScore: 80 },
  { ticker: "MIKA", name: "Mitra Keluarga",        sector: "Healthcare", roe: 22.5, der: 0.2, npm: 20.5, per: 28.5, divYield: 1.8, sentimentScore: 75, moneyflowScore: 77 },
  { ticker: "GOTO", name: "GoTo Gojek Tokopedia",  sector: "Technology", roe: -8.5, der: 0.4, npm: -5.2, per: -1,   divYield: 0,   sentimentScore: 45, moneyflowScore: 42 },
  { ticker: "UNVR", name: "Unilever Indonesia",    sector: "Consumer",   roe: 82.5, der: 0.7, npm: 16.2, per: 24.8, divYield: 6.2, sentimentScore: 50, moneyflowScore: 52 },
  { ticker: "SMSM", name: "Selamat Sempurna",      sector: "Automotive", roe: 28.5, der: 0.3, npm: 14.5, per: 14.5, divYield: 4.8, sentimentScore: 68, moneyflowScore: 70 },
  { ticker: "PGAS", name: "Perusahaan Gas Negara", sector: "Energy",     roe: 14.2, der: 0.9, npm: 12.5, per: 10.5, divYield: 4.5, sentimentScore: 68, moneyflowScore: 70 },
  { ticker: "ANTM", name: "Aneka Tambang",         sector: "Mining",     roe: 8.5,  der: 0.6, npm: 6.8,  per: 15.2, divYield: 2.1, sentimentScore: 68, moneyflowScore: 70 },
  { ticker: "WIKA", name: "Wijaya Karya",          sector: "Property",   roe: 3.2,  der: 2.8, npm: 2.5,  per: 22.5, divYield: 0.5, sentimentScore: 48, moneyflowScore: 50 },
  { ticker: "BSDE", name: "Bumi Serpong Damai",    sector: "Property",   roe: 8.5,  der: 0.6, npm: 28.5, per: 12.8, divYield: 1.8, sentimentScore: 64, moneyflowScore: 66 },
];

const SECTOR_C = { Banking:"#3b82f6", Consumer:"#10b981", Telecom:"#8b5cf6", Mining:"#f59e0b", Automotive:"#06b6d4", Healthcare:"#ec4899", Property:"#84cc16", Technology:"#6366f1", Energy:"#f97316" };
const PERIOD_OPTIONS = [{ label:"6M", days:180 }, { label:"1Y", days:365 }, { label:"2Y", days:730 }, { label:"3Y", days:1095 }];

// ══════════════════════════════════════════════════════════════
//  MAIN COMPONENT
// ══════════════════════════════════════════════════════════════
export default function BacktestEngine() {
  const [selTicker, setSelTicker]       = useState("BBCA");
  const [scoreThreshold, setScore]      = useState(65);
  const [holdDays, setHoldDays]         = useState(10);
  const [atrSlMult, setSlMult]          = useState(2.0);
  const [atrTpMult, setTpMult]          = useState(3.0);
  const [days, setDays]                 = useState(365);
  const [runAllStocks, setRunAllStocks] = useState(false);
  const [result, setResult]             = useState(null);
  const [mcResult, setMcResult]         = useState(null);
  const [wfResult, setWfResult]         = useState(null);
  const [allResult, setAllResult]       = useState(null);
  const [running, setRunning]           = useState(false);
  const [loadingMsg, setMsg]            = useState("");
  const [error, setError]               = useState(null);
  const [activeTab, setActiveTab]       = useState("equity");
  const [showLog, setShowLog]           = useState(false);
  const [backendOk, setBackendOk]       = useState(null);
  const [aiAnalysis, setAiAnalysis]     = useState("");
  const [aiLoading, setAiLoading]       = useState(false);
  const [aiParams, setAiParams]         = useState(null);
  const [analysisHistory, setAnalysisHistory] = useState([]);

  const stock = UNIVERSE.find(s => s.ticker === selTicker) ?? UNIVERSE[0];

  // ── Fetch OHLCV dari backend ──
  const fetchHistory = useCallback(async (ticker, numDays) => {
    const res = await fetch(`${API}/history/${ticker}?days=${numDays}`);
    if (!res.ok) throw new Error(`HTTP ${res.status} untuk ${ticker}`);
    const data = await res.json();
    const raw = data.history ?? data.data ?? [];
    return raw
      .map(d => ({ date: d.date ?? "", open: Math.round(d.open ?? 0), high: Math.round(d.high ?? 0), low: Math.round(d.low ?? 0), close: Math.round(d.close ?? 0), volume: d.volume ?? 0 }))
      .filter(c => c.close > 0)
      .sort((a, b) => a.date.localeCompare(b.date));
  }, []);

  // ── Fetch IHSG untuk benchmark ──
  const fetchIHSG = useCallback(async (numDays) => {
    try {
      const res = await fetch(`${API}/history/%5EJKSE?days=${numDays}`);
      if (!res.ok) return null;
      const data = await res.json();
      const raw = (data.history ?? data.data ?? []).map(d => ({ date: d.date ?? "", close: Math.round(d.close ?? 0) })).filter(c => c.close > 0).sort((a, b) => a.date.localeCompare(b.date));
      if (!raw.length) return null;
      const base = raw[0].close;
      return raw.map((c, i) => ({ bar: i, date: c.date, ihsg: parseFloat((c.close / base * 100).toFixed(2)) }));
    } catch { return null; }
  }, []);

  const handleRun = useCallback(async () => {
    setRunning(true); setError(null);
    setResult(null); setMcResult(null); setWfResult(null); setAllResult(null);
    try {
      // 1. Fetch data saham
      setMsg(`Mengambil data ${selTicker}...`);
      const candles = await fetchHistory(selTicker, days);
      setBackendOk(true);
      if (candles.length < 60) { setError(`Data ${selTicker} terlalu sedikit (${candles.length} bar). Coba periode lebih panjang.`); setRunning(false); return; }

      // 2. IHSG benchmark
      setMsg("Mengambil IHSG benchmark...");
      const ihsgData = await fetchIHSG(days);

      // 3. Backtest
      setMsg("Menjalankan backtest...");
      const params = { scoreThreshold, holdDays, atrSlMult, atrTpMult };
      const bt = runBacktest(candles, stock, params);

      // 4. Merge equity + IHSG untuk chart (align by index)
      const ihsgMap = new Map((ihsgData ?? []).map(p => [p.bar, p.ihsg]));
      const mergedCurve = bt.equityCurve.map((p, i) => ({ ...p, ihsg: ihsgMap.get(i) ?? null }));

      // 5. Monte Carlo
      setMsg("Monte Carlo 1000x...");
      const mc = bt.stats ? runMonteCarlo(bt.trades) : null;

      // 6. Walk-Forward
      setMsg("Walk-Forward OOS...");
      const wf = runWalkForward(candles, stock);

      setResult({ ...bt, mergedCurve, candleCount: candles.length });
      setMcResult(mc);
      setWfResult(wf);

      // 7. Opsional: semua saham
      if (runAllStocks) {
        const allRes = [];
        for (const s of UNIVERSE) {
          setMsg(`Backtest ${s.ticker}...`);
          try {
            const c = await fetchHistory(s.ticker, days);
            if (c.length >= 60) {
              const r = runBacktest(c, s, params);
              if (r.stats) allRes.push({ ticker: s.ticker, sector: s.sector, ...r.stats });
            }
          } catch { /* skip */ }
        }
        setAllResult(allRes);
      }
      setMsg("");
    } catch (err) {
      setBackendOk(false);
      setError(`Gagal konek ke backend: ${err.message}. Pastikan backend berjalan di localhost:8000`);
    }
    setRunning(false);
  }, [selTicker, stock, scoreThreshold, holdDays, atrSlMult, atrTpMult, days, runAllStocks, fetchHistory, fetchIHSG]);


  // ── AI Deep Analysis ──
  const handleAiAnalysis = useCallback(async () => {
    if (!result?.stats) return;
    const apiKey = localStorage.getItem("nevgo_apikey");
    if (!apiKey) { setAiAnalysis("❌ API Key belum diset. Buka Settings dan masukkan OpenRouter API Key."); return; }
    setAiLoading(true); setAiAnalysis(""); // aiParams tetap sampai parse baru selesai
    const st = result.stats;
    const prompt = `Kamu adalah quant analyst senior. Analisa hasil backtest berikut dan berikan diagnosis mendalam.

SAHAM: ${selTicker} | PERIODE: ${days} hari | TRADES: ${st.totalTrades}
Win Rate: ${st.winRate}% | Profit Factor: ${st.profitFactor} | Total Return: ${st.totalReturn}%
Max Drawdown: ${st.maxDD}% | Sharpe: ${st.sharpe} | Avg Duration: ${st.avgDuration}d
SL Hits: ${st.slHits} | TP Hits: ${st.tpHits} | p-value: ${st.pValue}
Regime Breakdown: ${st.regimeSummary ?? "N/A"}
Current Params — Score: ${scoreThreshold}, Hold: ${holdDays}d, SL×${atrSlMult}, TP×${atrTpMult}

Trade detail:
${result.trades.slice(0, 10).map(t => `#${t.id} ${t.entryDate}→${t.exitDate} ${t.plPct>0?"+":""}${t.plPct}% [${t.exitReason}] regime:${t.regime??"-"} setup:${t.setupType??"-"}`).join("\n")}

Berikan analisa dalam format TEPAT ini:

## 1. DIAGNOSIS
[analisa kenapa performa seperti ini]

## 2. ROOT CAUSE
[akar masalah utama]

## 3. POLA KEGAGALAN
[pattern dari trade yang rugi]

## 4. REKOMENDASI PARAMETER
Berdasarkan analisa, parameter optimal adalah:
- Score threshold: [angka]
- Max hold days: [angka]
- ATR SL multiplier: [angka]
- ATR TP multiplier: [angka]
- Periode data: [180/365/730/1095]

Alasan: [penjelasan singkat]

## 5. VERDICT
[Layak atau tidak untuk modal nyata, kenapa]`;

    try {
      const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type":"application/json","Authorization":`Bearer ${apiKey}`,"HTTP-Referer":"http://localhost:5173","X-Title":"Nevgo Trading Pro" },
        body: JSON.stringify({ model:"anthropic/claude-sonnet-4-5", max_tokens:1200, stream:true, messages:[{role:"user",content:prompt}] }),
      });
      if (!res.ok) throw new Error(`API error ${res.status}`);
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let fullText = "", buf = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream:true });
        const lines = buf.split("\n"); buf = lines.pop()??"";
        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const data = line.slice(6).trim();
          if (data === "[DONE]") break;
          try { const j=JSON.parse(data); const d=j.choices?.[0]?.delta?.content; if(d){fullText+=d;setAiAnalysis(fullText);} } catch {}
        }
      }
      const scoreMatch  = fullText.match(/Score threshold:\s*\*{0,2}(\d+)/i);
      const holdMatch   = fullText.match(/Max hold days:\s*\*{0,2}(\d+)/i);
      const slMatch     = fullText.match(/ATR SL multiplier:\s*\*{0,2}([\d.]+)/i);
      const tpMatch     = fullText.match(/ATR TP multiplier:\s*\*{0,2}([\d.]+)/i);
      const periodMatch = fullText.match(/Periode data:\s*\*{0,2}(\d+)/i);
      if (scoreMatch && holdMatch && slMatch && tpMatch) {
        setAiParams({ scoreThreshold:parseInt(scoreMatch[1]), holdDays:parseInt(holdMatch[1]), atrSlMult:parseFloat(slMatch[1]), atrTpMult:parseFloat(tpMatch[1]), days:periodMatch?parseInt(periodMatch[1]):days });
      }
    } catch(e) { setAiAnalysis(`❌ Gagal: ${e.message}`); }
    setAiLoading(false);
  }, [result, selTicker, days, scoreThreshold, holdDays, atrSlMult, atrTpMult]);

  const s = result?.stats;
  const rating = !s ? null : (() => {
    let sc = 0;
    if (s.winRate >= 55) sc += 2; else if (s.winRate >= 45) sc += 1;
    if (s.profitFactor >= 1.5) sc += 2; else if (s.profitFactor >= 1.2) sc += 1;
    if (s.sharpe >= 1) sc += 2; else if (s.sharpe >= 0.5) sc += 1;
    if (s.maxDD <= 10) sc += 2; else if (s.maxDD <= 20) sc += 1;
    if (s.isSignificant) sc += 2;
    const color = sc >= 8 ? "emerald" : sc >= 5 ? "amber" : "red";
    return { score: sc, label: sc >= 8 ? "PRODUCTION READY" : sc >= 5 ? "PROMISING" : "NEEDS WORK", color };
  })();

  return (
    <div className="space-y-4">

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <Cpu className="w-5 h-5 text-blue-400" />
            <h2 className="text-sm font-bold text-white tracking-wider">BACKTEST ENGINE</h2>
            <span className="text-[10px] px-2 py-0.5 bg-blue-900/60 border border-blue-700/50 text-blue-300 rounded-full">Data Real · MC 1000x · Walk-Forward OOS</span>
            {backendOk === true  && <span className="flex items-center gap-1 text-[10px] text-emerald-400"><Wifi className="w-3 h-3" />Backend OK</span>}
            {backendOk === false && <span className="flex items-center gap-1 text-[10px] text-red-400"><WifiOff className="w-3 h-3" />Backend Offline</span>}
          </div>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Data historis real dari Yahoo Finance via backend
            {result && <span className="ml-2 text-blue-400">· {result.candleCount} candle</span>}
          </p>
        </div>
        {rating && (
          <div className={`text-center px-4 py-2 rounded-xl border ${rating.color === "emerald" ? "bg-emerald-950/40 border-emerald-700/50" : rating.color === "amber" ? "bg-amber-950/30 border-amber-700/40" : "bg-red-950/30 border-red-800/40"}`}>
            <div className={`text-xs font-bold ${rating.color === "emerald" ? "text-emerald-400" : rating.color === "amber" ? "text-amber-400" : "text-red-400"}`}>{rating.label}</div>
            <div className="text-slate-500 text-[10px]">{rating.score}/10</div>
          </div>
        )}
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-950/40 border border-red-700/50 rounded-xl p-3 flex items-start gap-2">
          <WifiOff className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
          <div className="text-[11px] text-red-300">{error}</div>
        </div>
      )}

      {/* Params */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="col-span-2 md:col-span-1 bg-[#0d1424] border border-slate-800/70 rounded-xl p-3">
          <label className="text-[10px] text-slate-500 uppercase tracking-wider block mb-1.5">Saham</label>
          <select value={selTicker} onChange={e => setSelTicker(e.target.value)} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500">
            {UNIVERSE.map(s => <option key={s.ticker} value={s.ticker}>{s.ticker} — {s.name}</option>)}
          </select>
          <div className="flex items-center gap-1.5 mt-2">
            <span className="w-2 h-2 rounded-full" style={{ background: SECTOR_C[stock.sector] }} />
            <span className="text-[10px] text-slate-500">{stock.sector}</span>
          </div>
        </div>

        <div className="bg-[#0d1424] border border-slate-800/70 rounded-xl p-3">
          <label className="text-[10px] text-slate-500 uppercase tracking-wider block mb-1.5">Min Score Entry <span className="text-blue-400 font-bold">{scoreThreshold}</span></label>
          <input type="range" min={45} max={85} step={5} value={scoreThreshold} onChange={e => setScore(+e.target.value)} className="w-full accent-blue-500" />
          <div className="flex justify-between text-[9px] text-slate-600 mt-0.5"><span>45 (lax)</span><span>85 (strict)</span></div>
        </div>

        <div className="bg-[#0d1424] border border-slate-800/70 rounded-xl p-3">
          <label className="text-[10px] text-slate-500 uppercase tracking-wider block mb-1.5">Max Hold Days <span className="text-blue-400 font-bold">{holdDays}d</span></label>
          <input type="range" min={5} max={30} step={5} value={holdDays} onChange={e => setHoldDays(+e.target.value)} className="w-full accent-blue-500" />
          <div className="flex justify-between text-[9px] text-slate-600 mt-0.5"><span>5d</span><span>30d</span></div>
        </div>

        <div className="bg-[#0d1424] border border-slate-800/70 rounded-xl p-3 space-y-2">
          <div>
            <label className="text-[10px] text-slate-500 uppercase tracking-wider">ATR SL ×<span className="ml-1 text-amber-400 font-bold">{atrSlMult.toFixed(1)}</span></label>
            <input type="range" min={1} max={3} step={0.5} value={atrSlMult} onChange={e => setSlMult(+e.target.value)} className="w-full accent-amber-500" />
          </div>
          <div>
            <label className="text-[10px] text-slate-500 uppercase tracking-wider">ATR TP ×<span className="ml-1 text-emerald-400 font-bold">{atrTpMult.toFixed(1)}</span></label>
            <input type="range" min={2} max={5} step={0.5} value={atrTpMult} onChange={e => setTpMult(+e.target.value)} className="w-full accent-emerald-500" />
          </div>
        </div>
      </div>

      {/* Period + Run */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-2 bg-[#0d1424] border border-slate-800/70 rounded-xl px-3 py-2">
          <Clock className="w-3.5 h-3.5 text-slate-500" />
          <span className="text-[10px] text-slate-500">Data:</span>
          {PERIOD_OPTIONS.map(opt => (
            <button key={opt.days} onClick={() => setDays(opt.days)} className={`text-[10px] px-2 py-0.5 rounded font-bold transition-colors ${days === opt.days ? "bg-blue-600 text-white" : "text-slate-500 hover:text-slate-300"}`}>
              {opt.label}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 bg-[#0d1424] border border-slate-800/70 rounded-xl px-3 py-2 cursor-pointer">
          <input type="checkbox" checked={runAllStocks} onChange={e => setRunAllStocks(e.target.checked)} className="accent-purple-500" />
          <span className="text-[10px] text-slate-400">Run semua saham</span>
          {runAllStocks && <span className="text-[9px] text-amber-400">(lebih lambat)</span>}
        </label>
        <button onClick={handleRun} disabled={running} className={`flex items-center gap-2 px-5 py-2 rounded-xl font-bold text-sm transition-all ${running ? "bg-slate-800 text-slate-500 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-900/40"}`}>
          {running ? <><RotateCcw className="w-4 h-4 animate-spin" />{loadingMsg || "Running..."}</> : <><Play className="w-4 h-4" />Run Backtest</>}
        </button>
      </div>

      {/* Stats */}
      {s && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
          {[
            { label:"Total Return",  val:`${s.totalReturn>0?"+":""}${s.totalReturn}%`, good:s.totalReturn>0 },
            { label:"Win Rate",      val:`${s.winRate}%`,          good:s.winRate>=55 },
            { label:"Profit Factor", val:s.profitFactor,           good:s.profitFactor>=1.5 },
            { label:"Max Drawdown",  val:`-${s.maxDD}%`,           good:s.maxDD<=15 },
            { label:"Sharpe Ratio",  val:s.sharpe,                 good:s.sharpe>=1 },
            { label:"Exp. Value",    val:`${s.ev>0?"+":""}${s.ev}%`, good:s.ev>0 },
            { label:"Total Trades",  val:s.totalTrades,            good:s.totalTrades>=20 },
            { label:"Avg Duration",  val:`${s.avgDuration}d`,      good:true },
            { label:"SL / TP Hits",  val:`${s.slHits} / ${s.tpHits}`, good:s.tpHits>s.slHits },
            { label:"p-value",       val:s.pValue,                 good:s.isSignificant },
          ].map(({ label, val, good }) => (
            <div key={label} className="bg-[#0d1424] border border-slate-800/60 rounded-xl p-3">
              <div className="text-[9px] text-slate-500 uppercase tracking-wider mb-1">{label}</div>
              <div className={`text-sm font-bold font-mono ${good ? "text-emerald-400" : "text-red-400"}`}>{val}</div>
            </div>
          ))}
        </div>
      )}

      {/* Quant Verdict */}
      {s && (
        <div className={`border rounded-xl p-3 flex items-start gap-3 ${s.isSignificant && s.profitFactor >= 1.5 ? "bg-emerald-950/30 border-emerald-700/40" : s.profitFactor >= 1.2 ? "bg-amber-950/20 border-amber-700/30" : "bg-red-950/20 border-red-800/30"}`}>
          {s.isSignificant && s.profitFactor >= 1.5 ? <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" /> : <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />}
          <div>
            <div className="text-xs font-bold text-white mb-0.5">Quant Verdict — {selTicker} · {s.dataPoints} hari data real BEI</div>
            <div className="text-[11px] text-slate-300 leading-relaxed">
              {s.isSignificant ? `✅ Edge statistically significant (p ${s.pValue}, t=${s.tStat}). ` : `⚠️ Edge belum significant secara statistik (p ${s.pValue}). `}
              {s.profitFactor >= 1.5 ? `PF ${s.profitFactor} ≥ 1.5 — edge solid. ` : s.profitFactor >= 1.2 ? `PF ${s.profitFactor} — marginal. ` : `PF ${s.profitFactor} < 1.2 — tidak ada edge. `}
              {s.maxDD > 20 && `⚠️ MaxDD ${s.maxDD}% terlalu besar untuk real capital. `}
              {s.sharpe < 0.5 && `⚠️ Sharpe ${s.sharpe} rendah. `}
              {s.regimeSummary && <span className="text-blue-300">· Regime filter aktif: {s.regimeSummary}</span>}
            </div>
          </div>
        </div>
      )}

      {/* AI Deep Analysis Button */}
      {s && (
        <div className="flex justify-end">
          <button
            onClick={handleAiAnalysis}
            disabled={aiLoading}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-xs transition-all ${aiLoading ? "bg-purple-900/40 text-purple-400 cursor-not-allowed" : "bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-900/40"}`}>
            {aiLoading
              ? <><span className="animate-spin">⚙</span> Menganalisa...</>
              : <><span>🔬</span> {analysisHistory.length > 0 ? `AI Iterasi ${analysisHistory.length + 1}` : "AI Deep Analysis"}</>}
          </button>
        </div>
      )}

      {/* AI Analysis Result */}
      {(aiAnalysis || aiLoading) && (
        <div className="bg-[#0a0f1e] border border-purple-700/40 rounded-xl overflow-hidden">
          <div className="flex items-center gap-2 px-4 py-2.5 border-b border-purple-800/30 bg-purple-950/30">
            <span className="text-xs font-bold text-purple-300">🧠 Claude AI — Quant Analysis</span>
            {aiLoading && <div className="flex gap-1 ml-1">{[0,1,2].map(i=><div key={i} className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-bounce" style={{animationDelay:`${i*0.15}s`}}/>)}</div>}
            {!aiLoading && aiAnalysis && (
              <button onClick={() => { setAiAnalysis(""); setAiParams(null); }} className="ml-auto text-[10px] text-slate-500 hover:text-slate-300">✕ Tutup</button>
            )}
          </div>
          <div className="p-4 text-[12px] text-slate-200 leading-relaxed whitespace-pre-wrap max-h-[460px] overflow-y-auto">
            {aiLoading && !aiAnalysis
              ? <span className="text-purple-400 animate-pulse">Menganalisa data backtest...</span>
              : aiAnalysis}
          </div>

          {/* Apply & Run Card */}
          {!aiLoading && aiParams && (
            <div className="border-t border-purple-800/30 bg-purple-950/20 p-4">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                  <div className="text-xs font-bold text-purple-300 mb-2">⚡ Parameter Rekomendasi AI</div>
                  <div className="flex flex-wrap gap-2">
                    {[
                      ["Score", `≥${aiParams.scoreThreshold}`, aiParams.scoreThreshold !== scoreThreshold],
                      ["Hold",  `${aiParams.holdDays}d`,       aiParams.holdDays !== holdDays],
                      ["SL",    `×${aiParams.atrSlMult}`,      aiParams.atrSlMult !== atrSlMult],
                      ["TP",    `×${aiParams.atrTpMult}`,      aiParams.atrTpMult !== atrTpMult],
                      ["Data",  `${aiParams.days===180?"6M":aiParams.days===365?"1Y":aiParams.days===730?"2Y":"3Y"}`, aiParams.days !== days],
                    ].map(([label, val, changed]) => (
                      <div key={label} className={`px-2.5 py-1 rounded-lg border text-[11px] font-mono font-bold ${changed ? "bg-purple-900/50 border-purple-600/60 text-purple-200" : "bg-slate-800/50 border-slate-700/50 text-slate-400"}`}>
                        <span className="text-slate-500 font-normal mr-1">{label}</span>{val}
                        {changed && <span className="ml-1 text-[9px] text-purple-400">←baru</span>}
                      </div>
                    ))}
                  </div>
                </div>
                <button
                  onClick={() => {
                    setScore(aiParams.scoreThreshold);
                    setHoldDays(aiParams.holdDays);
                    setSlMult(aiParams.atrSlMult);
                    setTpMult(aiParams.atrTpMult);
                    setDays(aiParams.days);
                    // TIDAK reset aiParams — biar card tetap muncul
                    // TIDAK reset result — biar AI button tetap aktif
                    setAiAnalysis("✅ Parameter AI diterapkan! Klik Run Backtest untuk lihat hasilnya.");
                  }}
                  className="flex items-center gap-2 px-5 py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-bold text-sm shadow-lg shadow-purple-900/50 transition-all whitespace-nowrap">
                  <span>▶</span> Apply & Run Ulang
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Charts */}
      {result && (
        <div className="bg-[#0d1424] border border-slate-800/60 rounded-xl overflow-hidden">
          <div className="flex border-b border-slate-800/60">
            {[["equity","Equity vs IHSG"],["drawdown","Drawdown"],["monte","Monte Carlo"],["walkfwd","Walk-Forward"]].map(([id, label]) => (
              <button key={id} onClick={() => setActiveTab(id)} className={`flex-1 text-[10px] font-semibold py-2.5 transition-colors ${activeTab === id ? "bg-blue-600/20 text-blue-400 border-b border-blue-500" : "text-slate-500 hover:text-slate-300"}`}>{label}</button>
            ))}
          </div>
          <div className="p-3 h-64">
            {activeTab === "equity" && (
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={result.mergedCurve}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="date" tick={{ fill:"#475569", fontSize:8 }} interval={Math.floor((result.mergedCurve.length || 1) / 6)} />
                  <YAxis tick={{ fill:"#475569", fontSize:9 }} domain={["auto","auto"]} />
                  <Tooltip contentStyle={{ background:"#0f172a", border:"1px solid #1e293b", borderRadius:8, fontSize:11 }} formatter={(v, n) => [v?.toFixed(2), n === "equity" ? `${selTicker} Strategy` : "IHSG B&H"]} />
                  <Legend wrapperStyle={{ fontSize:10 }} />
                  <ReferenceLine y={100} stroke="#475569" strokeDasharray="4 4" />
                  <Area type="monotone" dataKey="equity" name="equity" stroke="#3b82f6" fill="#1e3a5f" fillOpacity={0.4} strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="ihsg" name="ihsg" stroke="#f59e0b" strokeWidth={1.5} dot={false} strokeDasharray="5 3" />
                </ComposedChart>
              </ResponsiveContainer>
            )}
            {activeTab === "drawdown" && (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={result.mergedCurve}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="date" tick={{ fill:"#475569", fontSize:8 }} interval={Math.floor((result.mergedCurve.length || 1) / 6)} />
                  <YAxis tick={{ fill:"#475569", fontSize:9 }} tickFormatter={v => `${v.toFixed(0)}%`} />
                  <Tooltip contentStyle={{ background:"#0f172a", border:"1px solid #1e293b", borderRadius:8, fontSize:11 }} formatter={v => [`-${v?.toFixed(2)}%`, "Drawdown"]} />
                  <Area type="monotone" dataKey="drawdown" stroke="#ef4444" fill="#450a0a" fillOpacity={0.6} strokeWidth={2} dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            )}
            {activeTab === "monte" && mcResult && (
              <div className="h-full flex gap-4">
                <ResponsiveContainer width="60%" height="100%">
                  <BarChart data={mcResult.hist}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="range" tick={{ fill:"#475569", fontSize:8 }} interval={3} />
                    <YAxis tick={{ fill:"#475569", fontSize:9 }} />
                    <Tooltip contentStyle={{ background:"#0f172a", border:"1px solid #1e293b", borderRadius:8, fontSize:11 }} />
                    <Bar dataKey="count" name="Simulasi" fill="#8b5cf6" opacity={0.8} />
                  </BarChart>
                </ResponsiveContainer>
                <div className="w-44 space-y-1.5 py-2">
                  <div className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider mb-2">Distribusi 1000x sim.</div>
                  {[["P5 (worst)", mcResult.p5,"text-red-400"],["P25", mcResult.p25,"text-orange-400"],["P50 median", mcResult.p50,"text-blue-400"],["P75", mcResult.p75,"text-green-400"],["P95 (best)", mcResult.p95,"text-emerald-400"]].map(([l,v,c]) => (
                    <div key={l} className="flex justify-between"><span className="text-[9px] text-slate-500">{l}</span><span className={`text-[10px] font-bold ${c}`}>{v?.toFixed(1)}</span></div>
                  ))}
                  <div className="pt-1.5 border-t border-slate-800">
                    <div className="flex justify-between"><span className="text-[9px] text-slate-500">Profitable</span><span className={`text-[10px] font-bold ${mcResult.profitable >= 60 ? "text-emerald-400" : "text-red-400"}`}>{mcResult.profitable}%</span></div>
                    <div className="flex justify-between mt-1"><span className="text-[9px] text-slate-500">Median DD</span><span className="text-[10px] font-bold text-amber-400">-{mcResult.medDD?.toFixed(1)}%</span></div>
                  </div>
                </div>
              </div>
            )}
            {activeTab === "walkfwd" && (
              <div className="h-full overflow-auto">
                {!wfResult?.length ? (
                  <div className="text-center text-slate-500 text-[11px] pt-8">Data kurang untuk Walk-Forward. Coba periode 2Y atau 3Y.</div>
                ) : (
                  <>
                    <table className="w-full text-[11px]">
                      <thead><tr className="text-slate-500 text-[9px] uppercase tracking-wider">
                        {["Blok","Train","OOS Test","Best Thr","Best Hold","Train PF","OOS Return","OOS WR"].map(h => <th key={h} className="text-right px-2 pb-2 first:text-left">{h}</th>)}
                      </tr></thead>
                      <tbody>
                        {wfResult.map(b => (
                          <tr key={b.block} className="border-t border-slate-800/40">
                            <td className="px-2 py-1.5 text-slate-400">B{b.block}</td>
                            <td className="px-2 text-right text-slate-500 text-[9px]">{b.trainPeriod}</td>
                            <td className="px-2 text-right text-slate-500 text-[9px]">{b.testPeriod}</td>
                            <td className="px-2 text-right text-blue-400">{b.bestThr}</td>
                            <td className="px-2 text-right text-blue-400">{b.bestHold}d</td>
                            <td className="px-2 text-right text-amber-400">{b.trainPF?.toFixed(2)}</td>
                            <td className={`px-2 text-right font-bold ${b.testReturn >= 0 ? "text-emerald-400" : "text-red-400"}`}>{b.testReturn >= 0 ? "+" : ""}{b.testReturn?.toFixed(1)}%</td>
                            <td className={`px-2 text-right font-bold ${b.testWR >= 50 ? "text-emerald-400" : "text-red-400"}`}>{b.testWR?.toFixed(1)}%</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <div className="mt-3 p-2 bg-slate-900/50 rounded-lg text-[10px] text-slate-400">
                      <Info className="w-3 h-3 inline mr-1 text-blue-400" />
                      {wfResult.filter(b => b.testReturn > 0).length >= 3 ? "✅ Mayoritas blok OOS positif — tidak overfitted." : "⚠️ Banyak blok OOS negatif — kemungkinan overfitting."}
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* All stocks */}
      {allResult && (
        <div className="bg-[#0d1424] border border-slate-800/60 rounded-xl overflow-hidden">
          <div className="px-4 py-2.5 border-b border-slate-800/60 flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-xs font-bold text-white">Ranking Semua Saham — Score ≥ {scoreThreshold}</span>
            <span className="text-[10px] text-slate-500">({allResult.length} saham)</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-[11px]">
              <thead><tr className="text-slate-500 text-[9px] uppercase tracking-wider bg-slate-900/40">
                {["Ticker","Sektor","Return","WR%","PF","Sharpe","MaxDD","EV","Trades","p-val"].map(h => <th key={h} className="text-right px-3 py-2 first:text-left">{h}</th>)}
              </tr></thead>
              <tbody>
                {allResult.sort((a, b) => (b.profitFactor ?? 0) - (a.profitFactor ?? 0)).map(r => (
                  <tr key={r.ticker} className="border-t border-slate-800/30 hover:bg-slate-900/30 transition-colors">
                    <td className="px-3 py-1.5 font-bold text-white">{r.ticker}</td>
                    <td className="px-3 text-left text-[9px]" style={{ color: SECTOR_C[r.sector] ?? "#94a3b8" }}>{r.sector}</td>
                    <td className={`px-3 text-right font-bold ${r.totalReturn >= 0 ? "text-emerald-400" : "text-red-400"}`}>{r.totalReturn >= 0 ? "+" : ""}{r.totalReturn?.toFixed(1)}%</td>
                    <td className={`px-3 text-right ${r.winRate >= 55 ? "text-emerald-400" : r.winRate >= 45 ? "text-amber-400" : "text-red-400"}`}>{r.winRate?.toFixed(1)}%</td>
                    <td className={`px-3 text-right ${r.profitFactor >= 1.5 ? "text-emerald-400" : r.profitFactor >= 1.2 ? "text-amber-400" : "text-red-400"}`}>{r.profitFactor?.toFixed(2)}</td>
                    <td className={`px-3 text-right ${r.sharpe >= 1 ? "text-emerald-400" : r.sharpe >= 0.5 ? "text-amber-400" : "text-red-400"}`}>{r.sharpe?.toFixed(2)}</td>
                    <td className={`px-3 text-right ${r.maxDD <= 10 ? "text-emerald-400" : r.maxDD <= 20 ? "text-amber-400" : "text-red-400"}`}>-{r.maxDD?.toFixed(1)}%</td>
                    <td className={`px-3 text-right ${r.ev > 0 ? "text-emerald-400" : "text-red-400"}`}>{r.ev >= 0 ? "+" : ""}{r.ev?.toFixed(2)}%</td>
                    <td className="px-3 text-right text-slate-400">{r.totalTrades}</td>
                    <td className={`px-3 text-right text-[10px] ${r.isSignificant ? "text-emerald-400" : "text-slate-500"}`}>{r.pValue}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Trade Log */}
      {result?.trades?.length > 0 && (
        <div className="bg-[#0d1424] border border-slate-800/60 rounded-xl overflow-hidden">
          <button onClick={() => setShowLog(v => !v)} className="w-full flex items-center justify-between px-4 py-2.5 hover:bg-slate-900/30 transition-colors">
            <div className="flex items-center gap-2">
              <BookOpen className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-xs font-bold text-white">Trade Log</span>
              <span className="text-[10px] text-slate-500">({result.trades.length} trades · tanggal real)</span>
            </div>
            {showLog ? <ChevronUp className="w-3.5 h-3.5 text-slate-500" /> : <ChevronDown className="w-3.5 h-3.5 text-slate-500" />}
          </button>
          {showLog && (
            <div className="overflow-x-auto max-h-56 overflow-y-auto sthin">
              <table className="w-full text-[11px]">
                <thead className="sticky top-0 bg-slate-900"><tr className="text-slate-500 text-[9px] uppercase tracking-wider">
                  {["#","Entry Date","Exit Date","Entry Px","Exit Px","P/L%","Dur","Score","Regime","Setup","Exit By"].map(h => <th key={h} className="text-right px-3 py-2 first:text-left">{h}</th>)}
                </tr></thead>
                <tbody>
                  {result.trades.map(t => (
                    <tr key={t.id} className="border-t border-slate-800/30">
                      <td className="px-3 py-1.5 text-slate-500">{t.id}</td>
                      <td className="px-3 text-right text-slate-400 text-[10px]">{t.entryDate}</td>
                      <td className="px-3 text-right text-slate-400 text-[10px]">{t.exitDate}</td>
                      <td className="px-3 text-right text-white">{t.entryPrice.toLocaleString()}</td>
                      <td className="px-3 text-right text-white">{t.exitPrice.toLocaleString()}</td>
                      <td className={`px-3 text-right font-bold ${t.plPct >= 0 ? "text-emerald-400" : "text-red-400"}`}>{t.plPct >= 0 ? "+" : ""}{t.plPct}%</td>
                      <td className="px-3 text-right text-slate-400">{t.duration}d</td>
                      <td className="px-3 text-right text-blue-400">{t.score}</td>
                      <td className={`px-3 text-right text-[9px] font-bold ${
                        t.regime === "BULL" ? "text-emerald-400" :
                        t.regime === "BEAR" ? "text-red-400" :
                        t.regime === "SIDEWAYS" ? "text-amber-400" : "text-slate-400"
                      }`}>{t.regime ?? "-"}</td>
                      <td className="px-3 text-right text-[9px] text-purple-400">{t.setupType ?? "-"}</td>
                      <td className={`px-3 text-right text-[9px] font-bold ${t.exitReason === "TP" ? "text-emerald-400" : t.exitReason === "SL" ? "text-red-400" : "text-slate-400"}`}>{t.exitReason}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Empty state */}
      {!result && !running && !error && (
        <div className="text-center py-16 text-slate-600">
          <Cpu className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <div className="text-sm font-semibold mb-1">Backtest Engine Siap</div>
          <div className="text-[11px]">Menggunakan data historis real dari backend — bukan simulasi random</div>
          <div className="text-[10px] mt-1 text-slate-700">Pastikan backend berjalan di localhost:8000</div>
        </div>
      )}
    </div>
  );
}
