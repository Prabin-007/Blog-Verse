import FormField from "./FormField";
import MarkdownView from "./MarkdownView";

const VIEWS = [
  { name: "write", label: "Write" },
  { name: "preview", label: "Preview" },
];

const FORMATTING_HINT = "Formatting: ## heading, **bold**, *italic*, - list, > quote, [link text](https://address)";

function ViewButton({ label, isSelected, onClick }) {
  const selectedStyle = isSelected ? "border-accent text-ink" : "border-transparent text-muted hover:text-ink";

  return (
    <button
      type="button"
      aria-pressed={isSelected}
      onClick={onClick}
      className={`min-h-10 border-b-2 px-3 text-sm font-medium ${selectedStyle}`}
    >
      {label}
    </button>
  );
}

// The Markdown text of a post, with a view that shows how it will look
export default function BodyEditor({ value, onChange, error, view, onViewChange }) {
  const isPreview = view === "preview";

  return (
    <div className="min-w-0">
      <div role="group" aria-label="Editor view" className="mb-4 flex border-b border-line">
        {VIEWS.map(({ name, label }) => (
          <ViewButton key={name} label={label} isSelected={view === name} onClick={() => onViewChange(name)} />
        ))}
      </div>

      {/* Hidden instead of removed, so undo and the scroll position survive a preview */}
      <div hidden={isPreview}>
        <FormField
          label="Your post"
          name="body"
          value={value}
          onChange={onChange}
          error={error}
          hint={FORMATTING_HINT}
          multiline
          rows={18}
        />
      </div>

      {isPreview && value.trim() && <MarkdownView>{value}</MarkdownView>}
      {isPreview && !value.trim() && <p className="py-8 text-muted">Nothing to preview yet. Write something first.</p>}
    </div>
  );
}
