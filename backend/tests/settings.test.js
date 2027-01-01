const { after, before, mock, test } = require("node:test");
const assert = require("node:assert/strict");
const { app, request, startTestDatabase, stopTestDatabase, createSignedInUser, createPost } = require("./helpers");
const { OPTIONAL_SETTINGS, checkSettings } = require("../config/env");
const { connectRedis, getRedisClient } = require("../config/redis");

let cookie;

before(async () => {
  for (const name of Object.keys(OPTIONAL_SETTINGS)) delete process.env[name];
  await startTestDatabase();
  cookie = (await createSignedInUser()).cookie;
});
after(stopTestDatabase);

test("a missing required setting is named, and optional ones only give a warning", () => {
  const warn = mock.method(console, "warn", () => {});
  delete process.env.MONGO_URI;
  assert.throws(checkSettings, /MONGO_URI/);

  process.env.MONGO_URI = "mongodb://localhost/test";
  assert.doesNotThrow(checkSettings);
  assert.equal(warn.mock.callCount(), Object.keys(OPTIONAL_SETTINGS).length);
});

const assertNotSetUp = (response) => {
  assert.equal(response.status, 503);
  assert.match(response.body.error, /not set up/);
};

test("Google sign-in says that it is not set up", async () => {
  assertNotSetUp(await request(app).post("/api/auth/google").send({ credential: "from-google" }));
});

test("password reset says that it is not set up", async () => {
  assertNotSetUp(await request(app).post("/api/auth/forgot-password").send({ email: "a@example.com" }));
});

test("AI features say that they are not set up", async () => {
  const blog = await createPost(cookie);
  assertNotSetUp(await request(app).post("/api/ai/grammar").set("Cookie", cookie).send({ text: "Helo" }));
  assertNotSetUp(await request(app).post(`/api/ai/summary/${blog._id}`).set("Cookie", cookie));
});

test("image uploads say that they are not set up, and posts without an image still work", async () => {
  const withImage = await request(app)
    .post("/api/blogs")
    .set("Cookie", cookie)
    .field("title", "With a cover")
    .field("body", "Text.")
    .attach("coverImage", Buffer.from("image"), { filename: "cover.png", contentType: "image/png" });
  assertNotSetUp(withImage);
  assert.notEqual(await createPost(cookie), undefined);
});

test("a missing or wrong Redis address does not stop the app", async () => {
  await connectRedis();
  assert.equal(getRedisClient(), null);

  const logError = mock.method(console, "error", () => {});
  process.env.REDIS_URL = "not an address";
  await connectRedis();
  assert.equal(getRedisClient(), null);
  assert.equal(logError.mock.callCount(), 1);
});
