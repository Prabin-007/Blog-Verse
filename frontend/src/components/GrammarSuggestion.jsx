import { useState } from "react";
import api, { getErrorMessage } from "../utils/api";
import Button from "./Button";
import ErrorMessage from "./ErrorMessage";

function TextColumn({ title, text }) {
  return (
    <section className="min-w-0">
      <h3 className="mb-1.5 text-sm font-semibold">{title}</h3>
      {/* Long posts scroll inside the box; tabIndex lets keyboard users scroll too */}
      <div
        tabIndex={0}
        role="region"
        aria-label={title}
        className="max-h-96 overflow-y-auto rounded-lg border border-line bg-page p-3 font-serif break-words whitespace-pre-wrap text-ink"
      >
        {text}
      </div>
    </section>
  );
}

// Checks `text`, then shows both versions. Nothing changes until the writer accepts.
export default function GrammarSuggestion({ text, onAccept }) {
  const [result, setResult] = useState(null);
  const [isChecking, setIsChecking] = useState(false);
  const [error, setError] = useState("");

  async function checkGrammar() {
    setIsChecking(true);
    setError("");
    setResult(null);
    try {
      const { data } = await api.post("/ai/grammar", { text });
      setResult({ original: text, suggestion: data.suggestion });
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setIsChecking(false);
    }
  }

  function acceptChanges() {
    onAccept(result.suggestion);
    setResult(null);
  }

  // Accepting an answer for older text would erase what was written since
  const isOutdated = result !== null && result.original !== text;
  const hasNoChanges = result !== null && result.original.trim() === result.suggestion;
  const canAccept = result !== null && !isOutdated && !hasNoChanges;

  return (
    <div className="min-w-0">
      <Button variant="outline" onClick={checkGrammar} isBusy={isChecking} busyText="Checking grammar">
        Check grammar
      </Button>

      <div className="mt-3 empty:hidden">
        <ErrorMessage message={error} />
      </div>

      <div role="status" className="text-sm text-muted">
        {isOutdated && (
          <p className="mt-3">
            You changed the text after this check started, so your newer text was kept. Check grammar again to include it.
          </p>
        )}
        {!isOutdated && hasNoChanges && <p className="mt-3">No mistakes found.</p>}
        {canAccept && <p className="mt-3">Compare both versions. Your post stays as it is until you accept.</p>}
      </div>

      {canAccept && (
        <div className="mt-3 rounded-[14px] border border-line bg-surface p-4">
          <div className="grid gap-4 md:grid-cols-2">
            <TextColumn title="Your text" text={result.original} />
            <TextColumn title="Suggestion" text={result.suggestion} />
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button onClick={acceptChanges}>Accept changes</Button>
            <Button variant="quiet" onClick={() => setResult(null)}>
              Discard
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
