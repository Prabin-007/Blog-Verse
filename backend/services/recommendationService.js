const Blog = require("../models/Blog");
const { getOrSetCache } = require("./cacheService");
const { CARD_FIELDS, AUTHOR_FIELDS } = require("./blogService");

const RELATED_COUNT = 4;
const TEN_MINUTES = 10 * 60;

// To upgrade to a real recommender later:
//   1. add an `embedding` field to Blog and fill it when a post is saved
//   2. replace the inside of this function with a MongoDB Atlas $vectorSearch query
// Nothing that calls getRelatedBlogs needs to change.
const findBlogsWithSharedTags = async (blog) => {
  if (blog.tags.length === 0) return [];

  const candidates = await Blog.find({ tags: { $in: blog.tags }, _id: { $ne: blog._id } })
    .select(CARD_FIELDS)
    .populate("createdBy", AUTHOR_FIELDS)
    .sort({ likesCount: -1, createdAt: -1 })
    .limit(50)
    .lean();

  const countSharedTags = (candidate) => candidate.tags.filter((tag) => blog.tags.includes(tag)).length;
  candidates.sort((first, second) => countSharedTags(second) - countSharedTags(first));
  return candidates.slice(0, RELATED_COUNT);
};

const getRelatedBlogs = (blog) =>
  getOrSetCache(`related:${blog._id}`, TEN_MINUTES, () => findBlogsWithSharedTags(blog));

module.exports = { getRelatedBlogs };
