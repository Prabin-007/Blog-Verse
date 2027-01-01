import { Link, useSearchParams } from "react-router-dom";
import BlogList from "../components/BlogList";
import Button from "../components/Button";
import EmptyState from "../components/EmptyState";
import ErrorMessage from "../components/ErrorMessage";
import FeaturedPost from "../components/FeaturedPost";
import LoadingSkeleton from "../components/LoadingSkeleton";
import PageButtons from "../components/PageButtons";
import TagFilter from "../components/TagFilter";
import { useApiData } from "../hooks/useApiData";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { usePageAccent } from "../hooks/usePageAccent";
import { formatTag } from "../utils/formatTag";
import { findNewestPhotoColour } from "../utils/photoColour";
import { buildQuery, readPageNumber } from "../utils/pageLinks";

function getHeading({ page, search, tag }) {
  if (search && tag) return `Results for “${search}” in ${formatTag(tag)}`;
  if (search) return `Results for “${search}”`;
  if (tag) return `Posts about ${formatTag(tag)}`;
  if (page > 1) return `All posts, page ${page}`;
  return "Latest posts";
}

function NoPosts({ hasFilter, page }) {
  if (page > 1) {
    return (
      <EmptyState title="There are no posts on this page">
        <Button to="/">Go to the first page</Button>
      </EmptyState>
    );
  }
  if (hasFilter) {
    return (
      <EmptyState title="Nothing matches">
        <p className="text-muted">Try another word or tag.</p>
        <Button to="/">Show all posts</Button>
      </EmptyState>
    );
  }
  return (
    <EmptyState title="No posts yet">
      <Button to="/write">Write the first post</Button>
    </EmptyState>
  );
}

export default function Home() {
  const [searchParams] = useSearchParams();
  const page = readPageNumber(searchParams);
  const search = (searchParams.get("search") ?? "").trim();
  const tag = (searchParams.get("tag") ?? "").trim().toLowerCase();

  const blogList = useApiData(`/blogs${buildQuery({ page, search, tag })}`);
  const tagList = useApiData("/blogs/tags");

  const blogs = blogList.data?.blogs ?? [];
  const accentColour = findNewestPhotoColour(blogs);
  const heading = getHeading({ page, search, tag });
  usePageAccent(accentColour);
  useDocumentTitle(heading);

  const hasFilter = Boolean(search || tag);
  const isFrontPage = page === 1 && !hasFilter;
  const isReady = !blogList.isLoading && !blogList.error;
  const featuredBlog = isReady && isFrontPage ? blogs[0] : undefined;
  const gridBlogs = featuredBlog ? blogs.slice(1) : blogs;

  return (
    <div className="space-y-7">
      {/* The large header speaks for itself on the front page, but screen readers still need a title */}
      <div className={isFrontPage ? "sr-only" : "flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2"}>
        <h1 className="min-w-0 text-2xl font-semibold wrap-anywhere">{heading}</h1>
        {hasFilter && (
          <Link to="/" className="py-1 text-sm font-medium underline">
            Show all posts
          </Link>
        )}
      </div>

      {featuredBlog && <FeaturedPost blog={featuredBlog} accentColour={accentColour} />}

      <TagFilter tags={tagList.data?.tags ?? []} selectedTag={tag} search={search} />

      {blogList.isLoading && <LoadingSkeleton variant="cards" />}
      {!blogList.isLoading && <ErrorMessage message={blogList.error} onRetry={blogList.reload} />}
      {isReady && blogs.length === 0 && <NoPosts hasFilter={hasFilter} page={page} />}
      {isReady && blogs.length > 0 && (
        <section aria-label="Posts">
          <BlogList blogs={gridBlogs} />
          <PageButtons
            page={page}
            totalPages={blogList.data.totalPages}
            getPageLink={(number) => `/${buildQuery({ page: number, search, tag })}`}
          />
        </section>
      )}
    </div>
  );
}
