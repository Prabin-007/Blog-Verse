const PATTERNS = ["stacks", "branches", "rings", "waves", "grid", "dots"];
const DEFAULT_PATTERN = { pattern: "stacks", tone: "dark" };

// Turns a tag into a number. The same tag always gives the same number.
function getTagNumber(tagName) {
  let total = 0;
  for (const letter of tagName) {
    total = (total * 31 + letter.codePointAt(0)) % 100_000;
  }
  return total;
}

// Writers can invent tags, so the look is worked out from the name instead of a fixed list
export function getTagPattern(tagName) {
  if (!tagName) return DEFAULT_PATTERN;

  const tagNumber = getTagNumber(tagName);
  const pattern = PATTERNS[tagNumber % PATTERNS.length];
  const isEvenRound = Math.floor(tagNumber / PATTERNS.length) % 2 === 0;
  return { pattern, tone: isEvenRound ? "dark" : "light" };
}
