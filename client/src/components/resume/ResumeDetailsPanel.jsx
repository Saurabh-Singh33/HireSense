import ResumeStatusBadge from "./ResumeStatusBadge.jsx";

function Detail({ label, value }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#929187]">{label}</p>
      <p className="mt-1 text-sm text-[#35362f]">{value || "Not identified"}</p>
    </div>
  );
}

export default function ResumeDetailsPanel({ resume }) {
  const data = resume.extractedData || {};
  return (
    <section className="rounded-xl border border-[#e8e6df] bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#929187]">Resume details</p>
          <h1 className="mt-2 break-words text-xl font-semibold text-[#30312b]">{resume.originalFilename}</h1>
        </div>
        <ResumeStatusBadge status={resume.processingStatus} />
      </div>
      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <Detail label="Full name" value={data.fullName} />
        <Detail label="Email" value={data.email} />
        <Detail label="Phone" value={data.phone} />
        <Detail label="Pages" value={resume.pageCount ?? undefined} />
        <Detail label="File size" value={`${(resume.fileSize / (1024 * 1024)).toFixed(2)} MB`} />
        <Detail label="Uploaded" value={new Date(resume.uploadedAt).toLocaleString()} />
      </div>
      {data.skills?.length > 0 && (
        <div className="mt-6">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#929187]">Skills</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {data.skills.map((skill) => <span key={skill} className="rounded-full bg-[#eef1eb] px-3 py-1 text-xs text-[#596c50]">{skill}</span>)}
          </div>
        </div>
      )}
    </section>
  );
}
