import React, { useState, useEffect } from "react";
import { calcPositionSize } from "../engine/technicalCalculations";

export function OrderModal({
  orderModal,
  setOrderModal,
  prices,
  livePrice,
  liveSL,
  liveTP,
  portfolio,
  psych,
  submitOrder
}) {
  const [qty, setQty] = useState(0);
  const [px, setPx] = useState(0);
  const [slPx, setSlPx] = useState(0);
  const [tpPx, setTpPx] = useState(0);
  const [note, setNote] = useState("");

  useEffect(() => {
    if (orderModal) {
      const ticker = orderModal.stock?.ticker;
      const currentPrice = prices[ticker] ?? livePrice ?? 0;
      setPx(currentPrice);
      // Use liveSL/liveTP if they exist, otherwise default to -5% / +10%
      const sl = liveSL ? liveSL : Math.round(currentPrice * 0.95);
      const tp = liveTP ? liveTP : Math.round(currentPrice * 1.10);
      setSlPx(sl);
      setTpPx(tp);
      setNote("");

      // Calculate default sizing
      const sz = calcPositionSize(portfolio * (psych?.sizeMultiplier ?? 1), 1, currentPrice, sl);
      setQty(sz.shares);
    }
  }, [orderModal, prices, livePrice, liveSL, liveTP, portfolio, psych]);

  if (!orderModal) return null;
  const { side, stock } = orderModal;

  const diffSl = Math.abs(px - slPx);
  const rr = diffSl > 0 ? ((tpPx - px) / diffSl).toFixed(1) : "0.0";
  const sz = calcPositionSize(portfolio * (psych?.sizeMultiplier ?? 1), 1, px, slPx);

  return (
    <div
      className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4"
      onClick={() => setOrderModal(null)}
    >
      <div
        className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-md overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        <div className={`p-4 border-b border-slate-800 ${side === "BUY" ? "bg-emerald-900/20" : "bg-red-900/20"}`}>
          <div className={`font-black text-lg ${side === "BUY" ? "text-emerald-400" : "text-red-400"}`}>
            {side} ORDER — {stock?.ticker}
          </div>
          <div className="text-slate-400 text-xs">{stock?.name} · {stock?.sector}</div>
        </div>

        <div className="p-4 space-y-3">
          <div>
            <label className="text-[10px] text-slate-400 mb-1 block">Harga (Rp)</label>
            <input
              type="number"
              value={px}
              onChange={e => setPx(+e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500 font-mono"
            />
          </div>

          {side === "BUY" && (
            <>
              <div>
                <label className="text-[10px] text-slate-400 mb-1 block">Jumlah Lot</label>
                <input
                  type="number"
                  value={qty / 100}
                  onChange={e => setQty(+e.target.value * 100)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500 font-mono"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-400 mb-1 block">Stop Loss (Rp)</label>
                <input
                  type="number"
                  value={slPx}
                  onChange={e => setSlPx(+e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500 font-mono"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-400 mb-1 block">Target Price (Rp)</label>
                <input
                  type="number"
                  value={tpPx}
                  onChange={e => setTpPx(+e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500 font-mono"
                />
              </div>

              <div className="grid grid-cols-3 gap-2 text-xs bg-slate-800/60 border border-slate-800 rounded-lg p-3 font-mono">
                <div>
                  <div className="text-slate-500 text-[9px] uppercase">Nilai Posisi</div>
                  <div className="text-white font-bold">Rp {(qty * px).toLocaleString()}</div>
                </div>
                <div>
                  <div className="text-slate-500 text-[9px] uppercase">Risk (1%)</div>
                  <div className="text-red-400 font-bold">Rp {sz.actualRisk.toLocaleString()}</div>
                </div>
                <div>
                  <div className="text-slate-500 text-[9px] uppercase">R:R</div>
                  <div className={`font-bold ${+rr >= 2 ? "text-emerald-400" : "text-amber-400"}`}>
                    1:{rr}
                  </div>
                </div>
              </div>
            </>
          )}

          {psych && !psych.tradingAllowed && (
            <div className="bg-red-900/30 border border-red-500/30 rounded-lg p-3 text-xs text-red-300">
              ⚠️ Trading diblokir. {psych.streak >= 3 ? "3+ loss berturut-turut." : "Drawdown > 10%."}
            </div>
          )}

          {side === "BUY" && +rr < 2 && +rr > 0 && (
            <div className="bg-amber-900/20 border border-amber-500/30 rounded-lg p-2 text-xs text-amber-300">
              ⚠️ R:R di bawah 1:2. Rule minimum adalah 1:2.
            </div>
          )}

          <div>
            <label className="text-[10px] text-slate-400 mb-1 block">Catatan Trade</label>
            <input
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder="Setup, alasan entry, dll..."
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-xs focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        <div className="p-4 border-t border-slate-800 flex gap-3">
          <button
            onClick={() => setOrderModal(null)}
            className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-white text-sm transition-colors"
          >
            Batal
          </button>
          <button
            disabled={psych && !psych.tradingAllowed}
            onClick={() => {
              submitOrder({ side, ticker: stock.ticker, shares: qty, price: px, sl: slPx, tp: tpPx, note });
              setOrderModal(null);
            }}
            className={`flex-1 py-2 rounded-lg text-white text-sm font-bold transition-colors ${
              psych && !psych.tradingAllowed
                ? "bg-slate-700 cursor-not-allowed"
                : side === "BUY"
                ? "bg-emerald-600 hover:bg-emerald-500"
                : "bg-red-600 hover:bg-red-500"
            }`}
          >
            Konfirmasi {side}
          </button>
        </div>
      </div>
    </div>
  );
}
