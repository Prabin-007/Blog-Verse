import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import AuthPanel from "../components/AuthPanel";
import Button from "../components/Button";
import ErrorMessage from "../components/ErrorMessage";
import FormField from "../components/FormField";
import GoogleSignInButton from "../components/GoogleSignInButton";
import { useAuth } from "../context/useAuth";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import api, { getErrorMessage } from "../utils/api";

export default function SignIn() {
  useDocumentTitle("Sign in");
  const { user, setUser } = useAuth();
  const location = useLocation();
  const [values, setValues] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [isBusy, setIsBusy] = useState(false);

  // Covers both a fresh sign-in and someone who was signed in already
  if (user) return <Navigate to={location.state?.from ?? "/"} replace />;

  function handleChange(event) {
    setValues({ ...values, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setIsBusy(true);
    try {
      const response = await api.post("/auth/signin", values);
      setUser(response.data.user);
    } catch (signInError) {
      setError(getErrorMessage(signInError));
      setIsBusy(false);
    }
  }

  return (
    <AuthPanel title="Sign in">
      <form onSubmit={handleSubmit} className="space-y-5">
        <FormField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          value={values.email}
          onChange={handleChange}
          required
        />
        <FormField
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          value={values.password}
          onChange={handleChange}
          required
        />
        <ErrorMessage message={error} />
        <Button type="submit" isBusy={isBusy} busyText="Signing in" className="w-full">
          Sign in
        </Button>
      </form>

      <p className="mt-4 text-sm">
        <Link to="/forgot-password" className="inline-block py-1 underline underline-offset-4">
          Forgot your password?
        </Link>
      </p>

      <GoogleSignInButton />

      <p className="mt-6 text-sm text-muted">
        New to Blog Verse?{" "}
        <Link
          to="/signup"
          state={location.state}
          className="inline-block py-1 font-semibold text-ink underline underline-offset-4"
        >
          Create account
        </Link>
      </p>
    </AuthPanel>
  );
}
