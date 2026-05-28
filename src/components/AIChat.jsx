import React, { useState, useEffect, useRef } from "react";
import { Brain, RefreshCw, Send } from "lucide-react";

export function AIChat({
  chatMessages = [],
  setChatMessages,
  ihsg = { price: "—" }
}) {
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, chatLoading]);

  const handleSendMessage = async (msgText) => {
    if (!msgText.trim() || chatLoading) return;
    const msg = msgText.trim();
    setChatInput("");
    setChatMessages(prev => [...prev, { role: "user", content: msg }]);
    setChatLoading(true);

    // Fetch real market context from backend
    let marketContext = "";
    try {
      const ctxRes = await fetch("http://localhost:8000/api/context");
      const ctx = await ctxRes.json();
      if (ctx.ihsg) {
        const top = ctx.top_stocks || [];
        const gainers = top.filter(s => s.change_pct > 0).sort((a,b) => b.change_pct - a.change_pct).slice(0,3);
        const losers = top.filter(s => s.change_pct < 0).sort((a,b) => a.change_pct - b.change_pct).slice(0,3);
        marketContext = `IHSG: ${ctx.ihsg.price} (${ctx.ihsg.change_pct >= 0 ? "+" : ""}${ctx.ihsg.change_pct}%). `;
        if (gainers.length) marketContext += `Top gainers: ${gainers.map(s => `${s.ticker} +${s.change_pct}%`).join(", ")}. `;
        if (losers.length) marketContext += `Top losers: ${losers.map(s => `${s.ticker} ${s.change_pct}%`).join(", ")}.`;
      }
    } catch (e) {}

    try {
      const res = await fetch("http://localhost:8000/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [
            { role: "system", content: `Sekarang ${new Date().toLocaleDateString("id-ID", { weekday:"long", year:"numeric", month:"long", day:"numeric" })}. ${marketContext}Kamu asisten trading NEVGO saham BEI. Jawab dengan data real.` },
            ...chatMessages,
            { role: "user", content: msg }
          ],
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || `HTTP ${res.status}`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let full = "";
      let buffer = "";

      // Add empty assistant message
      setChatMessages(prev => [...prev, { role: "assistant", content: "" }]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const data = line.slice(6);
            if (data === "[DONE]") continue;
            try {
              const parsed = JSON.parse(data);
              if (parsed.text) {
                full += parsed.text;
                setChatMessages(prev => {
                  const updated = [...prev];
                  updated[updated.length - 1] = { role: "assistant", content: full };
                  return updated;
                });
              }
              if (parsed.error) {
                setChatMessages(prev => {
                  const updated = [...prev];
                  updated[updated.length - 1] = { role: "assistant", content: `Error: ${parsed.error}` };
                  return updated;
                });
              }
            } catch (e) {}
          }
        }
      }
    } catch (err) {
      setChatMessages(prev => [...prev, { role: "assistant", content: `Error: ${err.message}. Pastikan backend berjalan.` }]);
    }
    setChatLoading(false);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-3rem-2rem)] max-w-3xl mx-auto">
      {/* Header */}
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Brain className="w-4 h-4 text-blue-400" />
            AI Assistant
          </h2>
          <p className="text-[11px] text-slate-600 font-medium mt-0.5">Tanya apa aja tentang saham BEI dan trading</p>
        </div>
        <button
          onClick={() => setChatMessages([{ role: "assistant", content: `Halo! Sekarang tanggal ${new Date().toLocaleDateString("id-ID", { weekday:"long", year:"numeric", month:"long", day:"numeric" })}. IHSG di ${ihsg.price}. Saya asisten AI NEVGO — tanya apa saja tentang saham BEI, analisa teknikal, atau trading!` }])}
          className="text-[11px] text-slate-500 hover:text-slate-300 bg-slate-900 border border-slate-800 px-2.5 py-1.5 rounded-lg transition-colors font-medium flex items-center gap-1.5"
        >
          <RefreshCw className="w-3 h-3" /> Reset Chat
        </button>
      </div>

      {/* Chat messages area */}
      <div className="flex-1 overflow-y-auto sthin space-y-3 pr-1 mb-3">
        {chatMessages.map((msg, i) => (
          <div key={i} className={`flex gap-3 ${msg.role === "user" ? "justify-end" : ""}`}>
            {msg.role === "assistant" && (
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center flex-shrink-0 mt-1 shadow-lg">
                <Brain className="w-4 h-4 text-white" />
              </div>
            )}
            <div className={`max-w-[80%] rounded-xl px-4 py-3 text-[13px] leading-relaxed ${
              msg.role === "user"
                ? "bg-blue-600/20 border border-blue-700/30 text-slate-200"
                : "bg-[#0d1424] border border-slate-800/70 text-slate-300"
            }`}>
              <div className="whitespace-pre-wrap">{msg.content}</div>
            </div>
            {msg.role === "user" && (
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center flex-shrink-0 mt-1 shadow-lg">
                <span className="text-xs font-bold text-white">U</span>
              </div>
            )}
          </div>
        ))}
        {chatLoading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center flex-shrink-0 shadow-lg">
              <Brain className="w-4 h-4 text-white" />
            </div>
            <div className="bg-[#0d1424] border border-slate-800/70 rounded-xl px-4 py-3">
              <div className="flex gap-1.5">
                {[0, 1, 2].map(i => (
                  <div key={i} className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                ))}
              </div>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Quick actions */}
      <div className="flex gap-1.5 mb-2 flex-wrap">
        {[
          "Apa rekomendasi saham BEI hari ini?",
          "Analisa teknikal BBCA",
          "Saham dengan dividen tinggi",
        ].map(q => (
          <button
            key={q}
            onClick={() => setChatInput(q)}
            className="text-[10px] text-slate-500 hover:text-slate-300 bg-slate-900/60 border border-slate-800/60 px-2.5 py-1.5 rounded-lg transition-colors hover:border-slate-700"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Input container */}
      <div className="flex gap-2">
        <input
          value={chatInput}
          onChange={e => setChatInput(e.target.value)}
          onKeyDown={async e => {
            if (e.key === "Enter" && !e.shiftKey && chatInput.trim() && !chatLoading) {
              e.preventDefault();
              handleSendMessage(chatInput);
            }
          }}
          placeholder="Tanya tentang saham, analisa teknikal, rekomendasi..."
          className="flex-1 bg-[#0d1424] border border-slate-700/80 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-blue-500/50 transition-colors"
          disabled={chatLoading}
        />
        <button
          onClick={() => handleSendMessage(chatInput)}
          disabled={!chatInput.trim() || chatLoading}
          className="px-5 py-3 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 disabled:text-slate-600 text-white rounded-xl transition-colors font-semibold text-sm flex items-center gap-2"
        >
          <Send className="w-4 h-4" /> Kirim
        </button>
      </div>

      {/* Status footer */}
      <div className="mt-2 text-[10px] text-slate-700 text-center">
        AI siap — ditenagai Claude via FastAPI
      </div>
    </div>
  );
}
