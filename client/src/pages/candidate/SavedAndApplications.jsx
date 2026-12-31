import { useEffect, useState } from "react";
import DashboardLayout from "../../components/layout/DashboardLayout.jsx";
import trackingService from "../../services/trackingService.js";

export default function SavedAndApplications() {
  const [saved, setSaved] = useState([]);
  const [applications, setApplications] = useState([]);
  const [preferences, setPreferences] = useState({ preferredRole: "", preferredLocation: "", workArrangement: "", employmentType: "", experienceLevel: "", salaryExpectation: null });
  const [error, setError] = useState("");

  useEffect(() => {
    trackingService.savedJobs().then(setSaved).catch(() => {});
    trackingService.applications().then(setApplications).catch(() => {});
    trackingService.getPreferences().then((value) => value && setPreferences(value)).catch(() => {});
  }, []);

  async function savePreferences(event) {
    event.preventDefault();
    try { await trackingService.updatePreferences(preferences); setError("Preferences saved."); }
    catch (saveError) { setError(saveError.response?.data?.message || "Preferences could not be saved."); }
  }

  async function updateStatus(application, status) {
    const updated = await trackingService.updateApplication(application._id, { status });
    setApplications((items) => items.map((item) => item._id === updated._id ? updated : item));
  }

  return (
    <DashboardLayout>
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#75866a]">Candidate workspace</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] text-[#24251f]">Saved jobs and applications</h1>
      {error && <div className="mt-5 rounded-lg bg-[#f0efe9] px-4 py-3 text-sm text-[#77776e]">{error}</div>}
      <form onSubmit={savePreferences} className="mt-7 grid gap-3 rounded-xl border border-[#e8e6df] bg-white p-5 sm:grid-cols-2">
        {[
          ["preferredRole", "Preferred role"], ["preferredLocation", "Preferred location"]
        ].map(([field, label]) => (
          <label key={field} className="text-xs font-semibold text-[#77776e]">{label}<input value={preferences[field] || ""} onChange={(event) => setPreferences({ ...preferences, [field]: event.target.value })} className="mt-2 w-full rounded-md border border-[#dfe4da] px-3 py-2.5 text-sm" /></label>
        ))}
        <select value={preferences.workArrangement || ""} onChange={(event) => setPreferences({ ...preferences, workArrangement: event.target.value })} className="rounded-md border border-[#dfe4da] px-3 py-2 text-sm"><option value="">Any arrangement</option><option>Remote</option><option>Hybrid</option><option>On-site</option></select>
        <select value={preferences.employmentType || ""} onChange={(event) => setPreferences({ ...preferences, employmentType: event.target.value })} className="rounded-md border border-[#dfe4da] px-3 py-2 text-sm"><option value="">Any employment</option><option>Full-time</option><option>Part-time</option><option>Internship</option><option>Contract</option></select>
        <button type="submit" className="rounded-md bg-[#75866a] px-4 py-2.5 text-sm font-semibold text-white sm:col-span-2">Save preferences</button>
      </form>
      <section className="mt-8">
        <h2 className="text-sm font-semibold text-[#30312b]">Saved jobs</h2>
        {saved.length === 0 ? <p className="mt-3 text-sm text-[#77776e]">No saved jobs.</p> : <div className="mt-3 divide-y divide-[#e8e6df]">{saved.map((job) => <p key={job._id} className="py-3 text-sm">{job.title} · {job.companyName}</p>)}</div>}
      </section>
      <section className="mt-8">
        <h2 className="text-sm font-semibold text-[#30312b]">Application tracking</h2>
        {applications.length === 0 ? <p className="mt-3 text-sm text-[#77776e]">No applications tracked.</p> : applications.map((application) => (
          <div key={application._id} className="mt-3 flex items-center justify-between gap-3 border-b border-[#e8e6df] pb-3">
            <p className="text-sm">{application.jobId?.title || "Job"}</p>
            <select value={application.status} onChange={(event) => updateStatus(application, event.target.value)} className="rounded-md border border-[#dfe4da] px-3 py-2 text-xs">
              {["Saved", "Applied", "Interview", "Rejected", "Offered"].map((status) => <option key={status}>{status}</option>)}
            </select>
          </div>
        ))}
      </section>
    </DashboardLayout>
  );
}
