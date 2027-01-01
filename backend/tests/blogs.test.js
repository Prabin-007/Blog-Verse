const { after, before, mock, test } = require("node:test");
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
const aiService = require("../services/aiService");
const imageService = require("../services/imageService");
const { describeBody } = require("../utils/blogText");

let writer;
let stranger;

before(async () => {
  await startTestDatabase();
  writer = await createSignedInUser();
  stranger = await createSignedInUser();
});
after(stopTestDatabase);

const edit = (blogId, cookie, fields) =>
  request(app)
    .put(`/api/blogs/${blogId}`)
    .set("Cookie", cookie)
    .send({ title: "Edited", body: "Edited body.", ...fields });

test("signed-out visitors can read but not write", async () => {
  const blog = await createPost(writer.cookie);
  assert.equal((await request(app).get(`/api/blogs/${blog._id}`)).status, 200);
  assert.equal((await request(app).post("/api/blogs").send({ title: "a", body: "b" })).status, 401);
});

test("only the author can edit, and only the author or an admin can delete", async () => {
  const blog = await createPost(writer.cookie);
  const remove = (cookie) => request(app).delete(`/api/blogs/${blog._id}`).set("Cookie", cookie);

  assert.equal((await edit(blog._id, stranger.cookie)).status, 403);
  assert.equal((await remove(stranger.cookie)).status, 403);
  assert.equal((await edit(blog._id, writer.cookie)).status, 200);

  const admin = await createSignedInUser({ role: "ADMIN" });
  assert.equal((await remove(admin.cookie)).status, 200);
  assert.equal((await request(app).get(`/api/blogs/${blog._id}`)).status, 404);
});

test("tags are cleaned, and more than five are refused", async () => {
  const blog = await createPost(writer.cookie, { tags: " Travel, travel , Street   Food," });
  assert.deepEqual(blog.tags, ["travel", "street food"]);

  const response = await request(app)
    .post("/api/blogs")
    .set("Cookie", writer.cookie)
    .send({ title: "a", body: "b", tags: "a,b,c,d,e,f" });
  assert.equal(response.status, 400);
});

test("lists leave out the full text and can be searched and filtered", async () => {
  await createPost(writer.cookie, { title: "Saffron rice", body: "Soak it first. Then wait.", tags: "food" });

  const byWord = await request(app).get("/api/blogs").query({ search: "saffron" });
  assert.equal(byWord.body.blogs.length, 1);
  assert.equal(byWord.body.blogs[0].body, undefined);
  assert.equal(byWord.body.blogs[0].openingLine, "Soak it first.");

  const byTag = await request(app).get("/api/blogs").query({ tag: "Food" });
  assert.equal(byTag.body.blogs.length, 1);

  const nothing = await request(app).get("/api/blogs").query({ search: "zebra" });
  assert.equal(nothing.body.blogs.length, 0);
});

test("lists are split into pages of 12", async () => {
  const { user } = await createSignedInUser();
  const posts = Array.from({ length: 13 }, (_, index) => ({
    title: `Post ${index}`,
    body: "Text.",
    tags: ["paging"],
    createdBy: user._id,
  }));
  await Blog.insertMany(posts);

  const first = await request(app).get("/api/blogs").query({ tag: "paging" });
  const second = await request(app).get("/api/blogs").query({ tag: "paging", page: 2 });
  assert.equal(first.body.blogs.length, 12);
  assert.equal(first.body.totalPages, 2);
  assert.equal(second.body.blogs.length, 1);
});

test("a bad address gives 404, not a server error", async () => {
  assert.equal((await request(app).get("/api/blogs/not-an-id")).status, 404);
  assert.equal((await request(app).get("/api/blogs/64b000000000000000000000")).status, 404);
});

test("grammar suggestions never change the saved post", async () => {
  mock.method(aiService, "fixGrammar", async () => "Corrected text.");
  const blog = await createPost(writer.cookie, { body: "Orignal text." });

  const response = await request(app)
    .post("/api/ai/grammar")
    .set("Cookie", writer.cookie)
    .send({ text: blog.body });
  assert.equal(response.body.suggestion, "Corrected text.");
  assert.equal((await Blog.findById(blog._id)).body, "Orignal text.");
});

test("a summary is made once, needs sign-in, and is cleared by an edit", async () => {
  const summarize = mock.method(aiService, "summarizeText", async () => "Short version.");
  const blog = await createPost(writer.cookie);
  const askForSummary = () => request(app).post(`/api/ai/summary/${blog._id}`);

  assert.equal((await askForSummary()).status, 401);
  await askForSummary().set("Cookie", stranger.cookie);
  const second = await askForSummary().set("Cookie", stranger.cookie);
  assert.equal(second.body.summary, "Short version.");
  assert.equal(summarize.mock.callCount(), 1);

  await edit(blog._id, writer.cookie, { body: "Completely new text." });
  assert.equal((await Blog.findById(blog._id)).summary, "");
});

test("images are uploaded only when the form is valid, and removed with the post", async () => {
  const upload = mock.method(imageService, "uploadImage", async () => ({
    url: "https://images.test/cover.jpg",
    publicId: "cover-1",
    colour: "#1D5C80",
  }));
  const removeImage = mock.method(imageService, "deleteImage", async () => {});
  const sendForm = (title) =>
    request(app)
      .post("/api/blogs")
      .set("Cookie", writer.cookie)
      .field("title", title)
      .field("body", "Some text.")
      .attach("coverImage", Buffer.from("image"), { filename: "cover.jpg", contentType: "image/jpeg" });

  assert.equal((await sendForm("")).status, 400);
  assert.equal(upload.mock.callCount(), 0);

  const created = await sendForm("With a cover");
  assert.equal(created.body.blog.coverImage.colour, "#1D5C80");

  await request(app).delete(`/api/blogs/${created.body.blog._id}`).set("Cookie", writer.cookie);
  assert.equal(removeImage.mock.calls.at(-1).arguments[0], "cover-1");
});

test("files that are not images, or are too large, are refused", async () => {
  const sendFile = (buffer, contentType) =>
    request(app)
      .post("/api/blogs")
      .set("Cookie", writer.cookie)
      .field("title", "File")
      .field("body", "Text.")
      .attach("coverImage", buffer, { filename: "file", contentType });

  assert.equal((await sendFile(Buffer.from("<svg/>"), "image/svg+xml")).status, 400);
  assert.equal((await sendFile(Buffer.alloc(4 * 1024 * 1024 + 1), "image/png")).status, 400);
});

test("damaged forms are refused without a server error", async () => {
  const sendDamagedForm = (contentType, text) =>
    request(app).post("/api/blogs").set("Cookie", writer.cookie).set("Content-Type", contentType).send(text);

  const cutOffForm = '--x\r\nContent-Disposition: form-data; name="title"\r\n\r\nHello';
  assert.equal((await sendDamagedForm("multipart/form-data; boundary=x", cutOffForm)).status, 400);
  assert.equal((await sendDamagedForm("multipart/form-data", "Hello")).status, 400);
});

test("line breaks from a browser form count as one character", async () => {
  const bio = `${"a".repeat(198)}\r\nb`;
  const response = await request(app)
    .patch("/api/users/me")
    .set("Cookie", stranger.cookie)
    .field("fullName", "Stranger")
    .field("bio", bio);
  assert.equal(response.status, 200);
  assert.equal(response.body.user.bio, bio.replace("\r\n", "\n"));
});

test("a cover can be replaced and removed, and the old image is deleted", async () => {
  mock.method(imageService, "uploadImage", async () => ({
    url: "https://images.test/new.jpg",
    publicId: "new-cover",
    colour: "#C26A12",
  }));
  const removeImage = mock.method(imageService, "deleteImage", async () => {});
  const blog = await createPost(writer.cookie);
  await Blog.updateOne({ _id: blog._id }, { coverImage: { url: "https://images.test/old.jpg", publicId: "old-cover" } });

  const replaced = await request(app)
    .put(`/api/blogs/${blog._id}`)
    .set("Cookie", writer.cookie)
    .field("title", "New cover")
    .field("body", "Text.")
    .attach("coverImage", Buffer.from("image"), { filename: "new.png", contentType: "image/png" });
  assert.equal(replaced.body.blog.coverImage.url, "https://images.test/new.jpg");
  assert.equal(removeImage.mock.calls.at(-1).arguments[0], "old-cover");

  const removed = await edit(blog._id, writer.cookie, { removeCover: "true" });
  assert.equal(removed.body.blog.coverImage?.url, undefined);
  assert.equal(removeImage.mock.calls.at(-1).arguments[0], "new-cover");
});

test("related posts share a tag and never include the post itself", async () => {
  const first = await createPost(writer.cookie, { title: "First", tags: "trains, night" });
  const second = await createPost(writer.cookie, { title: "Second", tags: "trains" });
  const response = await request(app).get(`/api/blogs/${first._id}/related`);
  assert.deepEqual(response.body.blogs.map((blog) => blog._id), [second._id]);
});

test("profiles can be changed only by their owner and hide the email", async () => {
  const changed = await request(app)
    .patch("/api/users/me")
    .set("Cookie", writer.cookie)
    .send({ fullName: "New Name", bio: "Writes about trains", role: "ADMIN", email: "x@example.com" });
  assert.equal(changed.body.user.fullName, "New Name");
  assert.equal(changed.body.user.role, "USER");
  assert.equal(changed.body.user.email, writer.user.email);

  const author = await request(app).get(`/api/users/${writer.user._id}`);
  assert.equal(author.body.author.fullName, "New Name");
  assert.equal(author.body.author.email, undefined);
  assert.equal((await request(app).patch("/api/users/me").send({ fullName: "x" })).status, 401);
});

test("the opening line skips headings and Markdown marks", () => {
  const body = "# A heading\n\nThe **first** [line](https://a.test) is here. Then more.\n\n```js\ncode()\n```";
  assert.equal(describeBody(body).openingLine, "The first line is here.");
  assert.equal(describeBody(body).excerpt, "Then more.");
});

test("long posts made of symbols do not slow the server down", () => {
  const slowPatterns = ["[".repeat(50_000), "![".repeat(25_000), `a${"\n".repeat(49_998)}a`];
  const start = performance.now();
  slowPatterns.forEach(describeBody);
  assert.ok(performance.now() - start < 1000);
});

test("the main colour prefers a strong colour over grey", () => {
  const colours = [["#8A8A8A", 60], ["#1D5C80", 20]];
  assert.equal(imageService.pickMainColour(colours), "#1D5C80");
  assert.equal(imageService.pickMainColour([["#8A8A8A", 100]]), "#8A8A8A");
});
