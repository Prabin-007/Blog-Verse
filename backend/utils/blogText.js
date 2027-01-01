const WORDS_PER_MINUTE = 200;
const MAX_OPENING_LINE_LENGTH = 140;
const MAX_EXCERPT_LENGTH = 200;
// The opening line and excerpt come from the start of the post. Reading only that part keeps
// the patterns below fast: on a full post of odd symbols they blocked the server for seconds.
const MAX_LENGTH_TO_DESCRIBE = 5000;

const removeMarkdown = (markdown) =>
  markdown
    .replace(/```[\s\S]*?(```|$)/g, " ") // code blocks
    .replace(/^#{1,6}([ \t].*)?$/gm, " ") // headings
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ") // images
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1") // links keep their text
    .replace(/^\s*(>|[-*+]|\d+\.)\s+/gm, "") // quote and list markers
    .replace(/[*_`~]/g, "")
    .replace(/\s+/g, " ")
    .trim();

// Cuts at the end of a word and adds "…" when the text is too long
const shorten = (text, maxLength) => {
  if (text.length <= maxLength) return text;
  const cut = text.slice(0, maxLength);
  const lastSpace = cut.lastIndexOf(" ");
  return `${lastSpace > 0 ? cut.slice(0, lastSpace) : cut}…`;
};

const getFirstSentence = (text) => {
  const sentence = text.match(/^.*?[.!?।](?=\s|$)/);
  return sentence ? sentence[0] : text;
};

const countWords = (text) => text.split(/\s+/).filter(Boolean).length;

// The fields of a post that are worked out from its body
const describeBody = (body) => {
  const text = removeMarkdown(body.slice(0, MAX_LENGTH_TO_DESCRIBE));
  const firstSentence = getFirstSentence(text);
  const remainingText = text.slice(firstSentence.length).trim();

  return {
    openingLine: shorten(firstSentence, MAX_OPENING_LINE_LENGTH),
    excerpt: shorten(remainingText, MAX_EXCERPT_LENGTH),
    readingMinutes: Math.max(1, Math.round(countWords(body) / WORDS_PER_MINUTE)),
  };
};

module.exports = { describeBody };
