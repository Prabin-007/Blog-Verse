import { useState } from "react";
import { useSignInRedirect } from "../hooks/useSignInRedirect";
import api, { getErrorMessage } from "../utils/api";
import Button from "./Button";
import ErrorMessage from "./ErrorMessage";
import Icon from "./Icon";

export default function PostSummary({ blogId, savedSummary }) {
  const { mustSignIn, goToSignIn } = useSignInRedirect();
  const [summary, setSummary] = useState(savedSummary ?? "");
  const [isSummarising, setIsSummarising] = useState(false);
  const [error, setError] = useState("");

  async function summarise() {
    if (mustSignIn) return goToSignIn();

    setIsSummarising(true);
    setError("");
    try {
      const { data } = await api.post(`/ai/summary/${blogId}`);
      setSummary(data.summary);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setIsSummarising(false);
    }
  }

  return (
    <section aria-labelledby="summary-heading" className="min-w-0 rounded-[14px] border border-line bg-surface p-4 sm:p-5">
      <h2 id="summary-heading" className="flex items-center gap-2 font-semibold text-ink">
        <Icon name="sparkle" className="size-5 shrink-0" />
        Summary
      </h2>

      <div role="status">
        {summary && (
          <>
            <p className="mt-2 break-words whitespace-pre-line text-ink">{summary}</p>
            <p className="mt-2 text-sm text-muted">Written by AI, so it may contain mistakes.</p>
          </>
        )}
      </div>

      {!summary && (
        <div className="mt-2 grid justify-items-start gap-3">
          <p className="text-sm text-muted">Get the main points in a few sentences, written by AI.</p>
          <Button variant="outline" onClick={summarise} isBusy={isSummarising} busyText="Summarising">
            Summarise
          </Button>
          <ErrorMessage message={error} />
        </div>
      )}
    </section>
  );
}
