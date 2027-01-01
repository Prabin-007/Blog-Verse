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

export default function SignUp() {
  useDocumentTitle("Create account");
  const { user, setUser } = useAuth();
  const location = useLocation();
  const [values, setValues] = useState({ fullName: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [isBusy, setIsBusy] = useState(false);

  // Covers both a new account, which is signed in at once, and someone signed in already
  if (user) return <Navigate to={location.state?.from ?? "/"} replace />;

  function handleChange(event) {
    setValues({ ...values, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setIsBusy(true);
    try {
      const response = await api.post("/auth/signup", values);
      setUser(response.data.user);
    } catch (signUpError) {
      setError(getErrorMessage(signUpError));
      setIsBusy(false);
    }
  }

  return (
    <AuthPanel title="Create account">
      <form onSubmit={handleSubmit} className="space-y-5">
        <FormField
          label="Full name"
          name="fullName"
          autoComplete="name"
          maxLength={60}
          value={values.fullName}
          onChange={handleChange}
          hint="Shown next to your posts and comments."
          required
        />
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
          autoComplete="new-password"
          minLength={8}
          value={values.password}
          onChange={handleChange}
          hint="Use 8 characters or more."
          required
        />
        <ErrorMessage message={error} />
        <Button type="submit" isBusy={isBusy} busyText="Creating account" className="w-full">
          Create account
        </Button>
      </form>

      <GoogleSignInButton />

      <p className="mt-6 text-sm text-muted">
        Already have an account?{" "}
        <Link
          to="/signin"
          state={location.state}
          className="inline-block py-1 font-semibold text-ink underline underline-offset-4"
        >
          Sign in
        </Link>
      </p>
    </AuthPanel>
  );
}
