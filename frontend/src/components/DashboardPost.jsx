import { Link } from "react-router-dom";
import { formatDate } from "../utils/format";

// One row in the dashboard. `children` holds the actions, such as Edit and Delete.
export default function DashboardPost({ blog, children }) {
  const photoUrl = blog.coverImage?.url;

  return (
    <li className="flex flex-wrap items-center gap-4 rounded-[14px] border border-line bg-surface p-4">
      {photoUrl && (
        <img src={photoUrl} alt="" loading="lazy" className="h-16 w-20 shrink-0 rounded-lg object-cover" />
      )}
      <div className="min-w-0 flex-1 basis-48 space-y-1">
        <h2 className="line-clamp-3 font-semibold wrap-anywhere">
          <Link to={`/blog/${blog._id}`} className="hover:underline">
            {blog.title}
          </Link>
        </h2>
        <p className="text-sm wrap-anywhere text-muted">
          {blog.createdBy?.fullName || "Unknown author"}, {formatDate(blog.createdAt)}
        </p>
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </li>
  );
}
