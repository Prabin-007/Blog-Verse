const MAX_TAGS = 5;
const MAX_TAG_LENGTH = 24;

export const EMPTY_TAG_FIELD = { tags: [], draft: "", error: "" };

// Matches how the server cleans tags, so the writer sees exactly what will be saved
function cleanTag(text) {
  return text.trim().replace(/\s+/g, " ").toLowerCase();
}

// Moves the typed draft into the list of tags.
// If that is not possible, the draft stays in the box so the writer can correct it.
export function addDraftTags(tagField) {
  const newTags = tagField.draft.split(",").map(cleanTag).filter(Boolean);
  const tags = [...new Set([...tagField.tags, ...newTags])];

  if (newTags.some((tag) => tag.length > MAX_TAG_LENGTH)) {
    return { ...tagField, error: `Keep each tag to ${MAX_TAG_LENGTH} characters or fewer.` };
  }
  if (tags.length > MAX_TAGS) {
    return { ...tagField, error: `Use up to ${MAX_TAGS} tags. Remove one to add another.` };
  }
  return { tags, draft: "", error: "" };
}
