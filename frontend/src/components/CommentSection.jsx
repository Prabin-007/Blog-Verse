import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { useSignInRedirect } from "../hooks/useSignInRedirect";
import api, { getErrorMessage } from "../utils/api";
import { formatDate } from "../utils/format";
import Avatar from "./Avatar";
import Button from "./Button";
import ConfirmDialog from "./ConfirmDialog";
import ErrorMessage from "./ErrorMessage";
import FormField from "./FormField";

const MAX_COMMENT_LENGTH = 1000;

function getCommentError(content) {
  if (!content.trim()) return "Write a comment first.";
  if (content.trim().length > MAX_COMMENT_LENGTH) return "Use 1,000 characters or fewer for a comment.";
  return "";
}

function CommentForm({ blogId, onCommentAdded }) {
  const [content, setContent] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [sendError, setSendError] = useState("");
  const [isSending, setIsSending] = useState(false);

  function changeContent(event) {
    setContent(event.target.value);
    setFieldError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSending) return;

    const newFieldError = getCommentError(content);
    setFieldError(newFieldError);
    setSendError("");
    if (newFieldError) return;

    setIsSending(true);
    try {
      const { data } = await api.post(`/comments/${blogId}`, { content });
      onCommentAdded(data.comment);
      setContent("");
    } catch (error) {
      setSendError(getErrorMessage(error));
    } finally {
      setIsSending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-3">
      {/* Read-only while sending, because the box is emptied afterwards */}
      <FormField
        label="Your comment"
        name="comment"
        value={content}
        onChange={changeContent}
        error={fieldError}
        readOnly={isSending}
        multiline
        rows={3}
      />
      <ErrorMessage message={sendError} />
      <Button type="submit" isBusy={isSending} busyText="Adding comment" className="justify-self-start">
        Add comment
      </Button>
    </form>
  );
}

function Comment({ comment, canDelete, onDelete }) {
  const { createdBy, content, createdAt } = comment;

  return (
    <li className="flex gap-3 border-t border-line py-5">
      <Avatar name={createdBy.fullName} url={createdBy.avatar?.url} size="small" />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-3 text-sm">
          <Link
            to={`/author/${createdBy._id}`}
            className="inline-block min-h-6 max-w-full font-semibold break-words text-ink hover:underline"
          >
            {createdBy.fullName}
          </Link>
          <time dateTime={createdAt} className="text-muted">
            {formatDate(createdAt)}
          </time>
        </div>
        <p className="mt-1 font-serif break-words whitespace-pre-wrap text-ink">{content}</p>
        {canDelete && (
          <button
            type="button"
            onClick={() => onDelete(comment)}
            aria-label={`Delete comment by ${createdBy.fullName}`}
            className="mt-2 min-h-6 text-sm text-muted underline hover:text-danger"
          >
            Delete
          </button>
        )}
      </div>
    </li>
  );
}

// The page holds the comments, because the action rail shows how many there are
export default function CommentSection({ blogId, comments, onCommentAdded, onCommentDeleted }) {
  const { user } = useAuth();
  const { mustSignIn, goToSignIn } = useSignInRedirect();
  const [commentToDelete, setCommentToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  function canDelete(comment) {
    if (!user) return false;
    return user._id === comment.createdBy._id || user.role === "ADMIN";
  }

  function closeDialog() {
    setCommentToDelete(null);
    setDeleteError("");
  }

  async function deleteComment() {
    setIsDeleting(true);
    setDeleteError("");
    try {
      await api.delete(`/comments/${commentToDelete._id}`);
      onCommentDeleted(commentToDelete._id);
      closeDialog();
    } catch (error) {
      setDeleteError(getErrorMessage(error));
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <section id="comments" aria-labelledby="comments-heading" className="min-w-0 scroll-mt-6">
      <h2 id="comments-heading" className="mb-4 text-xl font-bold text-ink">
        Comments
      </h2>

      {user && <CommentForm blogId={blogId} onCommentAdded={onCommentAdded} />}
      {mustSignIn && (
        <Button variant="outline" onClick={goToSignIn}>
          Sign in to comment
        </Button>
      )}

      {comments.length === 0 && <p className="mt-6 text-muted">No comments yet. Be the first to say something.</p>}
      {comments.length > 0 && (
        <ul className="mt-6">
          {comments.map((comment) => (
            <Comment key={comment._id} comment={comment} canDelete={canDelete(comment)} onDelete={setCommentToDelete} />
          ))}
        </ul>
      )}

      <ConfirmDialog
        isOpen={commentToDelete !== null}
        title="Delete this comment?"
        message="The comment will be deleted for good."
        confirmLabel="Delete comment"
        isBusy={isDeleting}
        error={deleteError}
        onConfirm={deleteComment}
        onCancel={closeDialog}
      />
    </section>
  );
}
