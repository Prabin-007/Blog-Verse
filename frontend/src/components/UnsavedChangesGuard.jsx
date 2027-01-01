import { useEffect } from "react";
import { useBlocker } from "react-router-dom";
import ConfirmDialog from "./ConfirmDialog";

// Asks before the visitor leaves a form with unsaved work
export default function UnsavedChangesGuard({ hasUnsavedChanges }) {
  // Links inside the site
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      hasUnsavedChanges && currentLocation.pathname !== nextLocation.pathname,
  );

  // Closing or reloading the tab. Here the browser shows its own message.
  useEffect(() => {
    if (!hasUnsavedChanges) return;

    function askBeforeLeaving(event) {
      event.preventDefault();
    }

    window.addEventListener("beforeunload", askBeforeLeaving);
    return () => window.removeEventListener("beforeunload", askBeforeLeaving);
  }, [hasUnsavedChanges]);

  return (
    <ConfirmDialog
      isOpen={blocker.state === "blocked"}
      title="Leave without saving?"
      message="Your changes on this page will be lost."
      confirmLabel="Leave page"
      onConfirm={() => blocker.proceed()}
      onCancel={() => blocker.reset?.()}
    />
  );
}
