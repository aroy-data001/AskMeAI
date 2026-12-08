import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Link } from "react-router-dom";

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-white/10 bg-white/[0.03] p-5 ${className}`}>{children}</div>;
}
const base = "inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 disabled:cursor-not-allowed disabled:opacity-50";
const styles = { primary: "bg-indigo-500 text-white hover:bg-indigo-400", ghost: "border border-white/15 text-slate-200 hover:bg-white/5" };
export function Button({ variant = "primary", className = "", ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof styles }) {
  return <button className={`${base} ${styles[variant]} ${className}`} {...p} />;
}
export function ButtonLink({ to, variant = "primary", children }: { to: string; variant?: keyof typeof styles; children: ReactNode }) {
  return <Link to={to} className={`${base} ${styles[variant]}`}>{children}</Link>;
}
export function Chip({ tone, children }: { tone: "good" | "missing"; children: ReactNode }) {
  const c = tone === "good" ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-300" : "border-amber-400/30 bg-amber-400/10 text-amber-300";
  return <span className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 font-mono text-xs ${c}`}><span aria-hidden>{tone === "good" ? "✓" : "✕"}</span>{children}</span>;
}
// Displays the backend's score. Only formats it (0–1 fraction → %); no scoring logic here.
export function ScoreRing({ score }: { score: number }) {
  const frac = score > 1 ? score / 100 : score;
  const pct = Math.round(Math.max(0, Math.min(1, frac)) * 100), r = 52, c = 2 * Math.PI * r;
  return (
    <div className="relative h-36 w-36" role="img" aria-label={`Match score ${pct} percent`}>
      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
        <circle cx="60" cy="60" r={r} fill="none" stroke="rgba(255,255,255,.08)" strokeWidth="9" />
        <circle cx="60" cy="60" r={r} fill="none" stroke="#818cf8" strokeWidth="9" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct / 100)} style={{ transition: "stroke-dashoffset .8s ease-out" }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center"><span className="text-3xl font-semibold">{pct}%</span><span className="font-mono text-[10px] uppercase tracking-widest text-slate-400">match</span></div>
    </div>
  );
}
