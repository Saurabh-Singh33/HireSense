import { AlertCircle, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../../components/layout/DashboardLayout.jsx";
import ResumeUploadZone from "../../components/resume/ResumeUploadZone.jsx";
import ResumeStatusBadge from "../../components/resume/ResumeStatusBadge.jsx";
import resumeService from "../../services/resumeService.js";

export default function ResumeUpload() {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  function selectFile(selected) {
    setError("");
    setNotice("");
    if (!selected) return;
    if (selected.type && selected.type !== "application/pdf") {
      setError("Only PDF files are accepted.");
      return;
    }
    if (!selected.name.toLowerCase().endsWith(".pdf")) {
      setError("Only PDF files are accepted.");
      return;
    }
    if (selected.size === 0) {
      setError("The selected PDF is empty.");
      return;
    }
    if (selected.size > 10 * 1024 * 1024) {
      setError("The PDF exceeds the 10 MB size limit.");
      return;
    }
    setFile(selected);
  }

  async function handleUpload() {
    if (!file || uploading) return;
    setUploading(true);
    setProgress(0);
    setError("");
    setNotice("");
    try {
      const resume = await resumeService.upload(file, (event) => {
        if (event.total) setProgress(Math.round((event.loaded * 100) / event.total));
      });
      setNotice(resume.processingStatus === "completed"
        ? "Resume uploaded and text extraction completed."
        : "Resume uploaded, but processing did not complete.");
      setProgress(100);
    } catch (uploadError) {
      setError(uploadError.response?.data?.message || "The resume could not be uploaded.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <DashboardLayout>
      <div className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#75866a]">Candidate workspace</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] text-[#24251f]">Upload a resume</h1>
        <p className="mt-2 text-sm leading-6 text-[#77776e]">Add a PDF resume for text extraction and secure storage.</p>

        <div className="mt-8">
          <ResumeUploadZone onFileSelected={selectFile} disabled={uploading} selectedFile={file} />
          {uploading && (
            <div className="mt-5">
              <div className="flex items-center justify-between text-xs text-[#77776e]">
                <span>Uploading and processing</span><span>{progress}%</span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#e8e6df]">
                <div className="h-full rounded-full bg-[#75866a] transition-[width]" style={{ width: `${progress}%` }} />
              </div>
            </div>
          )}
          {error && <div className="mt-5 flex items-start gap-2 rounded-lg bg-[#f4e9e6] px-4 py-3 text-sm text-[#92584b]"><AlertCircle size={17} className="mt-0.5 shrink-0" />{error}</div>}
          {notice && <div className="mt-5 flex items-start gap-2 rounded-lg bg-[#eef1eb] px-4 py-3 text-sm text-[#596c50]"><CheckCircle2 size={17} className="mt-0.5 shrink-0" />{notice}</div>}
          <div className="mt-5 flex flex-wrap gap-3">
            <p className="w-full text-xs font-semibold text-[#77776e]">Step 2: Upload the selected PDF</p>
            <button type="button" onClick={handleUpload} disabled={!file || uploading} className="rounded-md bg-[#75866a] px-4 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50">
              {uploading ? "Uploading and processing…" : "Upload selected PDF"}
            </button>
            {!file && !uploading && <p className="self-center text-xs text-[#8d8c82]">Choose or drop a PDF above to continue.</p>}
            {notice && <button type="button" onClick={() => navigate("/candidate/resumes")} className="rounded-md border border-[#dfe4da] px-4 py-2.5 text-sm font-semibold text-[#596c50]">View resumes</button>}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
