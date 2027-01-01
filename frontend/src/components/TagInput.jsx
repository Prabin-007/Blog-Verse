import { useId } from "react";
import { formatTag } from "../utils/formatTag";
import { addDraftTags } from "../utils/tags";
import Icon from "./Icon";

// `value` is { tags, draft, error }. The form holds it, so a tag that was typed
// but not yet added is still included when the writer presses Publish.
export default function TagInput({ value, onChange }) {
  const inputId = useId();
  const hintId = `${inputId}-hint`;
  const errorId = `${inputId}-error`;

  function handleTyping(event) {
    const newValue = { ...value, draft: event.target.value, error: "" };
    const hasComma = newValue.draft.includes(",");
    onChange(hasComma ? addDraftTags(newValue) : newValue);
  }

  function handleKeyDown(event) {
    // While composing, for example in Japanese, Enter picks a word
    if (event.key !== "Enter" || event.nativeEvent.isComposing) return;

    event.preventDefault();
    onChange(addDraftTags(value));
  }

  function removeTag(tagToRemove) {
    const tags = value.tags.filter((tag) => tag !== tagToRemove);
    onChange({ ...value, tags, error: "" });
  }

  return (
    <div className="min-w-0">
      <label htmlFor={inputId} className="mb-1.5 block text-sm font-semibold">
        Tags
      </label>

      {value.tags.length > 0 && (
        <ul className="mb-2 flex flex-wrap gap-2">
          {value.tags.map((tag) => (
            <li key={tag} className="flex max-w-full items-center rounded-full border border-field py-1 pr-1 pl-3 text-sm">
              <span className="truncate">{formatTag(tag)}</span>
              <button
                type="button"
                onClick={() => removeTag(tag)}
                aria-label={`Remove tag ${tag}`}
                className="ml-1 grid size-6 shrink-0 place-items-center rounded-full text-muted hover:text-ink"
              >
                <Icon name="close" className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <input
        id={inputId}
        value={value.draft}
        onChange={handleTyping}
        onKeyDown={handleKeyDown}
        autoComplete="off"
        aria-invalid={Boolean(value.error)}
        aria-describedby={value.error ? `${hintId} ${errorId}` : hintId}
        className="w-full rounded-lg border border-field bg-surface px-3 py-2.5 text-base text-ink"
      />
      <p id={hintId} className="mt-1.5 text-sm text-muted">
        Up to 5. Press Enter or type a comma after each one.
      </p>
      {value.error && (
        <p id={errorId} role="alert" className="mt-1.5 text-sm text-danger">
          {value.error}
        </p>
      )}
    </div>
  );
}
