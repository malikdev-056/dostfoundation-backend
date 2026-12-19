const crypto = require("node:crypto");
const express = require("express");
const rateLimit = require("express-rate-limit");
const jwt = require("jsonwebtoken");
const { ApiError } = require("../errors");
const { createAuthMiddleware } = require("../middleware/auth");

function equalSecret(actual, expected) {
  const actualBuffer = Buffer.from(actual);
  const expectedBuffer = Buffer.from(expected);
  return actualBuffer.length === expectedBuffer.length
    && crypto.timingSafeEqual(actualBuffer, expectedBuffer);
}

function createAuthRouter(config) {
  const router = express.Router();
  const authenticate = createAuthMiddleware(config.jwtSecret);

  router.post(
    "/login",
    rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: "draft-7", legacyHeaders: false }),
    (request, response, next) => {
      const { email, password } = request.body || {};
      if (typeof email !== "string" || typeof password !== "string") {
        return next(new ApiError(400, "email and password are required."));
      }

      const validEmail = email.trim().toLowerCase() === config.demoEmail;
      const validPassword = equalSecret(password, config.demoPassword);
      if (!validEmail || !validPassword) return next(new ApiError(401, "Invalid email or password."));

      const user = { email: config.demoEmail };
      const token = jwt.sign({ sub: user.email }, config.jwtSecret, { expiresIn: "1h" });
      return response.json({ token, user });
    },
  );

  router.get("/me", authenticate, (request, response) => {
    response.json({ user: request.user });
  });

  return router;
}

module.exports = { createAuthRouter };
