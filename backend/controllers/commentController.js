const Blog = require("../models/Blog");
const Comment = require("../models/Comment");
const AppError = require("../utils/AppError");
const { AUTHOR_FIELDS } = require("../services/blogService");

const addComment = async (req, res) => {
  const blogExists = await Blog.exists({ _id: req.params.blogId });
  if (!blogExists) throw new AppError(404, "This post does not exist or was deleted");

  const comment = await Comment.create({
    content: req.body.content,
    blogId: req.params.blogId,
    createdBy: req.user._id,
  });
  await comment.populate("createdBy", AUTHOR_FIELDS);
  res.status(201).json({ comment });
};

const deleteComment = async (req, res) => {
  const comment = await Comment.findById(req.params.id);
  if (!comment) throw new AppError(404, "This comment was already deleted");

  const mayDelete = comment.createdBy.equals(req.user._id) || req.user.role === "ADMIN";
  if (!mayDelete) throw new AppError(403, "You can only delete your own comments");

  await comment.deleteOne();
  res.json({ message: "Comment deleted" });
};

module.exports = { addComment, deleteComment };
