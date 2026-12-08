import { useEffect, useState } from "react";
import { matchJob } from "../api/endpoints";
import type { JDMatchResponse } from "../api/types";

const STAGES = ["Reading the job description…", "Extracting requirements…", "Comparing against the profile…", "Writing the evaluation…"];

export function useJobMatch() {
  const [result, setResult] = useState<JDMatchResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stage, setStage] = useState(0);

  // /match makes two sequential LLM calls, so it is slow; cycle status text to show progress.
  useEffect(() => {
    if (!loading) return;
    setStage(0);
    const t = setInterval(() => setStage((s) => Math.min(s + 1, STAGES.length - 1)), 3500);
    return () => clearInterval(t);
  }, [loading]);

  async function analyze(jd: string) {
    if (!jd.trim() || loading) return;
    setLoading(true); setError(null); setResult(null);
    try { setResult(await matchJob(jd.trim())); }
    catch (e) { setError(e instanceof Error ? e.message : "Unknown error"); }
    finally { setLoading(false); }
  }
  return { result, loading, error, analyze, stageText: STAGES[stage] };
}
