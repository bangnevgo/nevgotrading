import React from "react";
import { Menu, Brain, AlertCircle, AlertTriangle } from "lucide-react";

export function Header({
  setSidebar,
  marketOpen = false,
  ihsg = { price: "—", changePct: 0 },
  lq45 = { price: "—", changePct: 0 },
  tradingAllowed = true,
  riskWarningsCount = 0,
  candleDataSource = "unavailable",
  time = new Date()
}) {
  return (
    <div className="h-12 glass-panel border-b border-white/5 flex items-center px-5 gap-4 flex-shrink-0 z-40 relative">
      {/* Background glow trail */}
      <div className="absolute inset-x-0 bottom-0 h-[1px] bg-gradient-to-r from-transparent via-indigo-500/25 to-transparent pointer-events-none" />

      {/* Logo + Menu toggle */}
      <button 
        onClick={() => setSidebar(s => !s)} 
        className="p-1.5 hover:bg-slate-800/40 rounded-lg transition-colors mr-1 border border-transparent hover:border-slate-800/50"
      >
        <Menu className="w-4 h-4 text-slate-400" />
      </button>
      
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 bg-gradient-to-br from-indigo-500 to-indigo-700 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/15">
          <Brain className="w-4 h-4 text-white" />
        </div>
        <div className="flex flex-col justify-center leading-none">
          <div className="flex items-center gap-1.5">
            <span className="text-white font-extrabold text-xs uppercase tracking-wider">NEVGO</span>
            <span className="text-[8px] bg-indigo-500/25 text-indigo-300 border border-indigo-500/30 px-1.5 py-0.5 rounded font-bold font-space-mono">v4</span>
          </div>
          <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest mt-0.5">Trading Pro</span>
        </div>
      </div>

      <div className="h-5 w-px bg-slate-800/60 mx-1" />

      {/* Market status */}
      <div className={`flex items-center gap-1.5 text-[9px] font-bold px-2.5 py-1 rounded-full border tracking-wider font-space-mono ${
        marketOpen 
          ? "bg-emerald-950/20 border-emerald-500/25 text-emerald-400" 
          : "bg-rose-950/20 border-rose-500/25 text-rose-400"
      }`}>
        <span className={`w-1.5 h-1.5 rounded-full ${marketOpen ? "bg-emerald-400 animate-pulse" : "bg-rose-500"}`} />
        {marketOpen ? "IDX: OPEN" : "IDX: CLOSED"}
      </div>

      {/* Market indices */}
      <div className="flex items-center gap-3 text-[11px] font-medium font-space-mono">
        <div className="flex items-center gap-1.5">
          <span className="text-slate-500 font-sans font-bold text-[10px]">IHSG</span>
          <span className="text-white font-bold">{ihsg.price}</span>
          <span className={`text-[10px] font-bold ${ihsg.changePct >= 0 ? "text-emerald-400" : "text-red-400"}`}>
            {ihsg.changePct >= 0 ? "+" : ""}{ihsg.changePct}%
          </span>
        </div>
        <div className="h-4 w-px bg-slate-800/60" />
        <div className="flex items-center gap-1.5">
          <span className="text-slate-500 font-sans font-bold text-[10px]">LQ45</span>
          <span className="text-white font-bold">{lq45.price}</span>
          <span className={`text-[10px] font-bold ${lq45.changePct >= 0 ? "text-emerald-400" : "text-red-400"}`}>
            {lq45.changePct >= 0 ? "+" : ""}{lq45.changePct}%
          </span>
        </div>
      </div>

      {/* Warnings */}
      {!tradingAllowed && (
        <div className="flex items-center gap-1.5 text-[9px] font-bold bg-rose-950/30 text-rose-400 border border-rose-500/20 px-2.5 py-1 rounded-lg animate-pulse tracking-wide">
          <AlertCircle className="w-3 h-3 text-rose-400" /> TRADING HALTED
        </div>
      )}
      {riskWarningsCount > 0 && (
        <div className="flex items-center gap-1.5 text-[9px] font-bold bg-amber-950/20 text-amber-400 border border-amber-500/20 px-2.5 py-1 rounded-lg tracking-wide">
          <AlertTriangle className="w-3 h-3 text-amber-400" /> {riskWarningsCount} RISK ALERT
        </div>
      )}

      {/* Right controls */}
      <div className="ml-auto flex items-center gap-2 font-space-mono">
        {/* Data source indicator */}
        <div
          className={`flex items-center gap-1.5 text-[9px] font-bold px-2.5 py-1 rounded-lg border tracking-wide ${
            candleDataSource === "real"
              ? "bg-emerald-950/20 border-emerald-500/20 text-emerald-400"
              : "bg-amber-950/20 border-amber-500/20 text-amber-400"
          }`}
          title={candleDataSource === "real" ? "Data real dari Yahoo Finance" : "Menggunakan data simulasi"}
        >
          <span className={`w-1 h-1 rounded-full ${candleDataSource === "real" ? "bg-emerald-400" : "bg-amber-400"}`} />
          {candleDataSource === "real" ? "FEED: LIVE" : "FEED: SIM"}
        </div>

        {/* Clock */}
        <div className="text-slate-300 text-[10px] font-bold bg-slate-950/60 px-3 py-1 rounded-lg border border-white/5 shadow-inner">
          {time.toLocaleTimeString("id-ID")}
        </div>

        {/* Avatar */}
        <div className="w-7 h-7 bg-gradient-to-br from-indigo-500 to-pink-500 rounded-full flex items-center justify-center text-xs font-bold text-white shadow-lg border border-white/10 select-none cursor-pointer">
          N
        </div>
      </div>
    </div>
  );
}
