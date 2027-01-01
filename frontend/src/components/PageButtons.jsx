import { Link } from "react-router-dom";

const LINK_CLASSES =
  "flex h-10 min-w-10 items-center justify-center rounded-full border px-3 text-sm font-medium";

// First page, last page, and the current page with its neighbours
function getPagesToShow(page, totalPages) {
  const pages = [1, page - 1, page, page + 1, totalPages];
  const pagesInRange = pages.filter((number) => number >= 1 && number <= totalPages);
  return [...new Set(pagesInRange)];
}

export default function PageButtons({ page, totalPages, getPageLink }) {
  if (totalPages <= 1) return null;

  const pagesToShow = getPagesToShow(page, totalPages);

  return (
    <nav aria-label="Pages" className="mt-10 flex flex-wrap items-center justify-center gap-2">
      {page > 1 && (
        <Link to={getPageLink(page - 1)} className={`${LINK_CLASSES} border-field`}>
          Previous
        </Link>
      )}

      {pagesToShow.map((number, index) => {
        const isCurrent = number === page;
        const hasGapBefore = index > 0 && number - pagesToShow[index - 1] > 1;

        return (
          <span key={number} className="flex items-center gap-2">
            {hasGapBefore && <span className="text-muted">…</span>}
            <Link
              to={getPageLink(number)}
              aria-label={`Page ${number}`}
              aria-current={isCurrent ? "page" : undefined}
              className={`${LINK_CLASSES} ${
                isCurrent ? "border-accent bg-accent text-on-accent" : "border-transparent hover:border-field"
              }`}
            >
              {number}
            </Link>
          </span>
        );
      })}

      {page < totalPages && (
        <Link to={getPageLink(page + 1)} className={`${LINK_CLASSES} border-field`}>
          Next
        </Link>
      )}
    </nav>
  );
}
