import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import BlogLoadProblem from "../components/BlogLoadProblem";
import CommentSection from "../components/CommentSection";
import LoadingSkeleton from "../components/LoadingSkeleton";
import MarkdownView from "../components/MarkdownView";
import PostActions from "../components/PostActions";
import PostHeader from "../components/PostHeader";
import PostOwnerActions from "../components/PostOwnerActions";
import PostSummary from "../components/PostSummary";
import RelatedPosts from "../components/RelatedPosts";
import { useApiData } from "../hooks/useApiData";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { usePageAccent } from "../hooks/usePageAccent";
import { markAsRead } from "../utils/readPosts";

// "Published" or "Changes saved", sent along by the page that saved the post
function SavedNotice() {
  const location = useLocation();
  const navigate = useNavigate();
  const [notice] = useState(location.state?.notice);

  // Without this, reloading the page or coming back to it would show the message again
  useEffect(() => {
    if (notice) navigate(".", { replace: true, state: null });
  }, [notice, navigate]);

  if (!notice) return null;
  return (
    <p role="status" className="mb-6 font-medium text-ink">
      {notice}
    </p>
  );
}

function PostPage({ blogPage }) {
  const { blog, isLiked, isSaved } = blogPage;
  const [comments, setComments] = useState(blogPage.comments);
  useDocumentTitle(blog.title);
  usePageAccent(blog.coverImage?.colour);

  useEffect(() => {
    markAsRead(blog._id);
  }, [blog._id]);

  function addComment(newComment) {
    setComments((currentComments) => [newComment, ...currentComments]);
  }

  function removeComment(commentId) {
    setComments((currentComments) => currentComments.filter((comment) => comment._id !== commentId));
  }

  return (
    <div className="min-w-0">
      {/* One column on phones. On wide screens the actions move into the left column. */}
      <article className="grid gap-y-8 lg:grid-cols-[minmax(9rem,1fr)_minmax(0,40rem)_minmax(0,1fr)] lg:gap-x-8">
        <div className="min-w-0 lg:col-start-2 lg:row-start-1">
          <SavedNotice />
          <PostHeader blog={blog} />
        </div>

        <div className="min-w-0 lg:col-start-1 lg:row-span-2 lg:row-start-1">
          <PostActions
            blog={blog}
            initialIsLiked={isLiked}
            initialIsSaved={isSaved}
            commentsCount={comments.length}
          />
        </div>

        <div className="grid min-w-0 gap-10 lg:col-start-2 lg:row-start-2">
          <PostSummary blogId={blog._id} savedSummary={blog.summary} />
          <MarkdownView>{blog.body}</MarkdownView>
          <PostOwnerActions blog={blog} />
          <CommentSection
            blogId={blog._id}
            comments={comments}
            onCommentAdded={addComment}
            onCommentDeleted={removeComment}
          />
        </div>
      </article>

      <RelatedPosts blogId={blog._id} />
    </div>
  );
}

function BlogDetailContent({ blogId }) {
  const { data, error, status, isLoading, reload } = useApiData(`/blogs/${blogId}`);

  if (isLoading) return <LoadingSkeleton variant="post" />;
  if (error) return <BlogLoadProblem error={error} isMissing={status === 404} onRetry={reload} />;
  return <PostPage blogPage={data} />;
}

export default function BlogDetail() {
  const { id } = useParams();

  // The key clears everything from the last post when a related one is opened
  return <BlogDetailContent key={id} blogId={id} />;
}
