import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

// Connects the typography plugin to the theme, so light and dark both work
const PROSE_COLOURS = {
  "--tw-prose-body": "var(--color-ink)",
  "--tw-prose-headings": "var(--color-ink)",
  "--tw-prose-lead": "var(--color-muted)",
  "--tw-prose-links": "var(--color-accent)",
  "--tw-prose-bold": "var(--color-ink)",
  "--tw-prose-counters": "var(--color-muted)",
  "--tw-prose-bullets": "var(--color-muted)",
  "--tw-prose-hr": "var(--color-line)",
  "--tw-prose-quotes": "var(--color-ink)",
  "--tw-prose-quote-borders": "var(--color-accent)",
  "--tw-prose-captions": "var(--color-muted)",
  "--tw-prose-code": "var(--color-ink)",
  "--tw-prose-pre-code": "var(--color-ink)",
  "--tw-prose-pre-bg": "var(--color-surface)",
  "--tw-prose-th-borders": "var(--color-field)",
  "--tw-prose-td-borders": "var(--color-line)",
};

function MarkdownLink({ href, id, className, children }) {
  // Footnote links jump within the page, so a new tab would break them
  if (href?.startsWith("#")) {
    return (
      <a href={href} id={id} className={className}>
        {children}
      </a>
    );
  }
  return (
    <a href={href} target="_blank" rel="noopener noreferrer nofollow">
      {children}
    </a>
  );
}

function MarkdownImage({ src, alt }) {
  return <img src={src} alt={alt ?? ""} loading="lazy" className="max-w-full rounded-lg" />;
}

// Wide tables scroll inside their own box instead of widening the page
function MarkdownTable({ children }) {
  return (
    <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Table">
      <table>{children}</table>
    </div>
  );
}

// The page title is the only h1, so every heading in the text moves one level down
const MARKDOWN_ELEMENTS = {
  h1: "h2",
  h2: "h3",
  h3: "h4",
  h4: "h5",
  h5: "h6",
  a: MarkdownLink,
  img: MarkdownImage,
  table: MarkdownTable,
};

export default function MarkdownView({ children }) {
  return (
    <div
      style={PROSE_COLOURS}
      className="prose prose-lg max-w-none min-w-0 break-words font-serif prose-headings:font-sans prose-code:before:content-none prose-code:after:content-none prose-pre:border prose-pre:border-line"
    >
      <Markdown remarkPlugins={[remarkGfm]} components={MARKDOWN_ELEMENTS}>
        {children}
      </Markdown>
    </div>
  );
}
