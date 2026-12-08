import type { JDMatchResponse } from "../api/types";
import { Card, Chip, ScoreRing } from "./ui";

const H = ({ children }: { children: string }) => <h3 className="mb-3 font-mono text-xs uppercase tracking-widest text-slate-400">{children}</h3>;

export function MatchResult({ data }: { data: JDMatchResponse }) {
  const e = data.evaluation;
  return (
    <div className="rise space-y-4">
      <Card className="flex flex-col items-center gap-6 sm:flex-row">
        <ScoreRing score={data.match_score} />
        <div><p className="font-mono text-xs uppercase tracking-widest text-slate-400">Verdict</p><p className="mt-1 text-2xl font-semibold">{data.verdict}</p></div>
      </Card>
      <div className="grid gap-4 sm:grid-cols-2">
        <Card><H>Matching skills</H><div className="flex flex-wrap gap-2">{e.matching_skills.length ? e.matching_skills.map((s) => <Chip key={s} tone="good">{s}</Chip>) : <span className="text-sm text-slate-500">None listed</span>}</div></Card>
        <Card><H>Missing skills</H><div className="flex flex-wrap gap-2">{e.missing_skills.length ? e.missing_skills.map((s) => <Chip key={s} tone="missing">{s}</Chip>) : <span className="text-sm text-slate-500">None listed</span>}</div></Card>
      </div>
      <Card><H>Relevant experience</H>{e.relevant_experience.length ? <ul className="list-disc space-y-1.5 pl-5 text-sm text-slate-300">{e.relevant_experience.map((x, i) => <li key={i}>{x}</li>)}</ul> : <p className="text-sm text-slate-500">None listed</p>}</Card>
      <Card><H>Relevant projects</H><div className="space-y-3">{e.relevant_projects.length ? e.relevant_projects.map((p, i) => (
        <div key={i} className="rounded-xl border border-white/10 bg-white/[0.03] p-4"><p className="font-medium">{p.name}</p><p className="mt-1 text-sm text-slate-400">{p.relevance}</p></div>)) : <p className="text-sm text-slate-500">None listed</p>}</div></Card>
      <div className="grid gap-4 sm:grid-cols-2">
        <Card><H>Education compatibility</H><p className="text-sm leading-relaxed text-slate-300">{e.education_compatibility}</p></Card>
        <Card><H>Overall suitability</H><p className="text-sm leading-relaxed text-slate-300">{e.overall_suitability}</p></Card>
      </div>
    </div>
  );
}
