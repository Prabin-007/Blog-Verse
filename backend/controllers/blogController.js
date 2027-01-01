const Blog = require("../models/Blog");
const Bookmark = require("../models/Bookmark");
const Comment = require("../models/Comment");
const Like = require("../models/Like");
const ReadHistory = require("../models/ReadHistory");
const AppError = require("../utils/AppError");
const addOnce = require("../utils/addOnce");
const { describeBody } = require("../utils/blogText");
const blogService = require("../services/blogService");
const { clearAllBlogs, clearOneBlog } = require("../services/cacheService");
const imageService = require("../services/imageService");
const { getRelatedBlogs } = require("../services/recommendationService");

const COVER_FOLDER = "blogverse/covers";

const isOwner = (blog, user) => blog.createdBy.equals(user._id);

const findBlogOrFail = async (blogId) => {
  const blog = await Blog.findById(blogId);
  if (!blog) throw new AppError(404, "This post does not exist or was deleted");
  return blog;
};

const getBlogs = async (req, res) => {
  const { blogs, page, totalPages } = await blogService.listBlogs(req.validQuery);
  res.json({ blogs: await blogService.markReadBlogs(blogs, req.user), page, totalPages });
};

const getTags = async (req, res) => {
  res.json({ tags: await blogService.listPopularTags() });
};

// The parts of a post page that belong to one reader, so they are never cached
const openBlogAsReader = async (blog, user) => {
  if (!user) return { isLiked: false, isSaved: false };

  const entry = { user: user._id, blog: blog._id };
  const [like, bookmark] = await Promise.all([
    Like.exists(entry),
    Bookmark.exists(entry),
    addOnce(ReadHistory, entry),
  ]);
  return { isLiked: Boolean(like), isSaved: Boolean(bookmark) };
};

const getBlogById = async (req, res) => {
  const blog = await blogService.getBlog(req.params.id);
  const [reader, comments] = await Promise.all([
    openBlogAsReader(blog, req.user),
    Comment.find({ blogId: blog._id })
      .populate("createdBy", blogService.AUTHOR_FIELDS)
      .sort({ createdAt: -1 })
      .lean(),
  ]);
  res.json({ blog, comments, ...reader });
};

const getRelated = async (req, res) => {
  const blog = await blogService.getBlog(req.params.id);
  const relatedBlogs = await getRelatedBlogs(blog);
  res.json({ blogs: await blogService.markReadBlogs(relatedBlogs, req.user) });
};

const createBlog = async (req, res) => {
  const { title, body, tags } = req.body;
  const coverImage = req.file ? await imageService.uploadImage(req.file, COVER_FOLDER) : undefined;

  const blog = await Blog.create({
    title,
    body,
    tags,
    coverImage,
    createdBy: req.user._id,
    ...describeBody(body),
  });
  await clearAllBlogs();
  res.status(201).json({ blog });
};

const updateBlog = async (req, res) => {
  const blog = await findBlogOrFail(req.params.id);
  if (!isOwner(blog, req.user)) throw new AppError(403, "Only the author can edit this post");

  const { title, body, tags, removeCover } = req.body;
  const oldCoverId = blog.coverImage?.publicId;
  const coverChanges = Boolean(req.file) || removeCover;

  if (body !== blog.body) blog.summary = "";
  blog.set({ title, body, tags, ...describeBody(body) });
  if (removeCover) blog.coverImage = undefined;
  if (req.file) blog.coverImage = await imageService.uploadImage(req.file, COVER_FOLDER);

  await blog.save();
  await clearAllBlogs();
  if (coverChanges) await imageService.deleteImage(oldCoverId);
  res.json({ blog });
};

const deleteBlog = async (req, res) => {
  const blog = await findBlogOrFail(req.params.id);
  const mayDelete = isOwner(blog, req.user) || req.user.role === "ADMIN";
  if (!mayDelete) throw new AppError(403, "Only the author can delete this post");

  await blog.deleteOne();
  // Straight after the delete, so the post cannot stay visible if a later step fails
  await clearAllBlogs();
  await Promise.all([
    Comment.deleteMany({ blogId: blog._id }),
    Like.deleteMany({ blog: blog._id }),
    Bookmark.deleteMany({ blog: blog._id }),
    ReadHistory.deleteMany({ blog: blog._id }),
  ]);
  await imageService.deleteImage(blog.coverImage?.publicId);
  res.json({ message: "Post deleted" });
};

// $inc changes the number inside MongoDB, so likes at the same moment are all counted
const changeLikesCount = async (blogId, change) => {
  const blog = await Blog.findByIdAndUpdate(
    blogId,
    { $inc: { likesCount: change } },
    { returnDocument: "after", timestamps: false }
  );
  // The author may have deleted the post a moment ago
  if (!blog) throw new AppError(404, "This post does not exist or was deleted");

  await clearOneBlog(blogId);
  return blog.likesCount;
};

const likeBlog = async (req, res) => {
  const blog = await findBlogOrFail(req.params.id);
  const isNewLike = await addOnce(Like, { user: req.user._id, blog: blog._id });
  const likesCount = isNewLike ? await changeLikesCount(blog._id, 1) : blog.likesCount;
  res.json({ isLiked: true, likesCount });
};

const unlikeBlog = async (req, res) => {
  const blog = await findBlogOrFail(req.params.id);
  const { deletedCount } = await Like.deleteOne({ user: req.user._id, blog: blog._id });
  const likesCount = deletedCount > 0 ? await changeLikesCount(blog._id, -1) : blog.likesCount;
  res.json({ isLiked: false, likesCount });
};

const saveBlog = async (req, res) => {
  const blog = await findBlogOrFail(req.params.id);
  await addOnce(Bookmark, { user: req.user._id, blog: blog._id });
  res.json({ isSaved: true });
};

const unsaveBlog = async (req, res) => {
  await Bookmark.deleteOne({ user: req.user._id, blog: req.params.id });
  res.json({ isSaved: false });
};

module.exports = {
  getBlogs,
  getTags,
  getBlogById,
  getRelated,
  createBlog,
  updateBlog,
  deleteBlog,
  likeBlog,
  unlikeBlog,
  saveBlog,
  unsaveBlog,
};
