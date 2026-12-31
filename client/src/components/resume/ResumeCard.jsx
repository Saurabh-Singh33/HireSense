import { CalendarDays, FileText, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import ResumeStatusBadge from "./ResumeStatusBadge.jsx";

function formatSize(bytes) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function ResumeCard({ resume, onDelete }) {
  return (
    <article className="border-b border-[#e8e6df] py-5 first:pt-0">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-[#f0efe9] text-[#75866a]">
            <FileText size={18} />
          </span>
          <div className="min-w-0">
            <h2 className="truncate text-sm font-semibold text-[#30312b]">{resume.originalFilename}</h2>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#8d8c82]">
              <span>{formatSize(resume.fileSize)}</span>
              <span className="inline-flex items-center gap-1"><CalendarDays size={13} />{new Date(resume.uploadedAt).toLocaleDateString()}</span>
              <ResumeStatusBadge status={resume.processingStatus} />
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link to={`/candidate/resumes/${resume.id}`} className="rounded-md border border-[#dfe4da] px-3 py-2 text-xs font-semibold text-[#596c50] hover:bg-[#eef1eb]">
            View details
          </Link>
          <button type="button" onClick={() => onDelete(resume)} className="grid size-9 place-items-center rounded-md text-[#9a6a60] hover:bg-[#f4e9e6]" aria-label={`Delete ${resume.originalFilename}`}>
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    </article>
  );
}
