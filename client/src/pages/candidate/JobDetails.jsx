import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import DashboardLayout from "../../components/layout/DashboardLayout.jsx";
import jobService from "../../services/jobService.js";
import trackingService from "../../services/trackingService.js";

export default function JobDetails() {
  const { jobId } = useParams();
  const [job, setJob] = useState(null);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    jobService.get(jobId).then(setJob).catch((loadError) => setError(loadError.response?.data?.message || "Job could not be loaded."));
  }, [jobId]);

  async function saveJob() {
    try { await trackingService.saveJob(jobId); setSaved(true); }
    catch (saveError) { setError(saveError.response?.data?.message || "Job could not be saved."); }
  }

  async function apply() {
    try { await trackingService.createApplication({ jobId, status: "Applied" }); setError("Application status set to Applied."); }
    catch (applyError) { setError(applyError.response?.data?.message || "Application could not be tracked."); }
  }

  return (
    <DashboardLayout>
      {error && <div className="mb-5 rounded-lg bg-[#f4e9e6] px-4 py-3 text-sm text-[#92584b]">{error}</div>}
      {!job && !error && <p className="text-sm text-[#77776e]">Loading job…</p>}
      {job && (
        <div className="max-w-4xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#75866a]">{job.companyName}</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] text-[#24251f]">{job.title}</h1>
          <p className="mt-2 text-sm text-[#77776e]">{job.location || "Location unspecified"} · {job.workArrangement} · {job.employmentType}</p>
          <div className="mt-6 flex gap-3">
            <button type="button" onClick={saveJob} disabled={saved} className="rounded-md border border-[#dfe4da] px-4 py-2 text-sm font-semibold text-[#596c50]">{saved ? "Saved" : "Save job"}</button>
            <button type="button" onClick={apply} className="rounded-md bg-[#75866a] px-4 py-2 text-sm font-semibold text-white">Track as applied</button>
          </div>
          <section className="mt-8 border-t border-[#e8e6df] pt-6">
            <h2 className="text-sm font-semibold text-[#30312b]">Description</h2>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-[#53564d]">{job.description}</p>
          </section>
          <section className="mt-6 grid gap-5 sm:grid-cols-2">
            <div><p className="text-xs font-semibold uppercase text-[#929187]">Required skills</p><p className="mt-2 text-sm text-[#53564d]">{job.requiredSkills.join(", ") || "Not specified"}</p></div>
            <div><p className="text-xs font-semibold uppercase text-[#929187]">Preferred skills</p><p className="mt-2 text-sm text-[#53564d]">{job.preferredSkills.join(", ") || "Not specified"}</p></div>
          </section>
          {job.applicationUrl && <a href={job.applicationUrl} target="_blank" rel="noreferrer" className="mt-6 inline-flex rounded-md border border-[#dfe4da] px-4 py-2 text-sm font-semibold text-[#596c50]">Open application</a>}
        </div>
      )}
    </DashboardLayout>
  );
}
