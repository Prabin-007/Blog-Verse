import { useState } from "react";
import { Link } from "react-router-dom";
import AuthPanel from "../components/AuthPanel";
import Button from "../components/Button";
import ErrorMessage from "../components/ErrorMessage";
import FormField from "../components/FormField";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import api, { getErrorMessage } from "../utils/api";

export default function ForgotPassword() {
  useDocumentTitle("Reset your password");
  const [email, setEmail] = useState("");
  const [isSent, setIsSent] = useState(false);
  const [error, setError] = useState("");
  const [isBusy, setIsBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setIsSent(false);
    setIsBusy(true);
    try {
      await api.post("/auth/forgot-password", { email });
      setIsSent(true);
    } catch (sendError) {
      setError(getErrorMessage(sendError));
    } finally {
      setIsBusy(false);
    }
  }

  return (
    <AuthPanel title="Reset your password">
      <form onSubmit={handleSubmit} className="space-y-5">
        <FormField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          hint="We will email you a link to choose a new password."
          required
        />
        <ErrorMessage message={error} />
        {/* Never says whether the account exists, so nobody can look up who has one */}
        <p role="status" className={isSent ? "text-sm" : "sr-only"}>
          {isSent &&
            "If that email has an account, a reset link is on its way. It works for 30 minutes."}
        </p>
        <Button type="submit" isBusy={isBusy} busyText="Sending reset link" className="w-full">
          Send reset link
        </Button>
      </form>

      <p className="mt-6 text-sm">
        <Link to="/signin" className="inline-block py-1 underline underline-offset-4">
          Back to sign in
        </Link>
      </p>
    </AuthPanel>
  );
}
