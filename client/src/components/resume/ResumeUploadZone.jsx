import { FileText, UploadCloud } from "lucide-react";
import { useRef, useState } from "react";

export default function ResumeUploadZone({ onFileSelected, disabled, selectedFile }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  function choose(file) {
    if (file) onFileSelected(file);
  }

  return (
    <div
      onDragEnter={(event) => { event.preventDefault(); setDragging(true); }}
      onDragOver={(event) => event.preventDefault()}
      onDragLeave={() => setDragging(false)}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        if (!disabled) choose(event.dataTransfer.files?.[0]);
      }}
      className={`rounded-xl border border-dashed px-5 py-10 text-center transition-colors ${dragging ? "border-[#75866a] bg-[#eef1eb]" : "border-[#d8d9d0] bg-white"}`}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,application/pdf"
        className="hidden"
        disabled={disabled}
        onChange={(event) => {
          const file = event.currentTarget.files?.[0];
          event.currentTarget.value = "";
          choose(file);
        }}
      />
      <span className="mx-auto grid size-11 place-items-center rounded-full bg-[#eef1eb] text-[#687a5e]">
        {selectedFile ? <FileText size={20} /> : <UploadCloud size={20} />}
      </span>
      {selectedFile ? (
        <div className="mt-4">
          <p className="truncate text-sm font-semibold text-[#30312b]">{selectedFile.name}</p>
          <p className="mt-1 text-xs text-[#8d8c82]">{(selectedFile.size / (1024 * 1024)).toFixed(2)} MB · Ready to upload</p>
        </div>
      ) : (
        <div className="mt-4">
          <p className="text-sm font-medium text-[#30312b]">Step 1: Choose your resume</p>
          <p className="mt-1 text-xs text-[#77776e]">Drag and drop a PDF here, or browse to select one.</p>
        </div>
      )}
      <button
        type="button"
        disabled={disabled}
        onClick={() => inputRef.current?.click()}
        className="mt-4 rounded-md border border-[#dfe4da] bg-white px-4 py-2 text-xs font-semibold text-[#596c50] hover:bg-[#f8f7f3] disabled:opacity-60"
      >
        Choose PDF
      </button>
      <p className="mt-3 text-xs text-[#9a998e]">PDF only · Maximum 10 MB</p>
    </div>
  );
}
