import { Leaf } from "lucide-react";
import { Link } from "react-router-dom";

export default function BrandMark({ light = false, compact = false }) {
  return (
    <Link
      to="/"
      aria-label="HireSense home"
      className={`inline-flex items-center gap-3 ${light ? "text-white" : "text-[#24251f]"}`}
    >
      <span className={`grid size-10 place-items-center rounded-xl ${light ? "bg-white/10 text-[#dce4d5]" : "bg-[#75866a] text-white"}`}>
        <Leaf size={19} strokeWidth={1.8} />
      </span>
      {!compact && <span className="text-[1.2rem] font-semibold tracking-[-0.04em]">HireSense</span>}
    </Link>
  );
}
