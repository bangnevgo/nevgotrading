import React from "react";
import {
  Home, Search, Briefcase, BookOpen, FlaskConical,
  SquareCheck as CheckSquare, Lightbulb, Newspaper, CalendarDays,
  Bell, Settings, Activity, Brain, HelpCircle
} from "lucide-react";

export function Sidebar({
  menu,
  setMenu,
  sidebar,
  portVal = 0,
  portPL = 0,
  portRisk = { cashPct: 100 },
  unreadAlerts = 0
}) {
  const sections = [
    {
      title: "Terminal",
      items: [
        { id: "dashboard", icon: Home, label: "Dashboard" },
        { id: "screener", icon: Search, label: "AI Screener" },
        { id: "portfolio", icon: Briefcase, label: "Portfolio" },
        { id: "journal", icon: BookOpen, label: "Journal" },
        { id: "backtest", icon: FlaskConical, label: "Backtest" },
      ]
    },
    {
      title: "Analytics & Data",
      items: [
        { id: "routine", icon: CheckSquare, label: "Daily Routine" },
        { id: "moneyflow", icon: Activity, label: "Money Flow" },
        { id: "news",     icon: Newspaper,    label: "Market News" },
        { id: "calendar", icon: CalendarDays, label: "Eco Calendar" },
      ]
    },
    {
      title: "Intelligence & Settings",
      items: [
        { id: "insights", icon: Lightbulb,    label: "AI Insights",   badge: "NEW" },
        { id: "assistant", icon: Brain, label: "AI Assistant", badge: "NEW" },
        { id: "alerts", icon: Bell, label: "Alerts", badge: unreadAlerts },
        { id: "settings", icon: Settings, label: "Settings" },
        { id: "help", icon: HelpCircle, label: "User Guide" },
      ]
    }
  ];

  return (
    <div className={`${sidebar ? "w-52" : "w-0"} glass-panel border-r border-white/5 flex flex-col transition-all duration-300 overflow-hidden flex-shrink-0 z-10`}>
      <div className="flex-1 py-4 overflow-y-auto sthin px-2.5 space-y-4">
        {sections.map(sec => (
          <div key={sec.title} className="space-y-1">
            <div className="text-[9px] text-slate-500 uppercase tracking-[0.12em] font-bold px-3 py-1 font-space-mono">
              {sec.title}
            </div>
            {sec.items.map(item => {
              const isActive = menu === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setMenu(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-all text-left relative ${
                    isActive
                      ? "bg-indigo-600/15 text-indigo-300 border-l-[3px] border-indigo-400 pl-[9px]"
                      : "text-slate-400 hover:bg-slate-800/40 hover:text-slate-200 border-l-[3px] border-transparent"
                  }`}
                >
                  <item.icon className={`w-3.5 h-3.5 flex-shrink-0 ${isActive ? "text-indigo-400" : "text-slate-500"}`} />
                  <span className="text-[11px] font-semibold flex-1 whitespace-nowrap tracking-wide">{item.label}</span>
                  {item.badge !== undefined && item.badge !== 0 && (
                    <span className="text-[8px] bg-indigo-500 text-white px-1.5 py-0.5 rounded-full font-bold min-w-[16px] text-center font-space-mono">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>
      
      {/* Portfolio footer */}
      <div className="mx-3 mb-4 p-3.5 rounded-xl bg-slate-950/50 border border-white/5 relative overflow-hidden shadow-2xl">
        {/* Glow accent */}
        <div className="absolute top-0 right-0 w-8 h-8 bg-indigo-500/10 rounded-full blur-xl pointer-events-none" />
        
        <div className="text-[9px] text-slate-500 uppercase tracking-widest font-bold mb-1.5 font-space-mono">My Portfolio</div>
        <div className="text-white font-extrabold text-sm font-space-mono">Rp {(portVal / 1e9).toFixed(3)}M</div>
        <div className={`text-[10px] font-bold font-space-mono mt-0.5 ${portPL >= 0 ? "text-emerald-400" : "text-red-400"}`}>
          {portPL >= 0 ? "+" : ""}Rp {portPL.toLocaleString()}
        </div>
        
        {/* Cash ratio bar */}
        <div className="mt-3 space-y-1">
          <div className="flex items-center justify-between text-[9px]">
            <span className="text-slate-500 font-medium">Cash Margin</span>
            <span className={`font-bold font-space-mono ${portRisk.cashPct >= 30 ? "text-emerald-400" : "text-red-400"}`}>
              {portRisk.cashPct}%
            </span>
          </div>
          <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
            <div 
              className={`h-full rounded-full transition-all duration-500 ${
                portRisk.cashPct >= 30 ? "bg-emerald-500" : "bg-red-500"
              }`} 
              style={{ width: `${portRisk.cashPct}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
