import { useEffect, useState } from "react";
import DashboardLayout from "../../components/layout/DashboardLayout.jsx";
import jobService from "../../services/jobService.js";

const initial = {
  title: "", companyName: "", description: "", requiredSkills: "", preferredSkills: "",
  location: "", workArrangement: "On-site", employmentType: "Full-time", status: "published"
};

export default function RecruiterJobs() {
  const [form, setForm] = useState(initial);
  const [jobs, setJobs] = useState([]);
  const [error, setError] = useState("");

  async function load() {
    try {
      const result = await jobService.list({ limit: 50 });
      setJobs(result.jobs);
    } catch (loadError) {
      setError(loadError.response?.data?.message || "Jobs could not be loaded.");
    }
  }
  useEffect(() => { load(); }, []);

  async function createJob(event) {
    event.preventDefault();
    setError("");
    try {
      await jobService.create({
        ...form,
        requiredSkills: form.requiredSkills.split(",").map((value) => value.trim()).filter(Boolean),
        preferredSkills: form.preferredSkills.split(",").map((value) => value.trim()).filter(Boolean)
      });
      setForm(initial);
      await load();
    } catch (createError) {
      setError(createError.response?.data?.message || "Job could not be created.");
    }
  }

  async function closeJob(job) {
    try { await jobService.update(job.id, { status: "closed" }); await load(); }
    catch (closeError) { setError(closeError.response?.data?.message || "Job could not be closed."); }
  }

  return (
    <DashboardLayout>
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#75866a]">Recruiter workspace</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] text-[#24251f]">Job listings</h1>
      {error && <div className="mt-5 rounded-lg bg-[#f4e9e6] px-4 py-3 text-sm text-[#92584b]">{error}</div>}
      <form onSubmit={createJob} className="mt-7 grid gap-4 rounded-xl border border-[#e8e6df] bg-white p-5 sm:grid-cols-2">
        {[
          ["title", "Job title"], ["companyName", "Company"], ["location", "Location"],
          ["requiredSkills", "Required skills (comma separated)"], ["preferredSkills", "Preferred skills"]
        ].map(([field, label]) => (
          <label key={field} className="text-xs font-semibold text-[#77776e]">{label}
            <input value={form[field]} onChange={(event) => setForm({ ...form, [field]: event.target.value })} className="mt-2 w-full rounded-md border border-[#dfe4da] px-3 py-2.5 text-sm" />
          </label>
        ))}
        <label className="text-xs font-semibold text-[#77776e] sm:col-span-2">Description
          <textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} rows={5} className="mt-2 w-full rounded-md border border-[#dfe4da] px-3 py-2.5 text-sm" />
        </label>
        <select value={form.workArrangement} onChange={(event) => setForm({ ...form, workArrangement: event.target.value })} className="rounded-md border border-[#dfe4da] px-3 py-2 text-sm"><option>Remote</option><option>Hybrid</option><option>On-site</option></select>
        <select value={form.employmentType} onChange={(event) => setForm({ ...form, employmentType: event.target.value })} className="rounded-md border border-[#dfe4da] px-3 py-2 text-sm"><option>Full-time</option><option>Part-time</option><option>Internship</option><option>Contract</option></select>
        <button type="submit" className="rounded-md bg-[#75866a] px-4 py-2.5 text-sm font-semibold text-white sm:col-span-2">Publish job</button>
      </form>
      <div className="mt-7 divide-y divide-[#e8e6df]">
        {jobs.map((job) => (
          <article key={job.id} className="flex items-center justify-between gap-4 py-4">
            <div><h2 className="text-sm font-semibold text-[#30312b]">{job.title}</h2><p className="mt-1 text-xs text-[#77776e]">{job.companyName} · {job.status}</p></div>
            {job.status !== "closed" && <button type="button" onClick={() => closeJob(job)} className="text-xs font-semibold text-[#92584b]">Close job</button>}
          </article>
        ))}
      </div>
    </DashboardLayout>
  );
}
