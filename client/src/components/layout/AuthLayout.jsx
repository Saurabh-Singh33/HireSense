import { ArrowUpRight } from "lucide-react";
import BrandMark from "../common/BrandMark.jsx";

export default function AuthLayout({ children, eyebrow, title, description }) {
  return (
    <div className="min-h-screen bg-[#f8f7f3] lg:grid lg:grid-cols-[minmax(420px,0.9fr)_minmax(480px,1.1fr)]">
      <main className="flex min-h-screen flex-col px-6 py-6 sm:px-10 lg:px-14">
        <BrandMark />
        <div className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center py-12">
          <div className="mb-8">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#75866a]">{eyebrow}</p>
            <h1 className="text-[2rem] font-semibold leading-tight tracking-[-0.045em] text-[#24251f] sm:text-[2.25rem]">{title}</h1>
            <p className="mt-3 text-[0.95rem] leading-6 text-[#77776e]">{description}</p>
          </div>
          {children}
        </div>
        <p className="text-xs text-[#96958b]">© {new Date().getFullYear()} HireSense</p>
      </main>

      <aside className="relative hidden min-h-screen overflow-hidden bg-[#e9ede5] px-12 py-12 lg:flex lg:flex-col lg:justify-between xl:px-16">
        <div className="absolute -right-28 top-24 size-[27rem] rounded-full border border-[#cdd5c6]" />
        <div className="absolute -right-12 top-40 size-[23rem] rounded-full border border-[#d6ddd0]" />
        <div className="relative flex items-center justify-between">
          <BrandMark compact />
          <span className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-[#6f8065]">Thoughtful hiring</span>
        </div>
        <div className="relative max-w-xl py-12">
          <div className="mb-7 h-px w-12 bg-[#75866a]" />
          <p className="text-sm font-medium text-[#68775f]">{eyebrow === "A considered start" ? "A more human hiring workspace" : "A clearer view of talent"}</p>
          <p className="mt-5 font-serif text-[2.7rem] leading-[1.16] tracking-[-0.04em] text-[#30342b] xl:text-[3.4rem]">
            “Make room for the person behind the experience.”
          </p>
          <div className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-[#65755c]">
            A thoughtful beginning
            <ArrowUpRight size={16} />
          </div>
        </div>
        <p className="relative max-w-sm text-xs leading-5 text-[#777d70]">
          Built for candidates and recruiters. Designed to make the next step feel a little clearer.
        </p>
      </aside>
    </div>
  );
}
