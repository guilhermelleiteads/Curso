export function apiUrl(path) {
  const baseUrl = (process.env.REACT_APP_API_URL || "").trim().replace(/\/$/, "");
  return `${baseUrl}${path}`;
}
