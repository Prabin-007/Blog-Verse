import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { getErrorMessage } from "../utils/api";
import ErrorMessage from "./ErrorMessage";

const ITEM_CLASSES =
  "block w-full rounded-lg px-3 py-2.5 text-left text-sm font-medium hover:bg-ink/5 disabled:opacity-60";

// Used in the avatar menu on wide screens and in the mobile menu on phones
export default function AccountLinks({ onClose }) {
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [error, setError] = useState("");

  async function handleSignOut() {
    setError("");
    setIsSigningOut(true);
    // Leave first: signing out on a protected page would send the visitor to the sign-in page
    navigate("/");
    try {
      await signOut();
      onClose();
    } catch (signOutError) {
      setError(getErrorMessage(signOutError));
      setIsSigningOut(false);
    }
  }

  return (
    <ul>
      <li>
        <Link to="/dashboard?tab=posts" onClick={onClose} className={ITEM_CLASSES}>
          My posts
        </Link>
      </li>
      <li>
        <Link to="/dashboard?tab=saved" onClick={onClose} className={ITEM_CLASSES}>
          Saved
        </Link>
      </li>
      <li>
        <Link to="/settings/profile" onClick={onClose} className={ITEM_CLASSES}>
          Edit profile
        </Link>
      </li>
      <li>
        <button
          type="button"
          onClick={handleSignOut}
          disabled={isSigningOut}
          className={ITEM_CLASSES}
        >
          {isSigningOut ? "Signing out" : "Sign out"}
        </button>
        <div className="px-3">
          <ErrorMessage message={error} />
        </div>
      </li>
    </ul>
  );
}
