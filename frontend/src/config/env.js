const DEFAULT_API_URL = "http://localhost:5000/api";

/**
 * Returns the configured API base URL without trailing slashes.
 * @param {Record<string, string | undefined>} env
 * @returns {string}
 */
export const getApiBaseUrl = (env = import.meta.env) => {
  const raw = env?.VITE_API_URL;
  if (typeof raw !== "string" || !raw.trim()) {
    return DEFAULT_API_URL;
  }

  return raw.trim().replace(/\/+$/, "");
};
