import { Link } from "react-router-dom";
import { formatDate } from "../utils/format";
import Button from "./Button";
import EmptyState from "./EmptyState";

// The signed-in user's own comments, each with a link to its post
export default function MyComments({ comments }) {
  if (comments.length === 0) {
    return (
      <EmptyState title="You have not commented on any posts yet">
        <Button to="/">Find a post to read</Button>
      </EmptyState>
    );
  }

  return (
    <ul className="space-y-3">
      {comments.map((comment) => (
        <li key={comment._id} className="space-y-2 rounded-[14px] border border-line bg-surface p-4">
          <p className="font-serif whitespace-pre-line wrap-anywhere">{comment.content}</p>
          <p className="text-sm wrap-anywhere text-muted">
            {/* The post is empty when its author has deleted it */}
            {comment.blogId ? (
              <>
                On{" "}
                <Link to={`/blog/${comment.blogId._id}`} className="font-medium text-ink underline">
                  {comment.blogId.title}
                </Link>
              </>
            ) : (
              "On a post that was deleted"
            )}
            , {formatDate(comment.createdAt)}
          </p>
        </li>
      ))}
    </ul>
  );
}
