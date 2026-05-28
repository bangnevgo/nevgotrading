import React from "react";
import {
  ComposedChart, AreaChart, Area, LineChart, Line, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip as RTooltip, Legend,
  ResponsiveContainer, ReferenceLine, PieChart, Pie, Cell
} from "recharts";
import {
  ArrowUpRight, ArrowDownRight, RefreshCw, Star, Layers, Activity,
  AlertTriangle, AlertCircle, Brain, Sparkles, Send, HelpCircle
} from "lucide-react";
import { getRegimeAllowedSetups } from "../engine/technicalCalculations";

// Helper components
export const SignalBadge = ({ s }) => {
  const cfg = {
    "STRONG BUY": "bg-emerald-950/80 text-emerald-400 border-emerald-700/50",
    "BUY": "bg-green-950/80 text-green-400 border-green-700/50",
    "HOLD": "bg-amber-950/60 text-amber-400 border-amber-700/40",
    "SELL": "bg-orange-950/60 text-orange-400 border-orange-700/40",
    "STRONG SELL": "bg-red-950/80 text-red-400 border-red-700/50"
  };
  return <span className={`text-[9px] font-semibold px-2 py-0.5 rounded-md border whitespace-nowrap tracking-wide ${cfg[s] ?? cfg["HOLD"]}`}>{s}</span>;
};

export const SetupBadge = ({ type }) => {
  const cfg = {
    PULLBACK: "bg-blue-950/70 text-blue-400 border-blue-700/40",
    BREAKOUT: "bg-purple-950/70 text-purple-400 border-purple-700/40",
    BOTTOM_FISHING: "bg-orange-950/60 text-orange-400 border-orange-700/40"
  };
  const label = { PULLBACK: "Pullback 70%", BREAKOUT: "Breakout 20%", BOTTOM_FISHING: "Bottom Fishing 10%" };
  if (!type) return null;
  return <span className={`text-[9px] font-semibold px-2 py-0.5 rounded-md border ${cfg[type]}`}>{label[type]}</span>;
};

const CustomTick = ({ x, y, payload, fontSize = 8 }) => (
  <text x={x} y={y + 4} textAnchor="middle" fill="#64748b" fontSize={fontSize}>{payload?.value}</text>
);
const CustomTickSmall = (props) => <CustomTick {...props} fontSize={8} />;
const CustomTickMed   = (props) => <CustomTick {...props} fontSize={9} />;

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

const Card = ({ children, className = "" }) => <div className={`bg-[#0d1424] border border-slate-800/70 rounded-xl ${className}`}>{children}</div>;
const CardH = ({ children, className = "" }) => <div className={`px-4 py-3 border-b border-slate-800/60 text-[10px] text-slate-500 uppercase tracking-[0.08em] font-semibold flex items-center gap-2 ${className}`}>{children}</div>;

export function CandlestickChart({ data, ma20, ma50, ma200, bbArrays, slPrice, tpPrice, fib, showFib, dynamicSL }) {
  const W = 700, H = 230, PAD = { l: 60, r: 12, t: 10, b: 20 };
  const cw = W - PAD.l - PAD.r, ch = H - PAD.t - PAD.b;
  if (!data || !data.length) return null;

  const len   = data.length;
  const bbU   = bbArrays ? bbArrays.slice(-len).map(b => b?.upper).filter(Boolean) : [];
  const bbM   = bbArrays ? bbArrays.slice(-len).map(b => b?.middle).filter(Boolean) : [];
  const bbL   = bbArrays ? bbArrays.slice(-len).map(b => b?.lower).filter(Boolean) : [];

  const allV = [
    ...data.flatMap(c => [c.high, c.low]),
    ...(bbU.length ? bbU : []), ...(bbL.length ? bbL : []),
    slPrice, tpPrice, dynamicSL,
  ].filter(v => v != null && v > 0 && isFinite(v));

  const minV = Math.min(...allV) * 0.997;
  const maxV = Math.max(...allV) * 1.003;
  const yS = v => PAD.t + ch - ((v - minV) / (maxV - minV)) * ch;
  const cWidth = Math.max(2, Math.min(14, (cw / len) * 0.75));
  const xS = i => PAD.l + (i + 0.5) * (cw / len);

  const yTicks = 5;
  const yTickVals = Array.from({ length: yTicks }, (_, i) => minV + (maxV - minV) * i / (yTicks - 1));

  const polyLine = (vals, color, key, dashed = false, width = 1.2) => {
    if (!vals?.length) return null;
    const sliced = vals.slice(-len);
    let d = "", started = false;
    sliced.forEach((v, i) => {
      if (v == null || !isFinite(v)) { started = false; return; }
      d += started ? `L${xS(i)},${yS(v)}` : `M${xS(i)},${yS(v)}`;
      started = true;
    });
    if (!d) return null;
    return <path key={key} d={d} stroke={color} strokeWidth={width}
      fill="none" strokeDasharray={dashed ? "4 2" : "none"} opacity="0.9" />;
  };

  const bbBand = () => {
    if (!bbArrays || bbU.length < 2) return null;
    const sliced = bbArrays.slice(-len);
    let upperPath = "", lowerPts = [];
    let started = false;
    sliced.forEach((b, i) => {
      if (!b?.upper || !b?.lower) { started = false; return; }
      upperPath += started ? `L${xS(i)},${yS(b.upper)}` : `M${xS(i)},${yS(b.upper)}`;
      lowerPts.push(`${xS(i)},${yS(b.lower)}`);
      started = true;
    });
    if (!upperPath || !lowerPts.length) return null;
    const lowerPath = [...lowerPts].reverse().join(" L ");
    return (
      <g key="bb-band">
        <path d={`${upperPath} L${lowerPath} Z`} fill="#3b82f6" opacity="0.05" />
        {polyLine(sliced.map(b => b?.upper), "#3b82f650", "bb-upper", false, 0.8)}
        {polyLine(sliced.map(b => b?.middle), "#3b82f6", "bb-mid", true, 0.8)}
        {polyLine(sliced.map(b => b?.lower), "#3b82f650", "bb-lower", false, 0.8)}
      </g>
    );
  };

  return (
    <svg width="100%" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMinYMin meet" style={{ display: "block" }}>
      {/* Grid */}
      {yTickVals.map((v, i) => (
        <g key={i}>
          <line x1={PAD.l} y1={yS(v)} x2={W - PAD.r} y2={yS(v)} stroke="#1e293b" strokeWidth="1" />
          <text x={PAD.l - 4} y={yS(v) + 3} fill="#475569" fontSize="8" textAnchor="end">{(v / 1000).toFixed(1)}k</text>
        </g>
      ))}
      {/* Fibonacci levels */}
      {showFib && fib && Object.entries(fib).map(([k, v]) => (
        <g key={k}>
          <line x1={PAD.l} y1={yS(v)} x2={W - PAD.r} y2={yS(v)} stroke="#f59e0b" strokeWidth="0.6" strokeDasharray="2 4" opacity="0.6" />
          <text x={W - PAD.r + 2} y={yS(v) + 3} fill="#f59e0b" fontSize="7" opacity="0.8">{k.replace("r", "")}</text>
        </g>
      ))}
      {/* Bollinger Bands */}
      {bbBand()}
      {/* MA lines */}
      {ma20?.length  && polyLine(ma20.slice(-len),  "#f59e0b", "ma20",  true)}
      {ma50?.length  && polyLine(ma50.slice(-len),  "#8b5cf6", "ma50",  true)}
      {ma200?.length && polyLine(ma200.slice(-len), "#ef4444", "ma200", true)}
      {/* SL lines */}
      {slPrice    && <g><line x1={PAD.l} y1={yS(slPrice)} x2={W-PAD.r} y2={yS(slPrice)} stroke="#ef4444" strokeWidth="1" strokeDasharray="3 3" /><text x={PAD.l+2} y={yS(slPrice)-2} fill="#ef4444" fontSize="8">SL {slPrice.toLocaleString()}</text></g>}
      {dynamicSL  && dynamicSL !== slPrice && <g><line x1={PAD.l} y1={yS(dynamicSL)} x2={W-PAD.r} y2={yS(dynamicSL)} stroke="#fb923c" strokeWidth="0.8" strokeDasharray="2 4" /><text x={PAD.l+2} y={yS(dynamicSL)-2} fill="#fb923c" fontSize="7">SL-ATR {dynamicSL.toLocaleString()}</text></g>}
      {/* TP line */}
      {tpPrice && <g><line x1={PAD.l} y1={yS(tpPrice)} x2={W-PAD.r} y2={yS(tpPrice)} stroke="#10b981" strokeWidth="1" strokeDasharray="3 3" /><text x={PAD.l+2} y={yS(tpPrice)-2} fill="#10b981" fontSize="8">TP {tpPrice.toLocaleString()}</text></g>}
      {/* Candles */}
      {data.map((c, i) => {
        const isUp = c.close >= c.open;
        const x = xS(i);
        const bodyTop = yS(Math.max(c.open, c.close));
        const bodyH   = Math.max(1, Math.abs(yS(c.open) - yS(c.close)));
        const color   = isUp ? "#22c55e" : "#ef4444";
        const fill    = isUp ? "#22c55e" : "#ef4444";
        const wickColor = isUp ? "#22c55ecc" : "#ef4444cc";
        const showLabel = len <= 12 ? true : i % Math.max(1, Math.floor(len / 8)) === 0;
        const labelStr = (() => {
          if (!c.date || typeof c.date !== "string") return "";
          const parts = c.date.slice(0, 10).split("-").map(Number);
          if (parts.length < 3 || !parts[0]) return c.date.slice(0, 7);
          const [y, m, d] = parts;
          const mo = ["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agt","Sep","Okt","Nov","Des"];
          return `${d} ${mo[m-1]}`;
        })();
        return (
          <g key={i}>
            <line x1={x} y1={yS(c.high)} x2={x} y2={yS(c.low)} stroke={wickColor} strokeWidth="1.2" />
            <rect x={x - cWidth/2} y={bodyTop} width={cWidth} height={bodyH}
              fill={fill} opacity={isUp ? 0.95 : 0.8} rx={Math.min(1.5, cWidth/3)} />
            {showLabel && labelStr && (
              <text x={x} y={H - 3} fill="#475569" fontSize="7" textAnchor="middle">{labelStr}</text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

export function TechnicalChart({
  sel,
  timeframe,
  setTimeframe,
  activeTab,
  setActiveTab,
  dailyCandles = [],
  candleSource = [],
  intraday = [],
  weeklyCandles = [],
  candleDataSource = "unavailable",
  aiResult = null,
  livePrice = 0,
  liveSL = null,
  liveTP = null,
  fibForChart = null,
  showFib = false,
  setShowFib,
  runAiChartAnalysis,
  aiChartLoading = false,
  aiChartInsight = "",
  setAiChartInsight,
  setOrderModal
}) {
  const tabs = [
    { id: "chart", label: "Chart" },
    { id: "multiTF", label: "Multi-Timeframe" },
    { id: "fib", label: "Fibonacci" },
    { id: "adx", label: "ADX & OBV" }
  ];

  return (
    <div className="flex flex-col gap-2">
      {/* Stock Header Card */}
      <Card className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="text-2xl font-bold text-white tracking-tight">{sel.ticker}</span>
              {aiResult && <SignalBadge s={aiResult.signal} />}
              {aiResult?.setup?.type && <SetupBadge type={aiResult.setup.type} />}
            </div>
            <div className="text-slate-500 text-[11px] font-medium mt-0.5">
              {sel.name} <span className="text-slate-700 mx-1">·</span> {sel.sector}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {/* Timeframe selector */}
            <div className="flex bg-slate-900 p-0.5 rounded-lg border border-slate-800">
              {[
                { id: "D", label: "D" },
                { id: "W", label: "W" },
                { id: "M", label: "M" },
                { id: "ID", label: "Intraday" }
              ].map(tf => (
                <button
                  key={tf.id}
                  onClick={() => setTimeframe(tf.id)}
                  className={`text-[10px] font-semibold px-2 py-1 rounded-md transition-all ${
                    timeframe === tf.id ? "bg-blue-600 text-white shadow-sm" : "text-slate-500 hover:text-slate-300"
                  }`}
                >
                  {tf.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Tab selector and Action buttons */}
        <div className="flex items-center justify-between border-t border-slate-800/60 pt-3">
          <div className="flex bg-slate-900 p-0.5 rounded-lg border border-slate-800">
            {tabs.map(t => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`text-[11px] px-2.5 py-1 rounded-md transition-all font-medium ${
                  activeTab === t.id ? "bg-slate-700 text-white" : "text-slate-600 hover:text-slate-300"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="ml-auto flex gap-1.5">
            <button
              onClick={runAiChartAnalysis}
              disabled={aiChartLoading}
              className="flex items-center gap-1.5 text-xs px-3.5 py-1.5 bg-purple-700/80 hover:bg-purple-600 text-white rounded-lg font-semibold transition-colors border border-purple-600/40 disabled:opacity-50"
            >
              🤖 {aiChartLoading ? "..." : "AI"}
            </button>
            <button
              onClick={() => setOrderModal({ side: "BUY", stock: sel })}
              className="flex items-center gap-1.5 text-xs px-3.5 py-1.5 bg-emerald-700/80 hover:bg-emerald-600 text-white rounded-lg font-semibold transition-colors border border-emerald-600/40"
            >
              <ArrowUpRight className="w-3.5 h-3.5" /> BUY
            </button>
            <button
              onClick={() => setOrderModal({ side: "SELL", stock: sel })}
              className="flex items-center gap-1.5 text-xs px-3.5 py-1.5 bg-red-700/80 hover:bg-red-600 text-white rounded-lg font-semibold transition-colors border border-red-600/40"
            >
              <ArrowDownRight className="w-3.5 h-3.5" /> SELL
            </button>
          </div>
        </div>
      </Card>

      {/* AI Chart Insight Panel */}
      {(aiChartInsight || aiChartLoading) && (
        <Card className="border border-purple-500/30 bg-purple-950/20 p-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-purple-400 text-sm font-bold">🤖 Claude AI — {sel.ticker} Analysis</span>
            <button onClick={() => setAiChartInsight("")} className="text-slate-600 hover:text-slate-400 text-xs">✕</button>
          </div>
          <div className="text-xs text-slate-200 leading-relaxed whitespace-pre-wrap">
            {aiChartLoading && !aiChartInsight ? (
              <div className="flex gap-1 py-1">
                {[0, 1, 2].map(i => (
                  <div
                    key={i}
                    className="w-2 h-2 bg-purple-400 rounded-full animate-bounce"
                    style={{ animationDelay: i * 0.15 + "s" }}
                  />
                ))}
              </div>
            ) : (
              aiChartInsight
            )}
          </div>
        </Card>
      )}

      {/* Chart content based on activeTab */}
      {activeTab === "chart" && (
        <>
          <Card className="p-3.5">
            <div className="flex justify-between items-center mb-2.5 text-[10px] text-slate-500 flex-wrap gap-1.5">
              <div className="flex gap-3 flex-wrap">
                <span className="flex items-center gap-1">
                  <span className="inline-block w-4 h-0.5 bg-amber-400 rounded"></span>
                  <span className="text-amber-400">MA20</span>
                </span>
                <span className="flex items-center gap-1">
                  <span className="inline-block w-4 h-0.5 bg-purple-400 rounded"></span>
                  <span className="text-purple-400">MA50</span>
                </span>
                <span className="flex items-center gap-1">
                  <span className="inline-block w-4 h-0.5 bg-red-400 rounded"></span>
                  <span className="text-red-400">MA200</span>
                </span>
                {aiResult?.setup?.type && (
                  <span className="text-blue-400">
                    Setup: {aiResult.setup.type} ({aiResult.setup.score}/{aiResult.setup.maxScore})
                  </span>
                )}
              </div>
              <button
                onClick={() => setShowFib(f => !f)}
                className={`text-[10px] px-2 py-1 rounded-md border font-semibold transition-colors ${
                  showFib
                    ? "bg-amber-950/60 border-amber-700/50 text-amber-400"
                    : "border-slate-800 text-slate-600 hover:border-slate-700 hover:text-slate-400"
                }`}
              >
                Fib {showFib ? "ON" : "OFF"}
              </button>
            </div>
            
            {/* Status alerts */}
            {candleDataSource === "unavailable" && (
              <div className="flex items-center justify-center h-8 text-amber-600 text-xs">
                ⚠ Data historis tidak tersedia untuk {sel.ticker}
              </div>
            )}
            {candleDataSource === "real" && timeframe !== "ID" && (
              <div className="text-[9px] text-emerald-600 mb-1">
                ✓ Data real Yahoo Finance · {dailyCandles.length} candle
              </div>
            )}
            {timeframe === "ID" ? (
              <div className="text-[9px] text-amber-600 mb-1">
                ⚠ Intraday: simulasi berbasis harga real terkini
              </div>
            ) : null}
            {timeframe === "W" || timeframe === "M" ? (
              <div className="text-[9px] text-amber-600 mb-1">
                ⚠ Timeframe {timeframe}: diagregasi dari data daily
              </div>
            ) : null}

            {timeframe === "ID" ? (
              <ResponsiveContainer width="100%" height={210}>
                <ComposedChart data={intraday} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="pGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="time" tick={CustomTickMed} tickLine={false} axisLine={false} />
                  <YAxis domain={["auto", "auto"]} tick={CustomTickMed} tickLine={false} axisLine={false} width={55} />
                  <RTooltip content={<CT />} />
                  <Area type="monotone" dataKey="price" stroke="#3b82f6" strokeWidth={2} fill="url(#pGrad)" dot={false} name="Harga" />
                </ComposedChart>
              </ResponsiveContainer>
            ) : (
              <CandlestickChart
                data={candleSource}
                ma20={timeframe === "D" ? aiResult?.ma20 : null}
                ma50={timeframe === "D" ? aiResult?.ma50 : null}
                ma200={timeframe === "D" ? aiResult?.ma200 : null}
                bbArrays={timeframe === "D" ? aiResult?.bb : null}
                slPrice={timeframe === "D" ? liveSL : null}
                tpPrice={timeframe === "D" ? liveTP : null}
                dynamicSL={timeframe === "D" ? aiResult?.dynamicSL : null}
                fib={fibForChart}
                showFib={showFib}
              />
            )}
          </Card>
          
          {/* Volume chart */}
          <Card className="p-2.5">
            <div className="text-[9px] text-slate-600 font-semibold uppercase tracking-[0.08em] mb-1.5">
              Volume
            </div>
            <ResponsiveContainer width="100%" height={75}>
              <ComposedChart data={timeframe === "ID" ? intraday : candleSource} margin={{ top: 0, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis
                  dataKey={timeframe === "ID" ? "time" : "date"}
                  tick={CustomTickSmall}
                  tickLine={false}
                  axisLine={false}
                  interval={timeframe === "M" ? 1 : timeframe === "W" ? 7 : 5}
                  tickFormatter={timeframe === "ID" ? undefined : (v) => {
                    if (!v || typeof v !== "string") return "";
                    const [y, m, d] = v.slice(0, 10).split("-").map(Number);
                    if (!y || !m) return "";
                    const mo = ["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agt","Sep","Okt","Nov","Des"];
                    return timeframe === "M" ? `${mo[m-1]} '${String(y).slice(2)}` : `${d} ${mo[m-1]}`;
                  }}
                />
                <YAxis yAxisId="l" tick={CustomTickSmall} tickLine={false} axisLine={false} width={40} />
                <RTooltip content={<CT />} />
                <Bar yAxisId="l" dataKey="volume" fill="#3b82f6" opacity={0.35} name="Vol" />
              </ComposedChart>
            </ResponsiveContainer>
          </Card>

          {/* RSI Chart */}
          <Card className="p-2.5">
            <div className="text-[9px] text-slate-600 font-semibold uppercase tracking-[0.08em] mb-1.5">
              RSI (14) — OB: 70 / OS: 30
            </div>
            <ResponsiveContainer width="100%" height={60}>
              <LineChart
                data={(() => {
                  if (!aiResult) return [];
                  const src = timeframe === "ID" ? intraday : candleSource;
                  const offset = dailyCandles.length - candleSource.length;
                  return src.map((c, i) => ({ ...c, rsi: aiResult.rsi[offset + i] }));
                })()}
                margin={{ top: 0, right: 8, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis
                  dataKey={timeframe === "ID" ? "time" : "date"}
                  tick={CustomTickSmall}
                  tickLine={false}
                  axisLine={false}
                  interval={timeframe === "M" ? 1 : timeframe === "W" ? 7 : 5}
                  tickFormatter={timeframe === "ID" ? undefined : (v) => {
                    if (!v || typeof v !== "string") return "";
                    const [y, m, d] = v.slice(0, 10).split("-").map(Number);
                    if (!y || !m) return "";
                    const mo = ["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agt","Sep","Okt","Nov","Des"];
                    return timeframe === "M" ? `${mo[m-1]} '${String(y).slice(2)}` : `${d} ${mo[m-1]}`;
                  }}
                />
                <YAxis domain={[0, 100]} tick={CustomTickSmall} tickLine={false} axisLine={false} width={20} />
                <RTooltip content={<CT />} />
                <ReferenceLine y={70} stroke="#f59e0b" strokeDasharray="2 2" strokeWidth={0.5} />
                <ReferenceLine y={30} stroke="#3b82f6" strokeDasharray="2 2" strokeWidth={0.5} />
                <Line type="monotone" dataKey="rsi" stroke="#f59e0b" strokeWidth={1.5} dot={false} name="RSI" />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </>
      )}

      {/* Multi-Timeframe Tab */}
      {activeTab === "multiTF" && !aiResult && (
        <Card><div className="flex items-center justify-center py-12 text-slate-600 text-xs gap-2"><RefreshCw className="w-3.5 h-3.5 animate-spin" />Menghitung analisis multi-timeframe...</div></Card>
      )}
      {activeTab === "multiTF" && aiResult && (
        <Card>
          <CardH><Layers className="w-3.5 h-3.5" />Multi-Timeframe Analysis — Hierarchy: Monthly → Weekly → Daily</CardH>
          <div className="p-3 space-y-3">
            {/* Trend Hierarchy Table */}
            <div className="grid grid-cols-3 gap-2">
              {[
                ["Monthly Chart", aiResult.monthlyTrend, "Tren Utama", aiResult.mCloses.slice(-1)[0]?.toLocaleString(), "Tentukan bias: Bullish/Bearish/Sideways"],
                ["Weekly Chart", aiResult.weeklyTrend, "Konfirmasi Momentum", aiResult.wCloses.slice(-1)[0]?.toLocaleString(), `RSI Weekly: ${aiResult.wRsiLast?.toFixed(1) ?? "N/A"}`],
                ["Daily Chart", aiResult.dailyTrend, "Entry Point Presisi", livePrice.toLocaleString(), `MA50>MA200: ${(aiResult.ma50Last ?? 0) > (aiResult.ma200Last ?? 0) ? "✓" : "✗"}`],
              ].map(([tf, trend, role, price, detail]) => (
                <div key={tf} className={`p-3 rounded-xl border ${trend === "BULLISH" ? "bg-emerald-900/15 border-emerald-500/30" : "bg-red-900/15 border-red-500/30"}`}>
                  <div className="text-[10px] text-slate-500 mb-1">{tf}</div>
                  <div className={`text-lg font-black ${trend === "BULLISH" ? "text-emerald-400" : "text-red-400"}`}>{trend}</div>
                  <div className="text-[10px] text-slate-400 mt-1">{role}</div>
                  <div className="text-white text-xs font-mono mt-0.5">Rp {price}</div>
                  <div className="text-[10px] text-slate-500 mt-0.5">{detail}</div>
                </div>
              ))}
            </div>
            
            {/* Alignment check */}
            <div className={`p-3 rounded-xl border text-xs ${
              aiResult.monthlyTrend === "BULLISH" && aiResult.weeklyTrend === "BULLISH" && aiResult.dailyTrend === "BULLISH"
                ? "bg-emerald-900/20 border-emerald-500/30 text-emerald-300"
                : aiResult.monthlyTrend === "BEARISH" && aiResult.weeklyTrend === "BEARISH"
                ? "bg-red-900/20 border-red-500/30 text-red-300"
                : "bg-amber-900/20 border-amber-500/30 text-amber-300"
            }`}>
              {aiResult.monthlyTrend === "BULLISH" && aiResult.weeklyTrend === "BULLISH" && aiResult.dailyTrend === "BULLISH"
                ? "✅ TRIPLE ALIGNMENT BULLISH — Semua timeframe searah. Kondisi entry terbaik."
                : aiResult.monthlyTrend === "BEARISH" && aiResult.weeklyTrend === "BEARISH"
                ? "⛔ TRIPLE ALIGNMENT BEARISH — Hindari long positions."
                : "⚠️ TIMEFRAME CONFLICT — Tunggu konfirmasi alignment sebelum entry."}
            </div>
            
            {/* Weekly chart mini */}
            <div>
              <div className="text-[10px] text-slate-500 mb-1">Weekly Candles — Konfirmasi Momentum</div>
              <CandlestickChart
                data={weeklyCandles.slice(-20)}
                ma20={aiResult.wMA20}
                bbArrays={null}
                slPrice={null}
                tpPrice={null}
                dynamicSL={null}
                fib={null}
                showFib={false}
              />
            </div>
          </div>
        </Card>
      )}

      {/* Fibonacci Tab */}
      {activeTab === "fib" && !fibForChart && (
        <Card><div className="flex items-center justify-center py-12 text-slate-600 text-xs gap-2"><RefreshCw className="w-3.5 h-3.5 animate-spin" />Menghitung Fibonacci levels...</div></Card>
      )}
      {activeTab === "fib" && fibForChart && (
        <Card>
          <CardH><Star className="w-3 h-3 text-amber-400" />Fibonacci Retracement — Support & Resistance Levels</CardH>
          <div className="p-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="text-xs">
                <div className="text-slate-500 mb-2">Levels (dari High-Low {timeframe} chart)</div>
                {[
                  ["0%", fibForChart.r0, "Swing High", "text-red-400"],
                  ["23.6%", fibForChart.r236, "Minor resistance", "text-orange-400"],
                  ["38.2%", fibForChart.r382, "Key support", "text-amber-400"],
                  ["50%", fibForChart.r500, "Psikologikal level", "text-yellow-400"],
                  ["61.8%", fibForChart.r618, "Golden ratio (terkuat)", "text-emerald-400"],
                  ["78.6%", fibForChart.r786, "Deep retracement", "text-blue-400"],
                  ["100%", fibForChart.r1000, "Swing Low", "text-purple-400"]
                ].map(([pct, val, desc, c]) => (
                  <div
                    key={pct}
                    className={`flex justify-between items-center py-1.5 border-b border-slate-800/50 ${
                      livePrice >= val * 0.99 && livePrice <= val * 1.01 ? "bg-yellow-900/20" : ""
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className={`font-bold w-10 ${c}`}>{pct}</span>
                      <span className="text-slate-400">{desc}</span>
                    </div>
                    <span className={`font-mono font-bold ${c}`}>Rp {val.toLocaleString()}</span>
                  </div>
                ))}
              </div>
              <div className="space-y-1.5">
                {(() => {
                  const levels = [fibForChart.r0, fibForChart.r236, fibForChart.r382, fibForChart.r500, fibForChart.r618, fibForChart.r786, fibForChart.r1000];
                  const labels = ["0%", "23.6%", "38.2%", "50%", "61.8%", "78.6%", "100%"];
                  const nearest = levels.reduce((n, v, i) => Math.abs(v - livePrice) < Math.abs(levels[n] - livePrice) ? i : n, 0);
                  return (
                    <div className="bg-slate-800 rounded-lg p-3 text-xs">
                      <div className="text-slate-400">Harga saat ini mendekati level:</div>
                      <div className="text-amber-400 font-black text-lg">{labels[nearest]} Fibonacci</div>
                      <div className="text-slate-400 mt-1 font-mono font-bold">Rp {levels[nearest].toLocaleString()}</div>
                      <div className="text-slate-500 mt-2">Support terdekat di bawah: <span className="text-blue-400 font-semibold">{labels.slice(nearest + 1).find((_, i) => levels[nearest + 1 + i] < livePrice) ?? "N/A"}</span></div>
                      <div className="text-slate-500">Resistance terdekat di atas: <span className="text-red-400 font-semibold">{labels.slice(0, nearest).reverse()[0] ?? "N/A"}</span></div>
                    </div>
                  );
                })()}
                <div className="bg-slate-800 rounded-lg p-3 text-xs">
                  <div className="text-slate-400 mb-1">Rekomendasi Entry (Pullback):</div>
                  <div className="text-emerald-400 font-medium">Entry di 38.2%-61.8% untuk pullback entry terbaik</div>
                  <div className="text-slate-500 mt-1 font-mono">Golden zone: Rp {fibForChart.r618.toLocaleString()} - Rp {fibForChart.r382.toLocaleString()}</div>
                </div>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* ADX & OBV Tab */}
      {activeTab === "adx" && !aiResult && (
        <Card><div className="flex items-center justify-center py-12 text-slate-600 text-xs gap-2"><RefreshCw className="w-3.5 h-3.5 animate-spin" />Menghitung ADX + OBV...</div></Card>
      )}
      {activeTab === "adx" && aiResult && (
        <Card>
          <CardH><Activity className="w-3 h-3 text-emerald-400" />ADX + DI Lines (Trend Strength) & OBV</CardH>
          <div className="p-3 space-y-3">
            {/* ADX Gauge Grid */}
            <div className="grid grid-cols-3 gap-2">
              <div className="bg-slate-800 rounded-xl p-3 text-xs">
                <div className="text-slate-500 mb-1">ADX — Kekuatan Trend</div>
                <div className={`text-2xl font-black ${(aiResult.adxLast??0)>40 ? "text-emerald-400" : (aiResult.adxLast??0)>25 ? "text-amber-400" : "text-slate-500"}`}>
                  {aiResult.adxLast?.toFixed(1) ?? "N/A"}
                </div>
                <div className="text-slate-400 mt-1 text-[10px]">
                  {(aiResult.adxLast??0)>40 ? "Trend sangat kuat" : (aiResult.adxLast??0)>25 ? "Trend sedang berkembang" : "Sideways / lemah"}
                </div>
                <div className="h-2 bg-slate-700 rounded-full mt-2 overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-slate-500 via-amber-500 to-emerald-500" style={{ width: Math.min(100, aiResult.adxLast??0) + "%" }} />
                </div>
                <div className="text-[10px] text-slate-600 mt-1">Threshold: 25 = trend valid</div>
              </div>
              <div className="bg-emerald-900/20 border border-emerald-500/30 rounded-xl p-3 text-xs">
                <div className="text-slate-500 mb-1">+DI — Bull Power</div>
                <div className={`text-2xl font-black ${(aiResult.pdiLast??0)>(aiResult.mdiLast??0) ? "text-emerald-400" : "text-slate-400"}`}>
                  {aiResult.pdiLast?.toFixed(1) ?? "N/A"}
                </div>
                <div className="text-emerald-400/70 mt-1 text-[10px]">Kekuatan gerakan naik</div>
                {(aiResult.pdiLast??0) > (aiResult.mdiLast??0) && (aiResult.adxLast??0) > 25 ? (
                  <div className="text-[10px] font-bold text-emerald-400 mt-1">▲ +DI dominan → BULLISH</div>
                ) : (
                  <div className="text-[10px] text-slate-500 mt-1">+DI belum dominan</div>
                )}
              </div>
              <div className="bg-red-900/20 border border-red-500/30 rounded-xl p-3 text-xs">
                <div className="text-slate-500 mb-1">-DI — Bear Power</div>
                <div className={`text-2xl font-black ${(aiResult.mdiLast??0)>(aiResult.pdiLast??0) ? "text-red-400" : "text-slate-400"}`}>
                  {aiResult.mdiLast?.toFixed(1) ?? "N/A"}
                </div>
                <div className="text-red-400/70 mt-1 text-[10px]">Kekuatan gerakan turun</div>
                {(aiResult.mdiLast??0) > (aiResult.pdiLast??0) && (aiResult.adxLast??0) > 25 ? (
                  <div className="text-[10px] font-bold text-red-400 mt-1">▼ -DI dominan → BEARISH</div>
                ) : (
                  <div className="text-[10px] text-slate-500 mt-1">-DI belum dominan</div>
                )}
              </div>
            </div>

            {/* Interpretation */}
            <div className={`p-2.5 rounded-lg text-xs border ${
              (aiResult.adxLast??0)>25 && (aiResult.pdiLast??0)>(aiResult.mdiLast??0)
                ? "bg-emerald-900/15 border-emerald-500/20 text-emerald-300"
                : (aiResult.adxLast??0)>25 && (aiResult.mdiLast??0)>(aiResult.pdiLast??0)
                ? "bg-red-900/15 border-red-500/20 text-red-300"
                : "bg-slate-800 border-slate-700 text-slate-400"
            }`}>
              <span className="font-bold">Interpretasi: </span>
              {(aiResult.adxLast??0) < 20
                ? "ADX < 20 → Tidak ada trend. Hindari entry. Tunggu breakout."
                : (aiResult.adxLast??0) < 25
                ? "ADX 20-25 → Trend mulai terbentuk. Perhatikan DI crossover sebagai konfirmasi."
                : (aiResult.pdiLast??0) > (aiResult.mdiLast??0)
                ? `ADX ${aiResult.adxLast?.toFixed(1)} + +DI(${aiResult.pdiLast?.toFixed(1)}) > -DI(${aiResult.mdiLast?.toFixed(1)}) → Trend naik kuat. Setup BUY valid.`
                : `ADX ${aiResult.adxLast?.toFixed(1)} + -DI(${aiResult.mdiLast?.toFixed(1)}) > +DI(${aiResult.pdiLast?.toFixed(1)}) → Trend turun kuat. Hindari BUY baru.`}
            </div>

            {/* ADX Line Chart */}
            <div>
              <div className="text-[10px] text-slate-500 mb-1">ADX (hijau) + +DI (biru) + -DI (merah) — 30 hari terakhir</div>
              <ResponsiveContainer width="100%" height={90}>
                <LineChart
                  data={dailyCandles.slice(-30).map((c, i) => ({
                    ...c,
                    adx: aiResult.adx[dailyCandles.length - 30 + i],
                    pdi: aiResult.pdi[dailyCandles.length - 30 + i],
                    mdi: aiResult.mdi[dailyCandles.length - 30 + i]
                  }))}
                  margin={{ top: 0, right: 8, left: 0, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="date" tick={CustomTickSmall} tickLine={false} axisLine={false} />
                  <YAxis domain={[0, 60]} tick={CustomTickSmall} tickLine={false} axisLine={false} width={20} />
                  <RTooltip content={<CT />} />
                  <ReferenceLine y={25} stroke="#f59e0b" strokeDasharray="2 2" strokeWidth={0.8} />
                  <Line type="monotone" dataKey="adx" stroke="#10b981" strokeWidth={2} dot={false} name="ADX" />
                  <Line type="monotone" dataKey="pdi" stroke="#3b82f6" strokeWidth={1.5} dot={false} name="+DI" strokeDasharray="4 2" />
                  <Line type="monotone" dataKey="mdi" stroke="#ef4444" strokeWidth={1.5} dot={false} name="-DI" strokeDasharray="4 2" />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* OBV Chart */}
            <div className="bg-slate-800 rounded-xl p-3">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <div className="text-[10px] text-slate-500">OBV — On-Balance Volume</div>
                  <div className="text-white text-lg font-black">{((aiResult.obv[aiResult.n] ?? 0) / 1e6).toFixed(1)}M</div>
                </div>
                <div className="text-right">
                  <div className="text-[9px] text-slate-500">Tren OBV (5 bar)</div>
                  <div className={`text-xs font-bold ${(aiResult.obv[aiResult.n]??0) > (aiResult.obv[aiResult.n-5]??0) ? "text-emerald-400" : "text-red-400"}`}>
                    {(aiResult.obv[aiResult.n]??0) > (aiResult.obv[aiResult.n-5]??0) ? "▲ Akumulasi (Smart Money Masuk)" : "▼ Distribusi (Smart Money Keluar)"}
                  </div>
                  <div className="text-[9px] text-slate-500 mt-0.5">
                    {(aiResult.obv[aiResult.n]??0) > (aiResult.obv[aiResult.n-5]??0)
                      ? "Volume lebih banyak di hari naik"
                      : "Volume lebih banyak di hari turun"}
                  </div>
                </div>
              </div>
              <ResponsiveContainer width="100%" height={70}>
                <AreaChart data={dailyCandles.slice(-30).map((c, i) => ({ ...c, obv: aiResult.obv[dailyCandles.length - 30 + i] }))} margin={{ top: 0, right: 8, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="obvGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="date" tick={CustomTickSmall} tickLine={false} axisLine={false} />
                  <YAxis tick={CustomTickSmall} tickLine={false} axisLine={false} width={40} />
                  <RTooltip content={<CT />} />
                  <Area type="monotone" dataKey="obv" stroke="#8b5cf6" strokeWidth={1.5} fill="url(#obvGrad)" dot={false} name="OBV" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
