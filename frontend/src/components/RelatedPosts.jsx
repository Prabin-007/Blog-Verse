import { useApiData } from "../hooks/useApiData";
import BlogCard from "./BlogCard";
import ErrorMessage from "./ErrorMessage";

// Loads on its own, so a problem here never affects the post above it
export default function RelatedPosts({ blogId }) {
  const { data, error, isLoading, reload } = useApiData(`/blogs/${blogId}/related`);
  const blogs = data?.blogs ?? [];

  if (isLoading) return null;
  if (blogs.length === 0 && !error) return null;

  return (
    <section aria-labelledby="related-heading" className="mt-16 border-t border-line pt-10">
      <h2 id="related-heading" className="mb-6 text-xl font-bold text-ink">
        Related posts
      </h2>
      <ErrorMessage message={error} onRetry={reload} />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {blogs.map((blog) => (
          <BlogCard key={blog._id} blog={blog} />
        ))}
      </div>
    </section>
  );
}
