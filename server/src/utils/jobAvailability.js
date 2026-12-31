export function availableJobFilter(now = new Date()) {
  return {
    status: "published",
    $or: [
      { applicationDeadline: null },
      { applicationDeadline: { $gt: now } }
    ]
  };
}
