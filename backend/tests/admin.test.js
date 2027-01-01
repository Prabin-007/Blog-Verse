const { after, before, test } = require("node:test");
const assert = require("node:assert/strict");
const { app, request, startTestDatabase, stopTestDatabase, createSignedInUser } = require("./helpers");

const openProxyCount = (cookie = "") =>
  request(app)
    .get("/api/admin/proxy-count")
    .set("Cookie", cookie)
    .set("X-Forwarded-For", "203.0.113.9, 10.0.0.1, 10.0.0.2")
    .set("X-Vercel-Forwarded-For", "203.0.113.9");

before(startTestDatabase);
after(stopTestDatabase);

test("admin pages are closed to visitors and normal users", async () => {
  const { cookie } = await createSignedInUser();
  assert.equal((await openProxyCount()).status, 401);
  assert.equal((await openProxyCount(cookie)).status, 403);
});

test("an admin sees the right proxy count and no IP address", async () => {
  const { cookie } = await createSignedInUser({ role: "ADMIN" });
  const response = await openProxyCount(cookie);
  assert.equal(response.status, 200);
  assert.equal(response.body.suggestedCount, 3);
  assert.ok(!response.text.includes("203.0.113.9"));
});

test("nobody can make themselves an admin", async () => {
  const signup = await request(app)
    .post("/api/auth/signup")
    .send({ fullName: "Sneaky", email: "sneaky@example.com", password: "a long password", role: "ADMIN" });
  assert.equal(signup.body.user.role, "USER");
});
