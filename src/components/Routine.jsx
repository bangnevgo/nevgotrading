import React from "react";
import { SquareCheck as CheckSquare, Award } from "lucide-react";

const Card = ({ children, className = "" }) => <div className={`bg-[#0d1424] border border-slate-800/70 rounded-xl ${className}`}>{children}</div>;
const CardH = ({ children, className = "" }) => <div className={`px-4 py-3 border-b border-slate-800/60 text-[10px] text-slate-500 uppercase tracking-[0.08em] font-semibold flex items-center gap-2 ${className}`}>{children}</div>;

export function Routine({
  routineDone = {},
  setRoutineDone,
  weeklyDone = {},
  setWeeklyDone,
  psych = {}
}) {
  const dailyTasks = {
    preMarket: [
      "Review global market (US, Asia futures)",
      "Cek economic calendar hari ini",
      "Scan news untuk portfolio holdings",
      "Update watchlist dari screener kemarin",
      "Cek earnings announcement hari ini"
    ],
    marketHours: [
      "Monitor open positions setiap 30 menit",
      "Execute planned trades saja (no impulsive)",
      "Adjust trailing SL jika profit >5%",
      "Catat semua trade di journal real-time",
      "Pantau volume anomali & signal baru"
    ],
    postMarket: [
      "Review semua trade hari ini",
      "Update trading journal + catatan",
      "Prepare watchlist besok",
      "Analisis chart untuk setup baru",
      "Evaluasi kepatuhan terhadap rules"
    ]
  };

  const weeklyTasks = [
    "Performance analysis (win rate, profit factor)",
    "Rebalancing portfolio jika perlu",
    "Update fundamental screening",
    "Evaluasi strategy effectiveness",
    "Review equity curve & drawdown",
    "Cek apakah target bulan ini on-track (2-4%)"
  ];

  return (
    <div className="flex flex-col gap-3">
      {/* Daily routine blocks */}
      <div className="grid grid-cols-3 gap-3">
        {[
          ["preMarket", "Pre-Market (08:00-08:45)", "#f59e0b"],
          ["marketHours", "Market Hours (09:00-16:00)", "#10b981"],
          ["postMarket", "Post-Market (16:30-17:30)", "#3b82f6"]
        ].map(([key, label, color]) => {
          const doneCount = Object.entries(routineDone).filter(([k, v]) => k.startsWith(key) && v).length;
          return (
            <Card key={key}>
              <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
                  <span className="text-xs font-bold text-white">{label}</span>
                </div>
                <span className="text-[10px]" style={{ color }}>
                  {doneCount}/{dailyTasks[key].length}
                </span>
              </div>
              <div className="p-3 space-y-2">
                {dailyTasks[key].map((task, i) => {
                  const k = `${key}-${i}`;
                  const isDone = !!routineDone[k];
                  return (
                    <button
                      key={i}
                      onClick={() => setRoutineDone(d => ({ ...d, [k]: !d[k] }))}
                      className={`w-full flex items-center gap-2 p-2 rounded-lg text-left text-xs transition-colors ${
                        isDone ? "bg-emerald-900/20 border border-emerald-500/20" : "bg-slate-800 hover:bg-slate-700"
                      }`}
                    >
                      {isDone ? (
                        <CheckSquare className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                      ) : (
                        <div className="w-4 h-4 border border-slate-600 rounded flex-shrink-0" />
                      )}
                      <span className={isDone ? "text-emerald-300 line-through" : "text-slate-300"}>{task}</span>
                    </button>
                  );
                })}
              </div>
            </Card>
          );
        })}
      </div>

      {/* Weekly Review */}
      <Card>
        <CardH>
          <Award className="w-3 h-3" />
          Weekly Review — Lakukan Setiap Jumat Sore
        </CardH>
        <div className="grid grid-cols-3 gap-2 p-3">
          {weeklyTasks.map((task, i) => {
            const k = `weekly-${i}`;
            const isDone = !!weeklyDone[k];
            return (
              <button
                key={i}
                onClick={() => setWeeklyDone(d => ({ ...d, [k]: !d[k] }))}
                className={`flex items-center gap-2 p-2.5 rounded-lg text-left text-xs transition-colors ${
                  isDone ? "bg-emerald-900/20 border border-emerald-500/20" : "bg-slate-800 hover:bg-slate-700"
                }`}
              >
                {isDone ? (
                  <CheckSquare className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                ) : (
                  <div className="w-4 h-4 border border-slate-600 rounded flex-shrink-0" />
                )}
                <span className={isDone ? "text-emerald-300 line-through" : "text-slate-300"}>{task}</span>
              </button>
            );
          })}
        </div>

        {/* Monthly targets summary */}
        <div className="border-t border-slate-800 p-3">
          <div className="text-[10px] text-slate-500 mb-2 uppercase tracking-widest font-semibold">
            Monthly Target Tracker
          </div>
          <div className="grid grid-cols-4 gap-2">
            {[
              ["Return", (psych.monthlyReturn || 0) + "%", (psych.monthlyReturn || 0) >= 2 && (psych.monthlyReturn || 0) <= 4, "Target: 2-4%"],
              ["Win Rate", (psych.winRate || 0) + "%", (psych.winRate || 0) >= 60, "Target: ≥60%"],
              ["Profit Factor", (psych.profitFactor || 0) + "x", (psych.profitFactor || 0) >= 2, "Target: ≥2.0"],
              ["Max DD", (psych.maxDD || 0) + "%", Math.abs(psych.maxDD || 0) < 8, "Maks: 8%"]
            ].map(([label, value, met, hint]) => (
              <div
                key={label}
                className={`p-2.5 rounded-xl border ${
                  met ? "bg-emerald-900/15 border-emerald-500/30" : "bg-amber-900/15 border-amber-500/30"
                }`}
              >
                <div className="text-[10px] text-slate-500 font-medium">{label}</div>
                <div className={`text-lg font-black font-mono ${met ? "text-emerald-400" : "text-amber-400"}`}>{value}</div>
                <div className="text-[10px] text-slate-600 font-medium">{hint}</div>
                <div className={`text-[10px] font-bold mt-1 ${met ? "text-emerald-400" : "text-amber-400"}`}>
                  {met ? "✓ On Target" : "⚠ Off Target"}
                </div>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* 10 Commandments */}
      <Card>
        <CardH>🧠 10 Commandments — Mental Game</CardH>
        <div className="grid grid-cols-5 gap-2 p-3">
          {[
            "Trading adalah bisnis, bukan judi",
            "Fokus pada PROSES, bukan hasil",
            "Loss adalah bagian dari bisnis",
            "Tidak ada trade yang sempurna",
            "Disiplin > Emosi",
            "Patience adalah kunci",
            "Overtrading adalah musuh",
            "FOMO adalah racun",
            "Revenge trading = bunuh diri",
            "Bersyukur atas profit kecil konsisten"
          ].map((command, i) => (
            <div key={i} className="bg-slate-800 rounded-lg p-2.5 flex gap-2 hover:bg-slate-700/60 transition-colors">
              <span className="text-blue-400 font-black text-sm">{i + 1}.</span>
              <span className="text-slate-300 text-[10px] leading-snug">{command}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
