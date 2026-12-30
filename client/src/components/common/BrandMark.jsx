import { Link } from "react-router-dom";

export default function BrandMark({ light = false, compact = false }) {
  return (
    <Link
      to="/"
      aria-label="HireSense home"
      className={`inline-flex items-center gap-3 ${light ? "text-white" : "text-[#24251f]"}`}
    >
      <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-xl bg-white">
        <img src="/hiring_icon.jpg" alt="" className="size-full object-cover" />
      </span>
      {!compact && <span className="text-[1.2rem] font-semibold tracking-[-0.04em]">HireSense</span>}
    </Link>
  );
}
