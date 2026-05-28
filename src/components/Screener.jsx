import React from "react";
import { Cpu } from "lucide-react";
import { SECTOR_C, LS_KEYS } from "../engine/beiUniverse";
import { SignalBadge, SetupBadge } from "./TechnicalChart";

const Card = ({ children, className = "" }) => <div className={`bg-[#0d1424] border border-slate-800/70 rounded-xl p-4 ${className}`}>{children}</div>;

export function Screener({
  scanning,
  scanPct,
  screened = [],
  aiScreenerInsight,
  aiScreenerLoading,
  aiScreenerTs,
  runScreener,
  runAiScreenerInsight,
  setAiScreenerInsight,
  setAiScreenerTs,
  selectStock,
  setMenu
}) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3 flex-wrap">
        <span className="text-xs text-white font-bold">5-Filter Screener — BEI Universe</span>
        <div className="text-[10px] text-slate-500">
          F1:Likuiditas · F2:Fundamental · F3:Industri · F4:Management · F5:Catalyst
        </div>
        <button
          onClick={runScreener}
          disabled={scanning}
          className={`ml-auto text-xs px-4 py-2 rounded-lg font-bold flex items-center gap-2 ${
            scanning ? "bg-amber-600 animate-pulse" : "bg-blue-600 hover:bg-blue-500"
          } text-white transition-all`}
        >
          <Cpu className="w-3 h-3" />
          {scanning ? `Scanning ${scanPct}%...` : "Run AI Screener"}
        </button>
        {screened.length > 0 && (
          <button
            onClick={runAiScreenerInsight}
            disabled={aiScreenerLoading}
            className="text-xs px-4 py-2 rounded-lg font-bold flex items-center gap-2 bg-purple-700 hover:bg-purple-600 text-white disabled:opacity-50 transition-all"
          >
            🤖 {aiScreenerLoading ? "AI Thinking..." : "AI Insight"}
          </button>
        )}
      </div>

      {(aiScreenerInsight || aiScreenerLoading) && (
        <Card className="border border-purple-500/30 bg-purple-950/20">
          <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-purple-400 text-sm font-bold">🤖 Claude AI — Screener Insight</span>
              {aiScreenerLoading && <span className="text-[10px] text-purple-400 animate-pulse">Sedang menganalisa...</span>}
              {aiScreenerTs && !aiScreenerLoading && (
                <span className="text-[10px] text-slate-500 border border-slate-700 px-1.5 py-0.5 rounded">
                  📅 {aiScreenerTs}
                </span>
              )}
            </div>
            {!aiScreenerLoading && aiScreenerInsight && (
              <button
                onClick={() => {
                  setAiScreenerInsight("");
                  setAiScreenerTs(null);
                  try {
                    localStorage.setItem(LS_KEYS.screenerInsight, "");
                    localStorage.setItem(LS_KEYS.screenerTs, "");
                  } catch (e) {}
                }}
                className="text-[10px] text-slate-500 hover:text-red-400 transition-colors border border-slate-700 hover:border-red-700/50 px-2 py-0.5 rounded"
              >
                ✕ Clear
              </button>
            )}
          </div>
          <div className="text-xs text-slate-200 leading-relaxed whitespace-pre-wrap">
            {aiScreenerLoading && !aiScreenerInsight ? (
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
              aiScreenerInsight
            )}
          </div>
        </Card>
      )}

      {scanning && (
        <Card className="p-3">
          <div className="h-2 bg-slate-800 rounded-full overflow-hidden mb-3">
            <div
              className="h-full bg-gradient-to-r from-blue-600 to-emerald-500 rounded-full transition-all duration-300"
              style={{ width: scanPct + "%" }}
            />
          </div>
          <div className="grid grid-cols-5 gap-2 text-[10px] text-center">
            {["F1: Likuiditas", "F2: Fundamental", "F3: Industri", "F4: Management", "F5: Catalyst"].map((f, i) => (
              <div
                key={i}
                className={`p-2 rounded border font-semibold ${
                  scanPct > i * 20
                    ? "bg-emerald-900/20 border-emerald-500/30 text-emerald-400"
                    : "bg-slate-800 border-slate-700 text-slate-500"
                }`}
              >
                {f}
              </div>
            ))}
          </div>
        </Card>
      )}

      {screened.length > 0 && (
        <div className="bg-[#0d1424] border border-slate-800/70 rounded-xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto sthin">
            <table className="w-full text-xs min-w-[1100px] border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-[10px] text-slate-500 uppercase tracking-wider bg-slate-950/20">
                  {["#", "Ticker", "Sektor", "Score", "Signal", "Regime", "Conf", "Filter", "Setup", "ROE", "DER", "NPM", "PER", "Entry", "SL", "TP", "R:R", "Catalyst"].map(h => (
                    <th key={h} className="text-left px-3 py-2.5 font-bold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {screened.map((s, i) => (
                  <tr
                    key={i}
                    onClick={() => {
                      selectStock(s);
                      setMenu("dashboard");
                    }}
                    className="border-b border-slate-800/50 hover:bg-slate-800/40 cursor-pointer transition-colors"
                  >
                    <td className="px-3 py-2.5 text-slate-500 font-mono">{i + 1}</td>
                    <td className="px-3 py-2.5 font-black text-white">{s.ticker}</td>
                    <td className="px-3 py-2.5">
                      <span
                        className="text-[9px] font-bold px-1.5 py-0.5 rounded"
                        style={{
                          backgroundColor: (SECTOR_C[s.sector] ?? "#6b7280") + "22",
                          color: SECTOR_C[s.sector] ?? "#9ca3af"
                        }}
                      >
                        {s.sector}
                      </span>
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-10 bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: s.score + "%",
                              backgroundColor: s.score >= 80 ? "#10b981" : s.score >= 60 ? "#f59e0b" : "#ef4444"
                            }}
                          />
                        </div>
                        <span className="font-bold text-white font-mono">{s.score}</span>
                      </div>
                    </td>
                    <td className="px-3 py-2.5">
                      <SignalBadge s={s.signal} />
                    </td>
                    <td className="px-3 py-2.5">
                      <span
                        className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                          s.regime === "BULL"
                            ? "bg-emerald-900/50 text-emerald-400"
                            : s.regime === "BEAR"
                            ? "bg-red-900/50 text-red-400"
                            : s.regime === "SIDEWAYS"
                            ? "bg-blue-900/50 text-blue-400"
                            : "bg-amber-900/50 text-amber-400"
                        }`}
                      >
                        {s.regime || "?"}
                      </span>
                    </td>
                    <td className={`px-3 py-2.5 font-bold font-mono ${s.confirm.passed >= 3 ? "text-emerald-400" : "text-red-400"}`}>
                      {s.confirm.passed}/5
                    </td>
                    <td className={`px-3 py-2.5 font-bold font-mono ${s.passes >= 4 ? "text-emerald-400" : s.passes >= 3 ? "text-amber-400" : "text-red-400"}`}>
                      {s.passes}/5
                    </td>
                    <td className="px-3 py-2.5">
                      <SetupBadge type={s.setup?.type} />
                    </td>
                    <td className={`px-3 py-2.5 font-mono ${s.roe > 15 ? "text-emerald-400" : "text-red-400"}`}>
                      {s.roe}%
                    </td>
                    <td className={`px-3 py-2.5 font-mono ${s.der < 1.5 ? "text-emerald-400" : "text-red-400"}`}>
                      {s.der}x
                    </td>
                    <td className={`px-3 py-2.5 font-mono ${s.npm > 10 ? "text-emerald-400" : "text-red-400"}`}>
                      {s.npm}%
                    </td>
                    <td className={`px-3 py-2.5 font-mono ${s.per < 20 && s.per > 0 ? "text-emerald-400" : "text-red-400"}`}>
                      {s.per > 0 ? s.per + "x" : "N/A"}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-white">
                      Rp {s.price?.toLocaleString() ?? "—"}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-red-400">
                      Rp {s.sl?.toLocaleString() ?? "—"}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-emerald-400">
                      Rp {s.tp?.toLocaleString() ?? "—"}
                    </td>
                    <td
                      className={`px-3 py-2.5 font-bold font-mono ${
                        s.price && s.sl && s.tp
                          ? ((s.tp - s.price) / Math.abs(s.price - s.sl)) >= 2
                            ? "text-emerald-400"
                            : "text-amber-400"
                          : "text-slate-400"
                      }`}
                    >
                      {s.price && s.sl && s.tp
                        ? `1:${((s.tp - s.price) / Math.abs(s.price - s.sl)).toFixed(1)}`
                        : "—"}
                    </td>
                    <td className="px-3 py-2.5 text-slate-400 text-[10px] max-w-[120px] truncate" title={s.catalyst}>
                      {s.catalyst}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {!screened.length && !scanning && (
        <div className="text-center py-16 text-slate-500">
          <Cpu className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <div className="text-xs font-semibold text-slate-400">
            Klik "Run AI Screener" untuk memulai analisis 5-Filter System
          </div>
        </div>
      )}
    </div>
  );
}
