import { ButtonLink, Card } from "../components/ui";
import { profile } from "../config/profile";

export default function Landing() {
  return (
    <main className="mx-auto max-w-5xl px-4">
      <section className="rise pt-20 text-center sm:pt-28">
        <span className="rounded-full border border-indigo-400/30 bg-indigo-400/10 px-3 py-1 font-mono text-xs text-indigo-300">AskMeAI · AI-powered portfolio</span>
        <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-bold tracking-tight sm:text-6xl">Meet My AI Portfolio.</h1>
        <p className="mx-auto mt-5 max-w-xl text-base text-slate-400 sm:text-lg">Skip the resume hunt. Ask an AI assistant about {profile.name}'s education, skills, projects and experience, or paste a job description to see how well the profile fits.</p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row"><ButtonLink to="/chat">Start a Conversation</ButtonLink><ButtonLink to="/match" variant="ghost">Evaluate Job Fit</ButtonLink></div>
      </section>
      <section id="about" className="mt-24 scroll-mt-24">
        <Card className="p-6 sm:p-8">
          <p className="font-mono text-xs uppercase tracking-widest text-slate-400">About</p>
          <h2 className="mt-2 text-2xl font-semibold">{profile.name}</h2>
          <p className="text-sm text-indigo-300">{profile.title} · {profile.location}</p>
          <p className="mt-4 max-w-3xl text-slate-300">{profile.summary}</p>
          <dl className="mt-6 grid gap-3 sm:grid-cols-2">{profile.highlights.map((h) => (
            <div key={h.label} className="rounded-xl border border-white/10 bg-white/[0.03] p-4"><dt className="font-mono text-xs uppercase tracking-widest text-slate-500">{h.label}</dt><dd className="mt-1 text-sm text-slate-300">{h.text}</dd></div>))}</dl>
          <p className="mt-5 text-xs text-slate-500">AskMeAI answers from the resume only. If something isn't in it, the assistant will say so.</p>
        </Card>
      </section>
    </main>
  );
}
