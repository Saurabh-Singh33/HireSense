export default function ExtractedTextViewer({ text, status, error }) {
  if (status === "failed") {
    return (
      <div className="rounded-lg border border-[#e8d8d2] bg-[#fbf7f5] px-4 py-5 text-sm text-[#92584b]">
        Text extraction was unsuccessful. {error || "The resume could not be processed."}
      </div>
    );
  }
  if (!text) {
    return <div className="rounded-lg bg-[#f0efe9] px-4 py-5 text-sm text-[#77776e]">Extracted text is not available yet.</div>;
  }
  return (
    <pre className="max-h-[520px] overflow-auto whitespace-pre-wrap rounded-xl border border-[#e8e6df] bg-[#fbfaf7] p-5 text-sm leading-7 text-[#53564d]">
      {text}
    </pre>
  );
}
