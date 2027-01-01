// Anything that is not a whole number above 0 counts as the first page
export function readPageNumber(searchParams) {
  const page = Number(searchParams.get("page"));
  const isValidPage = Number.isInteger(page) && page > 0;
  return isValidPage ? page : 1;
}

// Gives "?page=2&tag=travel". Empty values and page 1 are left out to keep addresses short.
export function buildQuery({ page = 1, search = "", tag = "" }) {
  const params = new URLSearchParams();
  if (page > 1) params.set("page", page);
  if (search) params.set("search", search);
  if (tag) params.set("tag", tag);

  const query = params.toString();
  return query ? `?${query}` : "";
}
