/** Read failed single-use links without displaying raw provider error text. */
export function hasAuthLinkError(search: string, hash: string): boolean {
  const query = new URLSearchParams(search);
  const fragment = new URLSearchParams(hash.replace(/^#/, ""));
  return [query, fragment].some((params) => params.has("error") || params.has("error_code"));
}