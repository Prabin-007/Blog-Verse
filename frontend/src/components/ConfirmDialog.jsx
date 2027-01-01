import { useEffect, useId, useRef } from "react";
import Button from "./Button";
import ErrorMessage from "./ErrorMessage";

export default function ConfirmDialog({
  isOpen,
  title,
  message,
  confirmLabel,
  isBusy = false,
  error,
  onConfirm,
  onCancel,
}) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const messageId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    // showModal keeps keyboard focus inside the dialog, which the `open` attribute does not
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  // Runs when Escape is pressed
  function handleCancelEvent(event) {
    event.preventDefault();
    if (!isBusy) onCancel();
  }

  // Some browsers close the dialog on a second Escape whatever we do, so tell the parent
  function handleCloseEvent() {
    if (isOpen) onCancel();
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={messageId}
      onCancel={handleCancelEvent}
      onClose={handleCloseEvent}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-[14px] border border-line bg-surface p-6 text-ink backdrop:bg-black/60"
    >
      <h2 id={titleId} className="text-lg font-semibold break-words">
        {title}
      </h2>
      <p id={messageId} className="mt-2 mb-5 break-words text-muted">
        {message}
      </p>
      <ErrorMessage message={error} />
      <div className="mt-5 flex flex-wrap justify-end gap-3">
        <Button variant="outline" onClick={onCancel} disabled={isBusy}>
          Cancel
        </Button>
        <Button variant="danger" onClick={onConfirm} isBusy={isBusy}>
          {confirmLabel}
        </Button>
      </div>
    </dialog>
  );
}
