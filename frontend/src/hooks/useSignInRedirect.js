import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";

// For actions that need an account. After signing in, the visitor returns to the same page.
export function useSignInRedirect() {
  const { user, isLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // While the user is still loading we cannot know, so the server decides instead
  const mustSignIn = !user && !isLoading;

  function goToSignIn() {
    navigate("/signin", { state: { from: location } });
  }

  return { mustSignIn, goToSignIn };
}
