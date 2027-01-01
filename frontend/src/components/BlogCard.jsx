import { Link } from "react-router-dom";
import { formatCount } from "../utils/format";
import { formatTag } from "../utils/formatTag";
import { isReadHere } from "../utils/readPosts";
import Icon from "./Icon";
import OpeningLineCover from "./OpeningLineCover";

// Used when a photo was saved without its main colour
const NEUTRAL_COLOUR = "#808080";

const CARD_WIDTHS = {
  wide: "@2xl:col-span-4",
  half: "@2xl:col-span-3",
  third: "@2xl:col-span-2",
  full: "@2xl:col-span-6",
};

function getCardStyle(blog, isRead) {
  if (isRead) return undefined;
  if (!blog.coverImage?.url) {
    return { background: "var(--color-surface)", boxShadow: "0 10px 24px -14px rgb(0 0 0 / 0.4)" };
  }

  const photoColour = blog.coverImage.colour || NEUTRAL_COLOUR;
  return {
    background: `color-mix(in srgb, ${photoColour} 13%, var(--color-surface))`,
    boxShadow: `0 10px 24px -14px ${photoColour}`,
  };
}

function getTagAndTime(blog) {
  const readingTime = `${blog.readingMinutes} min`;
  const firstTag = blog.tags[0];
  return firstTag ? `${formatTag(firstTag)}, ${readingTime}` : readingTime;
}

export default function BlogCard({ blog, size = "third" }) {
  // The server only sends isRead to signed-in visitors
  const isRead = blog.isRead ?? isReadHere(blog._id);
  const photoUrl = blog.coverImage?.url;

  return (
    <article
      style={getCardStyle(blog, isRead)}
      className={`group relative flex min-w-0 flex-col overflow-hidden rounded-[14px] border border-line outline-offset-2 outline-ink has-focus-visible:outline-2 ${CARD_WIDTHS[size]}`}
    >
      <div className={`relative h-60 shrink-0 ${size === "full" ? "@2xl:h-72" : ""}`}>
        {photoUrl ? (
          <img
            src={photoUrl}
            alt=""
            loading="lazy"
            className={`h-full w-full object-cover ${isRead ? "opacity-50 saturate-[.35]" : ""}`}
          />
        ) : (
          <OpeningLineCover blog={blog} size={size} isRead={isRead} />
        )}
        {isRead && (
          <span className="absolute top-3 left-3 flex items-center gap-1 rounded-full bg-ink px-2.5 py-0.5 text-xs font-medium text-page">
            <Icon name="check" className="size-3.5" />
            Read
          </span>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-1.5 p-4">
        <h3
          className={`line-clamp-3 text-lg leading-snug wrap-anywhere ${
            isRead ? "font-medium text-muted" : "font-semibold text-ink"
          }`}
        >
          {/* The ::after layer makes the whole card clickable while screen readers hear only the title */}
          <Link to={`/blog/${blog._id}`} className="group-hover:underline after:absolute after:inset-0">
            {blog.title}
          </Link>
        </h3>
        <p className="truncate text-sm text-muted">{blog.createdBy?.fullName || "Unknown author"}</p>

        <div className="mt-auto flex items-center justify-between gap-3 pt-2 text-sm text-muted">
          <span className="min-w-0 truncate">{getTagAndTime(blog)}</span>
          <span className="flex shrink-0 items-center gap-1.5">
            <Icon name="heart" className="size-4" />
            {formatCount(blog.likesCount)}
            <span className="sr-only">likes</span>
          </span>
        </div>
      </div>
    </article>
  );
}
