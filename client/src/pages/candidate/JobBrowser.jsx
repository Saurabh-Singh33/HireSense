import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "../../components/layout/DashboardLayout.jsx";
import jobService from "../../services/jobService.js";

export default function JobBrowser() {
  const [result, setResult] = useState({ jobs: [], pagination: { page: 1, pages: 1 } });
  const [filters, setFilters] = useState({ search: "", location: "", workArrangement: "", employmentType: "" });
  const [error, setError] = useState("");

  async function load(page = 1) {
    setError("");
    try {
      setResult(await jobService.list({ ...filters, page, limit: 12 }));
    } catch (loadError) {
      setError(loadError.response?.data?.message || "Jobs could not be loaded.");
    }
  }

  useEffect(() => { load(); }, []);

  return (
    <DashboardLayout>
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#75866a]">Candidate workspace</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] text-[#24251f]">Browse jobs</h1>
      <div className="mt-6 grid gap-3 rounded-xl border border-[#e8e6df] bg-white p-4 sm:grid-cols-2 lg:grid-cols-5">
        <input value={filters.search} onChange={(event) => setFilters({ ...filters, search: event.target.value })} placeholder="Title or skill" className="rounded-md border border-[#dfe4da] px-3 py-2 text-sm" />
        <input value={filters.location} onChange={(event) => setFilters({ ...filters, location: event.target.value })} placeholder="Location" className="rounded-md border border-[#dfe4da] px-3 py-2 text-sm" />
        <select value={filters.workArrangement} onChange={(event) => setFilters({ ...filters, workArrangement: event.target.value })} className="rounded-md border border-[#dfe4da] px-3 py-2 text-sm">
          <option value="">Any arrangement</option><option>Remote</option><option>Hybrid</option><option>On-site</option>
        </select>
        <select value={filters.employmentType} onChange={(event) => setFilters({ ...filters, employmentType: event.target.value })} className="rounded-md border border-[#dfe4da] px-3 py-2 text-sm">
          <option value="">Any employment</option><option>Full-time</option><option>Part-time</option><option>Internship</option><option>Contract</option>
        </select>
        <button type="button" onClick={() => load()} className="rounded-md bg-[#75866a] px-4 py-2 text-sm font-semibold text-white">Search</button>
      </div>
      {error && <div className="mt-5 rounded-lg bg-[#f4e9e6] px-4 py-3 text-sm text-[#92584b]">{error}</div>}
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {result.jobs.map((job) => (
          <article key={job.id} className="rounded-xl border border-[#e8e6df] bg-white p-5">
            <h2 className="text-base font-semibold text-[#30312b]">{job.title}</h2>
            <p className="mt-1 text-sm text-[#77776e]">{job.companyName} · {job.location || "Location unspecified"}</p>
            <p className="mt-3 text-xs text-[#929187]">{job.employmentType} · {job.workArrangement}</p>
            <Link to={`/candidate/jobs/${job.id}`} className="mt-5 inline-flex text-sm font-semibold text-[#596c50] hover:underline">View details</Link>
          </article>
        ))}
      </div>
      {result.jobs.length === 0 && <p className="mt-8 text-sm text-[#77776e]">No active jobs match this search.</p>}
      {result.pagination.pages > 1 && (
        <div className="mt-6 flex gap-2">
          {Array.from({ length: result.pagination.pages }, (_, index) => index + 1).map((page) => (
            <button key={page} type="button" onClick={() => load(page)} className="size-9 rounded-md border border-[#dfe4da] text-xs">{page}</button>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
