import { BriefcaseBusiness, CircleUserRound } from "lucide-react";
import { Link } from "react-router-dom";

export default function AppShell({ children }) {
  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200/80 bg-white/80">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6 sm:px-10 lg:px-12">
          <Link to="/" className="flex items-center gap-3" aria-label="HireSense home">
            <span className="flex size-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-200">
              <BriefcaseBusiness size={19} />
            </span>
            <span className="text-lg font-semibold tracking-tight text-slate-900">HireSense</span>
          </Link>
          <div className="flex items-center gap-3 text-sm text-slate-500">
            <span className="hidden sm:inline">Project workspace</span>
            <span className="flex size-9 items-center justify-center rounded-full bg-slate-100 text-slate-600">
              <CircleUserRound size={18} />
            </span>
          </div>
        </div>
      </header>
      {children}
      <footer className="mx-auto max-w-7xl px-6 pb-8 text-xs text-slate-400 sm:px-10 lg:px-12">
        HireSense · Early foundation
      </footer>
    </div>
  );
}
