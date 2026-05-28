import React from "react";
import { BEI_UNIVERSE } from "../engine/beiUniverse";

export function MoneyFlowWidget({ prices, prevPrices, screened = [], setMenu }) {
  const mfSignals = BEI_UNIVERSE.map(s => {
    const price = prices[s.ticker] ?? 0;
    const prev = prevPrices[s.ticker] ?? price;
    const chgPct = prev ? ((price - prev) / prev) * 100 : 0;
    const sc = screened.find(x => x.ticker === s.ticker);
    const vol = sc?.volume ?? 0;
    const avgVol = vol / Math.max(sc?.volumeRatio ?? 1, 0.1);
    const volRatio = avgVol > 0 ? vol / avgVol : 1;
    const obv = sc?.obv ?? 0;

    // Classify signal
    let signal = null;
    if (volRatio >= 2.5 && chgPct > 0.5) signal = "ACCUMULATION";
    else if (volRatio >= 2.5 && chgPct < -0.5) signal = "DISTRIBUTION";
    else if (volRatio >= 1.5 && chgPct > -0.3 && chgPct < 0.3 && obv > 0) signal = "STEALTH_BUY";
    else if (volRatio >= 1.5 && chgPct > 1 && obv < 0) signal = "STEALTH_SELL";
    else if (volRatio >= 3) signal = "VOLUME_SPIKE";

    const valueRp = price * vol;
    return { ticker: s.ticker, signal, volRatio, chgPct, valueRp, price };
  }).filter(x => x.signal !== null);

  const accum = mfSignals.filter(x => x.signal === "ACCUMULATION");
  const distrib = mfSignals.filter(x => x.signal === "DISTRIBUTION");
  const stealth = mfSignals.filter(x => x.signal === "STEALTH_BUY");
  const spike = [...mfSignals].sort((a, b) => b.volRatio - a.volRatio)[0];
  const totalRp = mfSignals.reduce((s, x) => s + x.valueRp, 0);
  const hasData = mfSignals.length > 0;

  return (
    <div className="bg-[#0d1424] border border-slate-800/70 rounded-xl">
      <div className="px-4 py-3 border-b border-slate-800/60 text-[10px] text-slate-500 uppercase tracking-[0.08em] font-semibold flex justify-between items-center">
        <span className="flex items-center gap-1.5">
          <span>💰</span> Money Flow
        </span>
        <button
          onClick={() => setMenu("moneyflow")}
          className="text-[9px] font-semibold text-emerald-400 hover:text-emerald-300 bg-emerald-950/50 border border-emerald-900/50 px-2 py-0.5 rounded-md transition-colors"
        >
          Detail →
        </button>
      </div>
      <div className="p-3 space-y-2">
        {!hasData ? (
          <div className="text-center py-3">
            <div className="text-[10px] text-slate-600">Jalankan AI Screener dulu</div>
            <div className="text-[9px] text-slate-700 mt-0.5">untuk aktifkan Money Flow Scanner</div>
          </div>
        ) : (
          <>
            {/* Top 2 stats */}
            <div className="grid grid-cols-2 gap-1.5">
              <div className="bg-emerald-950/30 border border-emerald-900/40 rounded-lg p-2 text-center">
                <div className="text-[9px] text-slate-600 uppercase tracking-widest">Akumulasi</div>
                <div className="text-lg font-bold font-mono text-emerald-400">{accum.length}</div>
                <div className="text-[9px] text-slate-600">saham</div>
              </div>
              <div className="bg-red-950/30 border border-red-900/40 rounded-lg p-2 text-center">
                <div className="text-[9px] text-slate-600 uppercase tracking-widest">Distribusi</div>
                <div className="text-lg font-bold font-mono text-red-400">{distrib.length}</div>
                <div className="text-[9px] text-slate-600">saham</div>
              </div>
            </div>

            {/* Spike + Stealth */}
            <div className="space-y-1.5 pt-0.5">
              {spike && (
                <div className="flex items-center justify-between py-1.5 border-b border-slate-800/40">
                  <div>
                    <div className="text-[9px] text-slate-600 uppercase tracking-widest">⚡ Volume Spike</div>
                    <div className="text-[11px] font-bold text-amber-400 font-mono">{spike.ticker}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-[11px] font-bold text-amber-400 font-mono">{spike.volRatio.toFixed(1)}x</div>
                    <div className="text-[9px] text-slate-600">vs avg</div>
                  </div>
                </div>
              )}
              {stealth.length > 0 && (
                <div className="flex items-center justify-between py-1.5 border-b border-slate-800/40">
                  <div>
                    <div className="text-[9px] text-slate-600 uppercase tracking-widest">👻 Stealth Buy</div>
                    <div className="text-[11px] font-bold text-purple-400 font-mono">
                      {stealth.map(x => x.ticker).join(", ")}
                    </div>
                  </div>
                  <div className="text-[9px] text-slate-500">diam-diam</div>
                </div>
              )}
              {/* Total money moved */}
              <div className="flex items-center justify-between py-1">
                <div className="text-[9px] text-slate-600 uppercase tracking-widest">💸 Uang Bergerak</div>
                <div className="text-[11px] font-bold text-slate-300 font-mono tabular-nums">
                  {totalRp >= 1e12
                    ? `Rp ${(totalRp / 1e12).toFixed(1)}T`
                    : totalRp >= 1e9
                    ? `Rp ${(totalRp / 1e9).toFixed(1)}M`
                    : `Rp ${(totalRp / 1e6).toFixed(0)}jt`}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
