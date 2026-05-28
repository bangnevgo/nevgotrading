import React from "react";
import { AlertTriangle } from "lucide-react";

export function RiskMonitor({ portRisk }) {
  const warnings = portRisk.warnings || [];
  const sectors = portRisk.sectors || {};

  return (
    <div className={`bg-[#0d1424] border border-slate-800/70 rounded-xl ${warnings.length > 0 ? "border-amber-700/40" : ""}`}>
      <div className="px-4 py-3 border-b border-slate-800/60 text-[10px] text-slate-500 uppercase tracking-[0.08em] font-semibold flex items-center justify-between">
        <span>Portfolio Risk Monitor</span>
        {warnings.length > 0 && (
          <span className="text-[9px] text-amber-400 font-semibold bg-amber-950/50 border border-amber-800/40 px-1.5 py-0.5 rounded-md">
            {warnings.length} warning
          </span>
        )}
      </div>
      
      <div className="p-3 space-y-2">
        {[
          ["Posisi Aktif", `${portRisk.positionCount} saham`, portRisk.positionCount > 8 || portRisk.positionCount < 3 ? "text-amber-400" : "text-emerald-400", "Ideal: 5–8"],
          ["Total Risk", `${portRisk.totalRiskPct}%`, portRisk.totalRiskPct > 5 ? "text-red-400" : "text-emerald-400", "Maks: 5%"],
          ["Cash Reserve", `${portRisk.cashPct}%`, portRisk.cashPct < 30 ? "text-red-400" : "text-emerald-400", "Min: 30%"],
        ].map(([l, v, c, hint]) => (
          <div key={l} className="flex items-center justify-between py-1.5 border-b border-slate-800/40 last:border-0">
            <div>
              <div className="text-[10px] text-slate-400 font-medium">{l}</div>
              <div className="text-[9px] text-slate-700 font-medium">{hint}</div>
            </div>
            <span className={`font-bold text-sm font-mono tabular-nums ${c}`}>{v}</span>
          </div>
        ))}
        
        {Object.entries(sectors).length > 0 && (
          <div className="pt-1">
            <div className="text-[9px] text-slate-700 uppercase tracking-widest font-semibold mb-1.5">Sektor</div>
            <div className="space-y-1">
              {Object.entries(sectors).map(([sec, cnt]) => (
                <div key={sec} className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-500">{sec}</span>
                  <span className={`text-[10px] font-semibold ${cnt > 3 ? "text-red-400" : "text-slate-500"}`}>
                    {cnt} saham{cnt > 3 ? " ⚠" : ""}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
        
        {warnings.map((w, i) => (
          <div
            key={i}
            className={`text-[10px] p-2 rounded-lg border font-medium leading-snug ${
              w.level === "danger"
                ? "bg-red-950/40 border-red-800/40 text-red-400"
                : "bg-amber-950/30 border-amber-800/30 text-amber-400"
            }`}
          >
            {w.msg}
          </div>
        ))}
      </div>
    </div>
  );
}
