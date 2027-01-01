import { Link } from "react-router-dom";
import { formatDate } from "../utils/format";
import { formatTag } from "../utils/formatTag";
import Avatar from "./Avatar";

export default function PostHeader({ blog }) {
  const { title, createdBy, createdAt, readingMinutes, tags, coverImage } = blog;

  return (
    <header className="min-w-0">
      <h1 className="text-3xl leading-tight font-bold break-words text-ink sm:text-4xl">{title}</h1>

      <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted">
        <Link
          to={`/author/${createdBy._id}`}
          className="flex min-h-7 max-w-full min-w-0 items-center gap-2 font-semibold text-ink hover:underline"
        >
          <Avatar name={createdBy.fullName} url={createdBy.avatar?.url} size="small" />
          <span className="min-w-0 break-words">{createdBy.fullName}</span>
        </Link>
        <time dateTime={createdAt}>{formatDate(createdAt)}</time>
        <span>{readingMinutes} min read</span>
      </div>

      {tags.length > 0 && (
        <ul aria-label="Tags" className="mt-4 flex flex-wrap gap-2">
          {tags.map((tag) => (
            <li key={tag} className="max-w-full">
              <Link
                to={`/?tag=${encodeURIComponent(tag)}`}
                className="block truncate rounded-full border border-field px-3 py-1 text-sm text-ink hover:border-ink"
              >
                {formatTag(tag)}
              </Link>
            </li>
          ))}
        </ul>
      )}

      {coverImage?.url && (
        <img
          src={coverImage.url}
          alt={`Cover of ${title}`}
          className="mt-8 max-h-[32rem] w-full rounded-[14px] object-cover"
        />
      )}
    </header>
  );
}
