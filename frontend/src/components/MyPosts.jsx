import { useState } from "react";
import api, { getErrorMessage } from "../utils/api";
import Button from "./Button";
import ConfirmDialog from "./ConfirmDialog";
import DashboardPost from "./DashboardPost";
import EmptyState from "./EmptyState";
import Icon from "./Icon";

// The signed-in writer's own posts, with Edit and Delete
export default function MyPosts({ blogs }) {
  const [deletedIds, setDeletedIds] = useState([]);
  const [blogToDelete, setBlogToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const shownBlogs = blogs.filter((blog) => !deletedIds.includes(blog._id));

  function closeDialog() {
    setBlogToDelete(null);
    setDeleteError("");
  }

  async function deleteBlog() {
    setIsDeleting(true);
    setDeleteError("");
    try {
      await api.delete(`/blogs/${blogToDelete._id}`);
      setDeletedIds([...deletedIds, blogToDelete._id]);
      closeDialog();
    } catch (error) {
      setDeleteError(getErrorMessage(error));
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <>
      <p role="status" className={deletedIds.length > 0 ? "mb-4 text-sm text-muted" : "sr-only"}>
        {deletedIds.length > 0 && "Post deleted"}
      </p>

      {shownBlogs.length === 0 ? (
        <EmptyState title="You have not written any posts yet">
          <Button to="/write">Write</Button>
        </EmptyState>
      ) : (
        <ul className="space-y-3">
          {shownBlogs.map((blog) => (
            <DashboardPost key={blog._id} blog={blog}>
              <Button variant="outline" to={`/blog/${blog._id}/edit`} aria-label={`Edit ${blog.title}`}>
                <Icon name="edit" className="size-4" />
                Edit
              </Button>
              <Button variant="quiet" onClick={() => setBlogToDelete(blog)} aria-label={`Delete ${blog.title}`}>
                <Icon name="trash" className="size-4" />
                Delete
              </Button>
            </DashboardPost>
          ))}
        </ul>
      )}

      <ConfirmDialog
        isOpen={Boolean(blogToDelete)}
        title="Delete this post?"
        message={`“${blogToDelete?.title ?? ""}” and its comments will be deleted. This cannot be undone.`}
        confirmLabel="Delete"
        isBusy={isDeleting}
        error={deleteError}
        onConfirm={deleteBlog}
        onCancel={closeDialog}
      />
    </>
  );
}
