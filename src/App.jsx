import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import {
  Home, Search, Briefcase, BookOpen, FlaskConical,
  SquareCheck as CheckSquare, Lightbulb, Newspaper, CalendarDays,
  Bell, Settings as SettingsIcon, Activity, Brain, HelpCircle,
  AlertTriangle, AlertCircle, CheckCircle, ChevronUp, ChevronDown,
  ArrowUpRight, ArrowDownRight, RefreshCw, Layers, Award, Cpu, XCircle
} from "lucide-react";

// Sub-components & shared definitions
import { Sidebar } from "./components/Sidebar";
import { Header } from "./components/Header";
import { Watchlist } from "./components/Watchlist";
import { RiskMonitor } from "./components/RiskMonitor";
import { MoneyFlowWidget } from "./components/MoneyFlowWidget";
import { TechnicalChart, SignalBadge, SetupBadge } from "./components/TechnicalChart";
import { OrderModal } from "./components/OrderModal";
import { Screener } from "./components/Screener";
import { MoneyFlowScanner } from "./components/MoneyFlowScanner";
import BacktestEngine from "./components/BacktestEngine";
import { TradingJournal } from "./components/TradingJournal";
import { AIChat } from "./components/AIChat";
import { Settings } from "./components/Settings";
import { Routine } from "./components/Routine";
import { AIInsights, MarketNews, EconomicCalendar, HelpAndGuide } from "./components/ExtraViews";

// Technical Calculations Engine
import {
  calcRSI, calcMACD, calcBB, calcStoch, calcStochRSI, calcADX, calcATR, calcOBV,
  calcEMA, calcFibonacci, detectDivergence, detectMarketRegime,
  detectSetup, confirmSignal, calcPositionSize, calcPyramid, checkPsychology,
  getFactorWeights, getRegimeAllowedSetups, applyRegimeGate, calcStrategyWeights,
  calcPositionSizeATR, checkPortfolioRisk
} from "./engine/technicalCalculations";

// Universal Constants
import { BEI_UNIVERSE, LS_KEYS, SECTOR_C, PIE_C, isMarketOpen } from "./engine/beiUniverse";

const Card = ({ children, className = "" }) => (
  <div className={`glass-card glass-card-hover ${className}`}>
    {children}
  </div>
);

const CardH = ({ children, className = "" }) => (
  <div className={`px-4 py-3 border-b border-slate-800/25 text-[10px] text-slate-400 uppercase tracking-[0.08em] font-bold flex items-center gap-2 ${className}`}>
    {children}
  </div>
);

const StatBox = ({ label, value, sub, color = "text-white" }) => (
  <div className="glass-card glass-card-hover px-3.5 py-3 flex flex-col justify-between transition-all">
    <div className="text-[9px] text-slate-400 uppercase tracking-[0.08em] font-bold mb-1">{label}</div>
    <div className={`text-sm font-bold font-space-mono ${color}`}>{value}</div>
    {sub && <div className={`text-[10px] font-medium mt-0.5 ${color} opacity-60 font-space-mono`}>{sub}</div>}
  </div>
);

const CustomTick = ({ x, y, payload, fontSize = 8 }) => (
  <text x={x} y={y + 4} textAnchor="middle" fill="#64748b" fontSize={fontSize}>{payload?.value}</text>
);
const CustomTickSmall = (props) => <CustomTick {...props} fontSize={8} />;
const CustomTickMed   = (props) => <CustomTick {...props} fontSize={9} />;
const CustomTickLg    = (props) => <CustomTick {...props} fontSize={10} />;

const CT = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-[11px] shadow-2xl min-w-[140px]">
      <div className="text-slate-400 mb-1.5 font-medium">{label}</div>
      {payload.map((p, i) => (
        <div key={i} className="flex justify-between gap-3">
          <span style={{ color: p.color }}>{p.name}</span>
          <span className="text-white font-mono font-bold">{typeof p.value === "number" ? p.value.toLocaleString() : p.value}</span>
        </div>
      ))}
    </div>
  );
};

export function RegimeSpeedometer({ regime, regimeGate }) {
  if (!regime) return null;
  const score = regime.score ?? 0;
  const angle = (score / 6) * 80; // maps -6 to -80 deg, and +6 to +80 deg
  
  // Needle color based on regime
  const needleColor = 
    regime.regime === "BULL"   ? "#10b981" : // emerald
    regime.regime === "BEAR"   ? "#ef4444" : // red
    regime.regime === "CHOPPY" ? "#f97316" : // orange
    "#f59e0b"; // amber for sideways

  const allowedSetups = getRegimeAllowedSetups(regime.regime);

  return (
    <div className="bg-slate-900/35 border border-slate-800/40 rounded-xl p-4 flex flex-col items-center justify-center relative overflow-hidden shadow-inner">
      <div className="text-[10px] text-slate-500 uppercase tracking-widest font-bold self-start mb-3">Market Regime Speedometer</div>
      
      <div className="relative w-44 h-24 flex items-center justify-center">
        {/* Arc Background */}
        <svg viewBox="0 0 100 50" className="w-full h-full">
          <defs>
            <linearGradient id="gaugeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ef4444" stopOpacity="0.8" />    {/* Bear - Red */}
              <stop offset="35%" stopColor="#f97316" stopOpacity="0.8" />   {/* Choppy - Orange */}
              <stop offset="65%" stopColor="#f59e0b" stopOpacity="0.8" />   {/* Sideways - Amber */}
              <stop offset="100%" stopColor="#10b981" stopOpacity="0.8" />  {/* Bull - Emerald */}
            </linearGradient>
            <filter id="glowNeedle" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="0" stdDeviation="1.5" floodColor={needleColor} floodOpacity="0.8" />
            </filter>
            <filter id="glowCenter" x="-50%" y="-50%" width="200%" height="200%">
              <feDropShadow dx="0" dy="0" stdDeviation="2" floodColor="#ffffff" floodOpacity="0.5" />
            </filter>
          </defs>
          
          {/* Gauge Track */}
          <path 
            d="M 10 45 A 35 35 0 0 1 90 45" 
            fill="none" 
            stroke="url(#gaugeGrad)" 
            strokeWidth="7" 
            strokeLinecap="round"
          />
          
          {/* Inner ticks or track */}
          <path 
            d="M 15 45 A 30 30 0 0 1 85 45" 
            fill="none" 
            stroke="#1e293b" 
            strokeWidth="1" 
            strokeDasharray="1, 2"
          />
          
          {/* Center Point */}
          <circle cx="50" cy="45" r="4" fill="#ffffff" filter="url(#glowCenter)" />
          <circle cx="50" cy="45" r="2.5" fill={needleColor} />
          
          {/* Needle Pointer */}
          <g transform={`rotate(${angle} 50 45)`}>
            <polygon 
              points="49,45 51,45 50.3,16 49.7,16" 
              fill={needleColor} 
              filter="url(#glowNeedle)"
              className="transition-transform duration-700 ease-out"
            />
          </g>
        </svg>

        {/* Floating Digital Details */}
        <div className="absolute bottom-1 text-center">
          <div className={`text-sm font-extrabold tracking-wider ${regime.color} animate-pulse-slow`}>
            {regime.label}
          </div>
          <div className="text-[9px] text-slate-500 font-mono tracking-widest uppercase mt-0.5 font-space-mono">
            STRENGTH: {score > 0 ? `+${score}` : score} · {regime.atrPct}% ATR
          </div>
        </div>
      </div>

      {/* Allowed Setups Indicator */}
      <div className="w-full grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-slate-800/40 text-[10px]">
        <div className="bg-slate-950/40 border border-slate-800/50 rounded-lg p-2 flex flex-col justify-between">
          <span className="text-slate-500">Allowed Setup</span>
          <span className="font-semibold text-white mt-0.5 truncate" title={allowedSetups.join(", ")}>
            {allowedSetups.join(", ") || "None"}
          </span>
        </div>
        <div className="bg-slate-950/40 border border-slate-800/50 rounded-lg p-2 flex flex-col justify-between">
          <span className="text-slate-500">Regime Gate Status</span>
          <span className={`font-semibold mt-0.5 truncate ${regimeGate.gated ? "text-orange-400" : "text-emerald-400"}`}>
            {regimeGate.gated ? "⚠ Gated (−" + regimeGate.penaltyPct + "%)" : "✓ Active"}
          </span>
        </div>
      </div>
      
      {regimeGate.gated && (
        <div className="w-full mt-2 text-[9px] text-orange-400 font-medium bg-orange-950/20 border border-orange-800/30 rounded-lg px-2.5 py-1.5 leading-snug">
          ⚠ {regimeGate.reason}
        </div>
      )}
    </div>
  );
}

// Local storage persistent readers
function lsGet(key, fallback) {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : fallback;
  } catch { return fallback; }
}

function lsSet(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}

async function askClaude(systemPrompt, userMessage, onChunk) {
  const BT_API = localStorage.getItem("nevgo_backend_url") || "http://localhost:8000";
  try {
    const messages = [
      { role: "system", content: systemPrompt },
      { role: "user", content: userMessage },
    ];

    if (onChunk) {
      // Streaming SSE
      const res = await fetch(`${BT_API}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || `HTTP ${res.status}`);
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let full = "";
      let buffer = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const data = line.slice(6).trim();
          if (data === "[DONE]") continue;
          try {
            const parsed = JSON.parse(data);
            if (parsed.text) {
              full += parsed.text;
              onChunk(full);
            }
            if (parsed.error) {
              onChunk(`Error: ${parsed.error}`);
              return full || `Error: ${parsed.error}`;
            }
          } catch {}
        }
      }
      return full;
    } else {
      // Direct REST API response
      const res = await fetch(`${BT_API}/api/chat/direct`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || `HTTP ${res.status}`);
      }
      const data = await res.json();
      return data.content || "";
    }
  } catch (err) {
    const msg = `Error: ${err.message}`;
    onChunk?.(msg);
    return msg;
  }
}

async function apiFetch(path) {
  const BT_API = localStorage.getItem("nevgo_backend_url") || "http://localhost:8000";
  try {
    const res = await fetch(`${BT_API}${path}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (e) {
    console.warn(`[API] ${path} gagal, pakai fallback:`, e.message);
    return null;
  }
}

function parseHistory(data) {
  if (!data?.history?.length) return null;
  return data.history.map(d => {
    const raw = d.date ?? "";
    const iso = raw.slice(0, 10);
    const [y, m, dy] = iso.split("-").map(Number);
    if (!y || !m || !dy) return null;
    return {
      date: iso,
      open: Math.round(d.open),
      high: Math.round(d.high),
      low: Math.round(d.low),
      close: Math.round(d.close),
      volume: d.volume ?? 0,
    };
  }).filter(c => c !== null && c.close > 0);
}

function getPrevClose(q) {
  return q?.prev_close ?? q?.previous_close ?? q?.regularMarketPreviousClose ?? null;
}

function genIntraday(base) {
  const ts = ["09:00","09:15","09:30","09:45","10:00","10:15","10:30","10:45","11:00","11:15","11:30","11:45","13:30","13:45","14:00","14:15","14:30","14:45","15:00","15:15","15:30","15:45","16:00"];
  let p = base * 0.985;
  return ts.map(t => {
    p += (Math.random() - 0.47) * base * 0.003;
    return { time: t, price: Math.round(p), volume: Math.floor(Math.random() * 7e6 + 800000) };
  });
}

function genWeekly(daily) {
  if (!daily.length) return [];
  const groups = {};
  daily.forEach(c => {
    if (!c.date) return;
    const [y, m, d] = c.date.slice(0, 10).split("-").map(Number);
    const dt = new Date(y, m - 1, d);
    const day = dt.getDay();
    const diff = day === 0 ? -6 : 1 - day;
    dt.setDate(dt.getDate() + diff);
    const key = `${dt.getFullYear()}-${String(dt.getMonth()+1).padStart(2,"0")}-${String(dt.getDate()).padStart(2,"0")}`;
    if (!groups[key]) groups[key] = [];
    groups[key].push(c);
  });
  return Object.keys(groups).sort().map(key => {
    const slice = groups[key];
    return {
      date:   key,
      open:   slice[0].open,
      high:   Math.max(...slice.map(c => c.high)),
      low:    Math.min(...slice.map(c => c.low)),
      close:  slice[slice.length - 1].close,
      volume: slice.reduce((s, c) => s + c.volume, 0),
    };
  });
}

function genMonthly(daily) {
  if (!daily.length) return [];
  const groups = {};
  daily.forEach(c => {
    const key = c.date.slice(0, 7);
    if (!groups[key]) groups[key] = [];
    groups[key].push(c);
  });
  return Object.keys(groups).sort().map(key => {
    const slice = groups[key];
    return {
      date:   key + "-01",
      open:   slice[0].open,
      high:   Math.max(...slice.map(c => c.high)),
      low:    Math.min(...slice.map(c => c.low)),
      close:  slice[slice.length - 1].close,
      volume: slice.reduce((s, c) => s + c.volume, 0),
    };
  });
}

export default function App() {
  const [time, setTime] = useState(new Date());
  const [ihsg, setIhsg] = useState({ price: "—", changePct: 0 });
  const [lq45, setLq45] = useState({ price: "—", changePct: 0 });
  const [menu, setMenu] = useState("dashboard");
  const [sidebar, setSidebar] = useState(true);
  
  const [apiKey, setApiKey] = useState(() => localStorage.getItem("nevgo_apikey") || "");
  const [sel, setSel] = useState(BEI_UNIVERSE[0]);
  const [dailyCandles, setDailyCandles] = useState([]);
  const [candleDataSource, setCandleDataSource] = useState("unavailable");
  const [intraday, setIntraday] = useState([]);
  const [timeframe, setTimeframe] = useState("D");
  const [showFib, setShowFib] = useState(false);
  
  const [portfolio, setPortfolio] = useState(() => lsGet(LS_KEYS.portfolio, 500_000_000));
  const [journal, setJournal] = useState(() => lsGet(LS_KEYS.journal, []));
  const [screened, setScreened] = useState([]);
  const [scanning, setScanning] = useState(false);
  const [fundamentals, setFundamentals] = useState({});
  const [scanPct, setScanPct] = useState(0);
  const [mfData, setMfData] = useState([]);
  const [mfLoading, setMfLoading] = useState(false);
  const [mfTs, setMfTs] = useState(null);
  const [orderModal, setOrderModal] = useState(null);
  const [positions, setPositions] = useState(() => lsGet(LS_KEYS.positions, []));
  
  const [prices, setPrices] = useState(() => {
    const saved = lsGet(LS_KEYS.prevPrices, {});
    return Object.fromEntries(
      BEI_UNIVERSE.map(s => [s.ticker, saved[s.ticker] ?? null])
    );
  });
  const [prevPrices, setPrevPrices] = useState(() => lsGet(LS_KEYS.prevPrices, {}));
  const [alerts, setAlerts] = useState(() => lsGet(LS_KEYS.alerts, []));
  const [weeklyDone, setWeeklyDone] = useState(() => lsGet(LS_KEYS.weeklyDone, {}));
  const [routineDone, setRoutineDone] = useState(() => lsGet(LS_KEYS.routineDone, {}));
  const [activeTab, setActiveTab] = useState("chart");
  const [recentTrades, setRecentTrades] = useState(() => lsGet(LS_KEYS.trades, []));
  const [aiSignalLog, setAiSignalLog] = useState(() => lsGet(LS_KEYS.aiLog, []));

  // AI Insight states
  const [aiScreenerInsight, setAiScreenerInsight] = useState(() => lsGet(LS_KEYS.screenerInsight, ""));
  const [aiScreenerTs, setAiScreenerTs] = useState(() => lsGet(LS_KEYS.screenerTs, null));
  const [aiScreenerLoading, setAiScreenerLoading] = useState(false);
  const [aiChartInsight, setAiChartInsight] = useState("");
  const [aiChartLoading, setAiChartLoading] = useState(false);
  const [aiJournalInsight, setAiJournalInsight] = useState("");
  const [aiJournalLoading, setAiJournalLoading] = useState(false);

  // AI Feed, News, Calendar states
  const [insightsList, setInsightsList] = useState([]);
  const [insightsLoading, setInsightsLoading] = useState(false);
  const [insightsTs, setInsightsTs] = useState(null);
  const [newsList, setNewsList] = useState([]);
  const [newsLoading, setNewsLoading] = useState(false);
  const [newsTs, setNewsTs] = useState(null);
  const [calendarList, setCalendarList] = useState([]);
  const [calendarLoading, setCalendarLoading] = useState(false);
  const [calendarTs, setCalendarTs] = useState(null);

  // Persistent AI Assistant chat history
  const [chatMessages, setChatMessages] = useState([
    { role: "assistant", content: "Halo! Saya asisten AI NEVGO. Tanya apa saja tentang saham BEI, analisa teknikal, atau trading!" }
  ]);

  const psych = useMemo(() => checkPsychology(journal), [journal]);
  const portRisk = useMemo(() => checkPortfolioRisk(positions, portfolio, prices), [positions, portfolio, prices]);
  const marketOpen = isMarketOpen(time);
  const unreadAlerts = alerts.filter(a => !a.read).length;

  const weeklyCandles = useMemo(() => genWeekly(dailyCandles), [dailyCandles]);
  const monthlyCandles = useMemo(() => genMonthly(dailyCandles), [dailyCandles]);

  const candleSource = useMemo(() => {
    if (timeframe === "ID") return [];
    if (timeframe === "W") return weeklyCandles.slice(-52);
    if (timeframe === "M") return monthlyCandles.slice(-12);
    const n = timeframe === "1W" ? 5 : timeframe === "1M" ? 20 : timeframe === "3M" ? 60 : 30;
    return dailyCandles.slice(-n);
  }, [timeframe, dailyCandles, weeklyCandles, monthlyCandles]);

  // AI Analysis Memo Block
  const aiResult = useMemo(() => {
    if (dailyCandles.length < 30) return null;
    const closes = dailyCandles.map(c => c.close);
    const highs  = dailyCandles.map(c => c.high);
    const lows   = dailyCandles.map(c => c.low);
    const vols   = dailyCandles.map(c => c.volume);

    const rsi      = calcRSI(closes);
    const macd     = calcMACD(closes);
    const bb       = calcBB(closes);
    const stoch    = calcStoch(highs, lows, closes);
    const stochRsi = calcStochRSI(closes);
    const adxObj   = calcADX(highs, lows, closes);
    const atr      = calcATR(highs, lows, closes);
    const obv      = calcOBV(closes, vols);
    const ma20     = calcEMA(closes, 20);
    const ma50     = calcEMA(closes, 50);
    const ma200    = calcEMA(closes, 200);
    
    const n        = dailyCandles.length - 1;
    const atrNow   = atr[n] ?? 0;

    const regime   = detectMarketRegime(closes, highs, lows);
    const setup    = detectSetup(dailyCandles);
    const confirm  = confirmSignal(dailyCandles);
    const regimeGate = applyRegimeGate(setup, regime.regime);
    const { weights: stratWeights, stats: stratStats } = calcStrategyWeights(journal);
    const divergence = detectDivergence(closes, rsi, macd.histogram);

    const high52   = Math.max(...highs.slice(-252));
    const low52    = Math.min(...lows.slice(-252));
    const fib      = calcFibonacci(high52, low52);

    const f = fundamentals[sel.ticker] || {};
    let fundScore = 0;
    if (f.roe > 15) fundScore += 20; if (f.roe > 20) fundScore += 10;
    if (f.der != null && f.der < 1.5) fundScore += 20; if (f.der != null && f.der < 1.0) fundScore += 10;
    if (f.npm > 10) fundScore += 15;
    if (f.per > 0 && f.per < 20) fundScore += 15; if (f.per > 0 && f.per < 15) fundScore += 10;
    fundScore = Math.min(fundScore, 100);

    const techScore = Math.round(
      (setup.score / (setup.maxScore || 5)) * 50 + (confirm.passed / 5) * 50
    );

    const w = getFactorWeights(regime.regime);
    const recentBars = Math.min(20, n);
    let obvScore = 0;
    for (let i = n - recentBars + 1; i <= n; i++) {
      if (closes[i] > closes[i-1] && vols[i] > vols[i-1]) obvScore++;
      else if (closes[i] < closes[i-1] && vols[i] > vols[i-1]) obvScore--;
    }
    const sentimentDyn = Math.min(100, Math.max(0, 50 + (obvScore / recentBars) * 100));

    let mfScore = 0;
    for (let i = n - recentBars + 1; i <= n; i++) {
      const range = highs[i] - lows[i];
      if (range > 0) mfScore += (closes[i] - lows[i]) / range;
    }
    const moneyflowDyn = Math.min(100, Math.max(0, (mfScore / recentBars) * 100));

    let composite = Math.round(
      fundScore    * w.fund +
      techScore    * w.tech +
      sentimentDyn * w.sentiment +
      moneyflowDyn * w.flow
    );

    if (regimeGate.gated) {
      composite = Math.round(composite * (1 - regimeGate.penaltyPct / 100));
    }

    const setupKey = setup.type?.toUpperCase();
    const stratMultiplier = setupKey && stratWeights[setupKey] ? stratWeights[setupKey] : 1.0;
    const hasHistoricalData = setupKey && (stratStats[setupKey]?.total ?? 0) > 0;
    if (hasHistoricalData) {
      composite = Math.min(100, Math.round(composite * stratMultiplier));
    }

    let signal = "HOLD";
    const allowedSetups = getRegimeAllowedSetups(regime.regime);
    const setupAllowed  = !setup.type || allowedSetups.includes(setup.type);

    if (regime.regime === "CHOPPY") {
      signal = "HOLD";
    } else if (regime.regime === "BEAR") {
      if (composite >= 85 && setup.type === "BOTTOM_FISHING") signal = "BUY";
      else if (setup.type === "BEARISH" && composite >= 60)   signal = "SELL";
      else if (composite < 35)                                signal = "STRONG SELL";
      else                                                     signal = "HOLD";
    } else {
      if (!setupAllowed) {
        signal = "HOLD";
      } else if (composite >= 80 && setup.type === "PULLBACK")     signal = "STRONG BUY";
      else if (composite >= 70 && confirm.confirmed)               signal = "BUY";
      else if (composite >= 70 && setup.type === "BREAKOUT")       signal = "BUY";
      else if (setup.type === "BEARISH" && composite < 50)         signal = "SELL";
      else if (composite < 40)                                     signal = "SELL";
      else if (composite < 30)                                     signal = "STRONG SELL";
    }

    const ev = psych.winRate > 0
      ? parseFloat(((psych.winRate/100 * psych.avgWin) - ((1-psych.winRate/100) * psych.avgLoss)).toFixed(2))
      : 0;

    const liveEntry    = closes[n];
    const atrPositionSize = atrNow > 0
      ? calcPositionSizeATR(portfolio * psych.sizeMultiplier, 1, liveEntry, atrNow, 2.0)
      : null;

    const dynamicSL = atrNow > 0 ? Math.round(liveEntry - 2 * atrNow) : Math.round(liveEntry * 0.97);

    const wCloses  = weeklyCandles.map(c => c.close);
    const mCloses  = monthlyCandles.map(c => c.close);
    const wMA20    = calcEMA(wCloses, 20);
    const wRsi     = calcRSI(wCloses);
    const mMA20    = calcEMA(mCloses, 20);
    
    const wn = wCloses.length - 1, mn = mCloses.length - 1;
    const weeklyTrend  = wn >= 0 ? (wCloses[wn] > (wMA20[wn] ?? 0) ? "BULLISH" : "BEARISH") : "—";
    const monthlyTrend = mn >= 0 ? (mCloses[mn] > (mMA20[mn] ?? 0) ? "BULLISH" : "BEARISH") : "—";
    const dailyTrend   = ma50[n] != null && ma200[n] != null ? (ma50[n] > ma200[n] ? "BULLISH" : "BEARISH") : "—";

    return {
      composite, signal, fundScore, techScore, sentimentDyn, moneyflowDyn,
      setup, confirm, regime, regimeGate,
      divergence, stratWeights, stratStats,
      factorWeights: w,
      stratMultiplier, hasHistoricalData, setupAllowed,
      rsi, macd, bb, stoch, stochRsi,
      adx: adxObj.adx, pdi: adxObj.pdi, mdi: adxObj.mdi,
      atr, obv, ma20, ma50, ma200, fib, n, ev,
      atrPositionSize,
      rsiLast:    rsi[n],
      macdLast:   macd.macd[n], macdSig: macd.signal[n], macdHist: macd.histogram[n],
      bbLast:     bb[n],
      stochK:     stoch.k[n],   stochD: stoch.d[n],
      stochRsiK:  stochRsi.k[n], stochRsiD: stochRsi.d[n],
      adxLast:    adxObj.adx[n], pdiLast: adxObj.pdi[n], mdiLast: adxObj.mdi[n],
      atrLast:    atr[n],
      ma20Last:   ma20[n], ma50Last: ma50[n], ma200Last: ma200[n],
      weeklyTrend, monthlyTrend, dailyTrend,
      wMA20, wRsi, wRsiLast: wRsi[wn], wCloses, mCloses, mMA20,
      dynamicSL
    };
  }, [dailyCandles, sel, weeklyCandles, monthlyCandles, psych, journal, fundamentals]);

  const fibForChart = useMemo(() => {
    if (!candleSource.length) return null;
    const h = Math.max(...candleSource.map(c => c.high));
    const l = Math.min(...candleSource.map(c => c.low));
    return calcFibonacci(h, l);
  }, [candleSource]);

  // Derived Sizing Values
  const livePrice = prices[sel.ticker] ?? null;
  const prevPrice = (prevPrices[sel.ticker] && prevPrices[sel.ticker] !== livePrice)
    ? prevPrices[sel.ticker]
    : dailyCandles.length > 1
    ? dailyCandles[dailyCandles.length - 2].close
    : livePrice;
  const priceDiff = livePrice - prevPrice;
  const pricePct = prevPrice ? ((priceDiff / prevPrice) * 100).toFixed(2) : "0.00";
  const liveSL = aiResult?.dynamicSL ?? Math.round(livePrice * 0.97);
  const liveTP = aiResult?.atrPositionSize
    ? Math.round(livePrice + (livePrice - liveSL) * 3)
    : Math.round(livePrice * 1.10);
  const sizing = calcPositionSize(portfolio * psych.sizeMultiplier, 1, livePrice, liveSL);
  const portPL = positions.reduce((s, p) => s + ((prices[p.ticker] ?? p.avgPrice) - p.avgPrice) * p.shares, 0);
  const portVal = portfolio + portPL;

  // Real-time Clock Sync
  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  // Fetch JCI/LQ45 summary indices
  useEffect(() => {
    async function fetchIndices() {
      try {
        const res = await fetch("http://localhost:8000/market/summary");
        if (!res.ok) return;
        const data = await res.json();
        if (data.ihsg && !data.ihsg.error) {
          const price = data.ihsg.price ?? data.ihsg.last ?? null;
          const prev  = data.ihsg.prev_close ?? data.ihsg.previous_close ?? null;
          const chg   = price && prev ? parseFloat(((price - prev) / prev * 100).toFixed(2)) : (data.ihsg.change_pct ?? 0);
          setIhsg({ price: price ? price.toLocaleString("id-ID") : "—", changePct: chg });
        }
        if (data.lq45 && !data.lq45.error) {
          const price = data.lq45.price ?? data.lq45.last ?? null;
          const prev  = data.lq45.prev_close ?? data.lq45.previous_close ?? null;
          const chg   = price && prev ? parseFloat(((price - prev) / prev * 100).toFixed(2)) : (data.lq45.change_pct ?? 0);
          setLq45({ price: price ? price.toLocaleString("id-ID") : "—", changePct: chg });
        }
      } catch (e) {}
    }
    fetchIndices();
    const t = setInterval(fetchIndices, 60_000);
    return () => clearInterval(t);
  }, []);

  // Initial pricing seed
  useEffect(() => {
    async function fetchInitialPrices() {
      const [bbcaQuote, histData] = await Promise.all([
        apiFetch("/quote/BBCA"),
        apiFetch("/history/BBCA"),
      ]);
      if (bbcaQuote?.price) {
        const realPrice = Math.round(bbcaQuote.price);
        setPrices(prev => ({ ...prev, BBCA: realPrice }));
        setIntraday(genIntraday(realPrice));
        const realCandles = parseHistory(histData);
        if (realCandles && realCandles.length >= 30) {
          realCandles[realCandles.length - 1].close = realPrice;
          setDailyCandles(realCandles);
          setCandleDataSource("real");
        } else {
          setCandleDataSource("unavailable");
        }
      }

      const allTickers = BEI_UNIVERSE.map(s => s.ticker).join(",");
      const batch = await apiFetch(`/batch/quotes?tickers=${allTickers}`);
      if (batch?.quotes) {
        const newPrices = {};
        Object.entries(batch.quotes).forEach(([ticker, q]) => {
          if (q?.price) newPrices[ticker] = Math.round(q.price);
        });
        if (Object.keys(newPrices).length > 0) {
          setPrices(prev => ({ ...prev, ...newPrices }));
          const saved = JSON.parse(localStorage.getItem("nevgo_prevprices") || "{}");
          localStorage.setItem("nevgo_prevprices", JSON.stringify({ ...saved, ...newPrices }));
        }
      }

      const fundBatch = await apiFetch(`/batch/fundamentals?tickers=${allTickers}`);
      if (fundBatch?.fundamentals) {
        setFundamentals(fundBatch.fundamentals);
      }
    }
    fetchInitialPrices();
  }, []);

  // Price Polling
  useEffect(() => {
    async function pollPrices(forceUpdate = false) {
      if (!isMarketOpen() && !forceUpdate) return;
      const tickers = BEI_UNIVERSE.map(s => s.ticker).join(",");
      const batch = await apiFetch(`/batch/quotes?tickers=${tickers}`);
      if (batch?.quotes) {
        const newPrices = {};
        const newPrev = {};
        Object.entries(batch.quotes).forEach(([ticker, q]) => {
          if (q?.price) newPrices[ticker] = Math.round(q.price);
          const pc = getPrevClose(q);
          if (pc) newPrev[ticker] = Math.round(pc);
        });
        if (Object.keys(newPrices).length > 0) {
          setPrices(prev => ({ ...prev, ...newPrices }));
          setSel(prev => {
            const rp = newPrices[prev.ticker];
            if (rp) {
              setDailyCandles(c => {
                if (!c.length) return c;
                const updated = [...c];
                updated[updated.length - 1] = { ...updated[updated.length - 1], close: rp };
                return updated;
              });
            }
            return prev;
          });
        }
        if (Object.keys(newPrev).length > 0) {
          setPrevPrices(prev => {
            const n = { ...prev, ...newPrev };
            lsSet(LS_KEYS.prevPrices, n);
            return n;
          });
        }
      }
    }

    pollPrices(true);
    const t = setInterval(pollPrices, 30_000);
    return () => clearInterval(t);
  }, []);

  // Risk Limit Warning Alerts
  useEffect(() => {
    const t = setInterval(() => {
      positions.forEach(pos => {
        const curr = prices[pos.ticker] ?? pos.avgPrice;
        if (curr <= pos.sl * 1.01) {
          setAlerts(prev => {
            if (prev.some(a => a.ticker === pos.ticker && a.type === "SL_NEAR" && !a.read)) return prev;
            return [{ id: Date.now(), ticker: pos.ticker, type: "SL_NEAR", msg: `⚠️ ${pos.ticker} mendekati SL Rp ${pos.sl?.toLocaleString() ?? "?"}!`, time: "Baru saja", level: "danger", read: false }, ...prev];
          });
        }
        if (curr >= pos.tp * 0.99) {
          setAlerts(prev => {
            if (prev.some(a => a.ticker === pos.ticker && a.type === "TP_NEAR" && !a.read)) return prev;
            return [{ id: Date.now(), ticker: pos.ticker, type: "TP_NEAR", msg: `🎯 ${pos.ticker} mendekati TP Rp ${pos.tp?.toLocaleString() ?? "?"}!`, time: "Baru saja", level: "success", read: false }, ...prev];
          });
        }
      });
    }, 10_000);
    return () => clearInterval(t);
  }, [positions, prices]);

  // Tab views content hydration hooks
  useEffect(() => {
    if (menu === "insights" && insightsList.length === 0 && !insightsLoading) fetchAiInsights();
  }, [menu]);
  useEffect(() => {
    if (menu === "news" && newsList.length === 0 && !newsLoading) fetchAiNews();
  }, [menu]);
  useEffect(() => {
    if (menu === "calendar" && calendarList.length === 0 && !calendarLoading) fetchAiCalendar();
  }, [menu]);

  // Local Storage State Syncer Effects
  useEffect(() => { lsSet(LS_KEYS.positions,   positions);   }, [positions]);
  useEffect(() => { lsSet(LS_KEYS.journal,     journal);     }, [journal]);
  useEffect(() => { lsSet(LS_KEYS.portfolio,   portfolio);   }, [portfolio]);
  useEffect(() => { lsSet(LS_KEYS.alerts,      alerts);      }, [alerts]);
  useEffect(() => { lsSet(LS_KEYS.trades,      recentTrades);}, [recentTrades]);
  useEffect(() => { lsSet(LS_KEYS.aiLog,       aiSignalLog); }, [aiSignalLog]);
  useEffect(() => { lsSet(LS_KEYS.weeklyDone,  weeklyDone);  }, [weeklyDone]);
  useEffect(() => { lsSet(LS_KEYS.routineDone, routineDone); }, [routineDone]);
  useEffect(() => { if (aiScreenerInsight) lsSet(LS_KEYS.screenerInsight, aiScreenerInsight); }, [aiScreenerInsight]);
  useEffect(() => { if (aiScreenerTs)      lsSet(LS_KEYS.screenerTs,      aiScreenerTs);      }, [aiScreenerTs]);

  // Claude AI functions
  const runAiScreenerInsight = useCallback(async () => {
    if (!screened.length) return;
    setAiScreenerLoading(true); setAiScreenerInsight("");
    const top5 = screened.slice(0, 5).map(s =>
      `${s.ticker}(${s.name}): Score ${s.score}, Signal ${s.signal}, Setup ${s.setup?.type ?? "N/A"}, Harga Rp ${s.price?.toLocaleString()}, CHG ${s.chgPct ?? 0}%, ROE ${fundamentals[s.ticker]?.roe ?? "N/A"}%, PER ${fundamentals[s.ticker]?.per ?? "N/A"}x, Catalyst: ${s.catalyst}`
    ).join("\n");
    const system = `Kamu adalah analis saham BEI senior. Berikan analisa singkat, tajam, dan actionable dalam Bahasa Indonesia. Gaya profesional tapi mudah dipahami trader retail.`;
    const msg = `Top 5 hasil AI Screener BEI hari ini:\n\n${top5}\n\nBerikan:\n1. 🏆 Top Pick terbaik dan alasannya\n2. ⚠️ Warning atau risiko yang perlu diperhatikan\n3. 🎯 Strategi konkret untuk minggu ini\n\nMaksimal 200 kata.`;
    let full = "";
    await askClaude(system, msg, chunk => { full = chunk; setAiScreenerInsight(chunk); });
    const ts = new Date().toLocaleString("id-ID", { dateStyle:"short", timeStyle:"short" });
    setAiScreenerTs(ts);
    lsSet(LS_KEYS.screenerInsight, full);
    lsSet(LS_KEYS.screenerTs, ts);
    setAiScreenerLoading(false);
  }, [screened, fundamentals]);

  const runAiChartAnalysis = useCallback(async () => {
    setAiChartLoading(true); setAiChartInsight("");
    const ind = aiResult ?? {};
    const system = `Kamu adalah trader teknikal BEI profesional. Berikan analisa chart yang tajam dan actionable dalam Bahasa Indonesia.`;
    const msg = `Analisa teknikal ${sel.ticker} (${sel.name}) — ${sel.sector}:\n\nHarga: Rp ${livePrice?.toLocaleString()}\nCHG: ${pricePct}%\nRSI: ${ind.rsiLast?.toFixed(1) ?? "N/A"}\nMACD: ${ind.macdLast?.toFixed(0) ?? "N/A"} | Signal: ${ind.macdSig?.toFixed(0) ?? "N/A"}\nADX: ${ind.adxLast?.toFixed(1) ?? "N/A"}\nRegime: ${ind.regime?.regime ?? "N/A"}\nSetup: ${ind.setup?.type ?? "N/A"} (score ${ind.setup?.score ?? 0}/${ind.setup?.maxScore ?? 5})\nKonfirmasi: ${ind.confirm?.passed ?? 0}/5\nROE ${fundamentals[sel.ticker]?.roe ?? "N/A"}%, PER ${fundamentals[sel.ticker]?.per ?? "N/A"}x\nCatalyst: ${sel.catalyst}\n\nBerikan:\n1. 📊 Kondisi teknikal saat ini\n2. 🎯 Entry zone, SL, dan TP optimal\n3. ⚡ Conviction level (HIGH/MED/LOW) dan alasan\n\nMaksimal 150 kata.`;
    await askClaude(system, msg, chunk => setAiChartInsight(chunk));
    setAiChartLoading(false);
  }, [sel, aiResult, livePrice, pricePct, fundamentals]);

  const runAiJournalReview = useCallback(async () => {
    if (!journal.length) { setAiJournalInsight("⚠️ Belum ada data journal. Mulai catat trade kamu dulu!"); return; }
    setAiJournalLoading(true); setAiJournalInsight("");
    const wins = journal.filter(t => t.result === "WIN");
    const losses = journal.filter(t => t.result === "LOSS");
    const winRate = ((wins.length / journal.length) * 100).toFixed(1);
    const avgWin = wins.length ? (wins.reduce((s, t) => s + t.plPct, 0) / wins.length).toFixed(2) : 0;
    const avgLoss = losses.length ? (losses.reduce((s, t) => s + Math.abs(t.plPct), 0) / losses.length).toFixed(2) : 0;
    const recent = journal.slice(-5).map(t => `${t.date} ${t.ticker} ${t.type} → ${t.result} ${t.plPct > 0 ? "+" : ""}${t.plPct}% | ${t.note}`).join("\n");
    const system = `Kamu adalah trading coach profesional untuk trader BEI. Berikan feedback jujur, konstruktif, dan spesifik. Bahasa Indonesia.`;
    const msg = `Review journal trading:\n\nTotal: ${journal.length} trades | Win Rate: ${winRate}%\nAvg Win: +${avgWin}% | Avg Loss: -${avgLoss}%\nProfit Factor: ${avgLoss > 0 ? (avgWin / avgLoss).toFixed(2) : "N/A"}\n\n5 Trade Terakhir:\n${recent}\n\nBerikan:\n1. 💪 Kekuatan yang terlihat\n2. ⚠️ Kelemahan yang perlu diperbaiki\n3. 📈 1 hal konkret untuk improve\n\nMaksimal 200 kata.`;
    await askClaude(system, msg, chunk => setAiJournalInsight(chunk));
    setAiJournalLoading(false);
  }, [journal]);

  const fetchAiInsights = useCallback(async () => {
    setInsightsLoading(true); setInsightsList([]);

    const liveData = BEI_UNIVERSE.map(s => {
      const price  = prices[s.ticker] ?? 0;
      const prev   = prevPrices[s.ticker] ?? price;
      const chgPct = prev ? +((price - prev) / prev * 100).toFixed(2) : 0;
      const sc = screened.find(x => x.ticker === s.ticker);
      return {
        ticker:  s.ticker,
        price,
        chgPct,
        signal:  sc?.signal ?? "—",
        score:   sc?.score  ?? "—",
        setup:   sc?.setup?.type ?? "—",
        rsi:     sc?.rsi    ?? "—",
        macd:    sc?.macd   ?? "—",
        volume:  sc?.volume ?? "—",
        roe:     s.roe,
        per:     s.per,
        sector:  s.sector,
        catalyst: s.catalyst,
      };
    });

    const sorted   = [...liveData].filter(s => s.price > 0).sort((a, b) => b.chgPct - a.chgPct);
    const topUp    = sorted.slice(0, 3).map(s => `${s.ticker} +${s.chgPct}% @ Rp ${s.price?.toLocaleString() ?? "—" }`).join(", ");
    const topDown  = sorted.slice(-3).reverse().map(s => `${s.ticker} ${s.chgPct}% @ Rp ${s.price?.toLocaleString() ?? "—" }`).join(", ");

    const strongBuy  = liveData.filter(s => s.signal === "STRONG BUY" || s.signal === "BUY")
      .map(s => `${s.ticker}(score=${s.score},setup=${s.setup},RSI=${s.rsi})`).join(", ");
    const sellSignal = liveData.filter(s => s.signal === "SELL" || s.signal === "STRONG SELL")
      .map(s => `${s.ticker}(score=${s.score})`).join(", ");

    const posStr = positions.length
      ? positions.map(p => {
          const curr = prices[p.ticker] ?? p.avgPrice;
          const plPct = curr && p.avgPrice ? +((curr - p.avgPrice) / p.avgPrice * 100).toFixed(2) : 0;
          return `${p.ticker} avg=Rp${p.avgPrice?.toLocaleString() ?? 0} now=Rp${curr?.toLocaleString() ?? 0} P/L=${plPct > 0 ? "+" : ""}${plPct}%`;
        }).join(" | ")
      : "tidak ada posisi aktif";

    const ihsgPrice = ihsg.price ?? 7850;
    const system = `Kamu adalah AI trading analyst senior untuk pasar saham BEI Indonesia. 
Analisa berdasarkan DATA REAL yang diberikan — JANGAN mengarang harga atau fakta di luar data ini.
Output HANYA JSON array valid, tanpa teks lain, tanpa markdown.`;

    const today = new Date().toLocaleDateString("id-ID", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
    const msg = `Tanggal: ${today}
IHSG referensi: ~${ihsgPrice}

DATA HARGA REAL HARI INI:
${liveData.filter(s => s.price > 0).map(s =>
  `${s.ticker}(${s.sector}): Rp ${s.price?.toLocaleString() ?? "—" } | CHG ${s.chgPct > 0 ? "+" : ""}${s.chgPct}% | Signal:${s.signal} | Score:${s.score} | Setup:${s.setup} | ROE:${s.roe}% | PER:${s.per}x`
).join("\n")}

TOP NAIK HARI INI: ${topUp || "data belum tersedia"}
TOP TURUN HARI INI: ${topDown || "data belum tersedia"}
SINYAL BUY KUAT: ${strongBuy || "tidak ada"}
SINYAL SELL: ${sellSignal || "tidak ada"}
POSISI USER: ${posStr}

Berdasarkan DATA REAL di atas, buat 6 insights yang SPESIFIK dengan menyebut harga actual.
Format JSON array:
[
  {
    "type": "opportunity|warning|info|pattern",
    "priority": "high|medium|low",
    "ticker": "kode saham atau null jika market-wide",
    "title": "judul mak 8 kata dengan angka real",
    "description": "1-2 kalimat dengan harga/angka real dari data di atas",
    "action": "BUY|SELL|HOLD|WATCH|null"
  }
]
WAJIB: gunakan harga dari data yang diberikan, bukan mengarang.
Minimal: 2 opportunity, 1 warning, 1 pattern, 1 info.`;

    const raw = await askClaude(system, msg, null);
    try {
      const parsed = JSON.parse(raw.replace(/```json|```/g, "").trim());
      const list = Array.isArray(parsed) ? parsed : [];
      setInsightsList(list);
      setInsightsTs(new Date());

      const highItems = list.filter(i => i.priority === "high");
      if (highItems.length > 0) {
        setAlerts(prev => {
          const newAlerts = highItems
            .filter(item => !prev.some(a => a.type === "AI_INSIGHT" && a.msg.includes(item.title)))
            .map(item => ({
              id: Date.now() + Math.random(),
              ticker: item.ticker ?? "MARKET",
              type: "AI_INSIGHT",
              msg: `🤖 ${item.title}${item.ticker ? ` — ${item.ticker}` : ""}`,
              subMsg: item.description,
              time: "Baru saja",
              level: item.type === "opportunity" ? "success" : item.type === "warning" ? "danger" : "info",
              read: false,
              action: item.action,
            }));
          return [...newAlerts, ...prev];
        });
      }
    } catch {
      setInsightsList([{ type: "info", priority: "low", ticker: null, title: "Gagal memuat insights", description: raw?.slice(0, 200) ?? "Error", action: null }]);
    }
    setInsightsLoading(false);
  }, [screened, positions, prices, prevPrices, ihsg]);

  const fetchAiNews = useCallback(async () => {
    setNewsLoading(true); setNewsList([]);
    const today = new Date().toLocaleDateString("id-ID", { weekday: "long", year: "numeric", month: "long", day: "numeric" });

    const snapshot = BEI_UNIVERSE.map(s => {
      const price = prices[s.ticker] ?? 0;
      const prev  = prevPrices[s.ticker] ?? price;
      const chg   = prev ? +((price - prev) / prev * 100).toFixed(2) : 0;
      return `${s.ticker} Rp${price.toLocaleString()} (${chg > 0 ? "+" : ""}${chg}%)`;
    }).join(", ");

    const system = `Kamu adalah editor keuangan senior. Tulis analisa pasar berdasarkan DATA HARGA REAL yang diberikan.
JANGAN mengarang harga — gunakan angka dari data. Output HANYA JSON array valid.`;

    const msg = `Tanggal: ${today}
Data harga penutupan hari ini (real):
${snapshot}

Berdasarkan pergerakan harga di atas, buat 8 analisa/berita pasar yang RELEVAN dengan data.
Format JSON:
[
  {
    "headline": "judul mak 12 kata, sertakan harga/% real",
    "summary": "1 kalimat dengan angka real dari data",
    "source": "Kontan|Bisnis.com|CNBC Indonesia|Bloomberg|Reuters|IDX",
    "category": "Banking|Consumer|Mining|Macro|Asing|Komoditas|Teknologi",
    "sentiment": "positive|negative|neutral",
    "impact": "high|medium|low",
    "tickers": ["ticker"]
  }
]`;
    const raw = await askClaude(system, msg, null);
    try {
      const parsed = JSON.parse(raw.replace(/```json|```/g, "").trim());
      setNewsList(Array.isArray(parsed) ? parsed : []);
      setNewsTs(new Date());
    } catch {
      setNewsList([{ headline: "Gagal memuat berita", summary: raw?.slice(0, 100) ?? "Error", source: "System", category: "Info", sentiment: "neutral", impact: "low", tickers: [] }]);
    }
    setNewsLoading(false);
  }, [prices, prevPrices]);

  const fetchAiCalendar = useCallback(async () => {
    setCalendarLoading(true); setCalendarList([]);
    const system = `Kamu adalah ekonom dan analis makro Indonesia. Buat kalender ekonomi REALISTIS. Output HANYA JSON array.`;
    const today = new Date().toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    const msg = `Hari ini: ${today}.\nBuat 10 event kalender ekonomi 2 minggu ke depan.\nFormat JSON:\n[\n  {\n    "date": "Senin, 10 Mar 2026",\n    "time": "10:00 WIB",\n    "event": "nama event",\n    "country": "Indonesia|USA|China|Global",\n    "category": "Suku Bunga|Inflasi|GDP|Earnings|Kebijakan|Komoditas|Asing",\n    "impact": "high|medium|low",\n    "forecast": "angka atau -",\n    "previous": "angka atau -",\n    "affected_sectors": ["Banking"],\n    "analysis": "1 kalimat dampak ke BEI"\n  }\n]`;
    const raw = await askClaude(system, msg, null);
    try {
      const parsed = JSON.parse(raw.replace(/```json|```/g, "").trim());
      setCalendarList(Array.isArray(parsed) ? parsed : []);
      setCalendarTs(new Date());
    } catch {
      setCalendarList([{ date: "Error", time: "-", event: "Gagal memuat kalender", country: "-", category: "-", impact: "low", forecast: "-", previous: "-", affected_sectors: [], analysis: raw?.slice(0, 100) ?? "Error" }]);
    }
    setCalendarLoading(false);
  }, []);

  const selectStock = useCallback(async (s) => {
    setSel(s);
    setTimeframe("D");
    setAiChartInsight("");

    const quoteData = await apiFetch(`/quote/${s.ticker}`);
    const realPrice = quoteData?.price ? Math.round(quoteData.price) : null;
    if (realPrice) setPrices(prev => ({ ...prev, [s.ticker]: realPrice }));

    const pc = getPrevClose(quoteData);
    if (pc) {
      setPrevPrices(prev => {
        const n = { ...prev, [s.ticker]: Math.round(pc) };
        lsSet(LS_KEYS.prevPrices, n);
        return n;
      });
    }

    const histData = await apiFetch(`/history/${s.ticker}`);
    const realCandles = parseHistory(histData);
    if (realCandles && realCandles.length >= 30) {
      if (realPrice) realCandles[realCandles.length - 1].close = realPrice;
      setDailyCandles(realCandles);
      setCandleDataSource("real");
    } else {
      setCandleDataSource("unavailable");
    }

    if (realPrice) setIntraday(genIntraday(realPrice));

    const fundData = await apiFetch(`/fundamentals/${s.ticker}`);
    if (fundData && !fundData.error) {
      setFundamentals(prev => ({ ...prev, [s.ticker]: fundData }));
    }
  }, []);

  // Screener runner logic
  const runScreener = useCallback(async () => {
    setScanning(true); setScanPct(0); setScreened([]);
    const total = BEI_UNIVERSE.length;
    const results = [];
    const BATCH = 5;

    const allTickers = BEI_UNIVERSE.map(s => s.ticker).join(",");
    const fundBatch = await apiFetch(`/batch/fundamentals?tickers=${allTickers}`);
    const fundMap = fundBatch?.fundamentals || {};

    for (let i = 0; i < total; i += BATCH) {
      const chunk = BEI_UNIVERSE.slice(i, i + BATCH);
      setScanPct(Math.round((i / total) * 100));

      const chunkResults = await Promise.all(chunk.map(async (s) => {
        const [quoteData, histData] = await Promise.all([
          apiFetch(`/quote/${s.ticker}`),
          apiFetch(`/history/${s.ticker}`),
        ]);
        const realPrice = quoteData?.price ? Math.round(quoteData.price) : prices[s.ticker] ?? null;
        const prevClose = getPrevClose(quoteData) ?? realPrice;
        const chgPct = prevClose ? ((realPrice - prevClose) / prevClose * 100) : 0;
        setPrices(prev => ({ ...prev, [s.ticker]: realPrice }));

        const realCandles = parseHistory(histData);
        const candles = (realCandles && realCandles.length >= 30) ? realCandles : null;
        if (!candles) return null;

        const closes_ = candles.map(c => c.close);
        const highs_  = candles.map(c => c.high);
        const lows_   = candles.map(c => c.low);
        const vols_   = candles.map(c => c.volume);
        const n_      = candles.length - 1;

        const setup   = detectSetup(candles);
        const confirm = confirmSignal(candles);
        const regime  = detectMarketRegime(closes_, highs_, lows_);
        const regimeGate = applyRegimeGate(setup, regime.regime);
        const w = getFactorWeights(regime.regime);

        let fs = 0;
        const ff = fundMap[s.ticker] || {};
        if (ff.roe > 15) fs += 20; if (ff.roe > 20) fs += 10;
        if (ff.der != null && ff.der < 1.5) fs += 20; if (ff.der != null && ff.der < 1.0) fs += 10;
        if (ff.npm > 10) fs += 15;
        if (ff.per > 0 && ff.per < 20) fs += 15; if (ff.per > 0 && ff.per < 15) fs += 10;
        fs = Math.min(fs, 100);

        const ts = Math.round((setup.score / (setup.maxScore || 5)) * 50 + (confirm.passed / 5) * 50);
        const recentBars = Math.min(20, n_);
        
        let obvScore = 0;
        for (let idx = n_ - recentBars + 1; idx <= n_; idx++) {
          if (closes_[idx] > closes_[idx-1] && vols_[idx] > vols_[idx-1]) obvScore++;
          else if (closes_[idx] < closes_[idx-1] && vols_[idx] > vols_[idx-1]) obvScore--;
        }
        const sentimentDyn = Math.min(100, Math.max(0, 50 + (obvScore / recentBars) * 100));

        let mfScore = 0;
        for (let idx = n_ - recentBars + 1; idx <= n_; idx++) {
          const range = highs_[idx] - lows_[idx];
          if (range > 0) mfScore += (closes_[idx] - lows_[idx]) / range;
        }
        const moneyflowDyn = Math.min(100, Math.max(0, (mfScore / recentBars) * 100));

        let score = Math.round(fs * w.fund + ts * w.tech + sentimentDyn * w.sentiment + moneyflowDyn * w.flow);
        if (regimeGate.penaltyPct > 0) score = Math.round(score * (1 - regimeGate.penaltyPct / 100));

        const allowedSetups = getRegimeAllowedSetups(regime.regime);
        const setupAllowed  = !setup.type || allowedSetups.includes(setup.type);
        
        let signal = "HOLD";
        if (regime.regime === "CHOPPY") {
          signal = "HOLD";
        } else if (regime.regime === "BEAR") {
          if (score >= 85 && setup.type === "BOTTOM_FISHING") signal = "BUY";
          else if (setup.type === "BEARISH" && score >= 60)   signal = "SELL";
          else if (score < 35)                                signal = "STRONG SELL";
          else                                                signal = "HOLD";
        } else {
          if (!setupAllowed)                                   signal = "HOLD";
          else if (score >= 80 && setup.type === "PULLBACK")   signal = "STRONG BUY";
          else if (score >= 70 && confirm.confirmed)           signal = "BUY";
          else if (score >= 70 && setup.type === "BREAKOUT")   signal = "BUY";
          else if (setup.type === "BEARISH" && score < 50)     signal = "SELL";
          else if (score < 40)                                 signal = "SELL";
        }

        const atr = calcATR(candles.map(c => c.high), candles.map(c => c.low), closes_);
        const atrNow = atr[atr.length - 1] ?? realPrice * 0.02;
        const slReal = Math.round(realPrice - 2 * atrNow);
        const tpReal = Math.round(realPrice + 3 * atrNow);

        const p1 = s.mcap >= 10 && s.spread <= 0.5;
        const p2 = (ff.roe ?? 0) > 15 && (ff.der == null || ff.der < 1.5) && (ff.npm ?? 0) > 10 && (ff.per ?? 0) > 0 && (ff.per ?? 999) < 20;
        const p3 = s.sectorTrend > 0, p4 = s.govScore >= 60, p5 = !!s.catalyst;
        const passes = [p1, p2, p3, p4, p5].filter(Boolean).length;

        return { ...s, score, signal, setup, confirm, fundScore: fs, techScore: ts, passes, price: realPrice, chgPct: parseFloat(chgPct.toFixed(2)), sl: slReal, tp: tpReal, dataSource: "real", regime: regime.regime, roe: ff.roe, der: ff.der, npm: ff.npm, per: ff.per, divYield: ff.divYield, mcap: ff.mcap };
      }));
      results.push(...chunkResults.filter(Boolean));
      setScanPct(Math.round(Math.min(((i + BATCH) / total) * 100, 99)));
    }
    results.sort((a, b) => b.score - a.score);
    setScreened(results);

    const buySignals = results.filter(r => r.signal === "BUY" || r.signal === "STRONG BUY");
    if (buySignals.length > 0) {
      setAlerts(prev => {
        const existing = new Set(prev.filter(a => a.type === "SIGNAL_BUY" && !a.read).map(a => a.ticker));
        const newAlerts = buySignals
          .filter(r => !existing.has(r.ticker))
          .map(r => ({
            id: Date.now() + Math.random(),
            ticker: r.ticker,
            type: "SIGNAL_BUY",
            msg: `${r.signal === "STRONG BUY" ? "🚀" : "📈"} ${r.ticker} — ${r.signal} | Score ${r.score} | Regime ${r.regime} | Setup ${r.setup?.type ?? "-"}`,
            time: "Baru saja",
            level: r.signal === "STRONG BUY" ? "success" : "info",
            read: false
          }));
        return [...newAlerts, ...prev].slice(0, 50);
      });
    }
    setScanning(false);
    setScanPct(100);
  }, [prices, fundamentals]);

  // Money Flow Scanner logic
  const runMoneyScan = useCallback(async () => {
    setMfLoading(true);
    setMfData([]);
    const BATCH = 5;
    const results = [];
    const total = BEI_UNIVERSE.length;

    for (let i = 0; i < total; i += BATCH) {
      const chunk = BEI_UNIVERSE.slice(i, i + BATCH);
      const chunkRes = await Promise.all(chunk.map(async (s) => {
        try {
          const [quoteData, histData] = await Promise.all([
            apiFetch(`/quote/${s.ticker}`),
            apiFetch(`/history/${s.ticker}`),
          ]);
          const price    = quoteData?.price ? Math.round(quoteData.price) : (prices[s.ticker] ?? 0);
          const prev     = getPrevClose(quoteData) ?? (prevPrices[s.ticker] ?? price);
          const chgPct   = prev ? +((price - prev) / prev * 100).toFixed(2) : 0;
          const candles  = parseHistory(histData);
          if (!candles || candles.length < 20) return null;

          const vols     = candles.map(c => c.volume);
          const n        = vols.length - 1;
          const todayVol = vols[n];
          const avg20    = vols.slice(-21, -1).reduce((a,b) => a+b, 0) / 20;
          const volRatio = avg20 > 0 ? +(todayVol / avg20).toFixed(2) : 1;

          let obv = 0;
          const closes = candles.map(c => c.close);
          for (let j = n - 4; j <= n; j++) {
            if (closes[j] > closes[j-1]) obv += vols[j];
            else if (closes[j] < closes[j-1]) obv -= vols[j];
          }

          const rsiArr = calcRSI(closes);
          const rsi    = rsiArr[n] ?? 50;

          const valueRp = price * todayVol;

          let type = "NORMAL", label = "Normal", color = "slate", emoji = "⚪", strength = 0;
          if      (volRatio >= 3   && chgPct >  1)                              { type="ACCUMULATION"; label="Akumulasi Kuat";        color="emerald"; emoji="🟢"; strength=3; }
          else if (volRatio >= 2   && chgPct >  0.3)                            { type="ACCUMULATION"; label="Akumulasi";              color="emerald"; emoji="🟢"; strength=2; }
          else if (volRatio >= 3   && chgPct < -1)                              { type="DISTRIBUTION"; label="Distribusi Kuat";        color="red";     emoji="🔴"; strength=3; }
          else if (volRatio >= 2   && chgPct < -0.3)                            { type="DISTRIBUTION"; label="Distribusi";             color="red";     emoji="🔴"; strength=2; }
          else if (volRatio >= 1.5 && Math.abs(chgPct) < 0.5 && obv > 0 && rsi < 55) { type="STEALTH_BUY";  label="Stealth Akumulasi";     color="purple";  emoji="👻"; strength=2; }
          else if (volRatio >= 1.5 && chgPct > 1 && obv < 0)                   { type="STEALTH_SELL"; label="Distribusi Terselubung"; color="orange";  emoji="🟠"; strength=2; }
          else if (volRatio >= 2.5)                                              { type="VOLUME_SPIKE"; label="Volume Spike";           color="amber";   emoji="⚡"; strength=1; }

          return { ticker:s.ticker, name:s.name, sector:s.sector, price, chgPct, vol:todayVol, volRatio, obv, rsi, valueRp, type, label, color, emoji, strength };
        } catch (e) { return null; }
      }));
      results.push(...chunkRes.filter(Boolean));
    }
    setMfData(results);
    setMfTs(new Date().toLocaleString("id-ID", { dateStyle:"short", timeStyle:"short" }));
    setMfLoading(false);
  }, [prices, prevPrices]);

  // Submit trade order
  const submitOrder = useCallback((order) => {
    const { side, ticker, shares, price, sl, tp, note } = order;
    const stock = BEI_UNIVERSE.find(s => s.ticker === ticker);
    
    if (side === "BUY") {
      const existing = positions.find(p => p.ticker === ticker);
      if (existing && price < existing.avgPrice) {
        if (!window.confirm(`⚠️ AVERAGING DOWN terdeteksi!\n${ticker} @ Rp ${price.toLocaleString()} < Avg Rp ${existing.avgPrice.toLocaleString()}\n\nIni melanggar rule kecuali Bottom Fishing strategy.\nLanjutkan?`)) return;
      }
      if (!existing && positions.length >= 8) {
        alert("⚠️ Sudah 8 posisi aktif. Maksimal 5-8 saham per rule!"); return;
      }
      const sameSecCount = positions.filter(p => p.sectorOf === stock?.sector).length;
      if (!existing && sameSecCount >= 3) {
        if (!window.confirm(`⚠️ Sudah ${sameSecCount} saham di sektor ${stock?.sector}.\nMaksimal 3 per sektor. Lanjutkan?`)) return;
      }
      setPositions(prev => {
        if (existing) return prev.map(p => p.ticker === ticker ? { ...p, shares: p.shares + shares, avgPrice: Math.round((p.avgPrice * p.shares + price * shares) / (p.shares + shares)) } : p);
        return [...prev, { ticker, shares, avgPrice: price, sl, tp, pyramid: 1, partialSold: false, sectorOf: stock?.sector }];
      });
      const diffSl = Math.abs(price - sl);
      const rr = diffSl > 0 ? ((tp - price) / diffSl).toFixed(1) : "0.0";
      
      const newTrade = { id: Date.now(), ticker, type: "BUY", price, qty: shares, value: shares * price, status: "FILLED", time: new Date().toLocaleTimeString("id-ID") };
      setRecentTrades(prev => [newTrade, ...prev].slice(0, 10));

      setAlerts(prev => [{ id: Date.now(), ticker, type: "ORDER", msg: `BUY ${(shares / 100).toLocaleString()} lot @ Rp ${price?.toLocaleString() ?? "?"} | R:R 1:${rr}`, time: "Baru saja", level: "success", read: false }, ...prev]);
    } else {
      const pos = positions.find(p => p.ticker === ticker);
      const entry = pos?.avgPrice ?? price;
      const plRp = (price - entry) * shares;
      const plPct = parseFloat(((price - entry) / entry * 100).toFixed(2));
      
      setPositions(prev => prev.map(p => {
        if (p.ticker !== ticker) return p;
        const rem = p.shares - shares;
        if (rem <= 0) return null;
        return { ...p, shares: rem, partialSold: true };
      }).filter(Boolean));

      const newTrade = { id: Date.now(), ticker, type: "SELL", price, qty: shares, value: shares * price, status: "FILLED", time: new Date().toLocaleTimeString("id-ID") };
      setRecentTrades(prev => [newTrade, ...prev].slice(0, 10));

      setJournal(prev => [...prev, { id: Date.now(), date: new Date().toISOString().split("T")[0], ticker, type: pos?.pyramid > 1 ? "PYRAMID" : "MANUAL", entry, exit: price, shares, result: plRp >= 0 ? "WIN" : "LOSS", plPct, plRp: Math.round(plRp), duration: 0, note: note || "Manual trade" }]);
      setAlerts(prev => [{ id: Date.now(), ticker, type: "ORDER", msg: `SELL ${(shares / 100).toLocaleString()} lot @ Rp ${price.toLocaleString()} | P/L: ${plRp >= 0 ? "+" : ""}Rp ${Math.round(plRp).toLocaleString()}`, time: "Baru saja", level: plRp >= 0 ? "success" : "warning", read: false }, ...prev]);
    }
    setOrderModal(null);
  }, [positions]);

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col font-sans" style={{ fontFamily: "'Inter','Segoe UI',system-ui,-apple-system,sans-serif" }}>
      {/* Top Header */}
      <Header
        setSidebar={setSidebar}
        marketOpen={marketOpen}
        ihsg={ihsg}
        lq45={lq45}
        tradingAllowed={psych.tradingAllowed}
        riskWarningsCount={portRisk.warnings.length}
        candleDataSource={candleDataSource}
        time={time}
      />

      <div className="flex flex-1 overflow-hidden">
        {/* Navigation Sidebar */}
        <Sidebar
          menu={menu}
          setMenu={setMenu}
          sidebar={sidebar}
          portVal={portVal}
          portPL={portPL}
          portRisk={portRisk}
          unreadAlerts={unreadAlerts}
        />

        {/* Main Content Workspace */}
        <div className="flex-1 p-4 overflow-y-auto sthin bg-slate-950">
          
          {/* Main Dashboard view */}
          {menu === "dashboard" && (
            <div className="grid grid-cols-12 gap-3 h-full">
              
              {/* Portfolio summary bar */}
              <div className="col-span-12 grid grid-cols-8 gap-2">
                {[
                  { label: "Total Value", value: `Rp ${(portVal / 1e9).toFixed(3)}M`, sub: null, color: "text-white" },
                  { label: "Cash", value: `Rp ${(portfolio * portRisk.cashPct / 100 / 1e9).toFixed(3)}M`, sub: `${portRisk.cashPct}% free`, color: portRisk.cashPct < 30 ? "text-red-400" : "text-emerald-400" },
                  { label: "Invested", value: `Rp ${(portRisk.investedVal / 1e9).toFixed(3)}M`, sub: `${(100 - portRisk.cashPct).toFixed(1)}% deployed`, color: "text-blue-400" },
                  { label: "Today P&L", value: positions.length ? `${portPL >= 0 ? "+" : ""}Rp 0` : "—", sub: positions.length ? "+0.00%" : "belum ada posisi", color: "text-slate-500" },
                  { label: "Total P&L", value: `${portPL >= 0 ? "+" : ""}Rp ${Math.round(portPL).toLocaleString()}`, sub: `${portPL >= 0 ? "+" : ""}${(portfolio > 0 ? (portPL / portfolio * 100) : 0).toFixed(2)}%`, color: portPL >= 0 ? "text-emerald-400" : "text-red-400" },
                  { label: "Win Rate", value: `${psych.winRate}%`, sub: `${journal.filter(t=>t.result==="WIN").length}W / ${journal.filter(t=>t.result==="LOSS").length}L`, color: psych.winRate >= 60 ? "text-emerald-400" : "text-amber-400" },
                  { label: "Profit Factor", value: `${psych.profitFactor}x`, sub: `Sharpe: ${psych.sharpe}`, color: psych.profitFactor >= 2 ? "text-emerald-400" : "text-amber-400" },
                  { label: "Exp. Value", value: `${psych.ev >= 0 ? "+" : ""}${psych.ev.toFixed(2)}%`, sub: "per trade avg", color: psych.ev > 0 ? "text-emerald-400" : "text-red-400" },
                ].map((item) => (
                  <div key={item.label} className="bg-[#0d1424] border border-slate-800/70 rounded-xl px-3.5 py-3 flex flex-col justify-between hover:border-slate-700/70 transition-colors shadow-sm">
                    <div className="text-[9px] text-slate-600 uppercase tracking-[0.08em] font-semibold mb-1">{item.label}</div>
                    <div className={`text-sm font-bold font-mono tabular-nums ${item.color}`}>{item.value}</div>
                    {item.sub && <div className={`text-[10px] font-medium mt-0.5 ${item.color} opacity-55 font-mono`}>{item.sub}</div>}
                  </div>
                ))}
              </div>

              {/* Left Column widgets: Watchlist, Risk, MoneyFlow */}
              <div className="col-span-3 flex flex-col gap-2">
                <RiskMonitor portRisk={portRisk} />
                <Watchlist
                  prices={prices}
                  prevPrices={prevPrices}
                  sel={sel}
                  selectStock={selectStock}
                  setMenu={setMenu}
                />
                <MoneyFlowWidget
                  prices={prices}
                  prevPrices={prevPrices}
                  screened={screened}
                  setMenu={setMenu}
                />

                {psych.alerts.length > 0 && (
                  <Card className="border-red-800/40">
                    <CardH>
                      <Brain className="w-3 h-3 text-red-400" />
                      <span className="text-red-400">Psychology Alert</span>
                    </CardH>
                    <div className="p-3 space-y-1.5">
                      {psych.alerts.map((a, i) => (
                        <div key={i} className={`p-2 rounded-lg text-[10px] font-medium leading-snug ${a.level === "danger" ? "bg-red-950/50 border border-red-800/40 text-red-400" : a.level === "warning" ? "bg-amber-950/40 border border-amber-800/30 text-amber-400" : "bg-blue-950/40 border border-blue-800/30 text-blue-400"}`}>{a.msg}</div>
                      ))}
                    </div>
                  </Card>
                )}
              </div>

              {/* Center Column widget: Chart space */}
              <div className="col-span-6 flex flex-col gap-2">
                <TechnicalChart
                  sel={sel}
                  timeframe={timeframe}
                  setTimeframe={setTimeframe}
                  activeTab={activeTab}
                  setActiveTab={setActiveTab}
                  dailyCandles={dailyCandles}
                  candleSource={candleSource}
                  intraday={intraday}
                  weeklyCandles={weeklyCandles}
                  candleDataSource={candleDataSource}
                  aiResult={aiResult}
                  livePrice={livePrice}
                  liveSL={liveSL}
                  liveTP={liveTP}
                  fibForChart={fibForChart}
                  showFib={showFib}
                  setShowFib={setShowFib}
                  runAiChartAnalysis={runAiChartAnalysis}
                  aiChartLoading={aiChartLoading}
                  aiChartInsight={aiChartInsight}
                  setAiChartInsight={setAiChartInsight}
                  setOrderModal={setOrderModal}
                />
              </div>

              {/* Right Column widgets: Portfolio active positions, Signals log */}
              <div className="col-span-3 flex flex-col gap-2.5 overflow-y-auto sthin" style={{ maxHeight: "calc(100vh - 148px)" }}>
                {aiResult && (
                  <>
                    {/* AI Score */}
                    <Card>
                      <CardH>
                        <Brain className="w-3 h-3 text-blue-400" />
                        AI Composite Score — Fase 1
                      </CardH>
                      <div className="p-3 space-y-2">
                        <div className="flex items-center gap-3">
                          <div className="relative w-14 h-14 flex-shrink-0">
                            <svg width="56" height="56" className="rotate-[-90deg]">
                              <circle cx="28" cy="28" r="22" fill="none" stroke="#1e293b" strokeWidth="6" />
                              <circle cx="28" cy="28" r="22" fill="none" strokeWidth="6"
                                stroke={aiResult.composite >= 80 ? "#10b981" : aiResult.composite >= 60 ? "#f59e0b" : "#ef4444"}
                                strokeDasharray={`${(aiResult.composite / 100) * 138} 138`} strokeLinecap="round" />
                            </svg>
                            <div className="absolute inset-0 flex items-center justify-center">
                              <span className="text-base font-black text-white">{aiResult.composite}</span>
                            </div>
                          </div>
                          <div className="flex-1 min-w-0">
                            <SignalBadge s={aiResult.signal} />
                            <div className="text-[10px] text-slate-400 mt-1 font-mono">
                              Konfirmasi: {aiResult.confirm.passed}/5 · Setup: {aiResult.setup.type ?? "—"}
                            </div>
                            <div className="text-[10px] text-slate-400 flex items-center gap-2">
                              TF: {aiResult.monthlyTrend === aiResult.weeklyTrend ? "✓ Selaras" : "✗ Konflik"}
                              {aiResult.hasHistoricalData && (
                                <span className={`font-bold ${aiResult.stratMultiplier > 1.05 ? "text-emerald-400" : aiResult.stratMultiplier < 0.95 ? "text-red-400" : "text-slate-400"}`}>
                                  Adaptive ×{aiResult.stratMultiplier.toFixed(2)}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <RegimeSpeedometer regime={aiResult.regime} regimeGate={aiResult.regimeGate} />

                        {/* Bobot Aktif */}
                        <div className="bg-slate-800/60 rounded-lg p-2">
                          <div className="text-[9px] text-slate-500 uppercase tracking-widest mb-1.5 font-semibold">
                            Bobot Aktif — {aiResult.regime.regime} Regime
                          </div>
                          <div className="grid grid-cols-4 gap-1">
                            {[
                              ["Fund", aiResult.factorWeights.fund,     aiResult.fundScore,   "#3b82f6"],
                              ["Tech", aiResult.factorWeights.tech,     aiResult.techScore,   "#10b981"],
                              ["Sent", aiResult.factorWeights.sentiment,Math.round(aiResult.sentimentDyn??50), "#8b5cf6"],
                              ["Flow", aiResult.factorWeights.flow,     Math.round(aiResult.moneyflowDyn??50), "#f59e0b"],
                            ].map(([label, weight, score, color]) => (
                              <div key={label} className="text-center">
                                <div className="text-[9px] text-slate-500 font-semibold">{label}</div>
                                <div className="text-[10px] font-black" style={{ color }}>{(weight*100).toFixed(0)}%</div>
                                <div className="text-[9px] text-white font-mono font-bold">{score}</div>
                                <div className="h-1 bg-slate-700 rounded-full mt-0.5 overflow-hidden">
                                  <div className="h-full rounded-full" style={{ width: score + "%", backgroundColor: color, opacity: 0.8 }} />
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Adaptive Weight */}
                        <div className="bg-slate-800/60 rounded-lg p-2">
                          <div className="text-[9px] text-slate-500 uppercase tracking-widest mb-1.5 font-semibold">
                            Adaptive Weight (dari Journal)
                          </div>
                          <div className="grid grid-cols-3 gap-1">
                            {["PULLBACK","BREAKOUT","BOTTOM_FISHING"].map(k => {
                              const s = aiResult.stratStats[k] || { total: 0, win: 0 };
                              const w = aiResult.stratWeights[k] || 1.0;
                              const wr = s.total > 0 ? ((s.win/s.total)*100).toFixed(0) : "—";
                              const isActive = aiResult.setup.type === k;
                              return (
                                <div key={k} className={`text-center rounded p-1 ${isActive ? "bg-blue-900/30 border border-blue-500/30" : "bg-slate-900/50"}`}>
                                  <div className="text-[8px] text-slate-500 leading-tight font-medium">{k === "BOTTOM_FISHING" ? "BOT.FISH" : k}</div>
                                  <div className={`text-[11px] font-black font-mono ${w > 1.05 ? "text-emerald-400" : w < 0.95 ? "text-red-400" : "text-slate-300"}`}>
                                    ×{w.toFixed(2)}
                                  </div>
                                  <div className="text-[8px] text-slate-500 font-mono">{s.total > 0 ? `${wr}% WR` : "no data"}</div>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* Divergence */}
                        {aiResult.divergence.rsi && (
                          <div className={`text-[10px] p-1.5 rounded font-bold border ${
                            aiResult.divergence.rsi.type === "BULLISH"
                              ? "bg-emerald-900/20 border-emerald-500/30 text-emerald-400"
                              : "bg-red-900/20 border-red-500/30 text-red-400"}`}>
                            ⚡ {aiResult.divergence.rsi.label}: {aiResult.divergence.rsi.desc}
                          </div>
                        )}
                      </div>
                    </Card>

                    {/* 5-Konfirmasi */}
                    <Card>
                      <CardH>
                        <span>5-Konfirmasi</span>
                        <span className="ml-auto text-[10px] font-bold font-mono tabular-nums">
                          <span className={aiResult.confirm.passed >= 3 ? "text-emerald-400" : "text-amber-400"}>{aiResult.confirm.passed}</span>
                          <span className="text-slate-700">/5</span>
                        </span>
                      </CardH>
                      <div className="p-2.5 space-y-1.5">
                        {aiResult.confirm.checks.map((c, i) => (
                          <div key={i} className={`flex items-center gap-2 p-2 rounded-lg text-[10px] transition-colors ${c.met ? "bg-emerald-950/40 border border-emerald-800/30" : "bg-slate-900/40 border border-slate-800/30"}`}>
                            {c.met ? (
                              <CheckCircle className="w-3 h-3 text-emerald-400 flex-shrink-0" />
                            ) : (
                              <XCircle className="w-3 h-3 text-slate-700 flex-shrink-0" />
                            )}
                            <span className={`flex-1 font-medium ${c.met ? "text-emerald-300" : "text-slate-600"}`}>{c.label}</span>
                            <span className="text-slate-700 font-mono text-[9px] tabular-nums font-bold">{c.value}</span>
                          </div>
                        ))}
                        <div className={`text-center text-[11px] font-semibold mt-1 py-2 rounded-lg border ${aiResult.confirm.confirmed ? "bg-emerald-950/50 border-emerald-700/40 text-emerald-400" : "bg-slate-900/50 border-slate-800 text-slate-600"}`}>
                          {aiResult.confirm.confirmed ? "✓ Signal Terkonfirmasi" : `Belum cukup (${aiResult.confirm.passed}/5)`}
                        </div>
                      </div>
                    </Card>

                    {/* Positions List in Dashboard right panel */}
                    <Card>
                      <CardH>
                        <span>Posisi Aktif</span>
                        <span className="ml-auto text-[10px] font-bold text-slate-500 bg-slate-800/60 border border-slate-700/50 px-1.5 py-0.5 rounded-md font-mono">{positions.length}</span>
                      </CardH>
                      <div className="p-2.5 space-y-2">
                        {positions.map((pos, idx) => {
                          const curr = prices[pos.ticker] ?? pos.avgPrice;
                          const pl = (curr - pos.avgPrice) * pos.shares;
                          const plPct = (((curr - pos.avgPrice) / pos.avgPrice) * 100).toFixed(2);
                          const progressPct = Math.max(0, Math.min(100, ((curr - pos.sl) / (pos.tp - pos.sl)) * 100));
                          return (
                            <div key={idx} className="bg-slate-900 border border-slate-800 rounded-lg p-2.5 hover:border-slate-700 transition-colors">
                              <div className="flex justify-between items-center mb-1.5">
                                <span className="font-black text-white text-xs">{pos.ticker}</span>
                                <div className="text-right">
                                  <div className={`text-xs font-bold font-mono ${pl >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                                    {pl >= 0 ? "+" : ""}Rp {Math.round(pl).toLocaleString()}
                                  </div>
                                  <div className={`text-[10px] font-semibold font-mono ${+plPct >= 0 ? "text-emerald-400" : "text-red-400"} opacity-70`}>
                                    {+plPct >= 0 ? "+" : ""}{plPct}%
                                  </div>
                                </div>
                              </div>
                              <div className="mb-2.5">
                                <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
                                  <div className="h-full bg-gradient-to-r from-emerald-600 to-emerald-400 rounded-full transition-all"
                                    style={{ width: `${progressPct}%` }} />
                                </div>
                                <div className="flex justify-between mt-1 font-mono text-[9px]">
                                  <span className="text-red-500">SL {pos.sl.toLocaleString()}</span>
                                  <span className="text-emerald-500">TP {pos.tp.toLocaleString()}</span>
                                </div>
                              </div>
                              <div className="grid grid-cols-2 gap-1.5 mb-2.5 font-mono">
                                <div className="bg-slate-950/60 rounded-lg p-2 text-center border border-slate-800/40">
                                  <div className="text-[9px] text-slate-700 font-medium mb-0.5">Avg</div>
                                  <div className="text-[11px] text-slate-300 font-semibold">{pos.avgPrice.toLocaleString()}</div>
                                </div>
                                <div className="bg-slate-950/60 rounded-lg p-2 text-center border border-slate-800/40">
                                  <div className="text-[9px] text-slate-700 font-medium mb-0.5">Current</div>
                                  <div className="text-[11px] text-white font-semibold">{curr.toLocaleString()}</div>
                                </div>
                              </div>
                              <button onClick={() => setOrderModal({ side: "SELL", stock: BEI_UNIVERSE.find(s => s.ticker === pos.ticker) ?? BEI_UNIVERSE[0], position: pos })}
                                className="w-full text-[11px] py-1.5 bg-red-950/60 hover:bg-red-900/60 text-red-400 border border-red-800/40 rounded-lg font-semibold transition-colors flex items-center justify-center gap-1.5">
                                <ArrowDownRight className="w-3 h-3" /> Close Position
                              </button>
                            </div>
                          );
                        })}
                        {positions.length === 0 && (
                          <div className="text-center text-slate-700 text-xs py-6 font-medium">Tidak ada posisi aktif</div>
                        )}
                      </div>
                    </Card>

                    {/* AI Trading Signals Log */}
                    <Card>
                      <CardH>
                        <Brain className="w-3 h-3 text-blue-400" />
                        AI Trading Signals
                      </CardH>
                      <div className="p-2.5 space-y-1.5">
                        {aiSignalLog.slice(0, 5).map((sig, idx) => (
                          <div key={idx} className="bg-slate-900/50 border border-slate-800/50 rounded-lg p-2.5 hover:border-slate-700/60 transition-colors">
                            <div className="flex items-center justify-between mb-1.5">
                              <div className="flex items-center gap-2">
                                <span className="text-slate-700 font-mono text-[9px]">{sig.time}</span>
                                <span className="font-semibold text-slate-200 text-[11px]">{sig.ticker}</span>
                                <SignalBadge s={sig.signal} />
                              </div>
                              <span className="text-blue-400 font-semibold text-[9px] bg-blue-950/40 border border-blue-800/30 px-1.5 py-0.5 rounded-md font-mono">{sig.confidence}%</span>
                            </div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-slate-600 truncate flex-1 text-[10px] font-medium" title={sig.reason}>{sig.reason}</span>
                              <span className={`text-[9px] font-semibold px-1.5 py-0.5 rounded-md border whitespace-nowrap ${sig.action === "EXECUTED" ? "bg-emerald-950/50 border-emerald-800/40 text-emerald-400" : "bg-amber-950/40 border-amber-800/30 text-amber-400"}`}>{sig.action}</span>
                            </div>
                          </div>
                        ))}
                        {aiSignalLog.length === 0 && (
                          <div className="text-center py-4 text-slate-700 text-[10px]">Belum ada log sinyal</div>
                        )}
                      </div>
                    </Card>

                    {/* Position Sizing details */}
                    <Card>
                      <CardH>Position Sizing — A2: ATR-Based</CardH>
                      <div className="p-3 space-y-2 text-xs">
                        {aiResult.atrPositionSize ? (
                          <div className="bg-emerald-900/15 border border-emerald-500/20 rounded-lg p-2">
                            <div className="text-[9px] text-emerald-400 font-bold uppercase tracking-widest mb-1.5">
                              ATR Sizing (Volatility-Adjusted)
                            </div>
                            {[
                              ["ATR Value", `Rp ${aiResult.atrPositionSize.atrValue.toLocaleString()}`, "text-blue-400"],
                              ["Dynamic SL", `Rp ${aiResult.atrPositionSize.atrSL.toLocaleString()} (${aiResult.atrPositionSize.atrMultiplier}×ATR)`, "text-red-400"],
                              ["SL Distance", `${aiResult.atrPositionSize.slPct}%`, "text-red-400"],
                              ["Lot (ATR)", `${(aiResult.atrPositionSize.shares / 100).toLocaleString()} lot`, aiResult.atrPositionSize.isOverMax ? "text-red-400" : "text-emerald-400"],
                              ["Position Val", `Rp ${aiResult.atrPositionSize.positionValue.toLocaleString()}`, aiResult.atrPositionSize.isOverMax ? "text-red-400" : "text-white"],
                            ].map(([l, v, c]) => (
                              <div key={l} className="flex justify-between border-b border-slate-800/30 pb-1 last:border-0 font-mono">
                                <span className="text-slate-400 font-sans">{l}</span>
                                <span className={`font-bold ${c}`}>{v}</span>
                              </div>
                            ))}
                            {aiResult.atrPositionSize.isOverMax && (
                              <div className="text-[10px] text-red-300 bg-red-900/20 p-1 rounded border border-red-500/30 mt-1">
                                ⛔ Melebihi 20% portfolio — kurangi lot
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="text-slate-600 text-[10px]">Data ATR tidak tersedia</div>
                        )}
                        <div className="bg-slate-800/40 rounded-lg p-2">
                          <div className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mb-1.5">
                            Static Sizing (1% Risk)
                          </div>
                          {[
                            ["Risk (1%)", `Rp ${sizing.riskAmount.toLocaleString()}`, "text-amber-400"],
                            ["Lot (Static)", `${(sizing.shares / 100).toLocaleString()} lot`, "text-slate-300"],
                            ["SL Distance", `${sizing.slPct}%`, "text-slate-400"],
                          ].map(([l, v, c]) => (
                            <div key={l} className="flex justify-between border-b border-slate-800/30 pb-1 last:border-0 font-mono">
                              <span className="text-slate-400 font-sans">{l}</span>
                              <span className={`font-bold ${c}`}>{v}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </Card>
                  </>
                )}
              </div>
            </div>
          )}

          {/* AI Screener View */}
          {menu === "screener" && (
            <Screener
              scanning={scanning}
              scanPct={scanPct}
              screened={screened}
              aiScreenerInsight={aiScreenerInsight}
              aiScreenerLoading={aiScreenerLoading}
              aiScreenerTs={aiScreenerTs}
              runScreener={runScreener}
              runAiScreenerInsight={runAiScreenerInsight}
              setAiScreenerInsight={setAiScreenerInsight}
              setAiScreenerTs={setAiScreenerTs}
              selectStock={selectStock}
              setMenu={setMenu}
            />
          )}

          {/* Portfolio View */}
          {menu === "portfolio" && (
            <Portfolio
              positions={positions}
              prices={prices}
              portVal={portVal}
              portfolio={portfolio}
              portPL={portPL}
              portRisk={portRisk}
              psych={psych}
              journal={journal}
              setOrderModal={setOrderModal}
              setMenu={setMenu}
            />
          )}

          {/* Journal View */}
          {menu === "journal" && (
            <TradingJournal
              journal={journal}
              psych={psych}
              aiJournalInsight={aiJournalInsight}
              aiJournalLoading={aiJournalLoading}
              runAiJournalReview={runAiJournalReview}
              setAiJournalInsight={setAiJournalInsight}
            />
          )}

          {/* Backtest View */}
          {menu === "backtest" && <BacktestEngine />}

          {/* Routine Checklist View */}
          {menu === "routine" && (
            <Routine
              routineDone={routineDone}
              setRoutineDone={setRoutineDone}
              weeklyDone={weeklyDone}
              setWeeklyDone={setWeeklyDone}
              psych={psych}
            />
          )}

          {/* AI Insights Page */}
          {menu === "insights" && (
            <AIInsights
              insightsList={insightsList}
              insightsLoading={insightsLoading}
              insightsTs={insightsTs}
              fetchAiInsights={fetchAiInsights}
            />
          )}

          {/* Market News Page */}
          {menu === "news" && (
            <MarketNews
              newsList={newsList}
              newsLoading={newsLoading}
              newsTs={newsTs}
              fetchAiNews={fetchAiNews}
            />
          )}

          {/* Economic Calendar Page */}
          {menu === "calendar" && (
            <EconomicCalendar
              calendarList={calendarList}
              calendarLoading={calendarLoading}
              calendarTs={calendarTs}
              fetchAiCalendar={fetchAiCalendar}
            />
          )}

          {/* Money Flow dedicated scanner */}
          {menu === "moneyflow" && (
            <MoneyFlowScanner
              mfData={mfData}
              mfLoading={mfLoading}
              mfTs={mfTs}
              runMoneyScan={runMoneyScan}
              prices={prices}
              prevPrices={prevPrices}
              screened={screened}
              selectStock={selectStock}
              setMenu={setMenu}
            />
          )}

          {/* Settings configurations */}
          {menu === "settings" && (
            <Settings
              apiKey={apiKey}
              setApiKey={setApiKey}
            />
          )}

          {/* Help Tips and Guide */}
          {menu === "help" && <HelpAndGuide />}

          {/* Persistent AI chat assistant */}
          {menu === "assistant" && (
            <AIChat
              chatMessages={chatMessages}
              setChatMessages={setChatMessages}
              ihsg={ihsg}
            />
          )}

          {/* Global Alerts page view */}
          {menu === "alerts" && (
            <div className="space-y-2.5 max-w-2xl mx-auto">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h2 className="text-sm font-bold text-white">Alerts & Notifications</h2>
                  <p className="text-[11px] text-slate-500 font-medium mt-0.5">{unreadAlerts} baru belum dibaca</p>
                </div>
                <button
                  onClick={() => setAlerts(prev => prev.map(a => ({ ...a, read: true })))}
                  className="text-[11px] text-slate-400 hover:text-slate-200 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg transition-colors font-semibold"
                >
                  Mark all read
                </button>
              </div>

              {alerts.map(a => (
                <div
                  key={a.id}
                  className={`p-4 rounded-xl border flex items-start gap-3 transition-colors duration-200 bg-[#0d1424] ${
                    a.type === "AI_INSIGHT" ? "bg-purple-950/20 border-purple-700/40" :
                    a.level === "success" ? "bg-emerald-950/20 border-emerald-800/40" :
                    a.level === "danger" ? "bg-red-950/20 border-red-800/40" :
                    a.level === "warning" ? "bg-amber-950/10 border-amber-800/30" :
                    "border-slate-800/60"
                  } ${!a.read ? "border-l-[3px] border-l-blue-500" : ""}`}
                >
                  <div className={`mt-0.5 p-1.5 rounded-lg ${
                    a.type === "AI_INSIGHT" ? "bg-purple-950 text-purple-400" :
                    a.level === "success" ? "bg-emerald-950 text-emerald-400" :
                    a.level === "danger" ? "bg-red-950 text-red-400" :
                    a.level === "warning" ? "bg-amber-950 text-amber-400" :
                    "bg-slate-900 text-blue-400"
                  }`}>
                    {a.type === "AI_INSIGHT" ? <Lightbulb className="w-3.5 h-3.5" /> :
                     a.level === "success" ? <CheckCircle className="w-3.5 h-3.5" /> :
                     a.level === "danger" ? <AlertCircle className="w-3.5 h-3.5" /> :
                     a.level === "warning" ? <AlertTriangle className="w-3.5 h-3.5" /> :
                     <Bell className="w-3.5 h-3.5" />}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white text-[12px]">{a.ticker}</span>
                        {a.type === "AI_INSIGHT" ? (
                          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-purple-900/60 text-purple-300">AI_INSIGHT</span>
                        ) : (
                          <span className="text-[9px] text-slate-500 font-semibold">{a.type}</span>
                        )}
                        {!a.read && <span className="w-1.5 h-1.5 rounded-full bg-blue-400 inline-block" />}
                        {a.action && a.action !== "null" && (
                          <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                            a.action === "BUY" ? "bg-emerald-900/60 text-emerald-300" :
                            a.action === "SELL" ? "bg-red-900/60 text-red-300" :
                            "bg-amber-900/60 text-amber-300"
                          }`}>→ {a.action}</span>
                        )}
                      </div>
                      <span className="text-slate-600 text-[10px] font-medium font-mono">{a.time}</span>
                    </div>
                    <div className="text-slate-200 text-[11.5px] mt-1 font-semibold">{a.msg}</div>
                    {a.subMsg && <div className="text-slate-400 text-[10.5px] mt-1 leading-relaxed">{a.subMsg}</div>}
                  </div>
                  
                  <button
                    onClick={() => setAlerts(prev => prev.map(x => x.id === a.id ? { ...x, read: true } : x))}
                    className="text-slate-700 hover:text-slate-400 transition-colors p-1"
                  >
                    <CheckCircle className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
              
              {alerts.length === 0 && (
                <div className="text-center py-16 text-slate-600">
                  <Bell className="w-12 h-12 mx-auto mb-3 opacity-20" />
                  <div className="text-sm font-semibold">Belum ada notifikasi</div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Global transaction modal */}
      <OrderModal
        orderModal={orderModal}
        setOrderModal={setOrderModal}
        prices={prices}
        livePrice={livePrice}
        liveSL={liveSL}
        liveTP={liveTP}
        portfolio={portfolio}
        psych={psych}
        submitOrder={submitOrder}
      />
    </div>
  );
}
