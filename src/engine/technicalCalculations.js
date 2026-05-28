// ══════════════════════════════════════════════════════════════
//  TECHNICAL INDICATORS & RISK MATH ENGINE
// ══════════════════════════════════════════════════════════════

export function calcSMA(data, p) {
  return data.map((_, i) =>
    i < p - 1 ? null :
    parseFloat((data.slice(i - p + 1, i + 1).reduce((s, v) => s + v, 0) / p).toFixed(4))
  );
}

export function calcEMA(data, p) {
  const k = 2 / (p + 1);
  const r = [];
  let ema = null;
  for (let i = 0; i < data.length; i++) {
    if (i < p - 1) { r.push(null); continue; }
    if (i === p - 1) {
      ema = data.slice(0, p).reduce((s, v) => s + v, 0) / p;
    } else {
      ema = data[i] * k + ema * (1 - k);
    }
    r.push(parseFloat(ema.toFixed(4)));
  }
  return r;
}

export function calcRSI(closes, p = 14) {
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

export function calcMACD(closes, f = 12, s = 26, sig = 9) {
  const ef = calcEMA(closes, f), es = calcEMA(closes, s);
  const macdLine = closes.map((_, i) =>
    ef[i] != null && es[i] != null
      ? parseFloat((ef[i] - es[i]).toFixed(4)) : null
  );
  const signalLine = Array(closes.length).fill(null);
  const k = 2 / (sig + 1);
  let sigEma = null, count = 0, seedSum = 0;
  for (let i = 0; i < macdLine.length; i++) {
    if (macdLine[i] == null) continue;
    count++;
    if (count < sig) { seedSum += macdLine[i]; continue; }
    if (count === sig) {
      seedSum += macdLine[i];
      sigEma = seedSum / sig;
    } else {
      sigEma = macdLine[i] * k + sigEma * (1 - k);
    }
    signalLine[i] = parseFloat(sigEma.toFixed(4));
  }
  const histogram = macdLine.map((v, i) =>
    v != null && signalLine[i] != null
      ? parseFloat((v - signalLine[i]).toFixed(4)) : null
  );
  return { macd: macdLine, signal: signalLine, histogram };
}

export function calcBB(closes, p = 20, sd = 2) {
  const sma = calcSMA(closes, p);
  return closes.map((_, i) => {
    if (sma[i] == null) return { upper: null, middle: null, lower: null };
    const slice = closes.slice(i - p + 1, i + 1), m = sma[i];
    const std = Math.sqrt(slice.reduce((s, v) => s + (v - m) ** 2, 0) / p);
    return {
      upper: parseFloat((m + sd * std).toFixed(2)),
      middle: parseFloat(m.toFixed(2)),
      lower: parseFloat((m - sd * std).toFixed(2)),
    };
  });
}

export function calcStoch(highs, lows, closes, kp = 14, dp = 3) {
  const k = closes.map((_, i) => {
    if (i < kp - 1) return null;
    const hh = Math.max(...highs.slice(i - kp + 1, i + 1));
    const ll = Math.min(...lows.slice(i - kp + 1, i + 1));
    return hh === ll ? 50 : parseFloat(((closes[i] - ll) / (hh - ll) * 100).toFixed(2));
  });
  const d = k.map((_, i) => {
    const sl = k.slice(Math.max(0, i - dp + 1), i + 1).filter(v => v != null);
    return sl.length === dp
      ? parseFloat((sl.reduce((s, v) => s + v, 0) / dp).toFixed(2)) : null;
  });
  return { k, d };
}

export function calcStochRSI(closes, rsiP = 14, stochP = 14, kSmooth = 3, dSmooth = 3) {
  const rsi = calcRSI(closes, rsiP);
  const validRsi = rsi.map(v => v ?? 50);
  const k = validRsi.map((_, i) => {
    if (i < stochP - 1) return null;
    const slice = validRsi.slice(i - stochP + 1, i + 1);
    const hh = Math.max(...slice), ll = Math.min(...slice);
    return hh === ll ? 50 : parseFloat(((validRsi[i] - ll) / (hh - ll) * 100).toFixed(2));
  });
  const smoothK = k.map((_, i) => {
    const sl = k.slice(Math.max(0, i - kSmooth + 1), i + 1).filter(v => v != null);
    return sl.length === kSmooth ? parseFloat((sl.reduce((s, v) => s + v, 0) / sl.length).toFixed(2)) : null;
  });
  const smoothD = smoothK.map((_, i) => {
    const sl = smoothK.slice(Math.max(0, i - dSmooth + 1), i + 1).filter(v => v != null);
    return sl.length === dSmooth ? parseFloat((sl.reduce((s, v) => s + v, 0) / sl.length).toFixed(2)) : null;
  });
  return { k: smoothK, d: smoothD };
}

export function calcADX(highs, lows, closes, p = 14) {
  const n = closes.length;
  const nullArr = () => Array(n).fill(null);
  if (n < p * 2 + 2) return { adx: nullArr(), pdi: nullArr(), mdi: nullArr() };

  const tr = [], pDM = [], mDM = [];
  for (let i = 1; i < n; i++) {
    const h = highs[i], l = lows[i], pc = closes[i - 1];
    tr.push(Math.max(h - l, Math.abs(h - pc), Math.abs(l - pc)));
    const up = highs[i] - highs[i - 1], dn = lows[i - 1] - lows[i];
    pDM.push(up > dn && up > 0 ? up : 0);
    mDM.push(dn > up && dn > 0 ? dn : 0);
  }

  let smTR  = tr.slice(0, p).reduce((s, v) => s + v, 0);
  let smPDM = pDM.slice(0, p).reduce((s, v) => s + v, 0);
  let smMDM = mDM.slice(0, p).reduce((s, v) => s + v, 0);

  const adxArr = nullArr(), pdiArr = nullArr(), mdiArr = nullArr();
  const dxVals = [];

  for (let i = p; i < tr.length; i++) {
    smTR  = smTR  - smTR  / p + tr[i];
    smPDM = smPDM - smPDM / p + pDM[i];
    smMDM = smMDM - smMDM / p + mDM[i];

    const pdi = smTR === 0 ? 0 : (smPDM / smTR) * 100;
    const mdi = smTR === 0 ? 0 : (smMDM / smTR) * 100;
    const sumDI = pdi + mdi;
    const dx = sumDI === 0 ? 0 : Math.abs(pdi - mdi) / sumDI * 100;

    pdiArr[i + 1] = parseFloat(pdi.toFixed(2));
    mdiArr[i + 1] = parseFloat(mdi.toFixed(2));
    dxVals.push({ idx: i + 1, dx });
  }

  if (dxVals.length >= p) {
    let adx = dxVals.slice(0, p).reduce((s, v) => s + v.dx, 0) / p;
    adxArr[dxVals[p - 1].idx] = parseFloat(adx.toFixed(2));
    for (let i = p; i < dxVals.length; i++) {
      adx = (adx * (p - 1) + dxVals[i].dx) / p;
      adxArr[dxVals[i].idx] = parseFloat(adx.toFixed(2));
    }
  }

  return { adx: adxArr, pdi: pdiArr, mdi: mdiArr };
}

export function calcATR(highs, lows, closes, p = 14) {
  const n = closes.length;
  if (n < p + 1) return Array(n).fill(null);
  const result = Array(n).fill(null);
  let atr = 0;
  for (let i = 1; i <= p; i++) {
    atr += Math.max(
      highs[i] - lows[i],
      Math.abs(highs[i] - closes[i - 1]),
      Math.abs(lows[i] - closes[i - 1])
    );
  }
  atr /= p;
  result[p] = parseFloat(atr.toFixed(4));
  for (let i = p + 1; i < n; i++) {
    const tr = Math.max(
      highs[i] - lows[i],
      Math.abs(highs[i] - closes[i - 1]),
      Math.abs(lows[i] - closes[i - 1])
    );
    atr = (atr * (p - 1) + tr) / p;
    result[i] = parseFloat(atr.toFixed(4));
  }
  return result;
}

export function calcOBV(closes, vols) {
  let o = 0;
  return closes.map((c, i) => {
    if (i === 0) return 0;
    o += c > closes[i - 1] ? vols[i] : c < closes[i - 1] ? -vols[i] : 0;
    return o;
  });
}

export function calcFibonacci(high, low) {
  const diff = high - low;
  return {
    r0:    Math.round(high),
    r236:  Math.round(high - diff * 0.236),
    r382:  Math.round(high - diff * 0.382),
    r500:  Math.round(high - diff * 0.500),
    r618:  Math.round(high - diff * 0.618),
    r786:  Math.round(high - diff * 0.786),
    r1000: Math.round(low),
  };
}

export function calcSharpe(returns, avgHoldingDays = 10, riskFreeAnnual = 0.065) {
  if (returns.length < 2) return 0;
  const rfPerTrade = riskFreeAnnual * (avgHoldingDays / 252);
  const mean = returns.reduce((s, v) => s + v, 0) / returns.length;
  const variance = returns.reduce((s, v) => s + (v - mean) ** 2, 0) / (returns.length - 1);
  const std = Math.sqrt(variance);
  if (std === 0) return 0;
  const annFactor = Math.sqrt(252 / avgHoldingDays);
  return parseFloat(((mean - rfPerTrade) / std * annFactor).toFixed(2));
}

export function detectDivergence(closes, rsi, macdHist, lookback = 20) {
  const n = closes.length - 1;
  if (n < lookback) return { rsi: null, macd: null };

  const sliceC = closes.slice(n - lookback, n + 1);
  const sliceR = rsi.slice(n - lookback, n + 1).map(v => v ?? 50);
  const sliceM = macdHist.slice(n - lookback, n + 1).map(v => v ?? 0);

  const priceLow1  = Math.min(...sliceC.slice(0, lookback / 2));
  const priceLow2  = Math.min(...sliceC.slice(lookback / 2));
  const priceHigh1 = Math.max(...sliceC.slice(0, lookback / 2));
  const priceHigh2 = Math.max(...sliceC.slice(lookback / 2));

  const rsiLow1  = Math.min(...sliceR.slice(0, lookback / 2));
  const rsiLow2  = Math.min(...sliceR.slice(lookback / 2));
  const rsiHigh1 = Math.max(...sliceR.slice(0, lookback / 2));
  const rsiHigh2 = Math.max(...sliceR.slice(lookback / 2));

  const macdLow1  = Math.min(...sliceM.slice(0, lookback / 2));
  const macdLow2  = Math.min(...sliceM.slice(lookback / 2));

  let rsiDiv = null, macdDiv = null;

  if (priceLow2 < priceLow1 * 0.995 && rsiLow2 > rsiLow1 + 2)
    rsiDiv = { type: "BULLISH", label: "Bullish Divergence", desc: "Harga turun tapi RSI naik → potensi reversal atas" };

  if (priceHigh2 > priceHigh1 * 1.005 && rsiHigh2 < rsiHigh1 - 2)
    rsiDiv = { type: "BEARISH", label: "Bearish Divergence", desc: "Harga naik tapi RSI turun → potensi reversal bawah" };

  if (priceLow2 < priceLow1 * 0.995 && macdLow2 > macdLow1 + 0.5)
    macdDiv = { type: "BULLISH", label: "MACD Bullish Div" };

  return { rsi: rsiDiv, macd: macdDiv };
}

export function detectMarketRegime(closes, highs, lows) {
  const n = closes.length - 1;
  const s = n - 1;
  if (s < 50) return { regime: "UNKNOWN", strength: 0, label: "Data kurang" };

  const ma50  = calcEMA(closes, 50);
  const ma200 = calcEMA(closes, 200);
  const atr   = calcATR(highs, lows, closes, 14);
  const rsi   = calcRSI(closes, 14);

  const c    = closes[s];
  const m50  = ma50[s] ?? c;
  const m200 = ma200[s] ?? c;
  const atrV = atr[s] ?? 0;
  const rsiV = rsi[s] ?? 50;

  const atrPct = (atrV / c) * 100;

  let score = 0;
  const details = [];

  if (m50 > m200)   { score += 2; details.push("MA50>MA200 (Golden Cross)"); }
  else              { score -= 2; details.push("MA50<MA200 (Death Cross)"); }

  if (c > m50)      { score += 1; details.push("Harga > MA50"); }
  else              { score -= 1; details.push("Harga < MA50"); }

  if (c > m200)     { score += 1; details.push("Harga > MA200"); }
  else              { score -= 1; details.push("Harga < MA200"); }

  if (rsiV > 50)    { score += 1; details.push(`RSI ${rsiV.toFixed(1)} > 50`); }
  else              { score -= 1; details.push(`RSI ${rsiV.toFixed(1)} < 50`); }

  const recentHighs = highs.slice(s - 20, s + 1);
  const firstHalf = Math.max(...recentHighs.slice(0, 10));
  const secondHalf = Math.max(...recentHighs.slice(10));
  if (secondHalf > firstHalf) { score += 1; details.push("Higher Highs terdeteksi"); }
  else                        { score -= 1; details.push("Lower Highs terdeteksi"); }

  let regime, label, color;
  if (score >= 3)       { regime = "BULL";    label = "Bull Market";    color = "text-emerald-400"; }
  else if (score <= -3) { regime = "BEAR";    label = "Bear Market";    color = "text-red-400"; }
  else if (atrPct < 1.2){ regime = "SIDEWAYS"; label = "Sideways / Konsolidasi"; color = "text-amber-400"; }
  else                  { regime = "CHOPPY";  label = "Choppy / Tidak Jelas"; color = "text-orange-400"; }

  return { regime, label, color, score, details, atrPct: parseFloat(atrPct.toFixed(2)) };
}

export function detectSetup(candles) {
  if (candles.length < 50) return { type: null, conditions: [], score: 0, maxScore: 5 };
  const closes = candles.map(c => c.close);
  const highs  = candles.map(c => c.high);
  const lows   = candles.map(c => c.low);
  const opens  = candles.map(c => c.open);
  const vols   = candles.map(c => c.volume);

  const ma20 = calcEMA(closes, 20);
  const ma50 = calcEMA(closes, 50);
  const ma200= calcEMA(closes, 200);
  const rsi  = calcRSI(closes, 14);
  const macd = calcMACD(closes);

  const n   = candles.length - 2;
  const c   = closes[n];
  const o   = opens[n];
  const r   = rsi[n];
  const m20 = ma20[n], m50 = ma50[n], m200 = ma200[n];

  const avgVol  = vols.slice(n - 20, n).reduce((s, v) => s + v, 0) / 20;
  const cv      = vols[n];
  const volDry  = cv < avgVol * 0.7;
  const volSpike= cv > avgVol * 1.5;

  const bodySize  = Math.abs(c - o);
  const lowerWick = Math.min(o, c) - lows[n];
  const upperWick = highs[n] - Math.max(o, c);

  const isHammer = lowerWick > bodySize * 2 && upperWick < bodySize * 0.5 && bodySize > 0;

  const prevBearish = closes[n - 1] < opens[n - 1];
  const prevBullish = closes[n - 1] > opens[n - 1];
  const isBullEngulf = prevBearish
    && o < closes[n - 1]
    && c > opens[n - 1];

  const isShootingStar = upperWick > bodySize * 2 && lowerWick < bodySize * 0.5 && bodySize > 0;
  const isBearEngulf = prevBullish && o > closes[n - 1] && c < opens[n - 1];

  const l15H  = Math.max(...highs.slice(n - 14, n + 1));
  const l15L  = Math.min(...lows.slice(n - 14, n + 1));
  const consol= (l15H - l15L) / l15L < 0.06;
  const mv    = macd.macd[n];

  const pullConds = [
    { met: m50 != null && m200 != null && m50 > m200,           label: "MA50 > MA200 (Uptrend)" },
    { met: c >= (m20 ?? c) * 0.98 && c <= (m20 ?? c) * 1.02,   label: "Harga di area MA20 (Pullback zone)" },
    { met: r != null && r >= 38 && r <= 55,                     label: "RSI 38-55 (Pullback sehat)" },
    { met: volDry,                                               label: "Volume mengering saat turun" },
    { met: isHammer || isBullEngulf,                            label: "Candle reversal (Hammer/Bull Engulfing)" },
  ];
  const boConds = [
    { met: consol,                        label: "Konsolidasi ≥ 3 minggu" },
    { met: volSpike,                      label: "Volume spike saat breakout" },
    { met: c > l15H * 0.995,             label: "Harga break resistance" },
    { met: mv != null && mv > 0,         label: "MACD positif" },
  ];
  const btConds = [
    { met: r != null && r < 30,                                           label: "RSI < 30 (Oversold ekstrem)" },
    { met: c < (m50 ?? c) * 0.90,                                        label: "Harga jauh di bawah MA50 (>10%)" },
    { met: mv != null && macd.macd[n - 1] != null && mv > macd.macd[n-1], label: "MACD histogram membalik" },
    { met: volSpike,                                                       label: "Volume spike (capitulation)" },
  ];
  const bearConds = [
    { met: m50 != null && m200 != null && m50 < m200,           label: "MA50 < MA200 (Downtrend)" },
    { met: r != null && r > 65,                                 label: "RSI > 65 (Overbought)" },
    { met: isShootingStar || isBearEngulf,                      label: "Candle reversal (Shooting Star/Bear Engulfing)" },
    { met: mv != null && mv < 0,                                label: "MACD negatif" },
  ];

  const ps  = pullConds.filter(x => x.met).length;
  const bs  = boConds.filter(x => x.met).length;
  const bts = btConds.filter(x => x.met).length;
  const brs = bearConds.filter(x => x.met).length;

  if (ps >= 3)  return { type: "PULLBACK",      conditions: pullConds, score: ps, maxScore: 5, pct: 70 };
  if (bs >= 3)  return { type: "BREAKOUT",      conditions: boConds,  score: bs, maxScore: 4, pct: 20 };
  if (bts >= 3) return { type: "BOTTOM_FISHING",conditions: btConds,  score: bts, maxScore: 4, pct: 10 };
  if (brs >= 3) return { type: "BEARISH",       conditions: bearConds, score: brs, maxScore: 4, pct: 0 };
  return {
    type: null, conditions: pullConds, score: ps, maxScore: 5,
    nearest: ps >= bs ? "PULLBACK" : "BREAKOUT",
    nearestScore: Math.max(ps, bs),
  };
}

export function confirmSignal(candles) {
  if (candles.length < 30) return { confirmed: false, passed: 0, checks: [], direction: null };
  const closes = candles.map(c => c.close);
  const vols   = candles.map(c => c.volume);
  const highs  = candles.map(c => c.high);
  const lows   = candles.map(c => c.low);
  const n      = candles.length - 2;
  const ma20   = calcEMA(closes, 20);
  const rsi    = calcRSI(closes, 14);
  const macd   = calcMACD(closes);
  const avgVol = vols.slice(n - 10, n).reduce((s, v) => s + v, 0) / 10;

  const rec = candles.slice(n - 3, n + 1);
  const bullish = [
    { label: "Price Action Bullish (Higher High + Higher Low)", met: rec[3].high > rec[1].high && rec[3].low > rec[1].low, value: "HH/HL" },
    { label: "Volume konfirmasi di atas rata-rata",              met: vols[n] > avgVol,                                    value: `${(vols[n]/avgVol*100).toFixed(0)}% avg` },
    { label: "RSI > 50 dan sedang naik",                        met: rsi[n] != null && rsi[n] > 50 && rsi[n] > (rsi[n-1] ?? 0), value: rsi[n]?.toFixed(1) ?? "N/A" },
    { label: "MACD bullish crossover (baru terjadi)",           met: macd.macd[n] != null && macd.signal[n] != null && macd.macd[n] > macd.signal[n] && (macd.macd[n-1] ?? 0) <= (macd.signal[n-1] ?? 0), value: macd.macd[n]?.toFixed(2) ?? "N/A" },
    { label: "Harga di atas MA20",                             met: ma20[n] != null && closes[n] > ma20[n],              value: ma20[n]?.toLocaleString() ?? "N/A" },
  ];
  const passed = bullish.filter(x => x.met).length;
  return {
    confirmed: passed >= 3,
    passed, total: 5,
    checks: bullish,
    direction: passed >= 3 ? "BULLISH" : passed <= 1 ? "BEARISH" : "NEUTRAL",
  };
}

export function calcPositionSize(portfolio, riskPct, entry, sl) {
  const riskAmt = portfolio * (riskPct / 100);
  const slDist  = Math.abs(entry - sl);
  const slPct   = slDist / entry;
  const posVal  = riskAmt / slPct;
  const shares  = Math.floor(posVal / entry / 100) * 100;
  return {
    riskAmount:    Math.round(riskAmt),
    positionValue: Math.round(posVal),
    shares,
    actualRisk:    Math.round(shares * slDist),
    slPct:         parseFloat((slPct * 100).toFixed(2)),
    maxAllowed:    Math.round(portfolio * 0.20),
    isOverMax:     posVal > portfolio * 0.20,
  };
}

export function calcPyramid(entry, sl, target, shares) {
  return {
    entries: [
      { tranche: 1, shares: Math.round(shares * 0.40 / 100) * 100, price: entry,                    note: "Setup terkonfirmasi", pct: 40 },
      { tranche: 2, shares: Math.round(shares * 0.30 / 100) * 100, price: Math.round(entry * 1.03), note: "Setelah profit +3%",   pct: 30 },
      { tranche: 3, shares: Math.round(shares * 0.30 / 100) * 100, price: Math.round(entry * 1.05), note: "Setelah profit +5%",   pct: 30 },
    ],
    tps: [
      { pct: "50%", price: Math.round(entry * 1.05), gain: "+5%",                                         action: "Jual 50% → SL ke Breakeven" },
      { pct: "30%", price: Math.round(entry * 1.10), gain: "+10%",                                        action: "Jual 30%" },
      { pct: "20%", price: target,                   gain: `+${((target/entry-1)*100).toFixed(1)}%`, action: "Trailing stop" },
    ],
    breakevenSL: entry,
    trailingSL:  Math.round(entry * 1.03),
  };
}

export function checkPsychology(journal) {
  let streak = 0;
  for (let i = journal.length - 1; i >= 0; i--) {
    if (journal[i].result === "LOSS") streak++; else break;
  }
  const pls     = journal.map((_, i) => journal.slice(0, i + 1).reduce((s, t) => s + (t.plPct ?? 0), 0));
  const maxDD   = pls.length ? Math.min(0, ...pls) : 0;
  const wins    = journal.filter(t => t.result === "WIN");
  const losses  = journal.filter(t => t.result === "LOSS");
  const winRate = journal.length ? wins.length / journal.length * 100 : 0;
  const avgWin  = wins.length   ? wins.reduce((s, t)   => s + (t.plPct ?? 0), 0) / wins.length   : 0;
  const avgLoss = losses.length ? Math.abs(losses.reduce((s, t) => s + (t.plPct ?? 0), 0) / losses.length) : 0;
  const profitFactor = avgLoss === 0
    ? (avgWin > 0 ? 99 : 1)
    : parseFloat((avgWin * wins.length / (avgLoss * losses.length)).toFixed(2));
  const holdingDays = journal.length
    ? journal.reduce((s, t) => s + (t.duration ?? 0), 0) / journal.length : 0;
  const returns = journal.map(t => (t.plPct ?? 0) / 100);
  const sharpe = calcSharpe(returns, Math.max(holdingDays, 1));

  const ev = winRate > 0
    ? parseFloat(((winRate / 100 * avgWin) - ((1 - winRate / 100) * avgLoss)).toFixed(2))
    : 0;

  const alerts = [];
  if (streak >= 2) alerts.push({ level: "warning", msg: `${streak} loss berturut-turut → Break 1 hari, review strategy` });
  if (streak >= 3) alerts.push({ level: "danger",  msg: "3+ loss berturut-turut → Break 1 minggu, full evaluation" });
  if (maxDD <= -5) alerts.push({ level: "warning", msg: "Drawdown > 5% → Kurangi position size 50%" });
  if (maxDD <= -10)alerts.push({ level: "danger",  msg: "Drawdown > 10% → STOP trading sekarang!" });
  const monthlyReturn = journal
    .filter(t => new Date(t.date).getMonth() === new Date().getMonth())
    .reduce((s, t) => s + (t.plPct ?? 0), 0);
  if (monthlyReturn >= 4) alerts.push({ level: "info", msg: `Return bulan ini: +${monthlyReturn.toFixed(2)}% (Target 2-4% tercapai). Pertimbangkan reduce exposure.` });

  return {
    streak,
    maxDD:         parseFloat(maxDD.toFixed(2)),
    winRate:       parseFloat(winRate.toFixed(1)),
    profitFactor,
    avgWin:        parseFloat(avgWin.toFixed(2)),
    avgLoss:       parseFloat(avgLoss.toFixed(2)),
    holdingDays:   parseFloat(holdingDays.toFixed(1)),
    sharpe,
    ev,
    alerts,
    tradingAllowed:  streak < 3 && maxDD > -10,
    sizeMultiplier:  maxDD <= -5 ? 0.5 : 1.0,
    monthlyReturn:   parseFloat(monthlyReturn.toFixed(2)),
  };
}

export function getFactorWeights(regime) {
  const weights = {
    BULL:     { tech: 0.40, fund: 0.25, sentiment: 0.20, flow: 0.15 },
    BEAR:     { tech: 0.20, fund: 0.40, sentiment: 0.20, flow: 0.20 },
    SIDEWAYS: { tech: 0.30, fund: 0.20, sentiment: 0.25, flow: 0.25 },
    CHOPPY:   { tech: 0.25, fund: 0.30, sentiment: 0.25, flow: 0.20 },
    UNKNOWN:  { tech: 0.30, fund: 0.30, sentiment: 0.25, flow: 0.15 },
  };
  return weights[regime] ?? weights.UNKNOWN;
}

export function getRegimeAllowedSetups(regime) {
  const allowed = {
    BULL:     ["PULLBACK", "BREAKOUT"],
    BEAR:     ["BEARISH", "BOTTOM_FISHING"],
    SIDEWAYS: ["BREAKOUT"],
    CHOPPY:   ["PULLBACK", "BREAKOUT"],
    UNKNOWN:  ["PULLBACK", "BREAKOUT", "BOTTOM_FISHING"],
  };
  return allowed[regime] ?? allowed.UNKNOWN;
}

export function applyRegimeGate(setup, regime) {
  const allowed = getRegimeAllowedSetups(regime);
  if (!setup.type) return { gated: false, reason: null, penaltyPct: 0 };
  if (regime === "CHOPPY") {
    if (setup.type === "PULLBACK" || setup.type === "BREAKOUT") {
      return { gated: false, reason: "CHOPPY tapi setup valid — penalty 20%", penaltyPct: 20 };
    }
    return { gated: true, reason: "Market choppy — setup tidak reliable", penaltyPct: 50 };
  }
  if (!allowed.includes(setup.type)) {
    const reasons = {
      PULLBACK:      `Pullback kurang optimal di regime ${regime}`,
      BREAKOUT:      `Breakout kurang reliable di regime ${regime}`,
      BOTTOM_FISHING:`Bottom fishing tidak sesuai di regime ${regime}`,
      BEARISH:       `Bearish setup hanya valid di Bear regime`,
    };
    return {
      gated: true,
      reason: reasons[setup.type] ?? `Setup tidak cocok dengan ${regime} regime`,
      penaltyPct: 40,
    };
  }
  return { gated: false, reason: null, penaltyPct: 0 };
}

export function calcStrategyWeights(journal) {
  const setupTypes = ["PULLBACK", "BREAKOUT", "BOTTOM_FISHING", "BEARISH"];
  const stats = {};
  setupTypes.forEach(k => { stats[k] = { win: 0, total: 0, avgPL: 0, plSum: 0 }; });

  journal.forEach(t => {
    const key = t.type?.toUpperCase();
    if (!stats[key]) return;
    stats[key].total++;
    if (t.result === "WIN") stats[key].win++;
    stats[key].plSum += (t.plPct ?? 0);
  });

  const weights = {};
  setupTypes.forEach(k => {
    const s = stats[k];
    if (s.total === 0) {
      weights[k] = 1.0;
      return;
    }
    const winRate  = s.win / s.total;
    const avgPL    = s.plSum / s.total;

    const rawWeight = 0.70 + (winRate * 0.60);
    const plBonus = avgPL > 0 ? Math.min(0.10, avgPL / 100) : Math.max(-0.10, avgPL / 100);

    weights[k] = parseFloat(Math.min(1.35, Math.max(0.65, rawWeight + plBonus)).toFixed(3));
  });

  return { weights, stats };
}

export function calcPositionSizeATR(portfolio, riskPct, entry, atrValue, atrMultiplier = 2.0) {
  const atrSL    = Math.round(entry - atrValue * atrMultiplier);
  const slDist   = Math.abs(entry - atrSL);
  const slPct    = slDist / entry;
  const riskAmt  = portfolio * (riskPct / 100);
  const posVal   = riskAmt / slPct;
  const shares   = Math.floor(posVal / entry / 100) * 100;

  return {
    riskAmount:     Math.round(riskAmt),
    positionValue:  Math.round(posVal),
    shares,
    actualRisk:     Math.round(shares * slDist),
    slPct:          parseFloat((slPct * 100).toFixed(2)),
    atrSL,
    atrMultiplier,
    atrValue:       Math.round(atrValue),
    maxAllowed:     Math.round(portfolio * 0.20),
    isOverMax:      posVal > portfolio * 0.20,
  };
}

export function checkPortfolioRisk(positions, portfolio, prices) {
  const sectors = {};
  let totalRiskPct = 0;
  const positionCount = positions.length;
  positions.forEach(p => {
    const curr = prices[p.ticker] ?? p.avgPrice;
    const slDist = Math.abs(curr - p.sl) / curr;
    const posVal = curr * p.shares;
    const riskPct = (posVal * slDist / portfolio) * 100;
    totalRiskPct += riskPct;
    sectors[p.sectorOf ?? "Unknown"] = (sectors[p.sectorOf ?? "Unknown"] ?? 0) + 1;
  });
  const investedVal = positions.reduce((s, p) => s + (prices[p.ticker] ?? p.avgPrice) * p.shares, 0);
  const cashPct = ((portfolio - investedVal) / portfolio) * 100;
  const maxSectorCount = Math.max(...Object.values(sectors), 0);
  const warnings = [];
  if (positionCount > 8) warnings.push({ level: "warning", msg: `Terlalu banyak posisi (${positionCount}). Maksimal 5-8 saham.` });
  if (positionCount < 3 && positionCount > 0) warnings.push({ level: "info", msg: `Hanya ${positionCount} posisi. Diversifikasi ke 5-8 saham.` });
  if (maxSectorCount > 3) warnings.push({ level: "warning", msg: `${maxSectorCount} saham dari sektor yang sama. Maks 3 per sektor.` });
  if (cashPct < 30) warnings.push({ level: "warning", msg: `Cash hanya ${cashPct.toFixed(1)}%. Harus selalu ada 30% cash.` });
  if (totalRiskPct > 5) warnings.push({ level: "danger", msg: `Total risk ${totalRiskPct.toFixed(1)}%. Melebihi batas 5% (5 posisi).` });
  return { totalRiskPct: parseFloat(totalRiskPct.toFixed(2)), cashPct: parseFloat(cashPct.toFixed(1)), positionCount, sectors, maxSectorCount, warnings, investedVal };
}
