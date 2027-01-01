import { getCardSizes } from "../utils/cardSizes";
import BlogCard from "./BlogCard";

// The columns follow the width of this list, not the window, so it also works in a narrow column
export default function BlogList({ blogs }) {
  const sizes = getCardSizes(blogs.length);

  return (
    <div className="@container">
      <div className="grid grid-cols-1 gap-5 @2xl:grid-cols-6">
        {blogs.map((blog, index) => (
          <BlogCard key={blog._id} blog={blog} size={sizes[index]} />
        ))}
      </div>
    </div>
  );
}
