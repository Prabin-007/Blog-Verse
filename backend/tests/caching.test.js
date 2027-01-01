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
const Blog = require("../models/Blog");
const { setRedisClient } = require("../config/redis");

// A small stand-in with only the Redis commands that this app uses
const createFakeRedis = () => {
  const values = new Map();
  return {
    isReady: true,
    get: async (key) => values.get(key) ?? null,
    set: async (key, value) => values.set(key, value),
    del: async (key) => values.delete(key),
    incr: async (key) => values.set(key, String(Number(values.get(key) ?? 0) + 1)),
  };
};

const brokenCommand = async () => {
  throw new Error("Redis is down");
};
const brokenRedis = { isReady: true, get: brokenCommand, set: brokenCommand, del: brokenCommand, incr: brokenCommand };

const getPost = (blogId, cookie = "") => request(app).get(`/api/blogs/${blogId}`).set("Cookie", cookie);
const getList = (cookie = "") => request(app).get("/api/blogs").set("Cookie", cookie);

let writer;
let reader;

before(async () => {
  await startTestDatabase();
  writer = await createSignedInUser();
  reader = await createSignedInUser();
});
beforeEach(() => setRedisClient(createFakeRedis()));
after(stopTestDatabase);

test("the second visit comes from the cache", async () => {
  const blog = await createPost(writer.cookie, { title: "Original" });
  await getPost(blog._id);
  // Changing the database directly skips the cache clearing on purpose
  await Blog.updateOne({ _id: blog._id }, { title: "Changed behind the cache" });
  assert.equal((await getPost(blog._id)).body.blog.title, "Original");
});

test("an edited or deleted post changes straight away", async () => {
  const blog = await createPost(writer.cookie, { title: "Before" });
  await getPost(blog._id);
  await getList();

  await request(app)
    .put(`/api/blogs/${blog._id}`)
    .set("Cookie", writer.cookie)
    .send({ title: "After", body: "New text." });
  assert.equal((await getPost(blog._id)).body.blog.title, "After");
  assert.equal((await getList()).body.blogs[0].title, "After");

  await request(app).delete(`/api/blogs/${blog._id}`).set("Cookie", writer.cookie);
  assert.equal((await getPost(blog._id)).status, 404);
  const titles = (await getList()).body.blogs.map((item) => item.title);
  assert.ok(!titles.includes("After"));
});

test("likes, saves and read marks never reach another visitor", async () => {
  const blog = await createPost(writer.cookie);
  await request(app).put(`/api/blogs/${blog._id}/like`).set("Cookie", reader.cookie);
  await request(app).put(`/api/blogs/${blog._id}/bookmark`).set("Cookie", reader.cookie);

  const asReader = await getPost(blog._id, reader.cookie);
  assert.equal(asReader.body.isLiked, true);
  assert.equal(asReader.body.isSaved, true);
  assert.equal(asReader.body.blog.likesCount, 1);

  const asWriter = await getPost(blog._id, writer.cookie);
  assert.equal(asWriter.body.isLiked, false);
  assert.equal(asWriter.body.isSaved, false);

  const findPost = (response) => response.body.blogs.find((item) => item._id === blog._id);
  const thirdVisitor = await createSignedInUser();
  assert.equal(findPost(await getList(reader.cookie)).isRead, true);
  assert.equal(findPost(await getList(thirdVisitor.cookie)).isRead, false);
  assert.equal(findPost(await getList()).isRead, undefined);
});

test("everything works when Redis is switched off or broken", async () => {
  for (const client of [null, brokenRedis]) {
    setRedisClient(client);
    const blog = await createPost(writer.cookie, { tags: "offline" });
    assert.equal((await getPost(blog._id)).status, 200);
    assert.equal((await getList()).status, 200);
    assert.equal((await request(app).get("/api/blogs/tags")).status, 200);
    assert.equal((await request(app).get(`/api/blogs/${blog._id}/related`)).status, 200);
    assert.equal((await request(app).put(`/api/blogs/${blog._id}/like`).set("Cookie", reader.cookie)).status, 200);
  }
});
