import { useEffect, useRef, useState } from "react";
import { useAuth } from "../context/useAuth";
import AccountLinks from "./AccountLinks";
import Avatar from "./Avatar";

export default function AccountMenu() {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);
  const buttonRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;

    function closeOnOutsidePress(event) {
      if (!menuRef.current.contains(event.target)) setIsOpen(false);
    }

    document.addEventListener("pointerdown", closeOnOutsidePress);
    return () => document.removeEventListener("pointerdown", closeOnOutsidePress);
  }, [isOpen]);

  function handleKeyDown(event) {
    if (event.key !== "Escape" || !isOpen) return;
    setIsOpen(false);
    buttonRef.current.focus();
  }

  return (
    <div ref={menuRef} onKeyDown={handleKeyDown} className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-label="Your account"
        className="flex size-10 items-center justify-center rounded-full hover:bg-ink/5"
      >
        <Avatar name={user.fullName} url={user.avatar?.url} />
      </button>

      {isOpen && (
        <div className="absolute right-0 z-20 mt-2 w-60 rounded-[14px] border border-line bg-surface p-2 shadow-lg">
          <p className="mb-1 truncate border-b border-line px-3 pt-1 pb-3 text-sm font-semibold">
            {user.fullName}
          </p>
          <AccountLinks onClose={() => setIsOpen(false)} />
        </div>
      )}
    </div>
  );
}
