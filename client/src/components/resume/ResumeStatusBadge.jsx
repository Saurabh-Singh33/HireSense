const labels = {
  uploaded: "Uploaded",
  processing: "Processing",
  completed: "Completed",
  failed: "Failed"
};

export default function ResumeStatusBadge({ status }) {
  const styles = {
    uploaded: "bg-[#f0efe9] text-[#77776e]",
    processing: "bg-[#f1f0e8] text-[#7a7557]",
    completed: "bg-[#eef1eb] text-[#596c50]",
    failed: "bg-[#f4e9e6] text-[#92584b]"
  };
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${styles[status] || styles.uploaded}`}>
      {labels[status] || "Uploaded"}
    </span>
  );
}
