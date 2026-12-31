import { AlertCircle, BriefcaseBusiness, CheckCircle2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "../../components/layout/DashboardLayout.jsx";
import matchingService from "../../services/matchingService.js";
import resumeService from "../../services/resumeService.js";

export default function ResumeAnalysis() {
  const [resumes, setResumes] = useState([]);
  const [resumeId, setResumeId] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [history, setHistory] = useState([]);
  const [loadingResumes, setLoadingResumes] = useState(true);
  const [resumeLoadError, setResumeLoadError] = useState("");

  useEffect(() => {
    resumeService.list()
      .then((items) => setResumes(items.filter((item) => item.processingStatus === "completed")))
      .catch((loadError) => setResumeLoadError(loadError.response?.data?.message || "Resumes could not be loaded."))
      .finally(() => setLoadingResumes(false));
    matchingService.history()
      .then(setHistory)
      .catch(() => {});
  }, []);

  async function handleAnalysis() {
    if (!resumeId || jobDescription.trim().length < 20) {
      setError("Select a completed resume and enter at least 20 characters of job description.");
      return;
    }
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const nextResult = await matchingService.analyze(resumeId, jobDescription);
      setResult(nextResult);
      setHistory((items) => [nextResult, ...items.filter((item) => item.id !== nextResult.id)]);
    } catch (analysisError) {
      setError(analysisError.response?.data?.message || "Resume analysis could not be completed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <DashboardLayout>
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#75866a]">Candidate workspace</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] text-[#24251f]">Resume analysis</h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-[#77776e]">
        Compare a completed resume with a job description. This prototype reports TF-IDF similarity and skill gaps.
      </p>
      <div className="mt-8 grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <section className="space-y-5 rounded-xl border border-[#e8e6df] bg-white p-5">
          <label className="block">
            <span className="text-xs font-semibold text-[#77776e]">Completed resume</span>
            <select value={resumeId} onChange={(event) => setResumeId(event.target.value)} disabled={loadingResumes || resumes.length === 0} className="mt-2 w-full rounded-md border border-[#dfe4da] bg-white px-3 py-2.5 text-sm disabled:bg-[#f8f7f3]">
              <option value="">{loadingResumes ? "Loading resumes…" : resumes.length ? "Select a resume" : "No completed resumes"}</option>
              {resumes.map((resume) => <option key={resume.id} value={resume.id}>{resume.originalFilename}</option>)}
            </select>
            {resumeLoadError ? (
              <p className="mt-2 text-xs text-[#a43f35]">{resumeLoadError}</p>
            ) : !loadingResumes && resumes.length === 0 ? (
              <p className="mt-2 text-xs leading-5 text-[#77776e]">
                Only successfully processed PDFs can be analyzed.{" "}
                <Link to="/candidate/resumes/upload" className="font-semibold text-[#596c50] hover:underline">Upload a resume</Link>
              </p>
            ) : null}
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-[#77776e]">Job description</span>
            <textarea value={jobDescription} onChange={(event) => setJobDescription(event.target.value)} rows={10} className="mt-2 w-full resize-y rounded-md border border-[#dfe4da] px-3 py-3 text-sm leading-6" placeholder="Paste the job description here…" />
          </label>
          <button type="button" onClick={handleAnalysis} disabled={loading} className="rounded-md bg-[#75866a] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">
            {loading ? "Analyzing…" : "Analyze match"}
          </button>
        </section>
        <section className="rounded-xl border border-[#e8e6df] bg-white p-5">
          {error && <div className="flex gap-2 rounded-lg bg-[#f4e9e6] px-4 py-3 text-sm text-[#92584b]"><AlertCircle size={17} />{error}</div>}
          {!result && !error && <p className="text-sm text-[#77776e]">The actual analysis result will appear here.</p>}
          {result && (
            <div>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#929187]">Advanced match score</p>
                  <p className="mt-2 text-4xl font-semibold text-[#30312b]">{result.overallScore.toFixed(1)}%</p>
                </div>
                <CheckCircle2 size={21} className="text-[#75866a]" />
              </div>
              <p className="mt-3 text-xs text-[#929187]">Model: {result.modelVersion}</p>
              {result.componentScores && (
                <div className="mt-5 space-y-3">
                  {Object.entries(result.componentScores).map(([name, score]) => (
                    <div key={name}>
                      <div className="flex justify-between text-xs capitalize text-[#77776e]"><span>{name}</span><span>{score === null ? "Unavailable" : `${score.toFixed(1)}%`}</span></div>
                      {score !== null && <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#e8e6df]"><div className="h-full rounded-full bg-[#75866a]" style={{ width: `${Math.max(0, Math.min(100, score))}%` }} /></div>}
                    </div>
                  ))}
                </div>
              )}
              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#929187]">Matching skills</p>
                  <p className="mt-2 text-sm text-[#53564d]">{result.matchedSkills?.length ? result.matchedSkills.join(", ") : "None identified"}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#929187]">Missing skills</p>
                  <p className="mt-2 text-sm text-[#53564d]">{result.missingRequiredSkills?.length ? result.missingRequiredSkills.join(", ") : "None identified"}</p>
                </div>
              </div>
              {result.recommendations.length > 0 && (
                <div className="mt-6 border-t border-[#e8e6df] pt-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#929187]">Recommendations</p>
                  <ul className="mt-2 space-y-2 text-sm text-[#53564d]">
                    {result.recommendations.map((item) => <li key={item} className="flex gap-2"><BriefcaseBusiness size={15} className="mt-0.5 shrink-0 text-[#75866a]" />{item}</li>)}
                  </ul>
                </div>
              )}
              {result.explanations?.length > 0 && <p className="mt-6 text-xs leading-5 text-[#929187]">{result.explanations.join(" ")}</p>}
            </div>
          )}
        </section>
      </div>
      {history.length > 0 && (
        <section className="mt-8 border-t border-[#e8e6df] pt-6">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#929187]">Previous analyses</p>
          <div className="mt-3 divide-y divide-[#e8e6df]">
            {history.map((item) => (
              <div key={item.id} className="flex items-center justify-between gap-4 py-3">
                <div>
                  <p className="text-sm font-medium text-[#35362f]">{item.overallScore.toFixed(1)}% overall match</p>
                  <p className="mt-1 text-xs text-[#929187]">{new Date(item.createdAt).toLocaleString()}</p>
                </div>
                <button type="button" onClick={() => setResult(item)} className="text-xs font-semibold text-[#596c50]">View result</button>
              </div>
            ))}
          </div>
        </section>
      )}
    </DashboardLayout>
  );
}
