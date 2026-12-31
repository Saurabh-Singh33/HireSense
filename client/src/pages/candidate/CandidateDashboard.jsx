import { ArrowUpRight, FileSearch2, ShieldCheck, UserRound } from "lucide-react";
import DashboardLayout from "../../components/layout/DashboardLayout.jsx";
import { useAuth } from "../../hooks/useAuth.js";
import { Link } from "react-router-dom";

export default function CandidateDashboard() {
  const { user } = useAuth();

  return (
    <DashboardLayout>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#75866a]">Candidate workspace</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] text-[#24251f] sm:text-[2.15rem]">
            Welcome, {user.name.split(/\s+/)[0]}.
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-[#77776e]">
            Your space for the next step in your career. Upload a resume or review the documents in your private workspace.
          </p>
        </div>
        <span className="rounded-full border border-[#dfe4da] bg-[#eef1eb] px-3 py-1.5 text-xs font-medium capitalize text-[#5c6e53]">
          {user.role} account
        </span>
      </div>

      <section className="mt-8 border-y border-[#e8e6df] py-8 sm:py-10">
        <div className="grid gap-8 md:grid-cols-[1.2fr_0.8fr] md:items-center">
          <div>
            <div className="flex size-10 items-center justify-center rounded-lg bg-[#eef1eb] text-[#687a5e]">
              <FileSearch2 size={19} />
            </div>
            <h2 className="mt-5 text-xl font-semibold tracking-[-0.03em] text-[#30312b]">A thoughtful workspace, ready when you are</h2>
            <p className="mt-2 max-w-lg text-sm leading-6 text-[#77776e]">
                Upload a PDF resume to extract and review basic resume information in your private workspace.
            </p>
            <Link to="/candidate/resumes/upload" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#596c50] hover:underline">
              Upload or manage resumes <ArrowUpRight size={15} />
            </Link>
          </div>
          <div className="border-l border-[#e8e6df] pl-0 md:pl-8">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#929187]">Your account</p>
            <div className="mt-4 flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-full bg-[#eef1eb] text-[#596c50]"><UserRound size={18} /></span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium text-[#35362f]">{user.name}</span>
                <span className="block truncate text-xs text-[#8d8c82]">{user.email}</span>
              </span>
            </div>
            <Link to="/profile" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#596c50] hover:underline">
              Review your profile <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      <div className="mt-7 flex items-start gap-3 rounded-lg bg-[#f0efe9] px-4 py-3.5 text-xs leading-5 text-[#77776e]">
        <ShieldCheck size={17} className="mt-0.5 shrink-0 text-[#75866a]" />
        Your account details are protected. Resume processing and matching are not part of this release.
      </div>
    </DashboardLayout>
  );
}
