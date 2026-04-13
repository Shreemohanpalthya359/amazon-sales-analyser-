/**
 * Encode filters to a shareable base64 URL param.
 * Usage: copyShareLink(filters) → copies URL to clipboard
 */
export const copyShareLink = (filters) => {
  const encoded = btoa(JSON.stringify(filters));
  const url = `${window.location.origin}/?filters=${encoded}`;
  navigator.clipboard
    .writeText(url)
    .then(() => console.log("Share link copied:", url))
    .catch(() => {
      const ta = document.createElement("textarea");
      ta.value = url;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    });
  return url;
};

/**
 * Decode filters from URL params on initial load.
 * Returns null if no filters param found.
 */
export const decodeShareFilters = () => {
  try {
    const params = new URLSearchParams(window.location.search);
    const encoded = params.get("filters");
    if (!encoded) return null;
    return JSON.parse(atob(encoded));
  } catch {
    return null;
  }
};
