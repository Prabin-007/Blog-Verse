import { Link } from "react-router-dom";
import { getDarkShade, getReadableAccent } from "../utils/colour";
import { isReadHere } from "../utils/readPosts";
import { getTagPattern } from "../utils/tagPattern";
import Avatar from "./Avatar";
import Button from "./Button";
import CoverPattern from "./CoverPattern";
import Icon from "./Icon";

function getPanelStyle(coverImage, accentColour) {
  // This panel is dark in both themes, so it always needs the accent made for dark backgrounds
  const { accent, onAccent } = getReadableAccent(accentColour, "dark");
  const background = coverImage?.url
    ? getDarkShade(coverImage.colour)
    : "linear-gradient(145deg, #4A4A4A, #1F1F1F)";

  return { background, "--color-accent": accent, "--color-on-accent": onAccent };
}

// The header of Home: the newest post's first sentence, set large
export default function FeaturedPost({ blog, accentColour }) {
  const { _id, title, openingLine, readingMinutes, coverImage, createdBy, tags } = blog;
  const isRead = blog.isRead ?? isReadHere(_id);
  const postLink = `/blog/${_id}`;
  const photoUrl = coverImage?.url;

  return (
    <section
      aria-label="Newest post"
      className={`grid overflow-hidden rounded-[14px] ${photoUrl ? "md:grid-cols-2" : ""}`}
    >
      <div
        style={getPanelStyle(coverImage, accentColour)}
        className="relative flex min-w-0 flex-col justify-center gap-5 overflow-hidden px-5 py-9 text-white sm:px-10 md:min-h-100"
      >
        {!photoUrl && <CoverPattern name={getTagPattern(tags[0]).pattern} />}

        {openingLine && (
          <p className="relative max-w-3xl font-serif text-[1.8rem] leading-tight wrap-anywhere lg:text-[2.05rem]">
            {openingLine}
          </p>
        )}
        <h2 className="relative max-w-3xl text-lg font-semibold wrap-anywhere">
          <Link to={postLink} className="hover:underline">
            {title}
          </Link>
        </h2>

        <div className="relative">
          <Button to={postLink}>Keep reading</Button>
        </div>

        <div className="relative flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
          {createdBy && (
            <Link to={`/author/${createdBy._id}`} className="flex min-w-0 items-center gap-2 hover:underline">
              <Avatar name={createdBy.fullName} url={createdBy.avatar?.url} />
              <span className="truncate">{createdBy.fullName}</span>
            </Link>
          )}
          <span>{readingMinutes} min</span>
          {isRead && (
            <span className="flex items-center gap-1">
              <Icon name="check" className="size-4" />
              Read
            </span>
          )}
        </div>
      </div>

      {photoUrl && (
        // The text decides the height on wide screens, so the photo is taken out of the flow
        <div className="relative min-h-60">
          <img src={photoUrl} alt="" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover" />
        </div>
      )}
    </section>
  );
}
