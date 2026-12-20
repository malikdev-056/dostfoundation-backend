const test = require("node:test");
const assert = require("node:assert/strict");
const jwt = require("jsonwebtoken");
const { createApp } = require("../src/app");

const config = {
  jwtSecret: "a-secure-test-secret-that-is-at-least-32-characters",
  demoEmail: "demo@dostfoundation.org",
  demoPassword: "Dost1234!",
  corsOrigins: ["http://localhost:8081"],
};

test("health endpoint responds without a MongoDB connection", async (context) => {
  const server = createApp(config).listen(0);
  context.after(() => new Promise((resolve) => server.close(resolve)));
  await new Promise((resolve) => server.once("listening", resolve));
  const response = await fetch(`http://127.0.0.1:${server.address().port}/health`);
  assert.equal(response.status, 200);
  assert.equal((await response.json()).status, "ok");
});

test("member endpoints require a bearer token", async (context) => {
  const server = createApp(config).listen(0);
  context.after(() => new Promise((resolve) => server.close(resolve)));
  await new Promise((resolve) => server.once("listening", resolve));
  const response = await fetch(`http://127.0.0.1:${server.address().port}/api/members`);
  assert.equal(response.status, 401);
  assert.deepEqual(await response.json(), { message: "A bearer token is required." });
});

test("member profile endpoint rejects malformed member IDs", async (context) => {
  const server = createApp(config).listen(0);
  context.after(() => new Promise((resolve) => server.close(resolve)));
  await new Promise((resolve) => server.once("listening", resolve));
  const token = jwt.sign({ sub: config.demoEmail }, config.jwtSecret);
  const response = await fetch(
    `http://127.0.0.1:${server.address().port}/api/members/not-an-id`,
    { headers: { authorization: `Bearer ${token}` } },
  );
  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { message: "Invalid member id." });
});

test("personal-record details endpoint rejects malformed record IDs", async (context) => {
  const server = createApp(config).listen(0);
  context.after(() => new Promise((resolve) => server.close(resolve)));
  await new Promise((resolve) => server.once("listening", resolve));
  const token = jwt.sign({ sub: config.demoEmail }, config.jwtSecret);
  const response = await fetch(
    `http://127.0.0.1:${server.address().port}/api/personal-records/not-an-id`,
    { headers: { authorization: `Bearer ${token}` } },
  );
  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { message: "Invalid personal record id." });
});

test("login issues a bearer token that authenticates /me", async (context) => {
  const server = createApp(config).listen(0);
  context.after(() => new Promise((resolve) => server.close(resolve)));
  await new Promise((resolve) => server.once("listening", resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const login = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email: "DEMO@dostfoundation.org", password: "Dost1234!" }),
  });
  assert.equal(login.status, 200);
  const { token, user } = await login.json();
  assert.equal(user.email, config.demoEmail);

  const me = await fetch(`${baseUrl}/api/auth/me`, {
    headers: { authorization: `Bearer ${token}` },
  });
  assert.equal(me.status, 200);
  assert.deepEqual(await me.json(), { user });
});
