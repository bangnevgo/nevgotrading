import React from "react";
import {
  ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid,
  Tooltip as RTooltip, Legend, ResponsiveContainer, ReferenceLine,
  PieChart, Pie, Cell
} from "recharts";
import { SECTOR_C, PIE_C, BEI_UNIVERSE } from "../engine/beiUniverse";

const Card = ({ children, className = "" }) => <div className={`bg-[#0d1424] border border-slate-800/70 rounded-xl ${className}`}>{children}</div>;
const CardH = ({ children, className = "" }) => <div className={`px-4 py-3 border-b border-slate-800/60 text-[10px] text-slate-500 uppercase tracking-[0.08em] font-semibold flex items-center gap-2 ${className}`}>{children}</div>;
const StatBox = ({ label, value, sub, color = "text-white" }) => (
  <div className="bg-[#0d1424] border border-slate-800/70 rounded-xl px-4 py-3 flex-1">
    <div className="text-[9px] text-slate-600 uppercase tracking-widest mb-1">{label}</div>
    <div className={`text-lg font-bold font-mono ${color}`}>{value}</div>
    {sub && <div className="text-[9px] text-slate-600 mt-0.5">{sub}</div>}
  </div>
);

const CustomTickLg = ({ x, y, payload }) => (
  <text x={x} y={y + 12} textAnchor="middle" fill="#64748b" fontSize={10}>{payload?.value}</text>
);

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

export function Portfolio({
  positions = [],
  prices = {},
  portVal = 0,
  portfolio = 500_000_000,
  portPL = 0,
  portRisk = { cashPct: 100, investedVal: 0, sectors: {}, positionCount: 0, totalRiskPct: 0, warnings: [] },
  psych = { winRate: 0, profitFactor: 0, avgWin: 0, avgLoss: 0, holdingDays: 0, sharpe: 0, maxDD: 0, monthlyReturn: 0 },
  journal = [],
  setOrderModal,
  setMenu
}) {
  return (
    <div className="grid grid-cols-12 gap-3">
      {/* LEFT: Positions List & Historical Chart */}
      <div className="col-span-8 flex flex-col gap-3">
        <div className="flex gap-2.5">
          <StatBox label="Cash" value={`Rp ${(portfolio - portRisk.investedVal).toLocaleString()}`} sub={`${portRisk.cashPct}% free`} color="text-white" />
          <StatBox label="Invested" value={`Rp ${portRisk.investedVal.toLocaleString()}`} sub={`${(100 - portRisk.cashPct).toFixed(1)}% deployed`} color="text-blue-400" />
          <StatBox label="Cash Reserve" value={`${portRisk.cashPct}%`} sub="Min 30%" color={portRisk.cashPct < 30 ? "text-red-400" : "text-emerald-400"} />
          <StatBox label="Total Risk" value={`${portRisk.totalRiskPct}%`} sub="Maks 5%" color={portRisk.totalRiskPct > 5 ? "text-red-400" : "text-emerald-400"} />
        </div>

        <Card className="overflow-hidden shadow-lg">
          <CardH>
            Posisi Aktif — {positions.length}/8 maks · {Object.keys(portRisk.sectors || {}).length} sektor
          </CardH>
          <div className="overflow-x-auto sthin">
            <table className="w-full text-xs min-w-[800px] border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-[10px] text-slate-500 uppercase tracking-wider bg-slate-950/20">
                  {["Ticker", "Sektor", "Lot", "Avg", "Current", "P/L Rp", "P/L%", "SL", "TP", "R:R", "Entry#", "Aksi"].map(h => (
                    <th key={h} className="text-left px-3 py-2.5 font-bold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {positions.map((pos, i) => {
                  const curr = prices[pos.ticker] ?? pos.avgPrice;
                  const pl = (curr - pos.avgPrice) * pos.shares;
                  const plPct = (((curr - pos.avgPrice) / pos.avgPrice) * 100).toFixed(2);
                  const rr = ((pos.tp - pos.avgPrice) / Math.abs(pos.avgPrice - pos.sl)).toFixed(1);
                  return (
                    <tr key={i} className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
                      <td className="px-3 py-2.5 font-black text-white">{pos.ticker}</td>
                      <td className="px-3 py-2.5 text-[10px]">
                        <span style={{ color: SECTOR_C[pos.sectorOf] ?? "#9ca3af" }}>{pos.sectorOf}</span>
                      </td>
                      <td className="px-3 py-2.5 font-mono">{(pos.shares / 100).toLocaleString()}</td>
                      <td className="px-3 py-2.5 font-mono">Rp {pos.avgPrice?.toLocaleString() ?? "—"}</td>
                      <td className="px-3 py-2.5 font-mono text-white">Rp {curr?.toLocaleString() ?? "—"}</td>
                      <td className={`px-3 py-2.5 font-bold font-mono ${pl >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                        {pl >= 0 ? "+" : ""}Rp {Math.round(pl)?.toLocaleString() ?? "—"}
                      </td>
                      <td className={`px-3 py-2.5 font-bold font-mono ${+plPct >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                        {+plPct >= 0 ? "+" : ""}
                        {plPct}%
                      </td>
                      <td className="px-3 py-2.5 text-red-400 font-mono">Rp {pos.sl?.toLocaleString() ?? "—"}</td>
                      <td className="px-3 py-2.5 text-emerald-400 font-mono">Rp {pos.tp?.toLocaleString() ?? "—"}</td>
                      <td className={`px-3 py-2.5 font-bold font-mono ${+rr >= 2 ? "text-emerald-400" : "text-amber-400"}`}>
                        1:{rr}
                      </td>
                      <td className="px-3 py-2.5 text-blue-400 font-mono">#{pos.pyramid}</td>
                      <td className="px-3 py-2.5">
                        <button
                          onClick={() =>
                            setOrderModal({
                              side: "SELL",
                              stock: BEI_UNIVERSE.find(s => s.ticker === pos.ticker) ?? BEI_UNIVERSE[0],
                              position: pos
                            })
                          }
                          className="text-[10px] px-2.5 py-1 bg-red-700/40 hover:bg-red-700/60 text-red-300 rounded font-semibold transition-colors"
                        >
                          Jual
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Monthly Return chart */}
        <Card className="p-4">
          <div className="text-[10px] text-slate-500 mb-3 uppercase tracking-widest font-semibold">
            Monthly Return vs Target (2-4%) vs JCI
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <ComposedChart
              data={(() => {
                const monthNames = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agt", "Sep", "Okt", "Nov", "Des"];
                const now = new Date();
                return Array.from({ length: 9 }, (_, i) => {
                  const d = new Date(now.getFullYear(), now.getMonth() - 8 + i, 1);
                  const m = d.getMonth(), y = d.getFullYear();
                  const trades = journal.filter(t => {
                    const td = new Date(t.date);
                    return td.getMonth() === m && td.getFullYear() === y;
                  });
                  const ret = trades.reduce((s, t) => s + (t.plPct ?? 0), 0);
                  return { month: monthNames[m], ret: parseFloat(ret.toFixed(2)), target: 3, jci: 0 };
                });
              })()}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="month" tick={<CustomTickLg />} />
              <YAxis />
              <RTooltip content={<CT />} />
              <Legend wrapperStyle={{ fontSize: "11px" }} />
              <ReferenceLine
                y={2}
                stroke="#f59e0b"
                strokeDasharray="3 3"
                strokeWidth={1}
                label={props => (
                  <text x={props.viewBox?.x ?? 0} y={(props.viewBox?.y ?? 0) - 3} fill="#f59e0b" fontSize={9} textAnchor="start">
                    Min 2%
                  </text>
                )}
              />
              <ReferenceLine
                y={4}
                stroke="#10b981"
                strokeDasharray="3 3"
                strokeWidth={1}
                label={props => (
                  <text x={props.viewBox?.x ?? 0} y={(props.viewBox?.y ?? 0) - 3} fill="#10b981" fontSize={9} textAnchor="start">
                    Max 4%
                  </text>
                )}
              />
              <Bar dataKey="ret" fill="#3b82f6" name="Return %" radius={[3, 3, 0, 0]} />
              <Bar dataKey="jci" fill="#475569" name="JCI %" radius={[3, 3, 0, 0]} />
              <Line type="monotone" dataKey="target" stroke="#f59e0b" strokeWidth={1} strokeDasharray="4 4" dot={false} name="Target" />
            </ComposedChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* RIGHT: Sector Allocation & Performance Metrics */}
      <div className="col-span-4 flex flex-col gap-3">
        <Card className="p-3 shadow-md">
          <div className="text-[10px] text-slate-500 mb-3 uppercase tracking-widest font-semibold">
            Alokasi Sektor
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie
                data={(() => {
                  const sectorMap = {};
                  positions.forEach(p => {
                    const sec = p.sectorOf ?? "Lainnya";
                    sectorMap[sec] = (sectorMap[sec] ?? 0) + (prices[p.ticker] ?? p.avgPrice) * p.shares;
                  });
                  const cash = portfolio - portRisk.investedVal;
                  if (cash > 0) sectorMap["Cash"] = cash;
                  return Object.entries(sectorMap).map(([name, val]) => ({ name, val }));
                })()}
                cx="50%"
                cy="50%"
                innerRadius={45}
                outerRadius={70}
                dataKey="val"
                nameKey="name"
              >
                {PIE_C.map((c, i) => (
                  <Cell key={i} fill={c} />
                ))}
              </Pie>
              <RTooltip formatter={v => "Rp " + (v / 1e6).toFixed(0) + "jt"} contentStyle={{ backgroundColor: "#0f172a", border: "1px solid #334155" }} />
              <Legend wrapperStyle={{ fontSize: "11px" }} />
            </PieChart>
          </ResponsiveContainer>
        </Card>

        <Card className="p-3 shadow-md">
          <div className="text-[10px] text-slate-500 mb-2 uppercase tracking-widest font-semibold">
            Performance Metrics Lengkap
          </div>
          {[
            ["Win Rate", (psych.winRate || 0) + "%", (psych.winRate || 0) >= 60 ? "#10b981" : "#ef4444", "Target ≥ 60%"],
            ["Profit Factor", (psych.profitFactor || 0) + "x", (psych.profitFactor || 0) >= 2 ? "#10b981" : "#f59e0b", "Target ≥ 2.0"],
            ["Avg Win", "+" + (psych.avgWin || 0) + "%", "#10b981", "Target 5-7%"],
            ["Avg Loss", "-" + (psych.avgLoss || 0) + "%", (psych.avgLoss || 0) <= 3 ? "#10b981" : "#ef4444", "Target ≤ 3%"],
            ["Avg Holding", (psych.holdingDays || 0) + " hari", "#3b82f6", "Target 5-30 hari"],
            ["Sharpe Ratio", psych.sharpe || "0.0", (psych.sharpe || 0) >= 1.5 ? "#10b981" : "#f59e0b", "Target ≥ 1.5"],
            ["Max Drawdown", (psych.maxDD || 0) + "%", Math.abs(psych.maxDD || 0) < 8 ? "#10b981" : "#ef4444", "Maks 8%"],
            ["Monthly Return", "+" + (psych.monthlyReturn || 0) + "%", (psych.monthlyReturn || 0) >= 2 && (psych.monthlyReturn || 0) <= 4 ? "#10b981" : "#f59e0b", "Target 2-4%"]
          ].map(([k, v, c, hint]) => (
            <div key={k} className="flex justify-between py-1.5 border-b border-slate-800 last:border-0 text-xs">
              <div>
                <div className="text-slate-400 font-medium">{k}</div>
                <div className="text-[10px] text-slate-600 font-medium">{hint}</div>
              </div>
              <span className="font-black font-mono" style={{ color: c }}>
                {v}
              </span>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}
