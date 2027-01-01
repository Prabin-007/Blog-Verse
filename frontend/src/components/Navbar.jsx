import { useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { useTheme } from "../context/useTheme";
import AccountLinks from "./AccountLinks";
import AccountMenu from "./AccountMenu";
import Button from "./Button";
import Icon from "./Icon";
import SearchForm from "./SearchForm";

const ICON_BUTTON_CLASSES =
  "flex size-10 shrink-0 items-center justify-center rounded-full hover:bg-ink/5";

export default function Navbar() {
  const { user, isLoading } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuButtonRef = useRef(null);

  // Until the server answers we do not know which of the two sets of links is right
  const isSignedOut = !isLoading && !user;
  const otherTheme = theme === "dark" ? "light" : "dark";

  // Signing in brings people back to where they were. Moving between the
  // sign-in and sign-up pages must not replace that place with the form itself.
  const isOnAuthPage = ["/signin", "/signup", "/forgot-password", "/reset-password"].includes(
    location.pathname,
  );
  const signInState = isOnAuthPage ? location.state : { from: location };

  function closeMenu() {
    setIsMenuOpen(false);
  }

  function handleMenuKeyDown(event) {
    if (event.key !== "Escape") return;
    closeMenu();
    menuButtonRef.current.focus();
  }

  return (
    <header className="border-b border-line bg-surface">
      <nav aria-label="Main" className="mx-auto max-w-6xl px-4">
        <div className="flex h-16 items-center gap-3">
          <Link to="/" onClick={closeMenu} className="mr-auto shrink-0 py-1 text-lg font-bold">
            Blog Verse
          </Link>

          <div className="hidden w-full max-w-sm md:block">
            <SearchForm />
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Use ${otherTheme} theme`}
            className={ICON_BUTTON_CLASSES}
          >
            <Icon name={theme === "dark" ? "sun" : "moon"} />
          </button>

          <div className="hidden shrink-0 items-center gap-2 md:flex">
            {user && (
              <>
                <Button to="/write">Write</Button>
                <AccountMenu />
              </>
            )}
            {isSignedOut && (
              <>
                <Button to="/signin" state={signInState} variant="quiet">
                  Sign in
                </Button>
                <Button to="/signup" state={signInState}>
                  Create account
                </Button>
              </>
            )}
          </div>

          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-expanded={isMenuOpen}
            aria-label="Menu"
            className={`${ICON_BUTTON_CLASSES} md:hidden`}
          >
            <Icon name={isMenuOpen ? "close" : "menu"} />
          </button>
        </div>

        {isMenuOpen && (
          <div onKeyDown={handleMenuKeyDown} className="space-y-3 pb-4 md:hidden">
            <SearchForm onSearch={closeMenu} />
            {user && (
              <>
                <Button to="/write" onClick={closeMenu} className="w-full">
                  Write
                </Button>
                <AccountLinks onClose={closeMenu} />
              </>
            )}
            {isSignedOut && (
              <>
                <Button to="/signup" state={signInState} onClick={closeMenu} className="w-full">
                  Create account
                </Button>
                <Button
                  to="/signin"
                  state={signInState}
                  onClick={closeMenu}
                  variant="outline"
                  className="w-full"
                >
                  Sign in
                </Button>
              </>
            )}
          </div>
        )}
      </nav>
    </header>
  );
}
