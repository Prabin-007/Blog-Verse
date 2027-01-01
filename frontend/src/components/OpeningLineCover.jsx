import { getTagPattern } from "../utils/tagPattern";
import CoverPattern from "./CoverPattern";

const BOX_STYLES = {
  dark: {
    background: "linear-gradient(145deg, #4A4A4A, #1F1F1F)",
    color: "#FFFFFF",
    "--pattern-colour": "color-mix(in srgb, var(--color-accent) 50%, white)",
  },
  light: {
    background: "linear-gradient(145deg, #FFFFFF, #DCDCDC)",
    color: "#171717",
    "--pattern-colour": "color-mix(in srgb, var(--color-accent) 60%, black)",
  },
};

// The line limits match the cover height, so the last line is never cut in half
const TEXT_SIZES = {
  wide: "text-xl line-clamp-6 @2xl:text-2xl @2xl:line-clamp-5",
  half: "text-xl line-clamp-6",
  third: "text-xl line-clamp-6 @2xl:text-lg @2xl:line-clamp-7 @5xl:text-xl @5xl:line-clamp-6",
  full: "text-xl line-clamp-6 @2xl:text-3xl @2xl:line-clamp-4",
};

// The cover of a post without a photo: its own first sentence over its tag's pattern
export default function OpeningLineCover({ blog, size = "third", isRead = false }) {
  const { pattern, tone } = getTagPattern(blog.tags[0]);
  // A post that holds only a picture or code has no first sentence
  const text = blog.openingLine || blog.title;

  return (
    <div
      style={isRead ? undefined : BOX_STYLES[tone]}
      // The top padding leaves room for the "Read" badge
      className={`relative flex h-full items-end overflow-hidden px-5 pt-11 pb-5 ${isRead ? "text-muted" : ""}`}
    >
      <CoverPattern name={pattern} isFaint={isRead} />
      <p className={`relative w-full font-serif leading-snug wrap-anywhere ${TEXT_SIZES[size]}`}>{text}</p>
    </div>
  );
}
