"use client";
import { useState } from "react";

export default function Home() {
  const [income, setIncome] = useState("");
  const [expenses, setExpenses] = useState("");
  const [goals, setGoals] = useState("");
  const [timeframe, setTimeframe] = useState("monthly");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const generate = async () => {
    if (!income || Number(income) <= 0) {
      setError("Please enter a valid monthly income.");
      return;
    }
    setLoading(true);
    setError("");
    setResult("");

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ inputs: { income, expenses, goals, timeframe } }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Something went wrong."); return; }
      setResult(data.result || "");
    } catch {
      setError("Failed to connect to the planning service.");
    } finally {
      setLoading(false);
    }
  };

  const copyResult = () => {
    navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-950 to-gray-900 text-gray-100">
      <header className="border-b border-emerald-500/20 bg-gray-900/80 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 py-5 flex items-center gap-3">
          <span className="text-3xl">💰</span>
          <div>
            <h1 className="text-xl font-bold text-emerald-400">AI Budget Planner</h1>
            <p className="text-xs text-gray-400">Smart budgeting powered by DeepSeek AI</p>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-6 py-10">
        <div className="text-center mb-10">
          <h2 className="text-4xl font-extrabold text-white">Take control of your money 💸</h2>
          <p className="text-gray-400 text-sm max-w-lg mx-auto mt-2">
            Enter your income and goals — get a personalized budget plan with savings strategies.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          <div className="bg-gray-800/60 border border-emerald-500/20 rounded-2xl p-6 space-y-5">
            <h3 className="font-bold text-emerald-400 text-sm uppercase tracking-wide">Your Finances</h3>

            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">💵 Monthly Net Income ($) *</label>
              <input type="number" min="0" value={income} onChange={(e) => setIncome(e.target.value)}
                placeholder="5000"
                className="w-full rounded-xl border border-gray-700 bg-gray-900 px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent" />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">📉 Current Monthly Expenses</label>
              <textarea value={expenses} onChange={(e) => setExpenses(e.target.value)}
                placeholder="e.g. Rent $1500, Car $400, Netflix $15, Gym $30..."
                rows={4}
                className="w-full rounded-xl border border-gray-700 bg-gray-900 px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none" />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">🎯 Financial Goals</label>
              <textarea value={goals} onChange={(e) => setGoals(e.target.value)}
                placeholder="e.g. Build emergency fund, pay off student loans, save for vacation..."
                rows={3}
                className="w-full rounded-xl border border-gray-700 bg-gray-900 px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none" />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">📅 Timeframe</label>
              <div className="flex gap-3">
                {["monthly", "quarterly", "yearly"].map((tf) => (
                  <button key={tf} onClick={() => setTimeframe(tf)}
                    className={`flex-1 py-2 rounded-lg text-xs font-medium capitalize transition-all ${timeframe === tf ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/25" : "bg-gray-700 text-gray-300 hover:bg-gray-600"}`}>
                    {tf}
                  </button>
                ))}
              </div>
            </div>

            <button onClick={generate} disabled={loading}
              className="w-full py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white font-bold text-sm shadow-lg hover:shadow-emerald-500/25 transition-all disabled:opacity-60 flex items-center justify-center gap-2">
              {loading ? <><span className="animate-spin">⚙️</span> Planning your budget...</> : <>💰 Generate Budget Plan</>}
            </button>

            {error && <div className="bg-red-900/30 border border-red-700 rounded-xl px-4 py-3 text-sm text-red-400">{error}</div>}
          </div>

          <div>
            {result ? (
              <div className="bg-gray-800/60 border border-emerald-500/20 rounded-2xl overflow-hidden">
                <div className="bg-gradient-to-r from-emerald-600 to-teal-600 px-6 py-4 flex items-center justify-between">
                  <h3 className="text-white font-bold text-sm">💰 Your Budget Plan</h3>
                  <button onClick={copyResult}
                    className="text-xs text-white/90 hover:text-white bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-lg transition-all">
                    {copied ? "✅ Copied!" : "📋 Copy"}
                  </button>
                </div>
                <div className="px-6 py-5">
                  <pre className="text-gray-300 text-sm whitespace-pre-wrap font-sans leading-relaxed">{result}</pre>
                </div>
              </div>
            ) : (
              <div className="bg-gray-800/60 border border-gray-700 rounded-2xl p-8 text-center h-full flex flex-col justify-center items-center">
                <span className="text-5xl mb-4">💰</span>
                <p className="text-base font-medium text-gray-400">No plan yet</p>
                <p className="text-xs text-gray-500 mt-1">Enter your income and click Generate</p>
              </div>
            )}
          </div>
        </div>

        <p className="text-center text-xs text-gray-600 mt-10 pb-4">AI Budget Planner · {new Date().getFullYear()} · For educational purposes only</p>
      </div>
    </main>
  );
}
