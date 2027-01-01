import Button from "./Button";
import ErrorMessage from "./ErrorMessage";

// Shown in place of a post that could not be loaded
export default function BlogLoadProblem({ error, isMissing, onRetry }) {
  return (
    <div className="mx-auto grid max-w-3xl justify-items-start gap-4 py-6">
      <h1 className="text-2xl font-bold text-ink">
        {isMissing ? "We could not find this post" : "This post did not load"}
      </h1>
      {/* Trying again cannot bring back a deleted post */}
      {isMissing && <p className="text-muted">It may have been deleted, or the address may be wrong.</p>}
      {!isMissing && <ErrorMessage message={error} onRetry={onRetry} />}
      <Button to="/" variant="outline">
        See all posts
      </Button>
    </div>
  );
}
