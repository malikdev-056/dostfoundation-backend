const jwt = require("jsonwebtoken");
const { ApiError } = require("../errors");

function createAuthMiddleware(secret) {
  return (request, _response, next) => {
    const authorization = request.get("authorization") || "";
    const match = authorization.match(/^Bearer\s+(.+)$/i);
    if (!match) return next(new ApiError(401, "A bearer token is required."));

    try {
      const payload = jwt.verify(match[1], secret);
      if (typeof payload !== "object" || !payload.sub) throw new Error("Invalid token subject");
      request.user = { email: payload.sub };
      return next();
    } catch (_error) {
      return next(new ApiError(401, "Invalid or expired token."));
    }
  };
}

module.exports = { createAuthMiddleware };
