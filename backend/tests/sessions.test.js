const { after, before, test } = require("node:test");
const assert = require("node:assert/strict");
const { app, request, startTestDatabase, stopTestDatabase, createSignedInUser } = require("./helpers");
const Session = require("../models/Session");
const User = require("../models/User");

const getMe = (cookie) => request(app).get("/api/auth/me").set("Cookie", cookie);

before(startTestDatabase);
after(stopTestDatabase);

test("a copied cookie stops working after signing out", async () => {
  const { cookie } = await createSignedInUser();
  assert.notEqual((await getMe(cookie)).body.user, null);
  await request(app).post("/api/auth/logout").set("Cookie", cookie);
  assert.equal((await getMe(cookie)).body.user, null);
});

test("signing out on one device keeps the others signed in", async () => {
  const laptop = await createSignedInUser();
  const phone = await createSignedInUser();
  await Session.updateMany({ user: phone.user._id }, { user: laptop.user._id });
  await request(app).post("/api/auth/logout").set("Cookie", phone.cookie);
  assert.notEqual((await getMe(laptop.cookie)).body.user, null);
});

test("an expired session is ignored", async () => {
  const { user, cookie } = await createSignedInUser();
  await Session.updateOne({ user: user._id }, { expiresAt: new Date(Date.now() - 1000) });
  assert.equal((await getMe(cookie)).body.user, null);
});

test("a role change applies at once", async () => {
  const { user, cookie } = await createSignedInUser();
  await User.updateOne({ _id: user._id }, { role: "ADMIN" });
  assert.equal((await getMe(cookie)).body.user.role, "ADMIN");
});

test("made-up cookies and plain web forms do not work", async () => {
  assert.equal((await getMe("session=made-up")).body.user, null);

  // Other websites can only send this kind of form without asking the browser first
  const { cookie } = await createSignedInUser();
  const response = await request(app)
    .post("/api/blogs")
    .set("Cookie", cookie)
    .type("form")
    .send({ title: "Forged", body: "Forged" });
  assert.equal(response.status, 400);
});
