import { Link, NavLink } from "react-router-dom";
import { profile } from "../config/profile";

export function Navbar() {
  const l = ({ isActive }: { isActive: boolean }) => `rounded-lg px-3 py-2 text-sm transition ${isActive ? "bg-white/10 text-white" : "text-slate-400 hover:text-white"}`;
  return (
    <header className="sticky top-0 z-20 h-16 border-b border-white/10 bg-[#0A0B10]/80 backdrop-blur">
      <div className="mx-auto flex h-full max-w-5xl items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2 font-semibold"><span className="h-2.5 w-2.5 rounded-full bg-indigo-400" />AskMe<span className="text-indigo-300">AI</span></Link>
        <nav className="flex gap-1"><NavLink to="/chat" className={l}>Chat</NavLink><NavLink to="/match" className={l}>Job Fit</NavLink></nav>
      </div>
    </header>
  );
}
export function Footer() {
  const a = "text-slate-400 transition hover:text-white";
  return (
    <footer className="mt-24 border-t border-white/10 py-8 text-sm">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 px-4 sm:flex-row">
        <p className="text-slate-500">© {new Date().getFullYear()} {profile.name}. All rights reserved.</p>
        <div className="flex gap-5">
          <a className={a} href={profile.github} target="_blank" rel="noreferrer">GitHub</a>
          <a className={a} href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
          <a className={a} href={`mailto:${profile.email}`}>Email</a>
        </div>
      </div>
    </footer>
  );
}
