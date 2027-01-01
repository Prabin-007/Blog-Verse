import { useNavigate, useParams } from "react-router-dom";
import BlogForm from "../components/BlogForm";
import BlogLoadProblem from "../components/BlogLoadProblem";
import Button from "../components/Button";
import LoadingSkeleton from "../components/LoadingSkeleton";
import { useAuth } from "../context/useAuth";
import { useApiData } from "../hooks/useApiData";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import api from "../utils/api";

function getInitialValues(blog) {
  return {
    title: blog.title,
    // Browsers send line breaks as \r\n but text boxes use \n
    body: blog.body.replace(/\r\n/g, "\n"),
    tags: blog.tags,
    coverUrl: blog.coverImage?.url ?? "",
  };
}

function NotYourPost({ blogId }) {
  return (
    <div className="mx-auto grid max-w-3xl justify-items-start gap-4 py-6">
      <h1 className="text-2xl font-bold text-ink">You cannot edit this post</h1>
      <p className="text-muted">Only the person who wrote a post can edit it.</p>
      <Button to={`/blog/${blogId}`} variant="outline">
        Read the post
      </Button>
    </div>
  );
}

function EditBlogContent({ blogId }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data, error, status, isLoading, reload } = useApiData(`/blogs/${blogId}`);

  async function saveChanges(formData) {
    await api.put(`/blogs/${blogId}`, formData);
    navigate(`/blog/${blogId}`, { replace: true, state: { notice: "Changes saved" } });
  }

  if (isLoading) return <LoadingSkeleton variant="post" />;
  if (error) return <BlogLoadProblem error={error} isMissing={status === 404} onRetry={reload} />;

  const { blog } = data;
  if (blog.createdBy._id !== user?._id) return <NotYourPost blogId={blogId} />;

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-8 text-3xl font-bold text-ink">Edit post</h1>
      <BlogForm
        initialValues={getInitialValues(blog)}
        submitLabel="Save changes"
        busyLabel="Saving changes"
        onSubmit={saveChanges}
      />
    </div>
  );
}

export default function EditBlog() {
  const { id } = useParams();
  useDocumentTitle("Edit post");

  // The key starts a fresh form when the address changes to another post
  return <EditBlogContent key={id} blogId={id} />;
}
