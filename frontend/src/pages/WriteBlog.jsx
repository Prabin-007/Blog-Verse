import { useNavigate } from "react-router-dom";
import BlogForm from "../components/BlogForm";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import api from "../utils/api";

export default function WriteBlog() {
  const navigate = useNavigate();
  useDocumentTitle("Write a post");

  async function publishBlog(formData) {
    const { data } = await api.post("/blogs", formData);
    // Replacing the form stops the Back button from opening an empty one
    navigate(`/blog/${data.blog._id}`, { replace: true, state: { notice: "Published" } });
  }

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-8 text-3xl font-bold text-ink">Write a post</h1>
      <BlogForm submitLabel="Publish" busyLabel="Publishing" onSubmit={publishBlog} />
    </div>
  );
}
