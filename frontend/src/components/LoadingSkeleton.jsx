import { useEffect, useState } from "react";

const SLOW_AFTER_MS = 5000;

const BAR = "rounded bg-ink/10";

function CardsSkeleton() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {[1, 2, 3, 4, 5, 6].map((number) => (
        <div key={number} className="overflow-hidden rounded-[14px] border border-line">
          <div className="h-44 bg-ink/10" />
          <div className="space-y-3 p-4">
            <div className={`h-4 w-4/5 ${BAR}`} />
            <div className={`h-3 w-2/5 ${BAR}`} />
          </div>
        </div>
      ))}
    </div>
  );
}

function PostSkeleton() {
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className={`h-9 w-11/12 ${BAR}`} />
      <div className={`h-4 w-2/5 ${BAR}`} />
      <div className="h-64 rounded-[14px] bg-ink/10" />
      <div className={`h-4 w-full ${BAR}`} />
      <div className={`h-4 w-full ${BAR}`} />
      <div className={`h-4 w-3/4 ${BAR}`} />
    </div>
  );
}

function ListSkeleton() {
  return (
    <div className="space-y-3">
      {[1, 2, 3, 4].map((number) => (
        <div key={number} className="space-y-3 rounded-[14px] border border-line p-4">
          <div className={`h-4 w-3/5 ${BAR}`} />
          <div className={`h-3 w-1/4 ${BAR}`} />
        </div>
      ))}
    </div>
  );
}

const SKELETONS = {
  cards: CardsSkeleton,
  post: PostSkeleton,
  list: ListSkeleton,
};

export default function LoadingSkeleton({ variant = "cards" }) {
  const [isSlow, setIsSlow] = useState(false);
  const Skeleton = SKELETONS[variant];

  useEffect(() => {
    const timer = setTimeout(() => setIsSlow(true), SLOW_AFTER_MS);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div>
      <div role="status" className={isSlow ? "mb-5 text-muted" : "sr-only"}>
        {isSlow ? "The server is waking up. This can take a minute." : "Loading"}
      </div>
      <div aria-hidden="true" className="animate-pulse">
        <Skeleton />
      </div>
    </div>
  );
}
