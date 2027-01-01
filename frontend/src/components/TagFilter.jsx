import { Link } from "react-router-dom";
import { formatTag } from "../utils/formatTag";
import { buildQuery } from "../utils/pageLinks";

const PILL_CLASSES = "flex min-h-9 max-w-full items-center rounded-full border px-4 py-1 text-sm font-medium";

const getPillClasses = (isSelected) =>
  `${PILL_CLASSES} ${isSelected ? "border-accent bg-accent text-on-accent" : "border-field hover:bg-surface"}`;

export default function TagFilter({ tags, selectedTag, search }) {
  // A less common tag can be opened from a link, and it must still show as selected
  const isMissing = selectedTag && !tags.includes(selectedTag);
  const shownTags = isMissing ? [selectedTag, ...tags] : tags;

  if (shownTags.length === 0) return null;

  return (
    <nav aria-label="Filter by tag">
      <ul className="flex flex-wrap gap-2">
        <li>
          <Link
            to={`/${buildQuery({ search })}`}
            aria-current={selectedTag ? undefined : "true"}
            className={getPillClasses(!selectedTag)}
          >
            All
          </Link>
        </li>
        {shownTags.map((tag) => (
          <li key={tag} className="min-w-0">
            <Link
              to={`/${buildQuery({ search, tag })}`}
              aria-current={tag === selectedTag ? "true" : undefined}
              className={getPillClasses(tag === selectedTag)}
            >
              <span className="wrap-anywhere">{formatTag(tag)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
