import React, { useState } from "react";
import { Lightbulb, Newspaper, CalendarDays, HelpCircle } from "lucide-react";

const Card = ({ children, className = "" }) => <div className={`bg-[#0d1424] border border-slate-800/70 rounded-xl ${className}`}>{children}</div>;
const CardH = ({ children, className = "" }) => <div className={`px-4 py-3 border-b border-slate-800/60 text-[10px] text-slate-500 uppercase tracking-[0.08em] font-semibold flex items-center gap-2 ${className}`}>{children}</div>;

export function AIInsights({
  insightsList = [],
  insightsLoading = false,
  insightsTs = null,
  fetchAiInsights
}) {
  const typeConfig = {
    opportunity: { color: "emerald", icon: "🚀", label: "Opportunity" },
    warning:     { color: "red",     icon: "⚠️",  label: "Warning" },
    info:        { color: "blue",    icon: "ℹ️",  label: "Info" },
    pattern:     { color: "purple",  icon: "📊",  label: "Pattern" },
  };
  const priorityOrder = { high: 0, medium: 1, low: 2 };
  const sorted = [...insightsList].sort((a, b) => (priorityOrder[a.priority] ?? 2) - (priorityOrder[b.priority] ?? 2));

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Lightbulb className="w-4 h-4 text-yellow-400" /> AI Insights
          </h2>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {insightsTs ? `Terakhir: ${insightsTs.toLocaleTimeString("id-ID")} · ` : ""}
            <span className="text-amber-600">⚠ Analisa AI dari harga real — bukan dari sumber berita langsung</span>
          </p>
        </div>
        <button
          onClick={fetchAiInsights}
          disabled={insightsLoading}
          className="text-xs px-4 py-2 rounded-lg font-bold flex items-center gap-2 bg-yellow-700 hover:bg-yellow-600 text-white disabled:opacity-50 transition-colors"
        >
          {insightsLoading ? (
            <>
              <span className="animate-spin inline-block">⟳</span> Generating...
            </>
          ) : (
            <>
              <Lightbulb className="w-3 h-3" /> Refresh
            </>
          )}
        </button>
      </div>

      {insightsLoading && (
        <div className="grid grid-cols-3 gap-3">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="bg-slate-900 border border-slate-800 rounded-xl p-4 animate-pulse">
              <div className="h-3 bg-slate-800 rounded w-1/3 mb-3" />
              <div className="h-4 bg-slate-800 rounded w-3/4 mb-2" />
              <div className="h-3 bg-slate-800 rounded w-full" />
            </div>
          ))}
        </div>
      )}

      {!insightsLoading && sorted.length > 0 && (
        <div className="grid grid-cols-3 gap-3">
          {sorted.map((item, i) => {
            const cfg = typeConfig[item.type] ?? typeConfig.info;
            const colorMap = {
              emerald: "bg-emerald-950/40 border-emerald-700/40 text-emerald-400",
              red: "bg-red-950/40 border-red-700/40 text-red-400",
              blue: "bg-blue-950/40 border-blue-700/40 text-blue-400",
              purple: "bg-purple-950/40 border-purple-700/40 text-purple-400"
            };
            const badgeMap = {
              high: "bg-red-900/60 text-red-300",
              medium: "bg-amber-900/60 text-amber-300",
              low: "bg-slate-800 text-slate-400"
            };
            return (
              <div key={i} className={`rounded-xl border p-4 flex flex-col gap-2 ${colorMap[cfg.color]}`}>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider opacity-70">
                    {cfg.icon} {cfg.label}
                  </span>
                  <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${badgeMap[item.priority]}`}>
                    {item.priority?.toUpperCase()}
                  </span>
                </div>
                {item.ticker && (
                  <span className="text-[10px] font-black text-white bg-slate-800 px-2 py-0.5 rounded-md w-fit">
                    {item.ticker}
                  </span>
                )}
                <div className="font-bold text-white text-sm leading-snug">{item.title}</div>
                <div className="text-[11px] text-slate-300 leading-relaxed flex-1">{item.description}</div>
                {item.action && item.action !== "null" && (
                  <span className={`text-[10px] font-bold px-2 py-1 rounded-lg w-fit mt-1 ${
                    item.action === "BUY"
                      ? "bg-emerald-900/60 text-emerald-300"
                      : item.action === "SELL"
                      ? "bg-red-900/60 text-red-300"
                      : item.action === "WATCH"
                      ? "bg-amber-900/60 text-amber-300"
                      : "bg-slate-800 text-slate-400"
                  }`}>
                    → {item.action}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      )}

      {!insightsLoading && !sorted.length && (
        <div className="text-center py-16 text-slate-500">
          <Lightbulb className="w-12 h-12 mx-auto mb-3 opacity-20" />
          <div className="text-sm">Memuat insights...</div>
        </div>
      )}
    </div>
  );
}

export function MarketNews({
  newsList = [],
  newsLoading = false,
  newsTs = null,
  fetchAiNews
}) {
  const sentimentCfg = {
    positive: { color: "text-emerald-400", bg: "bg-emerald-900/30", label: "Positif" },
    negative: { color: "text-red-400", bg: "bg-red-900/30", label: "Negatif" },
    neutral: { color: "text-slate-400", bg: "bg-slate-800", label: "Netral" }
  };
  const impactCfg = {
    high: "text-red-400 bg-red-900/40",
    medium: "text-amber-400 bg-amber-900/40",
    low: "text-slate-400 bg-slate-800"
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Newspaper className="w-4 h-4 text-blue-400" /> Market News
          </h2>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {newsTs ? `Diperbarui: ${newsTs.toLocaleTimeString("id-ID")} · ` : ""}
            <span className="text-amber-600">⚠ Analisa AI berdasarkan harga real — bukan berita dari sumber langsung</span>
          </p>
        </div>
        <button
          onClick={fetchAiNews}
          disabled={newsLoading}
          className="text-xs px-4 py-2 rounded-lg font-bold flex items-center gap-2 bg-blue-700 hover:bg-blue-600 text-white disabled:opacity-50 transition-colors"
        >
          {newsLoading ? (
            <>
              <span className="animate-spin inline-block">⟳</span> Loading...
            </>
          ) : (
            <>
              <Newspaper className="w-3 h-3" /> Refresh
            </>
          )}
        </button>
      </div>

      {newsLoading && (
        <div className="flex flex-col gap-2">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="bg-slate-900 border border-slate-800 rounded-xl p-4 animate-pulse">
              <div className="h-4 bg-slate-800 rounded w-2/3 mb-2" />
              <div className="h-3 bg-slate-800 rounded w-full" />
            </div>
          ))}
        </div>
      )}

      {!newsLoading && newsList.length > 0 && (
        <div className="grid grid-cols-2 gap-3">
          {newsList.map((news, i) => {
            const sc = sentimentCfg[news.sentiment] ?? sentimentCfg.neutral;
            const ic = impactCfg[news.impact] ?? impactCfg.low;
            return (
              <div
                key={i}
                className="bg-slate-900 border border-slate-800 rounded-xl p-4 hover:border-slate-700 transition-colors flex flex-col gap-2 shadow-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="font-bold text-white text-sm leading-snug flex-1">{news.headline}</div>
                  <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap ${sc.bg} ${sc.color}`}>
                    {sc.label}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed flex-1">{news.summary}</p>
                <div className="flex items-center justify-between pt-1 border-t border-slate-800">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-slate-500 font-medium">{news.source}</span>
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${ic}`}>{news.impact?.toUpperCase()}</span>
                  </div>
                  <div className="flex gap-1">
                    {(news.tickers ?? []).slice(0, 2).map(t => (
                      <span key={t} className="text-[9px] font-black text-blue-400 bg-blue-950/50 px-1.5 py-0.5 rounded font-mono">
                        {t}
                      </span>
                    ))}
                    {news.category && (
                      <span className="text-[9px] text-slate-600 bg-slate-800 px-1.5 py-0.5 rounded font-medium">
                        {news.category}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {!newsLoading && !newsList.length && (
        <div className="text-center py-16 text-slate-500">
          <Newspaper className="w-12 h-12 mx-auto mb-3 opacity-20" />
          <div className="text-sm">Memuat berita...</div>
        </div>
      )}
    </div>
  );
}

export function EconomicCalendar({
  calendarList = [],
  calendarLoading = false,
  calendarTs = null,
  fetchAiCalendar
}) {
  const impactCfg = {
    high: { color: "text-red-400", bg: "bg-red-950/40 border-red-700/40", dot: "bg-red-500" },
    medium: { color: "text-amber-400", bg: "bg-amber-950/30 border-amber-700/30", dot: "bg-amber-500" },
    low: { color: "text-slate-400", bg: "bg-slate-800/60 border-slate-700/30", dot: "bg-slate-500" }
  };
  const flag = { Indonesia: "🇮🇩", USA: "🇺🇸", China: "🇨🇳", Global: "🌏" };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-purple-400" /> Economic Calendar
          </h2>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {calendarTs ? `Diperbarui: ${calendarTs.toLocaleTimeString("id-ID")} · ` : ""}
            <span className="text-amber-600">⚠ Proyeksi AI — verifikasi ke investing.com untuk data aktual</span>
          </p>
        </div>
        <button
          onClick={fetchAiCalendar}
          disabled={calendarLoading}
          className="text-xs px-4 py-2 rounded-lg font-bold flex items-center gap-2 bg-purple-700 hover:bg-purple-600 text-white disabled:opacity-50 transition-colors"
        >
          {calendarLoading ? (
            <>
              <span className="animate-spin inline-block">⟳</span> Loading...
            </>
          ) : (
            <>
              <CalendarDays className="w-3 h-3" /> Refresh
            </>
          )}
        </button>
      </div>

      {calendarLoading && (
        <div className="flex flex-col gap-2">
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className="bg-slate-900 border border-slate-800 rounded-xl p-4 animate-pulse">
              <div className="flex gap-3">
                <div className="w-16 h-10 bg-slate-800 rounded" />
                <div className="flex-1">
                  <div className="h-4 bg-slate-800 rounded w-1/2 mb-2" />
                  <div className="h-3 bg-slate-800 rounded w-3/4" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {!calendarLoading && calendarList.length > 0 && (
        <div className="flex flex-col gap-2">
          {calendarList.map((ev, i) => {
            const ic = impactCfg[ev.impact] ?? impactCfg.low;
            const f = flag[ev.country] ?? "🌐";
            return (
              <div key={i} className={`rounded-xl border p-4 ${ic.bg} shadow-sm`}>
                <div className="flex items-start gap-4">
                  <div className="min-w-[90px] text-center font-mono">
                    <div className="text-[10px] text-slate-500 font-medium">{ev.date}</div>
                    <div className="text-xs font-bold text-white mt-0.5">{ev.time}</div>
                    <div className={`w-2 h-2 rounded-full mx-auto mt-1.5 ${ic.dot}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-bold text-white">{f} {ev.event}</span>
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${ic.color} bg-black/20`}>
                        {ev.impact?.toUpperCase()}
                      </span>
                      {ev.category && (
                        <span className="text-[9px] text-slate-500 bg-slate-900/60 px-1.5 py-0.5 rounded">
                          {ev.category}
                        </span>
                      )}
                    </div>
                    <div className="flex gap-4 text-xs mb-2 font-mono">
                      <span className="text-slate-500">Forecast: <span className="text-white font-medium">{ev.forecast}</span></span>
                      <span className="text-slate-500">Sebelumnya: <span className="text-slate-300">{ev.previous}</span></span>
                    </div>
                    {ev.analysis && (
                      <div className="text-[11px] text-slate-400 leading-relaxed border-t border-slate-700/50 pt-2 mt-1">
                        💡 {ev.analysis}
                      </div>
                    )}
                    {ev.affected_sectors?.length > 0 && (
                      <div className="flex gap-1 mt-2 flex-wrap">
                        {ev.affected_sectors.map(s => (
                          <span key={s} className="text-[9px] text-blue-400 bg-blue-950/40 px-1.5 py-0.5 rounded">
                            {s}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {!calendarLoading && !calendarList.length && (
        <div className="text-center py-16 text-slate-500">
          <CalendarDays className="w-12 h-12 mx-auto mb-3 opacity-20" />
          <div className="text-sm">Memuat kalender...</div>
        </div>
      )}
    </div>
  );
}

export function HelpAndGuide() {
  const [activeSection, setActiveSection] = useState("workflow");

  const sections = {
    workflow: {
      label: "🗺️ Alur Kerja Harian",
      color: "blue",
      tips: [
        {
          title: "1. Pagi Sebelum Market Buka (08:30–08:55)",
          items: [
            "Buka Dashboard → cek IHSG di header (LQ45 & IHSG live)",
            "Buka AI Screener → klik Run AI Screener untuk scan semua saham dengan data fresh",
            "Lihat saham dengan Signal BUY / STRONG BUY dan Score ≥ 70",
            "Buka AI Insights → klik Refresh untuk dapat analisa berbasis harga terbaru",
            "Cek Alerts — ada notif SL/TP yang perlu direspons?",
          ]
        },
        {
          title: "2. Saat Market Buka (09:00–16:00)",
          items: [
            "Klik saham di Watchlist → chart otomatis update ke data real",
            "Lihat panel kanan: Composite Score, Regime, Konfirmasi 5 poin",
            "Tunggu minimal 3/5 konfirmasi sebelum entry",
            "Gunakan tombol 🤖 AI di chart untuk analisa cepat saham yang sedang dilihat",
            "Gunakan tombol BUY/SELL untuk catat order → otomatis masuk Portfolio",
          ]
        },
        {
          title: "3. Sore Setelah Market Tutup (16:15+)",
          items: [
            "Buka Journal → klik AI Coach untuk review trading hari ini",
            "Isi catatan untuk setiap trade — setup, alasan entry, pelajaran",
            "Buka Routine & Review → centang checklist weekly/daily",
            "Cek Psychology Tracker — ada warning loss streak atau drawdown?",
          ]
        },
      ]
    },
    signals: {
      label: "🎯 Membaca Sinyal AI",
      color: "purple",
      tips: [
        {
          title: "Composite Score — Angka Utama",
          items: [
            "Score 80–100 + STRONG BUY = setup ideal, bisa full position",
            "Score 70–79 + BUY = setup bagus, entry dengan position sizing normal",
            "Score 50–69 + HOLD = tunggu konfirmasi lebih lanjut, jangan entry",
            "Score < 50 + SELL/STRONG SELL = hindari atau pertimbangkan exit",
            "Score tinggi tapi Regime CHOPPY = HOLD, engine suppress semua sinyal di choppy market",
          ]
        },
        {
          title: "5-Konfirmasi — Filter Masuk Posisi",
          items: [
            "Minimal 3/5 konfirmasi = syarat minimum entry",
            "4/5 atau 5/5 = setup sangat kuat, bisa tambah lot",
            "Konfirmasi paling penting: Volume di atas rata-rata + RSI > 50",
            "Jangan entry kalau hanya 1-2 konfirmasi meski score tinggi",
          ]
        },
        {
          title: "Sizing ATR & Static SL",
          items: [
            "Saham volatil (ATR tinggi) → lot lebih kecil agar risk tetap terkontrol",
            "Saham stabil (ATR kecil) → lot lebih besar, masih dalam risk 1%",
            "Gunakan ATR Sizing sebagai primary — Static SL hanya referensi lama",
          ]
        },
        {
          title: "Pyramid 40/30/30 — Entry Bertahap",
          items: [
            "Entry 1 (40% lot): Saat setup terkonfirmasi — harga entry saat ini",
            "Entry 2 (30% lot): Setelah profit +3% — trend terbukti berjalan",
            "Entry 3 (30% lot): Setelah profit +5% — tambah di momentum kuat",
            "Setelah Entry 2: pindah SL ke Breakeven (entry price) — trade jadi risk-free",
            "TP bertahap: 50% di +5%, 30% di +10%, 20% trailing stop",
          ]
        },
      ]
    },
    psychology: {
      label: "🧠 Psychology & Disiplin",
      color: "amber",
      tips: [
        {
          title: "Warning System — Dengarkan App",
          items: [
            "2 loss berturut-turut → Break 1 hari, review ulang setup",
            "3+ loss berturut-turut → Break 1 minggu, full evaluation journal",
            "Drawdown > 5% → Position size otomatis dikurangi 50%",
            "Drawdown > 10% → STOP trading, evaluasi ulang strategi keseluruhan",
            "Monthly return > 4% → Pertimbangkan reduce exposure, lock profit",
          ]
        },
        {
          title: "Metrik yang Perlu Dijaga",
          items: [
            "Win Rate target: ≥ 60% (tapi profit factor lebih penting dari win rate)",
            "Profit Factor target: ≥ 2.0 (setiap Rp 1 rugi, dapat Rp 2 untung)",
            "Sharpe Ratio: ≥ 1.0 = return yang bagus relatif terhadap risk",
            "Expected Value harus positif — kalau negatif, strategy perlu direvisi",
            "Avg Win harus minimal 1.5x Avg Loss — jaga RR ratio",
          ]
        },
        {
          title: "Kebiasaan Trader Disiplin",
          items: [
            "Selalu isi catatan journal setiap trade — setup, alasan, pelajaran",
            "Jalankan AI Coach setiap minggu untuk dapat feedback objektif",
            "Jangan trading saat emosi — app tidak bisa mencegahmu, tapi journal bisa",
            "Review Routine & Review checklist setiap akhir pekan",
            "Percayai sinyal engine — jangan override kalau tidak ada alasan fundamental baru",
          ]
        },
      ]
    },
    ai: {
      label: "🤖 Fitur AI",
      color: "pink",
      tips: [
        {
          title: "AI Chart Analysis (tombol 🤖 di chart)",
          items: [
            "Klik setelah lihat chart → AI baca RSI, MACD, ADX, regime, setup real-time",
            "Dapat: kondisi teknikal, entry zone, SL/TP optimal, conviction level",
            "Ganti saham → insight otomatis reset, klik lagi untuk saham baru",
            "Paling berguna untuk konfirmasi sebelum entry — dapat second opinion",
          ]
        },
        {
          title: "AI Screener Insight (tombol di Screener)",
          items: [
            "Jalankan Run AI Screener dulu → tunggu semua 15 saham selesai scan",
            "Baru klik AI Insight → AI analisa hasil screener secara holistik",
            "Dapat: saham terbaik dari hasil scan + alasan fundamental + teknikal",
            "Berguna untuk pilih 1-2 kandidat terbaik dari list screener",
          ]
        },
        {
          title: "AI Insights & Market News",
          items: [
            "Jalankan Screener dulu sebelum buka AI Insights — data lebih kaya",
            "Insights berbasis harga REAL hari ini — bukan karangan",
            "Refresh setiap hari di pagi hari untuk konteks pasar terbaru",
            "Market News: analisa berdasarkan pergerakan harga aktual hari ini",
            "Economic Calendar: gunakan untuk antisipasi event makro yang bisa gerakkan IHSG",
          ]
        },
      ]
    },
  };

  const colorMap = {
    blue:    { bg: "bg-blue-950/30",    border: "border-blue-800/40",    text: "text-blue-400",    dot: "bg-blue-400",    btn: "bg-blue-600 hover:bg-blue-500" },
    purple:  { bg: "bg-purple-950/30",  border: "border-purple-800/40",  text: "text-purple-400",  dot: "bg-purple-400",  btn: "bg-purple-600 hover:bg-purple-500" },
    emerald: { bg: "bg-emerald-950/30", border: "border-emerald-800/40", text: "text-emerald-400", dot: "bg-emerald-400", btn: "bg-emerald-600 hover:bg-emerald-500" },
    amber:   { bg: "bg-amber-950/30",   border: "border-amber-800/40",   text: "text-amber-400",   dot: "bg-amber-400",   btn: "bg-amber-600 hover:bg-amber-500" },
    pink:    { bg: "bg-pink-950/30",    border: "border-pink-800/40",    text: "text-pink-400",    dot: "bg-pink-400",    btn: "bg-pink-600 hover:bg-pink-500" },
  };

  const sec = sections[activeSection];
  const c   = colorMap[sec.color];

  return (
    <div className="max-w-4xl space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-blue-400" /> Tips & Panduan Trading
          </h2>
          <p className="text-[11px] text-slate-500 mt-0.5">Cara optimal menggunakan Nevgo Trading Pro</p>
        </div>
      </div>

      {/* Tab navigation */}
      <div className="flex gap-1.5 flex-wrap">
        {Object.entries(sections).map(([key, val]) => {
          const cc = colorMap[val.color];
          const isActive = activeSection === key;
          return (
            <button
              key={key}
              onClick={() => setActiveSection(key)}
              className={`text-[11px] font-semibold px-3 py-1.5 rounded-lg border transition-all ${
                isActive
                  ? `${cc.btn} text-white border-transparent shadow-md`
                  : "bg-slate-900 text-slate-400 border-slate-800 hover:border-slate-600 hover:text-slate-200"
              }`}
            >
              {val.label}
            </button>
          );
        })}
      </div>

      {/* Content */}
      <div className={`rounded-xl border ${c.border} ${c.bg} p-1 shadow-inner`}>
        {sec.tips.map((group, gi) => (
          <div key={gi} className="p-4 border-b border-slate-800/40 last:border-0">
            <div className={`text-xs font-bold ${c.text} mb-3`}>{group.title}</div>
            <div className="space-y-2">
              {group.items.map((item, ii) => (
                <div key={ii} className="flex gap-2.5 items-start">
                  <div className={`w-1.5 h-1.5 rounded-full ${c.dot} mt-1.5 flex-shrink-0`} />
                  <p className="text-[11px] text-slate-300 leading-relaxed">{item}</p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Quick reference bottom */}
      <div className="grid grid-cols-6 gap-2">
        {[
          { label: "Score Entry", value: "≥ 70", sub: "Minimum BUY", color: "text-emerald-400" },
          { label: "Konfirmasi", value: "3/5", sub: "Minimum entry", color: "text-blue-400" },
          { label: "Risk/Trade", value: "1%", sub: "Max portfolio", color: "text-amber-400" },
          { label: "Max Posisi", value: "5–8", sub: "Saham aktif", color: "text-purple-400" },
          { label: "Cash Reserve", value: "30%", sub: "Selalu dijaga", color: "text-cyan-400" },
          { label: "Target RR", value: "1:2", sub: "Minimum per trade", color: "text-pink-400" },
        ].map(({ label, value, sub, color }) => (
          <div key={label} className="bg-slate-900 border border-slate-800 rounded-xl p-3 text-center hover:border-slate-700 transition-colors">
            <div className="text-[9px] text-slate-600 uppercase tracking-widest mb-1">{label}</div>
            <div className={`text-lg font-bold font-mono ${color}`}>{value}</div>
            <div className="text-[9px] text-slate-600 mt-0.5">{sub}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
