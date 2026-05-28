import React from "react";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";
import { BEI_UNIVERSE } from "../engine/beiUniverse";

export function Watchlist({ prices, prevPrices, sel, selectStock, setMenu }) {
  return (
    <div className="glass-card flex flex-col overflow-hidden">
      <div className="px-4 py-3 border-b border-white/5 text-[9px] text-slate-400 uppercase tracking-[0.1em] font-bold flex justify-between items-center font-space-mono">
        <span>Watchlist BEI</span>
        <button
          onClick={() => setMenu("screener")}
          className="text-[8px] font-bold text-indigo-300 hover:text-white bg-indigo-500/15 border border-indigo-500/30 px-2 py-0.5 rounded transition-all cursor-pointer"
        >
          + AI Screener
        </button>
      </div>
      
      {/* Column headers */}
      <div className="grid grid-cols-12 px-4 py-2 text-[8px] text-slate-500 uppercase tracking-[0.1em] font-bold border-b border-white/5 bg-slate-950/20 font-space-mono">
        <span className="col-span-4">Ticker</span>
        <span className="col-span-3 text-right">Harga</span>
        <span className="col-span-2 text-center">Spread</span>
        <span className="col-span-3 text-right">Chg%</span>
      </div>
      
      <div className="overflow-y-auto sthin divide-y divide-white/5" style={{ maxHeight: "310px" }}>
        {BEI_UNIVERSE.map(s => {
          const p = prices[s.ticker] ?? null;
          const prev = prevPrices[s.ticker] ?? p;
          const chg = p && prev ? ((p - prev) / prev * 100).toFixed(2) : null;
          const isPos = chg ? +chg >= 0 : null;
          const isSelected = sel.ticker === s.ticker;
          
          // Bid/Ask strength simulation based on ticker mcap/spread properties
          const bidRatio = 45 + (s.sentimentScore % 15); // e.g. 45 - 60%
          const askRatio = 100 - bidRatio;

          return (
            <button
              key={s.ticker}
              onClick={() => selectStock(s)}
              className={`w-full grid grid-cols-12 items-center px-4 py-3 hover:bg-slate-800/25 transition-all text-left border-l-2 relative group cursor-pointer ${
                isSelected 
                  ? "bg-indigo-950/15 border-indigo-400" 
                  : "border-transparent hover:border-slate-800"
              }`}
            >
              {/* Left active glow accent */}
              {isSelected && (
                <div className="absolute inset-y-0 left-0 w-8 bg-indigo-500/5 blur-md pointer-events-none" />
              )}
              
              <div className="col-span-4 flex flex-col">
                <span className={`font-bold text-xs ${isSelected ? "text-indigo-300" : "text-slate-200"}`}>
                  {s.ticker}
                </span>
                <span className="text-slate-600 text-[8px] font-bold uppercase tracking-wide group-hover:text-slate-500 transition-colors mt-0.5">
                  {s.sector}
                </span>
              </div>

              <div className="col-span-3 text-right">
                <span className="text-slate-200 text-xs font-bold font-space-mono tabular-nums">
                  {p ? p.toLocaleString() : <span className="text-slate-600 font-normal">—</span>}
                </span>
              </div>

              {/* Bid/Ask spread visual indicator bar */}
              <div className="col-span-2 flex flex-col items-center justify-center px-1.5">
                <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden flex">
                  <div className="h-full bg-emerald-500" style={{ width: `${bidRatio}%` }} />
                  <div className="h-full bg-rose-500" style={{ width: `${askRatio}%` }} />
                </div>
                <div className="flex justify-between w-full text-[6.5px] text-slate-500 font-space-mono mt-0.5 select-none">
                  <span>{bidRatio}%</span>
                  <span>{askRatio}%</span>
                </div>
              </div>

              <div className={`col-span-3 text-right text-[10px] font-bold font-space-mono tabular-nums flex items-center justify-end gap-0.5 ${
                chg === null 
                  ? "text-slate-600" 
                  : isPos 
                    ? "text-emerald-400" 
                    : "text-rose-400"
              }`}>
                {chg === null ? (
                  "—"
                ) : (
                  <>
                    {isPos ? <ArrowUpRight className="w-2.5 h-2.5" /> : <ArrowDownRight className="w-2.5 h-2.5" />}
                    {Math.abs(+chg)}%
                  </>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
