const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const request = require("supertest");

// The tests never read .env, so they cannot touch a real database or service
process.env.FRONTEND_URL = "http://frontend.test";

const app = require("../app");
const Session = require("../models/Session");
const User = require("../models/User");
const { createRandomToken, hashToken } = require("../utils/randomToken");

let mongoServer;

const startTestDatabase = async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
  // Unique rules only work once their indexes have been built
  await Promise.all(Object.values(mongoose.models).map((Model) => Model.init()));
};

const stopTestDatabase = async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
};

let userNumber = 0;

// Skips the sign-up page, so these users do not count towards the sign-up limit
const createSignedInUser = async (fields = {}) => {
  userNumber += 1;
  const user = await User.create({
    fullName: `Test User ${userNumber}`,
    email: `user${userNumber}@example.com`,
    ...fields,
  });
  const token = createRandomToken();
  await Session.create({
    tokenHash: hashToken(token),
    user: user._id,
    expiresAt: new Date(Date.now() + 60_000),
  });
  return { user, cookie: `session=${token}` };
};

const createPost = async (cookie, fields = {}) => {
  const response = await request(app)
    .post("/api/blogs")
    .set("Cookie", cookie)
    .send({ title: "A test post", body: "The first sentence. The second one.", tags: "testing", ...fields });
  return response.body.blog;
};

module.exports = { app, request, startTestDatabase, stopTestDatabase, createSignedInUser, createPost };
