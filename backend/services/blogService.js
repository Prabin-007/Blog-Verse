const Blog = require("../models/Blog");
const ReadHistory = require("../models/ReadHistory");
const AppError = require("../utils/AppError");
const { getOrSetCache } = require("./cacheService");

const BLOGS_PER_PAGE = 12;
const POPULAR_TAG_COUNT = 10;
const ONE_MINUTE = 60;

// What a post card needs. The full body is left out on purpose.
const CARD_FIELDS =
  "title openingLine excerpt readingMinutes tags coverImage.url coverImage.colour createdBy likesCount createdAt";
const AUTHOR_FIELDS = "fullName avatar.url";

const findBlogPage = async (filter, page) => {
  const [blogs, totalBlogs] = await Promise.all([
    Blog.find(filter)
      .select(CARD_FIELDS)
      .populate("createdBy", AUTHOR_FIELDS)
      // _id settles the order when two posts share the same time
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * BLOGS_PER_PAGE)
      .limit(BLOGS_PER_PAGE)
      .lean(),
    Blog.countDocuments(filter),
  ]);

  return { blogs, page, totalPages: Math.max(1, Math.ceil(totalBlogs / BLOGS_PER_PAGE)) };
};

const listBlogs = async ({ page, search, tag }) => {
  const filter = {};
  if (tag) filter.tags = tag;

  // Searches are rarely repeated, so caching them would only fill up Redis
  if (search) {
    filter.$text = { $search: search };
    return findBlogPage(filter, page);
  }
  return getOrSetCache(`list:${tag}:${page}`, ONE_MINUTE, () => findBlogPage(filter, page));
};

const loadPopularTags = async () => {
  const tagCounts = await Blog.aggregate([
    { $unwind: "$tags" },
    { $group: { _id: "$tags", count: { $sum: 1 } } },
    { $sort: { count: -1, _id: 1 } },
    { $limit: POPULAR_TAG_COUNT },
  ]);
  return tagCounts.map((tag) => tag._id);
};

const listPopularTags = () => getOrSetCache("tags", ONE_MINUTE, loadPopularTags);

const loadBlog = async (blogId) => {
  const blog = await Blog.findById(blogId).populate("createdBy", "fullName avatar.url bio").lean();
  if (!blog) throw new AppError(404, "This post does not exist or was deleted");
  return blog;
};

const getBlog = (blogId) => getOrSetCache(`post:${blogId}`, 5 * ONE_MINUTE, () => loadBlog(blogId));

// Added after the cache, because every user has read different posts
const markReadBlogs = async (blogs, user) => {
  if (!user) return blogs;

  const readEntries = await ReadHistory.find({
    user: user._id,
    blog: { $in: blogs.map((blog) => blog._id) },
  }).lean();
  const readBlogIds = new Set(readEntries.map((entry) => entry.blog.toString()));

  return blogs.map((blog) => ({ ...blog, isRead: readBlogIds.has(blog._id.toString()) }));
};

module.exports = {
  CARD_FIELDS,
  AUTHOR_FIELDS,
  findBlogPage,
  listBlogs,
  listPopularTags,
  getBlog,
  markReadBlogs,
};
