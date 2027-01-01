// Starts Blog Verse with made-up content: `npm run dev:demo`.
// It needs no accounts or settings, and everything is forgotten when it stops.
// It never reads .env, so it cannot reach the real database or any paid service.

if (process.env.NODE_ENV === "production") {
  console.error("The demo server is only for local development, so it will not start in production");
  process.exit(1);
}

const { OPTIONAL_SETTINGS } = require("./config/env");

// Settings that were typed into this terminal earlier must not reach real services either.
// This has to happen before the app is loaded, because some files read them while loading.
for (const name of Object.keys(OPTIONAL_SETTINGS)) delete process.env[name];
process.env.FRONTEND_URL = "http://localhost:5173";

const { MongoMemoryServer } = require("mongodb-memory-server");
const mongoose = require("mongoose");
const app = require("./app");
const demoContent = require("./demo/demoContent");
const Blog = require("./models/Blog");
const Bookmark = require("./models/Bookmark");
const Comment = require("./models/Comment");
const Like = require("./models/Like");
const ReadHistory = require("./models/ReadHistory");
const User = require("./models/User");
const emailService = require("./services/emailService");
const { hashPassword } = require("./services/passwordService");
const { describeBody } = require("./utils/blogText");

// The frontend's development server sends its API requests to this port
const PORT = 8000;
const HOUR = 60 * 60 * 1000;

// Only works here: this account exists in the temporary database and nowhere else
const DEMO_SIGN_IN = { email: "demo@example.com", password: "demo-password" };

const printResetLinksInsteadOfSendingThem = () => {
  emailService.isSetUp = () => true;
  emailService.sendPasswordResetEmail = async (email, resetLink) => {
    console.log(`\nPassword reset link for ${email}:\n${resetLink}\n`);
  };
};

// Returns the saved users under the same short names as in demoContent
const addUsers = async () => {
  const users = {
    demo: await User.create({
      fullName: "Demo Writer",
      email: DEMO_SIGN_IN.email,
      passwordHash: await hashPassword(DEMO_SIGN_IN.password),
      bio: "This account is only for trying things out.",
    }),
  };
  for (const [name, author] of Object.entries(demoContent.authors)) {
    users[name] = await User.create(author);
  }
  return users;
};

const addPosts = async (users) => {
  const savedPosts = [];
  for (const [position, post] of demoContent.posts.entries()) {
    const savedPost = await Blog.create({
      title: post.title,
      body: post.body,
      tags: post.tags,
      coverImage: post.cover,
      summary: post.summary,
      // Only the number is made up. Adding 1,200 people who liked a post would slow the start down.
      likesCount: post.likesCount,
      createdBy: users[post.author]._id,
      createdAt: new Date(Date.now() - (position * 41 + 1) * HOUR),
      ...describeBody(post.body),
    });
    savedPosts.push(savedPost);
  }
  return savedPosts;
};

const addComments = async (users, savedPosts) => {
  for (const comment of demoContent.comments) {
    await Comment.create({
      content: comment.content,
      blogId: savedPosts[comment.post]._id,
      createdBy: users[comment.author]._id,
    });
  }
};

const addDemoUserActivity = async (demoUser, savedPosts) => {
  const { read, liked, saved } = demoContent.demoUserActivity;
  const createEntries = (positions) =>
    positions.map((position) => ({ user: demoUser._id, blog: savedPosts[position]._id }));

  await ReadHistory.create(createEntries(read));
  await Like.create(createEntries(liked));
  await Bookmark.create(createEntries(saved));
};

const startDemo = async () => {
  const mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
  // Search and the "only one like per user" rule need their indexes first
  await Promise.all(Object.values(mongoose.models).map((Model) => Model.init()));

  printResetLinksInsteadOfSendingThem();
  const users = await addUsers();
  const savedPosts = await addPosts(users);
  await addComments(users, savedPosts);
  await addDemoUserActivity(users.demo, savedPosts);

  app.listen(PORT, (error) => {
    if (error) return stopWithError(error);
    console.log(`Demo API running on http://localhost:${PORT} with ${savedPosts.length} posts`);
    console.log(`Sign in with ${DEMO_SIGN_IN.email} and the password ${DEMO_SIGN_IN.password}`);
  });
};

const stopWithError = (error) => {
  console.error("The demo server could not start:", error.message);
  process.exit(1);
};

startDemo().catch(stopWithError);
