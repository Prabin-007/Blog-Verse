const Blog = require("../models/Blog");
const aiService = require("../services/aiService");
const { getBlog } = require("../services/blogService");
const { clearOneBlog } = require("../services/cacheService");

// Made once per post, then shown to every reader until the post is edited
const summarizeBlog = async (req, res) => {
  const blog = await getBlog(req.params.id);
  if (blog.summary) return res.json({ summary: blog.summary });

  const summary = await aiService.summarizeText(blog.body);

  // Matching the body avoids saving a summary of text that was edited in the meantime
  await Blog.updateOne({ _id: blog._id, body: blog.body }, { summary }, { timestamps: false });
  await clearOneBlog(blog._id);
  res.json({ summary });
};

// Only suggests. The writer decides in the editor whether to use it.
const suggestGrammar = async (req, res) => {
  const suggestion = await aiService.fixGrammar(req.body.text);
  res.json({ suggestion });
};

module.exports = { summarizeBlog, suggestGrammar };
