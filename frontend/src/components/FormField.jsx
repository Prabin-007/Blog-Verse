import { useId } from "react";

export default function FormField({
  label,
  name,
  value,
  onChange,
  error,
  hint,
  type = "text",
  multiline = false,
  rows = 4,
  className = "",
  ...inputProps
}) {
  const fieldId = useId();
  const hintId = `${fieldId}-hint`;
  const errorId = `${fieldId}-error`;

  const describedBy = [];
  if (hint) describedBy.push(hintId);
  if (error) describedBy.push(errorId);

  const sharedProps = {
    id: fieldId,
    name,
    value,
    onChange,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": describedBy.join(" ") || undefined,
    // 16px text on phones, because iOS zooms the page into smaller fields
    className: `w-full min-w-0 rounded-lg border bg-surface px-3 py-2.5 text-base text-ink placeholder:text-muted ${
      error ? "border-danger" : "border-field"
    } ${className}`,
    ...inputProps,
  };

  return (
    <div className="min-w-0">
      <label htmlFor={fieldId} className="mb-1.5 block text-sm font-semibold">
        {label}
      </label>
      {multiline ? <textarea rows={rows} {...sharedProps} /> : <input type={type} {...sharedProps} />}
      {hint && (
        <p id={hintId} className="mt-1.5 text-sm text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="mt-1.5 text-sm break-words text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
