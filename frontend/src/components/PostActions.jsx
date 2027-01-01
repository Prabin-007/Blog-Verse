import { useEffect, useState } from "react";
import { useSignInRedirect } from "../hooks/useSignInRedirect";
import api, { getErrorMessage } from "../utils/api";
import { formatCount } from "../utils/format";
import ErrorMessage from "./ErrorMessage";
import Icon from "./Icon";

const COPIED_MESSAGE_TIME = 3000;

const ACTION_STYLE =
  "flex min-h-11 items-center gap-1.5 rounded-full px-2.5 text-sm text-muted hover:text-ink lg:px-3";
const ACTIVE_ACTION_STYLE = `${ACTION_STYLE} font-semibold text-ink`;

// A filled icon and a changed label show the state, so it never depends on colour alone
function ToggleAction({ iconName, label, count, isActive, onClick }) {
  return (
    <button type="button" aria-pressed={isActive} onClick={onClick} className={isActive ? ACTIVE_ACTION_STYLE : ACTION_STYLE}>
      <Icon name={iconName} filled={isActive} className="size-5 shrink-0" />
      <span>{label}</span>
      {count > 0 && <span>{formatCount(count)}</span>}
    </button>
  );
}

// Like, save, comments and copy link: a side rail on wide screens, a row on phones
export default function PostActions({ blog, initialIsLiked, initialIsSaved, commentsCount }) {
  const { mustSignIn, goToSignIn } = useSignInRedirect();
  const [isLiked, setIsLiked] = useState(initialIsLiked);
  const [likesCount, setLikesCount] = useState(blog.likesCount);
  const [isSaved, setIsSaved] = useState(initialIsSaved);
  const [isWaiting, setIsWaiting] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [error, setError] = useState("");

  // After signing out on this page, the old answers belong to nobody
  const showsLiked = isLiked && !mustSignIn;
  const showsSaved = isSaved && !mustSignIn;

  useEffect(() => {
    if (!isCopied) return;

    const timer = setTimeout(() => setIsCopied(false), COPIED_MESSAGE_TIME);
    return () => clearTimeout(timer);
  }, [isCopied]);

  // The server adds on PUT and removes on DELETE, for both likes and bookmarks
  async function sendChange(action, isActive) {
    const address = `/blogs/${blog._id}/${action}`;
    const { data } = isActive ? await api.delete(address) : await api.put(address);
    return data;
  }

  async function runForSignedInUser(change) {
    if (mustSignIn) return goToSignIn();
    if (isWaiting) return;

    setIsWaiting(true);
    setError("");
    try {
      await change();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setIsWaiting(false);
    }
  }

  async function changeLike() {
    const answer = await sendChange("like", isLiked);
    setIsLiked(answer.isLiked);
    setLikesCount(answer.likesCount);
  }

  async function changeSave() {
    const answer = await sendChange("bookmark", isSaved);
    setIsSaved(answer.isSaved);
  }

  async function copyLink() {
    setError("");
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/blog/${blog._id}`);
      setIsCopied(true);
    } catch {
      setError("The link could not be copied. Copy it from the address bar instead.");
    }
  }

  return (
    <div className="lg:sticky lg:top-8">
      <div
        role="group"
        aria-label="Post actions"
        className="-mx-2.5 flex flex-wrap items-center lg:mx-0 lg:flex-col lg:items-start"
      >
        <ToggleAction
          iconName="heart"
          label={showsLiked ? "Liked" : "Like"}
          count={likesCount}
          isActive={showsLiked}
          onClick={() => runForSignedInUser(changeLike)}
        />
        <ToggleAction
          iconName="bookmark"
          label={showsSaved ? "Saved" : "Save"}
          isActive={showsSaved}
          onClick={() => runForSignedInUser(changeSave)}
        />
        <a href="#comments" className={ACTION_STYLE}>
          <Icon name="comment" className="size-5 shrink-0" />
          <span>Comments</span>
          {commentsCount > 0 && <span>{formatCount(commentsCount)}</span>}
        </a>
        <button type="button" onClick={copyLink} className={ACTION_STYLE}>
          <Icon name={isCopied ? "check" : "link"} className="size-5 shrink-0" />
          <span role="status">{isCopied ? "Link copied" : "Copy link"}</span>
        </button>
      </div>
      <ErrorMessage message={error} />
    </div>
  );
}
