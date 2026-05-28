import React from "react";
import { Activity, RefreshCw } from "lucide-react";
import { BEI_UNIVERSE } from "../engine/beiUniverse";

export function MoneyFlowScanner({
  mfData = [],
  mfLoading = false,
  mfTs = null,
  runMoneyScan,
  prices = {},
  prevPrices = {},
  screened = [],
  selectStock,
  setMenu
}) {
  const source = mfData.length > 0 ? mfData : BEI_UNIVERSE.map(s => {
    const price    = prices[s.ticker] ?? 0;
    const prev     = prevPrices[s.ticker] ?? price;
    const chgPct   = prev ? +((price - prev) / prev * 100).toFixed(2) : 0;
    const sc       = screened.find(x => x.ticker === s.ticker);
    const vol      = sc?.volume ?? 0;
    const volRatio = sc?.volumeRatio ?? 1;
    const obv      = sc?.obv ?? 0;
    const rsi      = sc?.rsi ?? 50;
    const valueRp  = price * vol;
    let type="NORMAL", label="Normal", color="slate", emoji="⚪", strength=0;
    if      (volRatio>=3&&chgPct>1)                              {type="ACCUMULATION";label="Akumulasi Kuat";       color="emerald";emoji="🟢";strength=3;}
    else if (volRatio>=2&&chgPct>0.3)                            {type="ACCUMULATION";label="Akumulasi";             color="emerald";emoji="🟢";strength=2;}
    else if (volRatio>=3&&chgPct<-1)                             {type="DISTRIBUTION";label="Distribusi Kuat";       color="red";    emoji="🔴";strength=3;}
    else if (volRatio>=2&&chgPct<-0.3)                           {type="DISTRIBUTION";label="Distribusi";            color="red";    emoji="🔴";strength=2;}
    else if (volRatio>=1.5&&Math.abs(chgPct)<0.5&&obv>0&&rsi<55){type="STEALTH_BUY"; label="Stealth Akumulasi";     color="purple"; emoji="👻";strength=2;}
    else if (volRatio>=1.5&&chgPct>1&&obv<0)                    {type="STEALTH_SELL";label="Distribusi Terselubung";color="orange"; emoji="🟠";strength=2;}
    else if (volRatio>=2.5)                                      {type="VOLUME_SPIKE";label="Volume Spike";          color="amber";  emoji="⚡";strength=1;}
    return {ticker:s.ticker,name:s.name,sector:s.sector,price,chgPct,vol,volRatio,obv,rsi,valueRp,type,label,color,emoji,strength};
  });

  const signals  = source;
  const active   = signals.filter(x => x.type !== "NORMAL").sort((a,b) => b.strength - a.strength || b.volRatio - a.volRatio);
  const accum    = signals.filter(x => x.type === "ACCUMULATION");
  const distrib  = signals.filter(x => x.type === "DISTRIBUTION");
  const stealth  = signals.filter(x => x.type === "STEALTH_BUY" || x.type === "STEALTH_SELL");
  const totalRp  = active.reduce((s,x) => s + x.valueRp, 0);
  const hasData  = mfData.length > 0 || screened.length > 0;

  const colorMap = {
    emerald: { bg: "bg-emerald-950/30", border: "border-emerald-800/40", text: "text-emerald-400", badge: "bg-emerald-900/60 text-emerald-300" },
    red:     { bg: "bg-red-950/30",     border: "border-red-800/40",     text: "text-red-400",     badge: "bg-red-900/60 text-red-300" },
    purple:  { bg: "bg-purple-950/30",  border: "border-purple-800/40",  text: "text-purple-400",  badge: "bg-purple-900/60 text-purple-300" },
    orange:  { bg: "bg-orange-950/30",  border: "border-orange-800/40",  text: "text-orange-400",  badge: "bg-orange-900/60 text-orange-300" },
    amber:   { bg: "bg-amber-950/30",   border: "border-amber-800/40",   text: "text-amber-400",   badge: "bg-amber-900/60 text-amber-300" },
    slate:   { bg: "bg-slate-900/30",   border: "border-slate-800/40",   text: "text-slate-400",   badge: "bg-slate-800 text-slate-400" },
  };

  return (
    <div className="space-y-4 max-w-5xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Activity className="w-4 h-4 text-emerald-400" /> Money Flow Scanner
          </h2>
          {mfTs && <p className="text-[10px] text-slate-600 font-medium mt-0.5">Terakhir scan: {mfTs}</p>}
        </div>
        {hasData && (
          <button
            onClick={runMoneyScan}
            disabled={mfLoading}
            className="flex items-center gap-1.5 text-xs px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 rounded-lg font-semibold transition-colors disabled:opacity-50"
          >
            {mfLoading ? (
              <>
                <RefreshCw className="w-3 h-3 animate-spin" /> Scanning...
              </>
            ) : (
              "🔁 Re-Scan"
            )}
          </button>
        )}
      </div>

      {!hasData ? (
        <div className="bg-[#0d1424] border border-slate-800/70 rounded-2xl p-12 text-center max-w-md mx-auto my-8">
          <Activity className="w-12 h-12 text-slate-700 mx-auto mb-4 opacity-50" />
          <div className="text-sm font-semibold text-slate-300 mb-1">Belum ada data</div>
          <div className="text-[11px] text-slate-500 mb-4">
            Klik <strong className="text-emerald-400">▶ Mulai Scan</strong> untuk deteksi money flow real dari data bursa hari ini
          </div>
          <button
            onClick={runMoneyScan}
            disabled={mfLoading}
            className="text-xs font-bold px-5 py-2 bg-emerald-700 hover:bg-emerald-600 text-white rounded-lg transition-colors shadow-lg"
          >
            {mfLoading ? "Scanning..." : "▶ Mulai Scan Sekarang"}
          </button>
        </div>
      ) : (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-5 gap-2">
            {[
              { label: "Akumulasi", value: accum.length, sub: "uang masuk", color: "text-emerald-400", bg: "bg-emerald-950/30 border-emerald-900/40", emoji: "🟢" },
              { label: "Distribusi", value: distrib.length, sub: "uang keluar", color: "text-red-400", bg: "bg-red-950/30 border-red-900/40", emoji: "🔴" },
              { label: "Stealth", value: stealth.length, sub: "diam-diam", color: "text-purple-400", bg: "bg-purple-950/30 border-purple-900/40", emoji: "👻" },
              { label: "Vol Spike", value: signals.filter(x=>x.type==="VOLUME_SPIKE").length, sub: "event driven", color: "text-amber-400", bg: "bg-amber-950/30 border-amber-900/40", emoji: "⚡" },
              { label: "Total Uang", value: totalRp >= 1e12 ? `${(totalRp/1e12).toFixed(1)}T` : totalRp >= 1e9 ? `${(totalRp/1e9).toFixed(1)}M` : `${(totalRp/1e6).toFixed(0)}jt`, sub: "Rupiah bergerak", color: "text-cyan-400", bg: "bg-cyan-950/30 border-cyan-900/40", emoji: "💸" },
            ].map(({ label, value, sub, color, bg, emoji }) => (
              <div key={label} className={`border rounded-xl p-3 text-center ${bg} hover:scale-[1.02] transition-transform`}>
                <div className="text-base mb-0.5">{emoji}</div>
                <div className="text-[9px] text-slate-600 uppercase tracking-widest">{label}</div>
                <div className={`text-xl font-bold font-mono ${color}`}>{value}</div>
                <div className="text-[9px] text-slate-600">{sub}</div>
              </div>
            ))}
          </div>

          {/* Signal Interpretation Guides */}
          <div className="grid grid-cols-2 gap-2 text-[10px]">
            <div className="bg-slate-900/60 border border-slate-800/60 rounded-xl p-3 space-y-1.5">
              <div className="text-[9px] text-slate-600 uppercase tracking-widest font-semibold mb-2">📖 Cara Baca</div>
              {[
                ["🟢 Akumulasi Kuat",  "Vol 3x+ & harga naik — smart money masuk agresif"],
                ["🟢 Akumulasi",       "Vol 2x+ & harga naik — konfirmasi trend beli"],
                ["👻 Stealth Buy",     "Vol naik, harga flat — diam-diam dikumpulkan"],
                ["🟠 Stealth Sell",    "Harga naik tapi OBV turun — jebakan, akan balik"],
                ["🔴 Distribusi",      "Vol 2x+ & harga turun — yang besar sedang jual"],
                ["⚡ Volume Spike",    "Volume ekstrem tanpa arah jelas — event driven"],
              ].map(([sig, desc]) => (
                <div key={sig} className="flex gap-2">
                  <span className="text-slate-300 font-semibold whitespace-nowrap w-32 flex-shrink-0">{sig}</span>
                  <span className="text-slate-600">{desc}</span>
                </div>
              ))}
            </div>
            <div className="bg-slate-900/60 border border-slate-800/60 rounded-xl p-3">
              <div className="text-[9px] text-slate-600 uppercase tracking-widest font-semibold mb-2">🎯 Strategi Follow The Money</div>
              <div className="space-y-2 text-slate-500">
                <p>1. <span className="text-emerald-400 font-semibold">Akumulasi Kuat</span> = kandidat entry terbaik. Cek di Screener untuk konfirmasi teknikal.</p>
                <p>2. <span className="text-purple-400 font-semibold">Stealth Buy</span> = potensi explosive move. Entry sebelum retail tahu.</p>
                <p>3. <span className="text-orange-400 font-semibold">Stealth Sell</span> = jangan FOMO meski harga naik. Smart money sudah keluar.</p>
                <p>4. <span className="text-red-400 font-semibold">Distribusi</span> = hindari atau exit posisi yang ada.</p>
              </div>
            </div>
          </div>

          {/* Active Signals Table */}
          <div className="bg-[#0d1424] border border-slate-800/70 rounded-xl overflow-hidden shadow-lg">
            <div className="px-4 py-2.5 border-b border-slate-800 bg-slate-950/50">
              <span className="text-[11px] font-bold text-slate-300">
                {active.length > 0 ? `${active.length} Sinyal Aktif` : "Tidak ada sinyal kuat hari ini"}
              </span>
            </div>
            <div className="overflow-x-auto sthin">
              <div className="grid grid-cols-8 px-4 py-2 text-[9px] text-slate-700 uppercase tracking-widest font-semibold border-b border-slate-800/60 bg-slate-950/30 min-w-[700px]">
                <span className="col-span-2">Saham</span>
                <span className="col-span-2">Sinyal</span>
                <span className="text-right">Harga</span>
                <span className="text-right">CHG%</span>
                <span className="text-right">Vol Ratio</span>
                <span className="text-right">Est. Nilai</span>
              </div>
              <div className="divide-y divide-slate-800/40 min-w-[700px]">
                {active.length === 0 ? (
                  <div className="text-center py-6 text-[11px] text-slate-600">Tidak ada sinyal money flow signifikan hari ini</div>
                ) : active.map(s => {
                  const c = colorMap[s.color];
                  return (
                    <button
                      key={s.ticker}
                      onClick={() => {
                        const targetStock = BEI_UNIVERSE.find(x => x.ticker === s.ticker);
                        if (targetStock) selectStock(targetStock);
                        setMenu("dashboard");
                      }}
                      className="w-full grid grid-cols-8 items-center px-4 py-3 hover:bg-slate-800/30 transition-colors text-left"
                    >
                      <div className="col-span-2">
                        <div className="text-[11px] font-bold text-slate-200">{s.ticker}</div>
                        <div className="text-[9px] text-slate-600">{s.sector}</div>
                      </div>
                      <div className="col-span-2">
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-md ${c.badge}`}>
                          {s.emoji} {s.label}
                        </span>
                      </div>
                      <div className="text-right text-[11px] font-mono text-slate-300">
                        {s.price > 0 ? `Rp ${s.price.toLocaleString()}` : "—"}
                      </div>
                      <div className={`text-right text-[11px] font-bold font-mono ${s.chgPct > 0 ? "text-emerald-400" : s.chgPct < 0 ? "text-red-400" : "text-slate-500"}`}>
                        {s.chgPct > 0 ? "+" : ""}{s.chgPct}%
                      </div>
                      <div className="text-right">
                        <span className={`text-[11px] font-bold font-mono ${s.volRatio >= 3 ? "text-amber-400" : s.volRatio >= 2 ? "text-yellow-400" : "text-slate-400"}`}>
                          {s.volRatio.toFixed(1)}x
                        </span>
                      </div>
                      <div className="text-right text-[10px] font-mono text-slate-400">
                        {s.valueRp >= 1e12 ? `${(s.valueRp/1e12).toFixed(1)}T`
                        : s.valueRp >= 1e9 ? `${(s.valueRp/1e9).toFixed(1)}M`
                        : s.valueRp >= 1e6 ? `${(s.valueRp/1e6).toFixed(0)}jt`
                        : "—"}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* All Stocks Heatmap */}
          <div className="bg-[#0d1424] border border-slate-800/70 rounded-xl p-4">
            <div className="text-[9px] text-slate-600 uppercase tracking-widest font-semibold mb-3">🗺️ Peta Seluruh Saham</div>
            <div className="flex flex-wrap gap-1.5">
              {signals.map(s => {
                const c = colorMap[s.color];
                return (
                  <button
                    key={s.ticker}
                    onClick={() => {
                      const targetStock = BEI_UNIVERSE.find(x => x.ticker === s.ticker);
                      if (targetStock) selectStock(targetStock);
                      setMenu("dashboard");
                    }}
                    className={`px-2.5 py-1.5 rounded-lg border text-[10px] font-bold transition-all hover:scale-105 ${
                      s.type !== "NORMAL"
                        ? `${c.bg} ${c.border} ${c.text}`
                        : "bg-slate-800/40 border-slate-700/40 text-slate-600"
                    }`}
                    title={`${s.ticker}: ${s.label} | Vol ${s.volRatio.toFixed(1)}x | CHG ${s.chgPct}%`}
                  >
                    {s.emoji !== "⚪" ? `${s.emoji} ` : ""}{s.ticker}
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
