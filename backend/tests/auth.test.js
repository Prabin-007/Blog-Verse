const { after, before, mock, test } = require("node:test");
const assert = require("node:assert/strict");
const { app, request, startTestDatabase, stopTestDatabase } = require("./helpers");
const User = require("../models/User");
const emailService = require("../services/emailService");
const googleService = require("../services/googleService");

const PASSWORD = "correct horse battery";

// Made-up values: every test below replaces the function that would send the email
process.env.BREVO_API_KEY = "test";
process.env.EMAIL_FROM = "hello@blogverse.test";

const signup = (fields) =>
  request(app)
    .post("/api/auth/signup")
    .send({ fullName: "Asha Rao", email: "asha@example.com", password: PASSWORD, ...fields });
const signin = (email, password) => request(app).post("/api/auth/signin").send({ email, password });
const getCookie = (response) => response.headers["set-cookie"][0].split(";")[0];

before(startTestDatabase);
after(stopTestDatabase);

test("signing up signs the user in and never returns private fields", async () => {
  const response = await signup();
  assert.equal(response.status, 201);
  assert.equal(response.body.user.fullName, "Asha Rao");
  assert.equal(response.body.user.passwordHash, undefined);

  const cookie = response.headers["set-cookie"][0];
  assert.match(cookie, /HttpOnly/);
  assert.match(cookie, /SameSite=Lax/);

  const me = await request(app).get("/api/auth/me").set("Cookie", getCookie(response));
  assert.equal(me.body.user.email, "asha@example.com");
});

test("the same email in capitals is the same account", async () => {
  const response = await signup({ email: "ASHA@Example.com" });
  assert.equal(response.status, 409);
});

test("weak passwords and wrong emails are refused", async () => {
  assert.equal((await signup({ email: "new@example.com", password: "short" })).status, 400);
  assert.equal((await signup({ email: "not an email" })).status, 400);
});

test("typing mistakes do not use up the sign-up limit", async () => {
  for (let attempt = 1; attempt <= 12; attempt += 1) {
    assert.equal((await signup({ email: "typo" })).status, 400);
  }
  assert.equal((await signup({ email: "finally@example.com" })).status, 201);
});

test("an object sent as the email is refused", async () => {
  const response = await signin({ $regex: "^a" }, "anything");
  assert.equal(response.status, 400);
});

test("a wrong email and a wrong password give the same answer", async () => {
  const wrongEmail = await signin("nobody@example.com", PASSWORD);
  const wrongPassword = await signin("asha@example.com", "not the password");
  assert.equal(wrongEmail.status, 401);
  assert.equal(wrongPassword.status, 401);
  assert.deepEqual(wrongEmail.body, wrongPassword.body);
});

test("the 11th failed sign-in for one email is blocked", async () => {
  await User.create({ fullName: "Target", email: "target@example.com" });
  for (let attempt = 1; attempt <= 10; attempt += 1) {
    assert.equal((await signin("target@example.com", "a wrong guess")).status, 401);
  }
  assert.equal((await signin("target@example.com", "a wrong guess")).status, 429);
  // Other people can still sign in
  assert.equal((await signin("asha@example.com", PASSWORD)).status, 200);
});

test("a reset link works once and signs out every device", async () => {
  const sendEmail = mock.method(emailService, "sendPasswordResetEmail", async () => {});
  const oldCookie = getCookie(await signin("asha@example.com", PASSWORD));

  const knownEmail = await request(app).post("/api/auth/forgot-password").send({ email: "asha@example.com" });
  const unknownEmail = await request(app).post("/api/auth/forgot-password").send({ email: "nobody@example.com" });
  assert.deepEqual(knownEmail.body, unknownEmail.body);
  assert.equal(sendEmail.mock.callCount(), 1);

  const resetLink = new URL(sendEmail.mock.calls[0].arguments[1]);
  const token = resetLink.searchParams.get("token");
  const reset = () => request(app).post("/api/auth/reset-password").send({ token, password: "a brand new password" });

  assert.equal((await reset()).status, 200);
  assert.equal((await reset()).status, 400);

  const me = await request(app).get("/api/auth/me").set("Cookie", oldCookie);
  assert.equal(me.body.user, null);
  assert.equal((await signin("asha@example.com", "a brand new password")).status, 200);
});

test("an expired reset link is refused", async () => {
  const sendEmail = mock.method(emailService, "sendPasswordResetEmail", async () => {});
  await request(app).post("/api/auth/forgot-password").send({ email: "asha@example.com" });
  const token = new URL(sendEmail.mock.calls.at(-1).arguments[1]).searchParams.get("token");
  await User.updateOne({ email: "asha@example.com" }, { resetTokenExpiresAt: new Date(Date.now() - 1000) });

  const response = await request(app).post("/api/auth/reset-password").send({ token, password: "another password" });
  assert.equal(response.status, 400);
});

test("Google sign-in removes the password of an account whose email was never verified", async () => {
  const attacker = await signup({ email: "victim@example.com", password: "attacker password" });
  mock.method(googleService, "verifyGoogleCredential", async () => ({
    googleId: "google-1",
    email: "victim@example.com",
    fullName: "Real Owner",
  }));

  const owner = await request(app).post("/api/auth/google").send({ credential: "from-google" });
  assert.equal(owner.status, 200);
  assert.equal(owner.body.user._id, attacker.body.user._id);

  const attackerSession = await request(app).get("/api/auth/me").set("Cookie", getCookie(attacker));
  assert.equal(attackerSession.body.user, null);
  assert.equal((await signin("victim@example.com", "attacker password")).status, 401);
});

test("Google sign-in keeps the password and sessions of a verified account", async () => {
  const account = await signup({ email: "verified@example.com" });
  await User.updateOne({ email: "verified@example.com" }, { emailVerified: true });
  mock.method(googleService, "verifyGoogleCredential", async () => ({
    googleId: "google-3",
    email: "verified@example.com",
    fullName: "Another Name",
  }));

  const linked = await request(app).post("/api/auth/google").send({ credential: "from-google" });
  assert.equal(linked.body.user._id, account.body.user._id);
  assert.equal(linked.body.user.fullName, "Asha Rao");

  const me = await request(app).get("/api/auth/me").set("Cookie", getCookie(account));
  assert.equal(me.body.user.email, "verified@example.com");
  assert.equal((await signin("verified@example.com", PASSWORD)).status, 200);
});

test("Google sign-in creates an account for a new email", async () => {
  mock.method(googleService, "verifyGoogleCredential", async () => ({
    googleId: "google-2",
    email: "new-google-user@example.com",
    fullName: "New Writer",
  }));
  const first = await request(app).post("/api/auth/google").send({ credential: "from-google" });
  const second = await request(app).post("/api/auth/google").send({ credential: "from-google" });
  assert.equal(first.body.user.fullName, "New Writer");
  assert.equal(first.body.user._id, second.body.user._id);
});
