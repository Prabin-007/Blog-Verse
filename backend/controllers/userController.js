const Blog = require("../models/Blog");
const Bookmark = require("../models/Bookmark");
const Comment = require("../models/Comment");
const Like = require("../models/Like");
const User = require("../models/User");
const AppError = require("../utils/AppError");
const blogService = require("../services/blogService");
const { clearAllBlogs } = require("../services/cacheService");
const imageService = require("../services/imageService");

const AVATAR_FOLDER = "blogverse/avatars";

const getMyBlogs = async (req, res) => {
  const blogs = await Blog.find({ createdBy: req.user._id })
    .select(blogService.CARD_FIELDS)
    .populate("createdBy", blogService.AUTHOR_FIELDS)
    .sort({ createdAt: -1 })
    .lean();
  res.json({ blogs: await blogService.markReadBlogs(blogs, req.user) });
};

const getMyComments = async (req, res) => {
  const comments = await Comment.find({ createdBy: req.user._id })
    .populate("blogId", "title")
    .sort({ createdAt: -1 })
    .lean();
  res.json({ comments });
};

// Works for both Like and Bookmark, because they have the same shape
const findLinkedBlogs = async (Model, userId) => {
  const entries = await Model.find({ user: userId })
    .sort({ createdAt: -1 })
    .populate({
      path: "blog",
      select: blogService.CARD_FIELDS,
      populate: { path: "createdBy", select: blogService.AUTHOR_FIELDS },
    })
    .lean();
  return entries.map((entry) => entry.blog).filter(Boolean);
};

const getLikedBlogs = async (req, res) => {
  const blogs = await findLinkedBlogs(Like, req.user._id);
  res.json({ blogs: await blogService.markReadBlogs(blogs, req.user) });
};

const getSavedBlogs = async (req, res) => {
  const blogs = await findLinkedBlogs(Bookmark, req.user._id);
  res.json({ blogs: await blogService.markReadBlogs(blogs, req.user) });
};

const updateMyProfile = async (req, res) => {
  const { user } = req;
  const oldAvatarId = user.avatar?.publicId;

  user.set(req.body);
  if (req.file) {
    const { url, publicId } = await imageService.uploadImage(req.file, AVATAR_FOLDER);
    user.avatar = { url, publicId };
  }
  await user.save();

  // Cached posts contain the author's name and photo
  await clearAllBlogs();
  if (req.file) await imageService.deleteImage(oldAvatarId);

  const { _id, fullName, email, bio, avatar, role } = user;
  res.json({ user: { _id, fullName, email, bio, avatar, role } });
};

// Public page of one author. The email address is never included.
const getAuthor = async (req, res) => {
  const author = await User.findById(req.params.id).select("fullName bio avatar.url createdAt").lean();
  if (!author) throw new AppError(404, "We could not find this author");

  const { blogs, page, totalPages } = await blogService.findBlogPage(
    { createdBy: author._id },
    req.validQuery.page
  );
  res.json({ author, blogs: await blogService.markReadBlogs(blogs, req.user), page, totalPages });
};

module.exports = { getMyBlogs, getMyComments, getLikedBlogs, getSavedBlogs, updateMyProfile, getAuthor };
