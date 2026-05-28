import React from "react";
import { SetupBadge } from "./TechnicalChart";

const Card = ({ children, className = "" }) => <div className={`bg-[#0d1424] border border-slate-800/70 rounded-xl ${className}`}>{children}</div>;
const CardH = ({ children, className = "" }) => <div className={`px-4 py-3 border-b border-slate-800/60 text-[10px] text-slate-500 uppercase tracking-[0.08em] font-semibold flex items-center gap-2 ${className}`}>{children}</div>;

export function TradingJournal({
  journal = [],
  psych = {},
  aiJournalInsight = "",
  aiJournalLoading = false,
  runAiJournalReview,
  setAiJournalInsight
}) {
  const bySetup = { PULLBACK: 0, BREAKOUT: 0, BOTTOM_FISHING: 0 };
  journal.forEach(t => {
    if (bySetup[t.type] !== undefined) bySetup[t.type]++;
  });

  const totalPL = journal.reduce((s, t) => s + (t.plRp ?? 0), 0);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-xs text-slate-400 font-semibold">Trading Journal</span>
        <button
          onClick={runAiJournalReview}
          disabled={aiJournalLoading}
          className="text-xs px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 bg-purple-700 hover:bg-purple-600 text-white disabled:opacity-50 transition-colors"
        >
          {aiJournalLoading ? "AI Thinking..." : "🤖 AI Coach Review"}
        </button>
      </div>

      {(aiJournalInsight || aiJournalLoading) && (
        <Card className="border border-purple-500/30 bg-purple-950/20 p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-purple-400 text-sm font-bold">🤖 Claude AI — Trading Coach</span>
            <button onClick={() => setAiJournalInsight("")} className="text-slate-600 hover:text-slate-400 text-xs">✕</button>
          </div>
          <div className="text-xs text-slate-200 leading-relaxed whitespace-pre-wrap">
            {aiJournalLoading && !aiJournalInsight ? (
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
              aiJournalInsight
            )}
          </div>
        </Card>
      )}

      {/* Stats summary grid */}
      <div className="grid grid-cols-6 gap-3">
        {[
          ["Total Trades", journal.length, "text-white"],
          ["Win", journal.filter(t => t.result === "WIN").length, "text-emerald-400"],
          ["Loss", journal.filter(t => t.result === "LOSS").length, "text-red-400"],
          ["Win Rate", (psych.winRate || 0) + "%", (psych.winRate || 0) >= 60 ? "text-emerald-400" : "text-red-400"],
          ["Profit Factor", (psych.profitFactor || 0) + "x", (psych.profitFactor || 0) >= 2 ? "text-emerald-400" : "text-amber-400"],
          ["Total P/L", "Rp " + totalPL.toLocaleString(), totalPL >= 0 ? "text-emerald-400" : "text-red-400"],
        ].map(([l, v, c]) => (
          <Card key={l} className="p-3 text-center">
            <div className="text-[10px] text-slate-500 mb-1">{l}</div>
            <div className={`font-black text-base ${c} font-mono`}>{v}</div>
          </Card>
        ))}
      </div>

      {/* Setup distribution */}
      <div className="grid grid-cols-3 gap-3">
        {Object.entries(bySetup).map(([type, cnt]) => {
          const total = Object.values(bySetup).reduce((s, v) => s + v, 0);
          const won = journal.filter(t => t.type === type && t.result === "WIN").length;
          const wr = cnt ? ((won / cnt) * 100).toFixed(0) : 0;
          return (
            <Card key={type} className="p-3">
              <SetupBadge type={type} />
              <div className="flex justify-between mt-2 text-xs">
                <span className="text-slate-400 font-mono">
                  {cnt} trades ({total ? ((cnt / total) * 100).toFixed(0) : 0}%)
                </span>
                <span className={`font-bold font-mono ${wr >= 60 ? "text-emerald-400" : "text-amber-400"}`}>
                  WR: {wr}%
                </span>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Trade Log Table */}
      <Card className="overflow-hidden shadow-lg">
        <CardH>Trading Journal</CardH>
        <div className="overflow-x-auto sthin">
          <table className="w-full text-xs min-w-[800px] border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-[10px] text-slate-500 uppercase tracking-wider bg-slate-950/20">
                {["Tanggal", "Ticker", "Setup", "Entry", "Exit", "Lot", "P/L%", "P/L Rp", "Durasi", "Hasil", "Note"].map(h => (
                  <th key={h} className="text-left px-3 py-2.5 font-bold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[...journal].reverse().map((t, i) => (
                <tr
                  key={i}
                  className={`border-b border-slate-800/50 transition-colors ${
                    t.result === "WIN" ? "hover:bg-emerald-900/10" : "hover:bg-red-900/10"
                  }`}
                >
                  <td className="px-3 py-2.5 text-slate-400 font-mono">{t.date}</td>
                  <td className="px-3 py-2.5 font-black text-white">{t.ticker}</td>
                  <td className="px-3 py-2.5">
                    {t.type !== "MANUAL" ? (
                      <SetupBadge type={t.type} />
                    ) : (
                      <span className="text-slate-500 text-[10px] font-semibold border border-slate-800 px-1.5 py-0.5 rounded">Manual</span>
                    )}
                  </td>
                  <td className="px-3 py-2.5 font-mono">Rp {t.entry.toLocaleString()}</td>
                  <td className="px-3 py-2.5 font-mono">Rp {t.exit.toLocaleString()}</td>
                  <td className="px-3 py-2.5 font-mono">{(t.shares / 100).toLocaleString()} lot</td>
                  <td className={`px-3 py-2.5 font-bold font-mono ${t.plPct >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                    {t.plPct >= 0 ? "+" : ""}
                    {t.plPct?.toFixed(2)}%
                  </td>
                  <td className={`px-3 py-2.5 font-bold font-mono ${(t.plRp ?? 0) >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                    Rp {t.plRp?.toLocaleString()}
                  </td>
                  <td className="px-3 py-2.5 text-slate-400 font-mono">{t.duration}h</td>
                  <td className="px-3 py-2.5">
                    <span
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                        t.result === "WIN"
                          ? "bg-emerald-500/20 text-emerald-400"
                          : "bg-red-500/20 text-red-400"
                      }`}
                    >
                      {t.result}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-slate-500 max-w-[140px] truncate" title={t.note}>
                    {t.note}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
