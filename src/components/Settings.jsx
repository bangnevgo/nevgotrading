import React, { useState } from "react";
import { Brain, CheckCircle } from "lucide-react";

export function Settings({ apiKey, setApiKey }) {
  const [apiKeyInput, setApiKeyInput] = useState("");
  const [apiKeySaved, setApiKeySaved] = useState(false);

  const handleSave = () => {
    const trimmed = apiKeyInput.trim();
    if (!trimmed) return;
    localStorage.setItem("nevgo_apikey", trimmed);
    setApiKey(trimmed);
    setApiKeyInput("");
    setApiKeySaved(true);
    setTimeout(() => setApiKeySaved(false), 3000);
  };

  const handleClear = () => {
    localStorage.removeItem("nevgo_apikey");
    setApiKey("");
    setApiKeyInput("");
  };

  return (
    <div className="max-w-lg space-y-6">
      <div>
        <h2 className="text-sm font-bold text-white">Settings</h2>
        <p className="text-[11px] text-slate-500 mt-0.5">Konfigurasi API dan preferensi app</p>
      </div>

      <div className="bg-[#0d1424] border border-slate-800/70 rounded-xl p-4 space-y-3 shadow-lg">
        <div className="flex items-center gap-2">
          <Brain className="w-4 h-4 text-purple-400" />
          <span className="text-xs font-semibold text-white">AI API Key (opsional)</span>
          {apiKey ? (
            <span className="ml-auto text-[10px] bg-green-900/50 text-green-400 border border-green-800/50 px-2 py-0.5 rounded-full font-mono">
              ✓ Key terpasang
            </span>
          ) : (
            <span className="ml-auto text-[10px] bg-slate-800/50 text-slate-400 border border-slate-700/50 px-2 py-0.5 rounded-full font-mono">
              ○ Pakai bawaan
            </span>
          )}
        </div>
        <p className="text-[11px] text-slate-500">
          Opsional — AI Assistant dan fitur AI lainnya sudah berfungsi tanpa key (backend proxy).
          Isi jika ingin menggunakan akun OpenRouter sendiri. Dapatkan key di <span className="text-blue-400 font-mono">openrouter.ai/keys</span>
        </p>

        {apiKey && (
          <div className="flex items-center gap-2 bg-slate-950 border border-slate-800/60 rounded-lg px-3 py-2">
            <span className="text-[11px] text-slate-400 font-mono flex-1">
              {apiKey.slice(0, 10)}{"•".repeat(20)}{apiKey.slice(-4)}
            </span>
            <button
              onClick={handleClear}
              className="text-[10px] text-red-400 hover:text-red-300 font-medium transition-colors"
            >
              Hapus
            </button>
          </div>
        )}

        <div className="flex gap-2">
          <input
            type="password"
            value={apiKeyInput}
            onChange={e => setApiKeyInput(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleSave()}
            placeholder={apiKey ? "Masukkan key baru untuk mengganti..." : "sk-or-v1-..."}
            className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-purple-500 transition-colors font-mono"
          />
          <button
            onClick={handleSave}
            disabled={!apiKeyInput.trim()}
            className="px-4 py-2 text-xs font-semibold bg-purple-600 hover:bg-purple-500 disabled:bg-slate-800 disabled:text-slate-600 text-white rounded-lg transition-colors"
          >
            Simpan
          </button>
        </div>

        {apiKeySaved && (
          <div className="flex items-center gap-1.5 text-[11px] text-green-400 font-medium animate-fade-in">
            <CheckCircle className="w-3.5 h-3.5" /> API Key berhasil disimpan!
          </div>
        )}
      </div>

      <div className="bg-slate-900/40 border border-slate-800/50 rounded-xl p-4 space-y-2">
        <p className="text-[11px] font-semibold text-slate-400">ℹ️ Keamanan</p>
        <ul className="text-[11px] text-slate-500 space-y-1.5 leading-relaxed">
          <li>• API Key disimpan hanya di browser kamu (localStorage), tidak dikirim ke server manapun selain Anthropic</li>
          <li>• Setiap request AI langsung dari browser kamu ke <span className="text-slate-400 font-mono">api.anthropic.com</span> atau proxy backend</li>
          <li>• Hapus key kapan saja dengan tombol "Hapus" di atas</li>
        </ul>
      </div>
    </div>
  );
}
