import { useState } from "react";
import { MatchResult } from "../components/MatchResult";
import { Button } from "../components/ui";
import { useJobMatch } from "../hooks/useJobMatch";

export default function MatchPage() {
  const [jd, setJd] = useState("");
  const { result, loading, error, analyze, stageText } = useJobMatch();
  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold tracking-tight">Evaluate Job Fit</h1>
      <p className="mt-2 text-slate-400">Paste a job description. The AI compares it to Arkapravo's resume and returns a structured evaluation.</p>
      <textarea value={jd} onChange={(e) => setJd(e.target.value)} disabled={loading} rows={10} aria-label="Job description"
        placeholder="Paste the full job description here…" className="mt-6 w-full rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-sm outline-none placeholder:text-slate-500 focus:border-indigo-400/60 disabled:opacity-60" />
      <div className="mt-3 flex items-center gap-4">
        <Button onClick={() => analyze(jd)} disabled={loading || !jd.trim()}>{loading ? "Analyzing…" : "Analyze"}</Button>
        {loading && <span className="text-sm text-slate-400" role="status">{stageText} <span className="text-slate-500">(can take ~15s)</span></span>}
      </div>
      {error && <div role="alert" className="mt-6 rounded-2xl border border-red-400/30 bg-red-400/10 p-4 text-sm text-red-200">{error}</div>}
      {result && <div className="mt-8"><MatchResult data={result} /></div>}
    </main>
  );
}
