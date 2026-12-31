import { ArrowLeft } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import DashboardLayout from "../../components/layout/DashboardLayout.jsx";
import ExtractedTextViewer from "../../components/resume/ExtractedTextViewer.jsx";
import ResumeDetailsPanel from "../../components/resume/ResumeDetailsPanel.jsx";
import resumeService from "../../services/resumeService.js";

export default function ResumeDetails() {
  const { id } = useParams();
  const [resume, setResume] = useState(null);
  const [text, setText] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([resumeService.get(id), resumeService.getText(id)])
      .then(([resumeData, textData]) => {
        setResume(resumeData);
        setText(textData.extractedText);
      })
      .catch((loadError) => setError(loadError.response?.data?.message || "Resume details could not be loaded."));
  }, [id]);

  return (
    <DashboardLayout>
      <Link to="/candidate/resumes" className="inline-flex items-center gap-2 text-sm font-semibold text-[#596c50]">
        <ArrowLeft size={16} /> Back to resumes
      </Link>
      {error && <div className="mt-5 rounded-lg bg-[#f4e9e6] px-4 py-3 text-sm text-[#92584b]">{error}</div>}
      {!resume && !error && <p className="mt-6 text-sm text-[#77776e]">Loading resume…</p>}
      {resume && (
        <div className="mt-5 space-y-6">
          <ResumeDetailsPanel resume={resume} />
          {["education", "experience", "projects", "certifications"].some((field) => resume.extractedData?.[field]) && (
            <section className="grid gap-4 border-y border-[#e8e6df] py-5 sm:grid-cols-2">
              {["education", "experience", "projects", "certifications"].map((field) => resume.extractedData[field] ? (
                <div key={field}>
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#929187]">{field}</p>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#53564d]">{resume.extractedData[field]}</p>
                </div>
              ) : null)}
            </section>
          )}
          <section>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#929187]">Full extracted text</p>
            <ExtractedTextViewer text={text} status={resume.processingStatus} error={resume.processingError} />
          </section>
        </div>
      )}
    </DashboardLayout>
  );
}
