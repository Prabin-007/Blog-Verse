import { useParams, useSearchParams } from "react-router-dom";
import Avatar from "../components/Avatar";
import BlogList from "../components/BlogList";
import Button from "../components/Button";
import EmptyState from "../components/EmptyState";
import ErrorMessage from "../components/ErrorMessage";
import LoadingSkeleton from "../components/LoadingSkeleton";
import PageButtons from "../components/PageButtons";
import { useApiData } from "../hooks/useApiData";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { usePageAccent } from "../hooks/usePageAccent";
import { formatDate } from "../utils/format";
import { buildQuery, readPageNumber } from "../utils/pageLinks";
import { findNewestPhotoColour } from "../utils/photoColour";

function AuthorHeader({ author }) {
  return (
    <header className="flex flex-col gap-5 sm:flex-row sm:items-center">
      <Avatar name={author.fullName} url={author.avatar?.url} size="large" />
      <div className="min-w-0 space-y-2">
        <h1 className="text-3xl font-semibold wrap-anywhere">{author.fullName}</h1>
        {author.bio && (
          <p className="max-w-2xl font-serif whitespace-pre-line wrap-anywhere">{author.bio}</p>
        )}
        <p className="text-sm text-muted">Joined {formatDate(author.createdAt)}</p>
      </div>
    </header>
  );
}

function AuthorPosts({ blogs, page, totalPages, authorId }) {
  const profileLink = `/author/${authorId}`;

  if (blogs.length === 0 && page > 1) {
    return (
      <EmptyState title="There are no posts on this page">
        <Button to={profileLink}>Go to the first page</Button>
      </EmptyState>
    );
  }
  if (blogs.length === 0) {
    return (
      <EmptyState title="No posts from this author yet">
        <Button to="/">Show all posts</Button>
      </EmptyState>
    );
  }
  return (
    <>
      <BlogList blogs={blogs} />
      <PageButtons
        page={page}
        totalPages={totalPages}
        getPageLink={(number) => `${profileLink}${buildQuery({ page: number })}`}
      />
    </>
  );
}

export default function AuthorProfile() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const page = readPageNumber(searchParams);
  const { data, error, status, isLoading, reload } = useApiData(`/users/${id}${buildQuery({ page })}`);

  // The last answer stays available while the next page loads or fails, so the header stays in place
  const author = data && data.author._id === id ? data.author : undefined;
  const blogs = author ? data.blogs : [];
  usePageAccent(findNewestPhotoColour(blogs));
  useDocumentTitle(author?.fullName ?? "Author");

  const isReady = !isLoading && !error;

  if (!isLoading && status === 404) {
    return (
      <>
        <h1 className="sr-only">Author</h1>
        <EmptyState title="We could not find this author">
          <Button to="/">Show all posts</Button>
        </EmptyState>
      </>
    );
  }

  return (
    <div className="space-y-10">
      {author ? <AuthorHeader author={author} /> : <h1 className="sr-only">Author</h1>}

      {isLoading && <LoadingSkeleton variant="cards" />}
      {!isLoading && <ErrorMessage message={error} onRetry={reload} />}
      {isReady && author && (
        <section className="space-y-5">
          <h2 className="text-xl font-semibold">Posts</h2>
          <AuthorPosts blogs={blogs} page={page} totalPages={data.totalPages} authorId={id} />
        </section>
      )}
    </div>
  );
}
