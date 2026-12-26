import { CircleAlert } from "lucide-react";

export default function InlineAlert({ children }) {
  if (!children) return null;

  return (
    <div role="alert" className="flex gap-2.5 rounded-lg border border-[#ead0ca] bg-[#fcf5f2] px-3.5 py-3 text-sm leading-5 text-[#8d3d34]">
      <CircleAlert size={17} className="mt-0.5 shrink-0" />
      <span>{children}</span>
    </div>
  );
}
