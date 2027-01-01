import { useId } from "react";
import Button from "./Button";

// `children` shows the current image, because a cover and a profile photo look different
export default function ImagePicker({ label, chooseText, error, onChoose, onRemove, children }) {
  const inputId = useId();
  const hintId = `${inputId}-hint`;
  const errorId = `${inputId}-error`;

  function handleChange(event) {
    const [file] = event.target.files;
    // Without this, choosing the same file again after removing it does nothing
    event.target.value = "";
    if (file) onChoose(file);
  }

  return (
    <div role="group" aria-label={label} className="min-w-0">
      <p className="mb-1.5 text-sm font-semibold">{label}</p>
      {children}

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <input
          id={inputId}
          type="file"
          accept="image/jpeg,image/png,image/gif,image/webp"
          onChange={handleChange}
          aria-describedby={error ? `${hintId} ${errorId}` : hintId}
          className="peer sr-only"
        />
        <label
          htmlFor={inputId}
          className="inline-flex min-h-10 cursor-pointer items-center rounded-full border border-field px-5 text-sm font-semibold text-ink hover:bg-ink/5 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink"
        >
          {chooseText}
        </label>
        {onRemove && (
          <Button variant="quiet" onClick={onRemove}>
            Remove image
          </Button>
        )}
      </div>

      <p id={hintId} className="mt-1.5 text-sm text-muted">
        JPG, PNG, GIF or WebP, up to 4 MB.
      </p>
      {error && (
        <p id={errorId} role="alert" className="mt-1.5 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
