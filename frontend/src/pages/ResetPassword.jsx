import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import AuthPanel from "../components/AuthPanel";
import Button from "../components/Button";
import ErrorMessage from "../components/ErrorMessage";
import FormField from "../components/FormField";
import { useAuth } from "../context/useAuth";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import api, { getErrorMessage } from "../utils/api";

export default function ResetPassword() {
  useDocumentTitle("Choose a new password");
  const { setUser } = useAuth();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const [password, setPassword] = useState("");
  const [isDone, setIsDone] = useState(false);
  const [error, setError] = useState("");
  const [isBusy, setIsBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setIsBusy(true);
    try {
      await api.post("/auth/reset-password", { token, password });
      // The server signs the account out everywhere, and that includes this browser
      setUser(null);
      setIsDone(true);
    } catch (resetError) {
      setError(getErrorMessage(resetError));
    } finally {
      setIsBusy(false);
    }
  }

  if (isDone) {
    return (
      <AuthPanel title="Password changed">
        <p role="status" className="mb-5">
          You can now sign in with your new password.
        </p>
        <Button to="/signin" className="w-full">
          Sign in
        </Button>
      </AuthPanel>
    );
  }

  if (!token) {
    return (
      <AuthPanel title="This reset link is not complete">
        <p className="mb-5">Open the link from the email again, or ask for a new one.</p>
        <Button to="/forgot-password" className="w-full">
          Get a new link
        </Button>
      </AuthPanel>
    );
  }

  return (
    <AuthPanel title="Choose a new password">
      <form onSubmit={handleSubmit} className="space-y-5">
        <FormField
          label="New password"
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          hint="Use 8 characters or more."
          required
        />
        <ErrorMessage message={error} />
        <Button type="submit" isBusy={isBusy} busyText="Changing password" className="w-full">
          Change password
        </Button>
        {error && (
          <Button to="/forgot-password" variant="outline" className="w-full">
            Get a new link
          </Button>
        )}
      </form>
    </AuthPanel>
  );
}
