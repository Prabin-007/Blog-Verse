const { z } = require("zod");
const useSimpleLineBreaks = require("../utils/useSimpleLineBreaks");

const MAX_TAGS = 5;
const MAX_TAG_LENGTH = 24;

const cleanTag = (tag) => tag.trim().replace(/\s+/g, " ").toLowerCase();

// The form sends tags as one text, for example "travel, street food"
const tags = z
  .string()
  .default("")
  .transform((text) => [...new Set(text.split(",").map(cleanTag).filter(Boolean))])
  .refine((list) => list.length <= MAX_TAGS, `Use up to ${MAX_TAGS} tags`)
  .refine(
    (list) => list.every((tag) => tag.length <= MAX_TAG_LENGTH),
    `Keep each tag to ${MAX_TAG_LENGTH} characters or fewer`
  );

const blogSchema = z.object({
  title: z
    .string("Give your post a title")
    .trim()
    .min(1, "Give your post a title")
    .max(150, "Use 150 characters or fewer for the title"),
  body: z
    .string("Write something before you publish")
    .overwrite(useSimpleLineBreaks)
    .trim()
    .min(1, "Write something before you publish")
    .max(50_000, "Posts can have up to 50,000 characters"),
  tags,
});

const editBlogSchema = blogSchema.extend({
  removeCover: z
    .enum(["true", "false"])
    .default("false")
    .transform((value) => value === "true"),
});

const page = z.coerce.number().int().min(1).max(10_000).catch(1);

const blogListSchema = z.object({
  page,
  search: z.string().trim().max(100, "Use a shorter search").default(""),
  tag: z.string().max(100).default("").transform(cleanTag),
});

const pageSchema = z.object({ page });

const commentSchema = z.object({
  content: z
    .string("Write a comment first")
    .trim()
    .min(1, "Write a comment first")
    .max(1000, "Use 1,000 characters or fewer for a comment"),
});

const grammarSchema = z.object({
  text: z
    .string("Write something to check first")
    .trim()
    .min(1, "Write something to check first")
    .max(20_000, "Grammar checks work on up to 20,000 characters"),
});

module.exports = { blogSchema, editBlogSchema, blogListSchema, pageSchema, commentSchema, grammarSchema };
