export function escapeRegex(value, maxLength) {
  return String(value).slice(0, maxLength).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
