const test = require("node:test");
const assert = require("node:assert/strict");
const { loadConfig } = require("../src/config");

const validEnvironment = {
  MONGODB_URI: "mongodb://localhost/test",
  JWT_SECRET: "a-secure-test-secret-that-is-at-least-32-characters",
  DEMO_EMAIL: "demo@dostfoundation.org",
  DEMO_PASSWORD: "Dost1234!",
};

test("loads demo config and normalizes email and CORS origins", () => {
  const config = loadConfig({ ...validEnvironment, CORS_ORIGIN: "http://localhost:8081, https://app.test" });
  assert.equal(config.demoEmail, "demo@dostfoundation.org");
  assert.equal(config.demoPassword, "Dost1234!");
  assert.deepEqual(config.corsOrigins, ["http://localhost:8081", "https://app.test"]);
});

test("reports missing required environment variables", () => {
  assert.throws(() => loadConfig({}), /MONGODB_URI, JWT_SECRET, DEMO_EMAIL, DEMO_PASSWORD/);
});

test("rejects a short JWT secret", () => {
  assert.throws(() => loadConfig({ ...validEnvironment, JWT_SECRET: "short" }), /at least 32 characters/);
});
