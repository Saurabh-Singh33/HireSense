import { ArrowUpRight } from "lucide-react";
import BrandMark from "../common/BrandMark.jsx";

export default function AuthLayout({ children, eyebrow, title, description, compact = false }) {
  return (
    <div className="min-h-screen bg-[#f8f7f3] lg:grid lg:grid-cols-[minmax(420px,0.9fr)_minmax(480px,1.1fr)]">
      <main className={`flex min-h-screen flex-col px-6 py-6 sm:px-10 lg:px-14 ${compact ? "lg:py-4" : ""}`}>
        <BrandMark />
        <div className={`mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center ${compact ? "py-2" : "py-12"}`}>
          <div className={compact ? "mb-5" : "mb-8"}>
            <p className={`text-xs font-semibold uppercase tracking-[0.16em] text-[#75866a] ${compact ? "mb-2" : "mb-3"}`}>{eyebrow}</p>
            <h1 className="text-[2rem] font-semibold leading-tight tracking-[-0.045em] text-[#24251f] sm:text-[2.25rem]">{title}</h1>
            <p className={`text-[0.95rem] text-[#77776e] ${compact ? "mt-2 leading-5" : "mt-3 leading-6"}`}>{description}</p>
          </div>
          {children}
        </div>
        <p className="text-xs text-[#96958b]">© {new Date().getFullYear()} HireSense</p>
      </main>

      <aside className="relative hidden h-screen min-h-screen overflow-hidden bg-[#e9ede5] px-12 py-12 lg:flex lg:flex-col xl:px-16">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_82%_38%,rgba(255,255,255,0.72),transparent_23%),radial-gradient(circle_at_100%_100%,rgba(197,207,189,0.68),transparent_34%)]" />
        <div className="absolute -right-36 top-28 size-[31rem] rounded-full border border-[#cbd5c3]" />
        <div className="absolute -right-16 top-44 size-[24rem] rounded-full border border-[#d6ddd0]" />
        <div className="absolute right-[5.5rem] top-[11.5rem] size-3 rounded-full border-[5px] border-white/80 bg-[#7d8e72] shadow-[0_0_0_1px_rgba(117,134,106,0.12)]" />
        <div className="absolute right-0 top-[38%] h-px w-[22%] bg-gradient-to-l from-[#c4cebc] to-transparent" />
        <div className="absolute bottom-0 left-0 h-32 w-full bg-gradient-to-t from-[#dfe5da]/80 to-transparent" />
        <div className="relative flex items-center justify-between">
          <span className="text-xs font-semibold tracking-[0.2em] text-[#586650]">HIRESENSE<span className="ml-1 text-[#9aa58f]">/</span></span>
          <span className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-[#6f8065]">Thoughtful hiring</span>
        </div>
        <div className="relative my-auto max-w-[34rem] py-10">
          <div className="mb-7 h-px w-12 bg-[#75866a]" />
          <p className="text-sm font-medium text-[#68775f]">{eyebrow === "A considered start" ? "A more human hiring workspace" : "A clearer view of talent"}</p>
          <p className="mt-5 max-w-[32rem] font-serif text-[2.7rem] leading-[1.12] tracking-[-0.045em] text-[#30342b] xl:text-[3.55rem]">
            “Make room for the person behind the experience.”
          </p>
          <div className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-[#65755c]">
            A thoughtful beginning
            <ArrowUpRight size={16} />
          </div>
        </div>
        <div className="absolute bottom-28 right-[5%] z-10 w-[42%] max-w-[380px] rounded-[20px] border border-white/90 bg-white/60 p-2 shadow-[0_20px_56px_rgba(74,91,63,0.12)] backdrop-blur-sm">
          <img src="/auth-people.svg" alt="Candidates and recruiters in a thoughtful hiring workspace" className="block aspect-[520/300] w-full rounded-[14px] object-cover" />
        </div>
        <div className="relative grid grid-cols-3 border-t border-[#ccd4c6]/80 pt-5">
          <div className="pr-4">
            <p className="text-[0.62rem] font-semibold uppercase tracking-[0.15em] text-[#89947f]">01</p>
            <p className="mt-1.5 text-xs leading-5 text-[#666e60]">Clearer role fit</p>
          </div>
          <div className="border-l border-[#ccd4c6]/80 px-4">
            <p className="text-[0.62rem] font-semibold uppercase tracking-[0.15em] text-[#89947f]">02</p>
            <p className="mt-1.5 text-xs leading-5 text-[#666e60]">Thoughtful matching</p>
          </div>
          <div className="border-l border-[#ccd4c6]/80 px-4">
            <p className="text-[0.62rem] font-semibold uppercase tracking-[0.15em] text-[#89947f]">03</p>
            <p className="mt-1.5 text-xs leading-5 text-[#666e60]">A more human next step</p>
          </div>
        </div>
      </aside>
    </div>
  );
}
