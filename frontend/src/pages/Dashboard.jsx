import { Link, useSearchParams } from "react-router-dom";
import Button from "../components/Button";
import DashboardPost from "../components/DashboardPost";
import EmptyState from "../components/EmptyState";
import ErrorMessage from "../components/ErrorMessage";
import LoadingSkeleton from "../components/LoadingSkeleton";
import MyComments from "../components/MyComments";
import MyPosts from "../components/MyPosts";
import { useApiData } from "../hooks/useApiData";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

const TABS = [
  { name: "posts", label: "My posts", path: "/users/me/blogs" },
  { name: "comments", label: "Comments", path: "/users/me/comments" },
  { name: "liked", label: "Liked", path: "/users/me/liked" },
  { name: "saved", label: "Saved", path: "/users/me/saved" },
];

function DashboardTabs({ currentTab }) {
  return (
    <nav aria-label="Dashboard" className="flex flex-wrap gap-2 border-b border-line pb-4">
      {TABS.map((tab) => {
        const isCurrent = tab.name === currentTab.name;
        return (
          <Link
            key={tab.name}
            to={`/dashboard?tab=${tab.name}`}
            aria-current={isCurrent ? "page" : undefined}
            className={`flex min-h-9 items-center rounded-full border px-4 py-1 text-sm font-medium ${
              isCurrent ? "border-accent bg-accent text-on-accent" : "border-field hover:bg-surface"
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}

function PostList({ blogs, emptyTitle }) {
  if (blogs.length === 0) {
    return (
      <EmptyState title={emptyTitle}>
        <Button to="/">Find a post to read</Button>
      </EmptyState>
    );
  }
  return (
    <ul className="space-y-3">
      {blogs.map((blog) => (
        <DashboardPost key={blog._id} blog={blog} />
      ))}
    </ul>
  );
}

function TabContent({ tabName, data }) {
  if (tabName === "posts") return <MyPosts blogs={data.blogs} />;
  if (tabName === "comments") return <MyComments comments={data.comments} />;
  if (tabName === "liked") {
    return <PostList blogs={data.blogs} emptyTitle="You have not liked any posts yet" />;
  }
  return <PostList blogs={data.blogs} emptyTitle="You have not saved any posts yet" />;
}

export default function Dashboard() {
  const [searchParams] = useSearchParams();
  const currentTab = TABS.find((tab) => tab.name === searchParams.get("tab")) ?? TABS[0];
  const { data, error, isLoading, reload } = useApiData(currentTab.path);
  useDocumentTitle(`Dashboard, ${currentTab.label.toLowerCase()}`);

  const isReady = !isLoading && !error;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <h1 className="text-3xl font-semibold">Dashboard</h1>
      <DashboardTabs currentTab={currentTab} />

      {isLoading && <LoadingSkeleton variant="list" />}
      {!isLoading && <ErrorMessage message={error} onRetry={reload} />}
      {isReady && <TabContent tabName={currentTab.name} data={data} />}
    </div>
  );
}
