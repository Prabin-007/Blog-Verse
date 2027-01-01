import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import api, { getErrorMessage } from "../utils/api";
import Button from "./Button";
import ConfirmDialog from "./ConfirmDialog";

// Edit is for the author. Delete is for the author and admins.
export default function PostOwnerActions({ blog }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isConfirming, setIsConfirming] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState("");

  const isAuthor = user?._id === blog.createdBy._id;
  const canDelete = isAuthor || user?.role === "ADMIN";
  if (!canDelete) return null;

  function closeDialog() {
    setIsConfirming(false);
    setError("");
  }

  async function deletePost() {
    setIsDeleting(true);
    setError("");
    try {
      await api.delete(`/blogs/${blog._id}`);
      navigate("/", { replace: true });
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      {isAuthor && (
        <Button to={`/blog/${blog._id}/edit`} variant="outline">
          Edit
        </Button>
      )}
      <Button variant="quiet" onClick={() => setIsConfirming(true)}>
        Delete
      </Button>

      <ConfirmDialog
        isOpen={isConfirming}
        title="Delete this post?"
        message="The post and its comments will be deleted for good."
        confirmLabel="Delete post"
        isBusy={isDeleting}
        error={error}
        onConfirm={deletePost}
        onCancel={closeDialog}
      />
    </div>
  );
}
