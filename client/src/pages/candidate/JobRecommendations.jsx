import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "../../components/layout/DashboardLayout.jsx";
import recommendationService from "../../services/recommendationService.js";
import resumeService from "../../services/resumeService.js";

export default function JobRecommendations() {
  const [recommendations, setRecommendations] = useState([]);
  const [resumes, setResumes] = useState([]);
  const [resumeId, setResumeId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load(selectedResumeId = resumeId) {
    setLoading(true);
    setError("");
    try {
      const result = await recommendationService.get(selectedResumeId ? { resumeId: selectedResumeId } : {});
      setRecommendations(result.recommendations || []);
    } catch (loadError) {
      setError(loadError.response?.data?.message || "Recommendations could not be loaded.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    resumeService.list()
      .then((items) => {
        const completed = items.filter((item) => item.processingStatus === "completed");
        setResumes(completed);
        if (completed.length) setResumeId(completed[0].id);
      })
      .catch(() => {});
    load();
  }, []);

  return (
    <DashboardLayout>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#75866a]">Candidate workspace</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] text-[#24251f]">Job recommendations</h1>
        </div>
        <button type="button" onClick={() => load()} disabled={loading} className="rounded-md border border-[#dfe4da] px-4 py-2.5 text-sm font-semibold text-[#596c50]">
          Refresh
        </button>
      </div>
      {resumes.length > 1 && (
        <label className="mt-6 block max-w-md text-xs font-semibold text-[#77776e]">
          Resume
          <select value={resumeId} onChange={(event) => { setResumeId(event.target.value); load(event.target.value); }} className="mt-2 w-full rounded-md border border-[#dfe4da] bg-white px-3 py-2.5 text-sm">
            {resumes.map((resume) => <option key={resume.id} value={resume.id}>{resume.originalFilename}</option>)}
          </select>
        </label>
      )}
      {error && <div className="mt-6 rounded-lg bg-[#f4e9e6] px-4 py-3 text-sm text-[#92584b]">{error}</div>}
      {loading ? <p className="mt-8 text-sm text-[#77776e]">Ranking jobs…</p> : recommendations.length === 0 ? (
        <div className="mt-8 rounded-xl border border-[#e8e6df] bg-white px-6 py-12 text-center">
          <p className="text-sm font-semibold text-[#30312b]">No recommendations yet</p>
          <p className="mt-2 text-sm text-[#77776e]">Complete a resume and ensure active jobs are available.</p>
        </div>
      ) : (
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {recommendations.map((item) => (
            <article key={item.jobId} className="rounded-xl border border-[#e8e6df] bg-white p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-base font-semibold text-[#30312b]">{item.job?.title}</h2>
                  <p className="mt-1 text-sm text-[#77776e]">{item.job?.companyName} · {item.job?.location || "Location unspecified"}</p>
                </div>
                <span className="rounded-full bg-[#eef1eb] px-3 py-1 text-xs font-semibold text-[#596c50]">{item.matchScore.toFixed(1)}%</span>
              </div>
              <p className="mt-4 text-xs text-[#77776e]">Matched: {item.matchedSkills.length ? item.matchedSkills.join(", ") : "No exact skills identified"}</p>
              {item.concerns.length > 0 && <p className="mt-2 text-xs text-[#92584b]">Missing: {item.concerns.join(", ")}</p>}
              <Link to={`/candidate/jobs/${item.jobId}`} className="mt-5 inline-flex text-sm font-semibold text-[#596c50] hover:underline">View job</Link>
            </article>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
