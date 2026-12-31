import {
  ArrowRightFromLine,
  BriefcaseBusiness,
  ChartNoAxesCombined,
  CircleUserRound,
  FileText,
  LayoutDashboard,
  UserRound,
  UsersRound
} from "lucide-react";
import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import BrandMark from "../common/BrandMark.jsx";
import { useAuth } from "../../hooks/useAuth.js";

export default function DashboardLayout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const isRecruiter = user.role === "recruiter";
  const dashboardPath = isRecruiter ? "/recruiter/dashboard" : "/candidate/dashboard";
  const roleLabel = isRecruiter ? "Recruiter" : "Candidate";
  const navigation = [
    { to: dashboardPath, label: "Overview", Icon: LayoutDashboard, end: true },
    { to: "/profile", label: "My profile", Icon: UserRound },
    ...(!isRecruiter ? [
      { to: "/candidate/resumes", label: "My resumes", Icon: FileText, end: false },
      { to: "/candidate/resumes/analysis", label: "Resume analysis", Icon: ChartNoAxesCombined, end: true },
      { to: "/candidate/recommendations", label: "Recommendations", Icon: BriefcaseBusiness, end: true },
      { to: "/candidate/jobs", label: "Browse jobs", Icon: BriefcaseBusiness, end: true },
      { to: "/candidate/tracking", label: "Saved & applications", Icon: FileText, end: true }
    ] : [
      { to: "/recruiter/jobs", label: "Job listings", Icon: BriefcaseBusiness, end: true }
    ])
  ];

  async function handleLogout() {
    setIsSigningOut(true);
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch {
      navigate("/login", {
        replace: true,
        state: { notice: "Your session was cleared here, but the server did not confirm sign-out. Please try again if needed." }
      });
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#f8f7f3] lg:grid lg:grid-cols-[250px_minmax(0,1fr)]">
      <aside className="hidden border-r border-[#e8e6df] bg-white px-5 py-6 lg:flex lg:flex-col">
        <BrandMark />
        <div className="mt-11">
          <p className="px-3 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-[#9a998e]">Workspace</p>
          <nav aria-label="Main navigation" className="mt-3 space-y-1">
            {navigation.map(({ to, label, Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive ? "bg-[#eef1eb] text-[#53664b]" : "text-[#77776e] hover:bg-[#f8f7f3] hover:text-[#35362f]"
                }`}
              >
                <Icon size={17} strokeWidth={1.8} />
                {label}
              </NavLink>
            ))}
            {isRecruiter && (
              <div className="flex cursor-not-allowed items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-[#a3a197]" aria-disabled="true">
                <UsersRound size={17} />
                Talent pipeline
                <span className="ml-auto text-[0.6rem] uppercase tracking-wide">Soon</span>
              </div>
            )}
          </nav>
        </div>
        <div className="mt-auto border-t border-[#eeede7] pt-5">
          <div className="flex items-center gap-3 px-2">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#eef1eb] text-sm font-semibold text-[#596c50]">
              {user.name.slice(0, 1).toUpperCase()}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium text-[#35362f]">{user.name}</span>
              <span className="block text-xs capitalize text-[#8d8c82]">{roleLabel}</span>
            </span>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            disabled={isSigningOut}
            className="mt-4 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-[#77776e] transition-colors hover:bg-[#f8f7f3] hover:text-[#35362f] disabled:opacity-60"
          >
            <ArrowRightFromLine size={17} />
            {isSigningOut ? "Signing out…" : "Sign out"}
          </button>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="border-b border-[#e8e6df] bg-white px-5 py-3.5 sm:px-8 lg:px-10">
          <div className="flex items-center justify-between">
            <div className="lg:hidden"><BrandMark compact /></div>
            <div className="hidden items-center gap-2 text-sm text-[#77776e] lg:flex">
              <BriefcaseBusiness size={16} /> Personal workspace
            </div>
            <div className="flex items-center gap-2 text-sm text-[#77776e]">
              <CircleUserRound size={17} className="text-[#75866a]" />
              <span className="capitalize">{roleLabel}</span>
            </div>
          </div>
          <nav aria-label="Mobile navigation" className="mt-3 flex gap-2 overflow-x-auto lg:hidden">
            {navigation.map(({ to, label, Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) => `inline-flex shrink-0 items-center gap-2 rounded-md px-3 py-2 text-xs font-medium ${
                  isActive ? "bg-[#eef1eb] text-[#53664b]" : "text-[#77776e] hover:bg-[#f8f7f3]"
                }`}
              >
                <Icon size={15} /> {label}
              </NavLink>
            ))}
            <button
              type="button"
              onClick={handleLogout}
              disabled={isSigningOut}
              className="inline-flex shrink-0 items-center gap-2 rounded-md px-3 py-2 text-xs font-medium text-[#77776e] hover:bg-[#f8f7f3]"
            >
              <ArrowRightFromLine size={15} /> Sign out
            </button>
          </nav>
        </header>
        <main className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-8 sm:py-10 lg:px-10">
          {children}
        </main>
      </div>
    </div>
  );
}
