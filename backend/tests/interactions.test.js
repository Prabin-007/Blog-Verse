const { after, before, beforeEach, test } = require("node:test");
const assert = require("node:assert/strict");
const {
  app,
  request,
  startTestDatabase,
  stopTestDatabase,
  createSignedInUser,
  createPost,
} = require("./helpers");
const Comment = require("../models/Comment");
const Like = require("../models/Like");

let writer;
let reader;
let blog;

const send = (method, path, cookie) => request(app)[method](path).set("Cookie", cookie);

before(async () => {
  await startTestDatabase();
  writer = await createSignedInUser();
  reader = await createSignedInUser();
});
beforeEach(async () => {
  blog = await createPost(writer.cookie);
});
after(stopTestDatabase);

test("liking twice at the same moment counts once", async () => {
  const path = `/api/blogs/${blog._id}/like`;
  await Promise.all([send("put", path, reader.cookie), send("put", path, reader.cookie)]);
  const liked = await send("put", path, writer.cookie);
  assert.equal(liked.body.likesCount, 2);

  await send("delete", path, reader.cookie);
  const unliked = await send("delete", path, reader.cookie);
  assert.deepEqual(unliked.body, { isLiked: false, likesCount: 1 });
});

test("liked and saved posts appear in the dashboard", async () => {
  await send("put", `/api/blogs/${blog._id}/like`, reader.cookie);
  await send("put", `/api/blogs/${blog._id}/bookmark`, reader.cookie);
  const liked = await send("get", "/api/users/me/liked", reader.cookie);
  const saved = await send("get", "/api/users/me/saved", reader.cookie);
  assert.equal(liked.body.blogs[0]._id, blog._id);
  assert.equal(saved.body.blogs[0]._id, blog._id);
  assert.equal(saved.body.blogs[0].isRead, false);

  await send("delete", `/api/blogs/${blog._id}/bookmark`, reader.cookie);
  assert.equal((await send("get", "/api/users/me/saved", reader.cookie)).body.blogs.length, 0);
});

test("only the writer of a comment can delete it", async () => {
  const added = await send("post", `/api/comments/${blog._id}`, reader.cookie).send({ content: " Nice " });
  assert.equal(added.status, 201);
  assert.equal(added.body.comment.content, "Nice");

  const path = `/api/comments/${added.body.comment._id}`;
  assert.equal((await send("delete", path, writer.cookie)).status, 403);
  assert.equal((await send("delete", path, reader.cookie)).status, 200);
});

test("empty and very long comments are refused", async () => {
  const comment = (content) => send("post", `/api/comments/${blog._id}`, reader.cookie).send({ content });
  assert.equal((await comment("   ")).status, 400);
  assert.equal((await comment("a".repeat(1001))).status, 400);
});

test("deleting a post removes its comments and likes", async () => {
  await send("post", `/api/comments/${blog._id}`, reader.cookie).send({ content: "Hello" });
  await send("put", `/api/blogs/${blog._id}/like`, reader.cookie);
  await send("delete", `/api/blogs/${blog._id}`, writer.cookie);
  assert.equal(await Comment.countDocuments({ blogId: blog._id }), 0);
  assert.equal(await Like.countDocuments({ blog: blog._id }), 0);
});
