import {
  ArrowUpRight,
  BriefcaseBusiness,
  CircleCheck,
  FileSearch2,
  Sparkles
} from "lucide-react";
import AppShell from "../components/layout/AppShell.jsx";

const foundationSteps = [
  "Frontend workspace is ready",
  "API service scaffolded",
  "ML service scaffolded"
];

export default function DashboardPage() {
  return (
    <AppShell>
      <main className="mx-auto max-w-7xl px-6 py-10 sm:px-10 lg:px-12">
        <section className="relative overflow-hidden rounded-[2rem] bg-[#172033] px-8 py-10 text-white sm:px-12 sm:py-14">
          <div className="absolute -right-20 -top-32 h-96 w-96 rounded-full bg-indigo-500/25 blur-3xl" />
          <div className="absolute -bottom-48 right-1/4 h-80 w-80 rounded-full bg-cyan-400/15 blur-3xl" />
          <div className="relative max-w-2xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-indigo-100">
              <Sparkles size={14} />
              A clearer view of talent
            </div>
            <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
              Better hiring starts with better signal.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-slate-300">
              HireSense brings candidate and recruiter workflows together.
              The foundation is in place; thoughtful resume insights are next.
            </p>
            <div className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-white">
              Phase 1 · Project foundation
              <ArrowUpRight size={16} className="text-indigo-300" />
            </div>
          </div>
        </section>

        <section className="mt-8 grid gap-5 lg:grid-cols-[1.25fr_0.75fr]">
          <div className="rounded-3xl border border-slate-200/80 bg-white p-7 shadow-sm shadow-slate-200/40 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-indigo-600">Workspace</p>
                <h2 className="mt-2 text-xl font-semibold tracking-tight">Your hiring workspace is taking shape</h2>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Core services are separated and ready for the next product phase.
                </p>
              </div>
              <div className="rounded-2xl bg-indigo-50 p-3 text-indigo-600">
                <BriefcaseBusiness size={21} />
              </div>
            </div>
            <div className="mt-8 space-y-4">
              {foundationSteps.map((step) => (
                <div key={step} className="flex items-center gap-3 text-sm text-slate-700">
                  <CircleCheck size={18} className="shrink-0 text-emerald-500" />
                  {step}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200/80 bg-white p-7 shadow-sm shadow-slate-200/40 sm:p-8">
            <div className="rounded-2xl bg-cyan-50 p-3 text-cyan-700 w-fit">
              <FileSearch2 size={21} />
            </div>
            <h2 className="mt-5 text-lg font-semibold tracking-tight">Resume insights, thoughtfully built</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Resume processing and analysis will be added in a later phase.
              No files or predictions are being generated yet.
            </p>
            <div className="mt-6 rounded-xl bg-slate-50 px-4 py-3 text-xs font-medium text-slate-500">
              Analysis features are not enabled
            </div>
          </div>
        </section>
      </main>
    </AppShell>
  );
}
