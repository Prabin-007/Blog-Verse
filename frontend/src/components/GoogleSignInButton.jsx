import { useState } from "react";
import { GoogleLogin, GoogleOAuthProvider } from "@react-oauth/google";
import { useAuth } from "../context/useAuth";
import { useTheme } from "../context/useTheme";
import api, { getErrorMessage } from "../utils/api";
import ErrorMessage from "./ErrorMessage";

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

// The page around this button moves on by itself as soon as there is a user
export default function GoogleSignInButton() {
  const { setUser } = useAuth();
  const { theme } = useTheme();
  const [error, setError] = useState("");

  if (!GOOGLE_CLIENT_ID) return null;

  async function handleSuccess({ credential }) {
    setError("");
    try {
      const response = await api.post("/auth/google", { credential });
      setUser(response.data.user);
    } catch (signInError) {
      setError(getErrorMessage(signInError));
    }
  }

  function handleError() {
    setError("Google sign-in did not finish. Try again.");
  }

  return (
    <div className="mt-6 border-t border-line pt-6">
      <p className="mb-3 text-center text-sm text-muted">Or use your Google account</p>
      {/* The iframe from Google needs the light scheme, or it gets a white box in the dark theme */}
      <div className="flex min-h-11 justify-center [color-scheme:light]">
        <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
          <GoogleLogin
            onSuccess={handleSuccess}
            onError={handleError}
            text="continue_with"
            shape="pill"
            theme={theme === "dark" ? "filled_black" : "outline"}
          />
        </GoogleOAuthProvider>
      </div>
      <div className="mt-3">
        <ErrorMessage message={error} />
      </div>
    </div>
  );
}
