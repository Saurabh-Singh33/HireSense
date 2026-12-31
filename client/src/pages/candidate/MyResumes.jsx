import { FilePlus2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "../../components/layout/DashboardLayout.jsx";
import ResumeCard from "../../components/resume/ResumeCard.jsx";
import resumeService from "../../services/resumeService.js";

export default function MyResumes() {
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      setResumes(await resumeService.list());
    } catch (loadError) {
      setError(loadError.response?.data?.message || "Resumes could not be loaded.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function deleteResume(resume) {
    if (!window.confirm(`Delete "${resume.originalFilename}"? This cannot be undone.`)) return;
    try {
      await resumeService.remove(resume.id);
      setResumes((items) => items.filter((item) => item.id !== resume.id));
    } catch (deleteError) {
      setError(deleteError.response?.data?.message || "The resume could not be deleted.");
    }
  }

  return (
    <DashboardLayout>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#75866a]">Candidate workspace</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] text-[#24251f]">My resumes</h1>
        </div>
        <Link to="/candidate/resumes/upload" className="inline-flex items-center gap-2 rounded-md bg-[#75866a] px-4 py-2.5 text-sm font-semibold text-white">
          <FilePlus2 size={16} /> Upload resume
        </Link>
      </div>
      {error && <div className="mt-6 rounded-lg bg-[#f4e9e6] px-4 py-3 text-sm text-[#92584b]">{error}</div>}
      <section className="mt-7">
        {loading ? (
          <p className="text-sm text-[#77776e]">Loading resumes…</p>
        ) : resumes.length === 0 ? (
          <div className="rounded-xl border border-[#e8e6df] bg-white px-6 py-12 text-center">
            <p className="text-sm font-semibold text-[#30312b]">No resumes uploaded</p>
            <p className="mt-2 text-sm text-[#77776e]">Upload your first PDF resume to begin.</p>
          </div>
        ) : resumes.map((resume) => <ResumeCard key={resume.id} resume={resume} onDelete={deleteResume} />)}
      </section>
    </DashboardLayout>
  );
}
